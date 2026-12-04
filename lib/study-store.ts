import type { ExamRecord, PageRecord, StudyPlanConfig, StudyState, StudyStatus } from '@/lib/study-types';

export const STUDY_KEY = 'stock-study-v1';
export const SRS_KEY = 'stock-srs-v1';
export const WRONG_KEY = 'stock-quiz-wrong-v1';
export const PLAN_KEY = 'stock-plan-v1';
export const EXAM_KEY = 'stock-exam-v1';
export const STUDY_EVENT = 'stock-study-change';
export const PLATFORM_EVENT = 'stock-platform-change';

const MAX_NOTE = 8000;
const STATUSES: StudyStatus[] = ['none', 'learning', 'done', 'review'];

type UnknownRecord = Record<string, unknown>;

function readRaw<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeRaw(key: string, value: unknown) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota or private mode: keep the in-page session working.
  }
}

function emptyState(): StudyState {
  return { version: 1, pages: {}, activeDays: [] };
}

export function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function normalizeRecord(value: unknown): PageRecord {
  const record = (value && typeof value === 'object' ? value : {}) as Partial<PageRecord>;
  const status = STATUSES.includes(record.status as StudyStatus) ? (record.status as StudyStatus) : 'none';
  const note = typeof record.note === 'string' ? record.note.slice(0, MAX_NOTE) : '';
  const updatedAt = Number.isFinite(record.updatedAt) ? Number(record.updatedAt) : 0;
  return { status, note, updatedAt };
}

function normalizeState(value: unknown): StudyState {
  const state = (value && typeof value === 'object' ? value : {}) as Partial<StudyState>;
  const pages: Record<string, PageRecord> = {};
  if (state.pages && typeof state.pages === 'object') {
    for (const [id, record] of Object.entries(state.pages)) {
      if (typeof id === 'string' && id.length < 240) pages[id] = normalizeRecord(record);
    }
  }
  const activeDays = Array.isArray(state.activeDays)
    ? [
        ...new Set(
          state.activeDays.filter((day): day is string => typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)),
        ),
      ]
    : [];
  return {
    version: 1,
    pages,
    activeDays: activeDays.sort(),
    ...(typeof state.lastPage === 'string' ? { lastPage: state.lastPage } : {}),
  };
}

export function loadStudyState(): StudyState {
  if (typeof window === 'undefined') return emptyState();
  try {
    const raw = window.localStorage.getItem(STUDY_KEY);
    if (!raw) return emptyState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return emptyState();
  }
}

function emit(state: StudyState) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<StudyState>(STUDY_EVENT, { detail: state }));
}

export function saveStudyState(state: StudyState): StudyState {
  const normalized = normalizeState(state);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STUDY_KEY, JSON.stringify(normalized));
    } catch {
      // Quota or private mode: still update the in-page listeners.
    }
    emit(normalized);
  }
  return normalized;
}

export function subscribeStudy(callback: (state: StudyState) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = (event: Event) => callback(normalizeState((event as CustomEvent<StudyState>).detail));
  const onStorage = (event: StorageEvent) => {
    if (event.key === STUDY_KEY) callback(loadStudyState());
  };
  window.addEventListener(STUDY_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(STUDY_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

function emitPlatform() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(PLATFORM_EVENT));
}

function normalizePlan(value: unknown): StudyPlanConfig | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<StudyPlanConfig>;
  if (typeof source.targetDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(source.targetDate)) return null;
  const dailyMinutes = Number(source.dailyMinutes);
  if (!Number.isFinite(dailyMinutes) || dailyMinutes < 15 || dailyMinutes > 240) return null;
  return {
    version: 1,
    targetDate: source.targetDate,
    dailyMinutes: Math.round(dailyMinutes),
    createdAt: Number.isFinite(source.createdAt) ? Number(source.createdAt) : Date.now(),
  };
}

export function loadPlan(): StudyPlanConfig | null {
  return normalizePlan(readRaw<unknown>(PLAN_KEY, null));
}

export function savePlan(config: StudyPlanConfig): StudyPlanConfig {
  const normalized = normalizePlan(config);
  if (!normalized) throw new Error('学习计划格式不正确');
  writeRaw(PLAN_KEY, normalized);
  emitPlatform();
  return normalized;
}

function normalizeExamRecord(value: unknown): ExamRecord | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<ExamRecord>;
  if (typeof source.id !== 'string' || !source.id) return null;
  const total = Number(source.total);
  const score = Number(source.score);
  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(score)) return null;
  const percent = Math.max(0, Math.min(100, Math.round((score / total) * 1000) / 10));
  return {
    id: source.id,
    createdAt: Number.isFinite(source.createdAt) ? Number(source.createdAt) : Date.now(),
    finishedAt: Number.isFinite(source.finishedAt) ? Number(source.finishedAt) : Date.now(),
    name: typeof source.name === 'string' ? source.name.slice(0, 40) : '',
    length: Number.isFinite(source.length) ? Number(source.length) : total,
    scope: source.scope === 'term' || source.scope === 'section' ? source.scope : 'all',
    score,
    total,
    percent,
    passed: Boolean(source.passed),
    durationSec: Number.isFinite(source.durationSec) ? Number(source.durationSec) : 0,
    byCategory: Array.isArray(source.byCategory)
      ? source.byCategory
          .filter((item) => item && typeof item.key === 'string')
          .map((item) => ({
            key: item.key,
            name: String(item.name ?? item.key),
            correct: Number(item.correct) || 0,
            total: Number(item.total) || 0,
          }))
      : [],
    wrongQuestionIds: Array.isArray(source.wrongQuestionIds)
      ? source.wrongQuestionIds.filter((id): id is string => typeof id === 'string').slice(0, 200)
      : [],
  };
}

export function loadExamRecords(): ExamRecord[] {
  const raw = readRaw<unknown>(EXAM_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .map(normalizeExamRecord)
    .filter((record): record is ExamRecord => Boolean(record))
    .sort((a, b) => b.finishedAt - a.finishedAt)
    .slice(0, 50);
}

export function saveExamRecords(records: ExamRecord[]): ExamRecord[] {
  const normalized = records
    .map(normalizeExamRecord)
    .filter((record): record is ExamRecord => Boolean(record))
    .sort((a, b) => b.finishedAt - a.finishedAt)
    .slice(0, 50);
  writeRaw(EXAM_KEY, normalized);
  emitPlatform();
  return normalized;
}

export function addExamRecord(record: ExamRecord): ExamRecord[] {
  return saveExamRecords([record, ...loadExamRecords().filter((item) => item.id !== record.id)]);
}

export function subscribePlatform(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onCustom = () => callback();
  const onStorage = (event: StorageEvent) => {
    if (event.key === PLAN_KEY || event.key === EXAM_KEY) callback();
  };
  window.addEventListener(PLATFORM_EVENT, onCustom);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(PLATFORM_EVENT, onCustom);
    window.removeEventListener('storage', onStorage);
  };
}

export function updateStudyPage(id: string, patch: Partial<PageRecord>): StudyState {
  const state = loadStudyState();
  const previous = state.pages[id] ?? { status: 'none' as StudyStatus, note: '', updatedAt: 0 };
  const next: PageRecord = {
    ...previous,
    ...patch,
    status: STATUSES.includes((patch.status ?? previous.status) as StudyStatus)
      ? ((patch.status ?? previous.status) as StudyStatus)
      : previous.status,
    note:
      typeof (patch.note ?? previous.note) === 'string'
        ? String(patch.note ?? previous.note).slice(0, MAX_NOTE)
        : previous.note,
    updatedAt: Date.now(),
  };
  const today = todayKey();
  const activeDays = state.activeDays.includes(today) ? state.activeDays : [...state.activeDays, today].sort();
  return saveStudyState({ ...state, pages: { ...state.pages, [id]: next }, activeDays, lastPage: id });
}

export function pageCompletion(state: StudyState, ids: string[]): { done: number; total: number; percent: number } {
  const total = ids.length;
  const done = ids.filter((id) => state.pages[id]?.status === 'done').length;
  return { done, total, percent: total ? Math.round((done / total) * 1000) / 10 : 0 };
}

export function studyExport(state: StudyState): string {
  const srs = readRaw<UnknownRecord>(SRS_KEY, {});
  const wrong = readRaw<UnknownRecord>(WRONG_KEY, {});
  const plan = loadPlan();
  const exams = loadExamRecords();
  return JSON.stringify(
    {
      version: 2,
      app: 'stock-six-stage',
      exportedAt: new Date().toISOString(),
      study: state,
      srs,
      wrong,
      plan,
      exams,
    },
    null,
    2,
  );
}

export function studyImport(text: string): StudyState {
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object') throw new Error('备份文件格式不正确');
  const studySource = parsed.study && typeof parsed.study === 'object' ? parsed.study : parsed;
  if (!studySource.pages || typeof studySource.pages !== 'object') throw new Error('备份文件缺少 pages 字段');

  const imported = normalizeState(studySource);
  const current = loadStudyState();
  const mergedPages: Record<string, PageRecord> = { ...current.pages };
  for (const [id, record] of Object.entries(imported.pages)) {
    const previous = mergedPages[id];
    if (!previous || record.updatedAt >= previous.updatedAt) mergedPages[id] = record;
  }

  if (parsed.srs && typeof parsed.srs === 'object') {
    const currentSrs = readRaw<UnknownRecord>(SRS_KEY, {});
    const incoming = parsed.srs as UnknownRecord;
    const merged = { ...currentSrs };
    for (const [id, value] of Object.entries(incoming)) {
      if (!value || typeof value !== 'object') continue;
      const previous = merged[id] as { seen?: number } | undefined;
      const candidate = value as { seen?: number };
      const seen = Number(candidate.seen ?? 0);
      if (!Number.isFinite(seen) || seen < 0) continue;
      if (!previous || seen >= Number(previous.seen ?? 0)) merged[id] = { ...value, seen };
    }
    writeRaw(SRS_KEY, merged);
  }

  if (parsed.wrong && typeof parsed.wrong === 'object') {
    const currentWrong = readRaw<UnknownRecord>(WRONG_KEY, {});
    const incoming = parsed.wrong as UnknownRecord;
    const merged = { ...currentWrong };
    for (const [id, value] of Object.entries(incoming)) {
      if (!value || typeof value !== 'object') continue;
      const previous = merged[id] as { count?: number; lastAt?: number } | undefined;
      const candidate = value as { count?: number; lastAt?: number };
      const count = Number(candidate.count ?? 0);
      const lastAt = Number(candidate.lastAt ?? 0);
      if (!Number.isFinite(count) || count <= 0) continue;
      if (!Number.isFinite(lastAt) || lastAt < 0) continue;
      merged[id] = { count: Math.max(count, Number(previous?.count ?? 0)), lastAt: Math.max(lastAt, Number(previous?.lastAt ?? 0)) };
    }
    writeRaw(WRONG_KEY, merged);
  }

  const candidatePlan = normalizePlan(parsed.plan);
  if (candidatePlan) {
    const currentPlan = loadPlan();
    if (!currentPlan || candidatePlan.createdAt >= currentPlan.createdAt) writeRaw(PLAN_KEY, candidatePlan);
  }

  if (Array.isArray(parsed.exams)) {
    const currentExams = loadExamRecords();
    const byId = new Map(currentExams.map((record) => [record.id, record]));
    for (const candidate of parsed.exams) {
      const record = normalizeExamRecord(candidate);
      if (!record) continue;
      const previous = byId.get(record.id);
      if (!previous || record.finishedAt >= previous.finishedAt) byId.set(record.id, record);
    }
    saveExamRecords([...byId.values()]);
  }

  const activeDays = [...new Set([...current.activeDays, ...imported.activeDays])].sort();
  const nextState = saveStudyState({
    version: 1,
    pages: mergedPages,
    activeDays,
    ...(imported.lastPage ? { lastPage: imported.lastPage } : {}),
  });
  emitPlatform();
  return nextState;
}

export function studyReset(): StudyState {
  if (typeof window !== 'undefined') {
    try {
      for (const key of [STUDY_KEY, SRS_KEY, WRONG_KEY, PLAN_KEY, EXAM_KEY]) window.localStorage.removeItem(key);
    } catch {
      // ignore
    }
  }
  const state = emptyState();
  emit(state);
  emitPlatform();
  return state;
}

export function studyStreak(state: StudyState): number {
  const days = new Set(state.activeDays);
  const cursor = new Date();
  if (!days.has(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(todayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function noteCount(state: StudyState): number {
  return Object.values(state.pages).filter((record) => record.note.trim().length > 0).length;
}
