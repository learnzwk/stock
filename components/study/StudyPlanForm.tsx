'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Save } from 'lucide-react';
import { loadPlan, loadStudyState, savePlan, subscribeStudy } from '@/lib/study-store';
import type { StudyPlanConfig } from '@/lib/study-types';

function defaultDate() {
  const date = new Date();
  date.setDate(date.getDate() + 90);
  return date.toISOString().slice(0, 10);
}

export function StudyPlanForm({ sectionIds }: { sectionIds: string[] }) {
  const [targetDate, setTargetDate] = useState(defaultDate());
  const [dailyMinutes, setDailyMinutes] = useState(30);
  const [message, setMessage] = useState('');
  const [plan, setPlan] = useState<StudyPlanConfig | null>(null);
  const [doneSections, setDoneSections] = useState(0);

  useEffect(() => {
    const saved = loadPlan();
    setPlan(saved);
    if (saved) {
      setTargetDate(saved.targetDate);
      setDailyMinutes(saved.dailyMinutes);
    }
    const syncDone = () => {
      const state = loadStudyState();
      setDoneSections(sectionIds.filter((id) => state.pages[id]?.status === 'done').length);
    };
    syncDone();
    return subscribeStudy(syncDone);
  }, [sectionIds]);

  const totalSections = sectionIds.length;

  const days = Math.max(0, Math.ceil((new Date(targetDate).getTime() - Date.now()) / 86400000));
  const remaining = Math.max(0, totalSections - doneSections);
  const perDay = days > 0 ? Math.ceil(remaining / days) : 0;
  const dailyCapacity = Math.max(1, Math.floor(dailyMinutes / 18));

  function submit() {
    try {
      const saved = savePlan({
        version: 1,
        targetDate,
        dailyMinutes,
        createdAt: Date.now(),
      });
      setPlan(saved);
      setMessage(`计划已保存：${targetDate} 前完成，约 ${perDay} 节/天。`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '保存失败');
    }
  }

  return (
    <div className="glass" style={{ padding: 22 }} id="plan">
      <div className="section-head" style={{ marginBottom: 14 }}>
        <div>
          <span className="eyebrow">学习计划</span>
          <h3 style={{ margin: '8px 0 0' }}>设置目标日期</h3>
        </div>
        {plan ? <span className="pill accent">已保存</span> : <span className="pill">未设置</span>}
      </div>

      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="field" style={{ minWidth: 180, flex: 1 }}>
          <label htmlFor="target-date">目标日期</label>
          <input
            id="target-date"
            className="input"
            type="date"
            value={targetDate}
            onChange={(event) => setTargetDate(event.target.value)}
          />
        </div>
        <div className="field" style={{ minWidth: 180, flex: 1 }}>
          <label htmlFor="daily-minutes">每日分钟</label>
          <select
            id="daily-minutes"
            className="select"
            value={dailyMinutes}
            onChange={(event) => setDailyMinutes(Number(event.target.value))}
          >
            {[15, 20, 30, 45, 60, 90, 120].map((value) => (
              <option key={value} value={value}>
                {value} 分钟
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn small primary" onClick={submit}>
          <Save size={14} /> 保存计划
        </button>
      </div>

      <div className="row mt-2">
        <span className="pill"><CalendarDays size={13} /> 剩余 {days} 天</span>
        <span className="pill">未完成 {remaining} 节</span>
        <span className="pill">约 {perDay} 节/天</span>
        <span className="pill">当前节奏约 {dailyCapacity} 节/天</span>
      </div>
      {message ? <p className="pill accent mt-2">{message}</p> : null}
      <p className="muted mt-2" style={{ marginBottom: 0, fontSize: 12 }}>
        计划只是排期，不是门禁；没完成不会锁内容。建议按 30 分钟/节估算，实际以章节标注时长为准。
      </p>
    </div>
  );
}
