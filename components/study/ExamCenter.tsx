'use client';

import Link from '@/components/ui/Link';
import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronRight, Play, RotateCcw, XCircle } from 'lucide-react';
import { addExamRecord, loadExamRecords, subscribePlatform } from '@/lib/study-store';
import type { ExamRecord } from '@/lib/study-types';

interface QuizQuestion {
  id: string;
  kind: 'term' | 'section';
  type: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  term?: string;
  categoryName?: string;
  chapterCode?: string;
  chapterTitle?: string;
  source?: string;
}

interface QuizPayload {
  counts: { questions: number; termQuestions: number; sectionQuestions: number };
  questions: QuizQuestion[];
}

type Scope = 'all' | 'term' | 'section';
type Phase = 'idle' | 'running' | 'finished';

const SCOPE_LABEL: Record<Scope, string> = { all: '全部', term: '术语题', section: '章节题' };

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ExamCenter() {
  const [payload, setPayload] = useState<QuizPayload | null>(null);
  const [scope, setScope] = useState<Scope>('all');
  const [chapter, setChapter] = useState('all');
  const [length, setLength] = useState(20);
  const [phase, setPhase] = useState<Phase>('idle');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [record, setRecord] = useState<ExamRecord | null>(null);
  const [history, setHistory] = useState<ExamRecord[]>([]);
  const [startedAt, setStartedAt] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    setHistory(loadExamRecords());
    const offPlatform = subscribePlatform(() => setHistory(loadExamRecords()));
    fetch('/data/quiz.json')
      .then((response) => {
        if (!response.ok) throw new Error('题库加载失败');
        return response.json() as Promise<QuizPayload>;
      })
      .then((data) => setPayload(data))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : '题库加载失败'));
    return offPlatform;
  }, []);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('chapter');
    if (requested) {
      setChapter(requested.toUpperCase());
      setScope('section');
    }
  }, []);

  const chapterOptions = useMemo(() => {
    if (!payload) return [];
    const map = new Map<string, { code: string; title: string; count: number }>();
    for (const question of payload.questions) {
      if (question.kind !== 'section' || !question.chapterCode) continue;
      const current = map.get(question.chapterCode) ?? {
        code: question.chapterCode,
        title: question.chapterTitle || question.chapterCode,
        count: 0,
      };
      current.count += 1;
      map.set(question.chapterCode, current);
    }
    return [...map.values()].sort((a, b) => a.code.localeCompare(b.code, 'zh-CN', { numeric: true }));
  }, [payload]);

  const pool = useMemo(() => {
    if (!payload) return [];
    const byScope = payload.questions.filter((question) => scope === 'all' || question.kind === scope);
    if (scope !== 'section' || chapter === 'all') return byScope;
    return byScope.filter((question) => question.chapterCode === chapter);
  }, [payload, scope, chapter]);

  function start() {
    const selected = shuffle(pool).slice(0, Math.min(length, pool.length));
    if (!selected.length) {
      setError('当前范围没有题目');
      return;
    }
    setQuestions(selected);
    setAnswers({});
    setIndex(0);
    setRecord(null);
    setPhase('running');
    setStartedAt(Date.now());
    setError('');
  }

  function choose(option: number) {
    const question = questions[index];
    if (!question) return;
    setAnswers((previous) => ({ ...previous, [question.id]: option }));
  }

  function next() {
    if (index < questions.length - 1) {
      setIndex(index + 1);
    }
  }

  function prev() {
    if (index > 0) setIndex(index - 1);
  }

  function submit() {
    const unanswered = questions.length - Object.keys(answers).length;
    if (unanswered > 0 && !window.confirm(`还有 ${unanswered} 题未答，确定交卷？`)) return;

    let score = 0;
    const byCategoryMap = new Map<string, { name: string; correct: number; total: number }>();
    const wrongIds: string[] = [];
    for (const question of questions) {
      const selected = answers[question.id];
      const correct = selected === question.answer;
      if (correct) score += 1;
      else wrongIds.push(question.id);
      const key = question.categoryName || question.kind;
      const current = byCategoryMap.get(key) ?? { name: key, correct: 0, total: 0 };
      current.total += 1;
      if (correct) current.correct += 1;
      byCategoryMap.set(key, current);
    }
    const total = questions.length;
    const percent = Math.round((score / total) * 1000) / 10;
    const chapterName = chapterOptions.find((item) => item.code === chapter)?.title;
    const examName = `${SCOPE_LABEL[scope]}${scope === 'section' && chapter !== 'all' && chapterName ? ` · ${chapterName}` : ''} · ${total} 题`;
    const newRecord: ExamRecord = {
      id: `exam-${Date.now()}`,
      createdAt: startedAt,
      finishedAt: Date.now(),
      name: examName,
      length: total,
      scope,
      score,
      total,
      percent,
      passed: percent >= 60,
      durationSec: Math.round((Date.now() - startedAt) / 1000),
      byCategory: [...byCategoryMap.values()].map((item) => ({
        key: item.name,
        name: item.name,
        correct: item.correct,
        total: item.total,
      })),
      wrongQuestionIds: wrongIds,
    };
    setRecord(newRecord);
    setHistory(addExamRecord(newRecord));
    setPhase('finished');
  }

  function reset() {
    setPhase('idle');
    setRecord(null);
    setAnswers({});
    setQuestions([]);
    setIndex(0);
    setError('');
  }

  if (error) {
    return (
      <div className="glass" style={{ padding: 24 }}>
        <h3 style={{ marginTop: 0 }}>题库没有加载</h3>
        <p className="muted">{error}</p>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="glass" style={{ padding: 24 }}>
        <p className="muted" style={{ margin: 0 }}>题库加载中…</p>
      </div>
    );
  }

  if (phase === 'idle') {
    return (
      <div className="stack" style={{ gap: 16 }}>
        <div className="glass" style={{ padding: 22 }}>
          <div className="section-head" style={{ marginBottom: 14 }}>
            <div>
              <span className="eyebrow">考试</span>
              <h3 style={{ margin: '8px 0 0' }}>从 {payload.counts.questions.toLocaleString()} 道题里抽一套</h3>
            </div>
            <span className="pill">60% 及格</span>
          </div>
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <div className="field" style={{ minWidth: 150, flex: 1 }}>
              <label htmlFor="scope">范围</label>
              <select id="scope" className="select" value={scope} onChange={(event) => setScope(event.target.value as Scope)}>
                <option value="all">全部（{payload.counts.questions.toLocaleString()}）</option>
                <option value="term">术语题（{payload.counts.termQuestions.toLocaleString()}）</option>
                <option value="section">章节题（{payload.counts.sectionQuestions.toLocaleString()}）</option>
              </select>
            </div>
            {scope === 'section' ? (
              <div className="field" style={{ minWidth: 190, flex: 1.2 }}>
                <label htmlFor="chapter">章节</label>
                <select id="chapter" className="select" value={chapter} onChange={(event) => setChapter(event.target.value)}>
                  <option value="all">全部章节（{payload.counts.sectionQuestions.toLocaleString()}）</option>
                  {chapterOptions.map((item) => (
                    <option key={item.code} value={item.code}>{item.code} · {item.title}（{item.count}）</option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="field" style={{ minWidth: 150, flex: 1 }}>
              <label htmlFor="length">题量</label>
              <select id="length" className="select" value={length} onChange={(event) => setLength(Number(event.target.value))}>
                {[10, 20, 30, 50].map((value) => (
                  <option key={value} value={value}>{value} 题</option>
                ))}
              </select>
            </div>
            <button type="button" className="btn primary" onClick={start}>
              <Play size={15} /> 开始
            </button>
          </div>
          <p className="muted mt-2" style={{ marginBottom: 0, fontSize: 12 }}>
            题目覆盖术语和章节，答完立即评分，错题可以回到对应页面。
          </p>
        </div>

        {history.length ? (
          <div className="glass" style={{ padding: 22 }}>
            <div className="spread" style={{ marginBottom: 10 }}>
              <h3 style={{ margin: 0 }}>最近考试</h3>
              <button type="button" className="btn small ghost" onClick={() => setHistory(loadExamRecords())}>
                <RotateCcw size={13} /> 刷新
              </button>
            </div>
            <div className="stack" style={{ gap: 6 }}>
              {history.slice(0, 5).map((item) => (
                <div key={item.id} className="chapter-row" style={{ gridTemplateColumns: '1fr auto auto' }}>
                  <span>
                    <strong>{item.name}</strong>
                    <span className="sub">{new Date(item.finishedAt).toLocaleString('zh-CN')}</span>
                  </span>
                  <span className="pill">{item.score}/{item.total}</span>
                  <span className="pill" style={{ color: item.passed ? 'var(--success)' : 'var(--danger)' }}>
                    {item.percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (phase === 'finished' && record) {
    const wrongQuestions = questions.filter((question) => record.wrongQuestionIds.includes(question.id));
    return (
      <div className="stack" style={{ gap: 16 }}>
        <div className="glass" style={{ padding: 24 }}>
          <div className="spread">
            <div>
              <span className="eyebrow">成绩</span>
              <h3 style={{ margin: '8px 0' }}>{record.percent}% · {record.score}/{record.total}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {record.passed ? '通过' : '未通过'} · {record.durationSec} 秒 · {SCOPE_LABEL[record.scope]}
              </p>
            </div>
            <div className="row">
              <button type="button" className="btn small" onClick={reset}>再考一次</button>
            </div>
          </div>
          <div className="progress mt-3">
            <i style={{ width: `${record.percent}%`, background: record.passed ? 'linear-gradient(90deg,#5eead4,#34d399)' : 'linear-gradient(90deg,#fb7185,#fbbf24)' }} />
          </div>
        </div>

        {record.byCategory.length ? (
          <div className="glass" style={{ padding: 22 }}>
            <h3 style={{ marginTop: 0 }}>分类表现</h3>
            <div className="stack" style={{ gap: 8 }}>
              {record.byCategory.map((item) => (
                <div key={item.key} className="row" style={{ gap: 12 }}>
                  <span style={{ minWidth: 120, fontSize: 13 }}>{item.name}</span>
                  <div className="progress" style={{ flex: 1 }}><i style={{ width: `${item.total ? (item.correct / item.total) * 100 : 0}%` }} /></div>
                  <span className="faint mono" style={{ fontSize: 11 }}>{item.correct}/{item.total}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {wrongQuestions.length ? (
          <div className="glass" style={{ padding: 22 }}>
            <h3 style={{ marginTop: 0 }}>错题 {wrongQuestions.length}</h3>
            <div className="stack" style={{ gap: 12 }}>
              {wrongQuestions.map((question) => (
                <div key={question.id} className="term-card">
                  <div className="row">
                    <span className="pill">{question.kind === 'term' ? '术语' : '章节'}</span>
                    <span className="pill">{question.categoryName}</span>
                  </div>
                  <h3 style={{ margin: '8px 0 4px' }}>{question.prompt}</h3>
                  <p><strong>正确：</strong>{question.options[question.answer]}</p>
                  <p className="muted"><strong>你选：</strong>{answers[question.id] !== undefined ? question.options[answers[question.id]] : '未答'}</p>
                  <p className="muted" style={{ marginBottom: 0 }}>{question.explanation}</p>
                  {question.source ? <Link href={question.source} className="pill accent mt-1">回到来源 <ChevronRight size={12} /></Link> : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const selected = answers[question.id];
  const progressPercent = Math.round(((index + 1) / questions.length) * 100);

  return (
    <div className="glass" style={{ padding: 24 }}>
      <div className="spread" style={{ marginBottom: 10 }}>
        <div className="row">
          <span className="pill accent">第 {index + 1}/{questions.length} 题</span>
          <span className="pill">{question.categoryName}</span>
        </div>
        <span className="faint mono" style={{ fontSize: 11 }}>{progressPercent}%</span>
      </div>
      <div className="progress" style={{ marginBottom: 18 }}>
        <i style={{ width: `${progressPercent}%` }} />
      </div>
      <h3 style={{ marginTop: 0, fontSize: 20 }}>{question.prompt}</h3>
      <div className="stack" style={{ gap: 8 }}>
        {question.options.map((option, optionIndex) => (
          <button
            key={optionIndex}
            type="button"
            className={`chapter-row ${selected === optionIndex ? 'active' : ''}`}
            style={{
              gridTemplateColumns: '36px 1fr',
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: selected === optionIndex ? 'rgba(94,234,212,0.4)' : undefined,
              background: selected === optionIndex ? 'rgba(94,234,212,0.08)' : undefined,
            }}
            onClick={() => choose(optionIndex)}
          >
            <span className="chapter-code">{String.fromCharCode(65 + optionIndex)}</span>
            <span>{option}</span>
          </button>
        ))}
      </div>
      <div className="row mt-3" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="btn small ghost" onClick={prev} disabled={index === 0}>上一题</button>
        {index < questions.length - 1 ? (
          <button type="button" className="btn small" onClick={next} disabled={selected === undefined}>
            下一题 <ChevronRight size={14} />
          </button>
        ) : (
          <button type="button" className="btn small primary" onClick={submit}>
            <CheckCircle2 size={14} /> 交卷
          </button>
        )}
      </div>
      {selected === undefined ? (
        <p className="muted mt-2" style={{ fontSize: 12 }}>先选一个答案，再进入下一题。</p>
      ) : null}
      <div className="row mt-2">
        <span className="pill"><XCircle size={12} /> 未答 {questions.length - Object.keys(answers).length}</span>
      </div>
    </div>
  );
}
