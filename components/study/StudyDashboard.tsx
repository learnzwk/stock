'use client';

import Link from '@/components/ui/Link';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CalendarDays, Download, RotateCcw, Upload } from 'lucide-react';
import {
  loadExamRecords,
  loadPlan,
  loadStudyState,
  pageCompletion,
  studyExport,
  studyImport,
  studyReset,
  studyStreak,
  subscribePlatform,
  subscribeStudy,
  todayKey,
} from '@/lib/study-store';
import type { ExamRecord, StudyPlanConfig, StudyState } from '@/lib/study-types';
import type { StudyChapterView } from '@/lib/study-view';

const MINUTES_PER_SECTION = 19;

function daysUntil(value: string) {
  const parts = value.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return 0;
  const [year, month, day] = parts;
  const target = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((target.getTime() - today.getTime()) / 86400000));
}

interface StageView {
  no: number;
  name: string;
  color: string;
}

export function StudyDashboard({ chapters, stages }: { chapters: StudyChapterView[]; stages: StageView[] }) {
  const [state, setState] = useState<StudyState>({ version: 1, pages: {}, activeDays: [] });
  const [plan, setPlan] = useState<StudyPlanConfig | null>(null);
  const [history, setHistory] = useState<ExamRecord[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    setState(loadStudyState());
    setPlan(loadPlan());
    setHistory(loadExamRecords());
    const offStudy = subscribeStudy((next) => setState(next));
    const offPlatform = subscribePlatform(() => {
      setPlan(loadPlan());
      setHistory(loadExamRecords());
    });
    return () => {
      offStudy();
      offPlatform();
    };
  }, []);

  const allIds = useMemo(() => chapters.flatMap((chapter) => chapter.sections.map((section) => section.id)), [chapters]);
  const overall = pageCompletion(state, allIds);
  const streak = studyStreak(state);

  const lastLocation = useMemo(() => {
    if (!state.lastPage) return null;
    for (const chapter of chapters) {
      const section = chapter.sections.find((item) => item.id === state.lastPage);
      if (section) return { chapter, section };
    }
    return null;
  }, [chapters, state.lastPage]);

  const planDays = plan ? daysUntil(plan.targetDate) : 0;
  const remaining = overall.total - overall.done;
  const daysNeeded = plan && planDays > 0 ? Math.ceil(remaining / planDays) : 0;
  const dailyCapacity = plan ? Math.max(0, Math.floor(plan.dailyMinutes / MINUTES_PER_SECTION)) : 0;
  const perDay = plan ? Math.min(daysNeeded, dailyCapacity) : 0;
  const impossible = Boolean(plan && (planDays <= 0 ? remaining > 0 : daysNeeded > dailyCapacity));

  function exportData() {
    const text = studyExport(state);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `stock-study-${todayKey()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage('已导出学习数据。');
  }

  async function importData(file: File | undefined) {
    if (!file) return;
    try {
      const text = await file.text();
      const next = studyImport(text);
      setState(next);
      setPlan(loadPlan());
      setHistory(loadExamRecords());
      setMessage('已导入并合并学习数据。');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '导入失败');
    }
  }

  function resetData() {
    if (!window.confirm('确定清空本机学习进度、计划与考试记录？此操作不可撤销。')) return;
    const next = studyReset();
    setState(next);
    setPlan(null);
    setHistory([]);
    setMessage('已清空本机学习数据。');
  }

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="stat-grid">
        <div className="stat">
          <strong>{overall.percent}%</strong>
          <span>总进度 · {overall.done.toLocaleString()} / {overall.total.toLocaleString()}</span>
        </div>
        <div className="stat">
          <strong>{streak}</strong>
          <span>连续学习天数</span>
        </div>
        <div className="stat">
          <strong>{Object.keys(state.pages).length}</strong>
          <span>已接触节</span>
        </div>
        <div className="stat">
          <strong>{plan ? planDays : '—'}</strong>
          <span>{plan ? `计划剩余天数 · 每日 ${plan.dailyMinutes} 分钟` : '未设置计划'}</span>
        </div>
      </div>

      <div className="glass" style={{ padding: 22 }}>
        <div className="spread" style={{ marginBottom: 10 }}>
          <div>
            <span className="eyebrow">接着学</span>
            <h3 style={{ margin: '8px 0 4px' }}>继续上次</h3>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              {lastLocation ? `${lastLocation.chapter.title} · ${lastLocation.section.roleLabel}` : '还没有学习记录，从 S1 第一节开始。'}
            </p>
          </div>
          {lastLocation ? (
            <Link href={`/learn/s${lastLocation.chapter.stage}/${lastLocation.chapter.slug}/${lastLocation.section.slug}/`} className="btn small primary">
              继续 <ArrowRight size={14} />
            </Link>
          ) : (
            <Link href="/learn/s1/market-ecosystem-map/pre-test/" className="btn small primary">
              开始 <ArrowRight size={14} />
            </Link>
          )}
        </div>
        <div className="progress">
          <i style={{ width: `${overall.percent}%` }} />
        </div>
      </div>

      <div className="glass" style={{ padding: 22 }}>
        <div className="section-head" style={{ marginBottom: 12 }}>
          <div>
            <span className="eyebrow">分阶段</span>
            <h3 style={{ margin: '8px 0 0' }}>六阶进度</h3>
          </div>
        </div>
        <div className="stack" style={{ gap: 10 }}>
          {stages.map((stage) => {
            const ids = chapters
              .filter((chapter) => chapter.stage === stage.no)
              .flatMap((chapter) => chapter.sections.map((section) => section.id));
            const progress = pageCompletion(state, ids);
            return (
              <div key={stage.no} className="row" style={{ gap: 12 }}>
                <span className="pill" style={{ color: stage.color, borderColor: `${stage.color}44`, minWidth: 56, justifyContent: 'center' }}>
                  S{stage.no}
                </span>
                <div style={{ flex: 1, minWidth: 120 }}>
                  <div className="spread" style={{ marginBottom: 4 }}>
                    <span style={{ fontSize: 13 }}>{stage.name}</span>
                    <span className="faint mono" style={{ fontSize: 11 }}>{progress.done}/{progress.total}</span>
                  </div>
                  <div className="progress">
                    <i style={{ width: `${progress.percent}%`, background: `linear-gradient(90deg, ${stage.color}, ${stage.color}99)` }} />
                  </div>
                </div>
                <span className="faint mono" style={{ fontSize: 11, width: 42, textAlign: 'right' }}>{progress.percent}%</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="glass" style={{ padding: 22 }}>
        <div className="spread" style={{ marginBottom: 12 }}>
          <div>
            <span className="eyebrow">学习计划</span>
            <h3 style={{ margin: '8px 0 4px' }}>{plan ? `目标 ${plan.targetDate}` : '还没有学习计划'}</h3>
            <p className="muted" style={{ margin: 0, fontSize: 13 }}>
              {plan
                ? `每天 ${plan.dailyMinutes} 分钟，分钟容量约 ${dailyCapacity} 节；日期要求 ${daysNeeded} 节/天，计划取 ${perDay} 节/天。`
                : '设一个目标日期，系统会按剩余节数折算每日任务。'}
            </p>
            <p className="sub" style={{ margin: '6px 0 0', fontSize: 12 }}>本机已保存 {history.length} 次考试记录</p>
          </div>
          <Link href="/study/#plan" className="btn small">
            <CalendarDays size={14} /> 设置计划
          </Link>
        </div>
        {plan ? (
          <div className="row">
            <span className="pill">剩余 {planDays} 天</span>
            <span className="pill">每日 {plan.dailyMinutes} 分钟</span>
            <span className="pill">约 {perDay} 节/天</span>
          </div>
        ) : null}
        {impossible ? (
          <p className="pill mt-2" style={{ marginBottom: 0 }}>
            目标日期需要 {daysNeeded} 节/天，超过分钟容量 {dailyCapacity} 节/天；请提高每日分钟或推迟日期。
          </p>
        ) : null}
      </div>

      <div className="glass" style={{ padding: 22 }}>
        <div className="spread" style={{ marginBottom: 10 }}>
          <div>
            <span className="eyebrow">数据</span>
            <h3 style={{ margin: '8px 0 0' }}>学习数据</h3>
          </div>
          <div className="row">
            <button type="button" className="btn small" onClick={exportData}>
              <Download size={14} /> 导出
            </button>
            <label className="btn small" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> 导入
              <input type="file" accept="application/json" style={{ display: 'none' }} onChange={(event) => importData(event.target.files?.[0])} />
            </label>
            <button type="button" className="btn small ghost" onClick={resetData}>
              <RotateCcw size={14} /> 清空
            </button>
          </div>
        </div>
        <p className="muted" style={{ margin: 0, fontSize: 12 }}>
          数据保存在本机浏览器，不会上传；换设备时用导出/导入带走。
        </p>
        {message ? <p className="pill accent mt-2">{message}</p> : null}
      </div>
    </div>
  );
}
