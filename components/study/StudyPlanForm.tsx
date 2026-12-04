'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Save } from 'lucide-react';
import { loadPlan, loadStudyState, savePlan, subscribePlatform, subscribeStudy, todayKey } from '@/lib/study-store';
import type { StudyPlanConfig } from '@/lib/study-types';

const MINUTES_PER_SECTION = 19;

function localDate(value: Date) {
  return todayKey(value);
}

function defaultDate() {
  const date = new Date();
  date.setDate(date.getDate() + 90);
  return localDate(date);
}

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
    const offStudy = subscribeStudy(syncDone);
    const offPlatform = subscribePlatform(() => {
      const next = loadPlan();
      setPlan(next);
      if (next) {
        setTargetDate(next.targetDate);
        setDailyMinutes(next.dailyMinutes);
      }
    });
    return () => {
      offStudy();
      offPlatform();
    };
  }, [sectionIds]);

  const totalSections = sectionIds.length;

  const days = daysUntil(targetDate);
  const remaining = Math.max(0, totalSections - doneSections);
  const daysNeeded = days > 0 ? Math.ceil(remaining / days) : 0;
  const dailyCapacity = Math.max(0, Math.floor(dailyMinutes / MINUTES_PER_SECTION));
  const perDay = Math.min(daysNeeded, dailyCapacity);
  const impossible = remaining > 0 && (dailyCapacity <= 0 || daysNeeded > dailyCapacity);

  function submit() {
    if (days <= 0) {
      setMessage('目标日期必须晚于今天，否则无法排出每日节数。');
      return;
    }
    if (impossible) {
      setMessage('按当前日期和每日时间排不下：请把目标日期后移，或增加每日分钟数。');
      return;
    }
    try {
      const saved = savePlan({
        version: 1,
        targetDate,
        dailyMinutes,
        createdAt: Date.now(),
      });
      setPlan(saved);
      setMessage(`计划已保存：${targetDate} 前完成，每日 ${perDay} 节（按 ${dailyMinutes} 分钟容量）。`);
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
        <span className="pill">每日 {perDay} 节</span>
        <span className="pill">分钟容量约 {dailyCapacity} 节/天</span>
      </div>
      {impossible ? <p className="pill mt-2">目标日期需要 {daysNeeded} 节/天，超过当前分钟容量 {dailyCapacity} 节/天；请提高每日分钟或推迟日期。</p> : null}
      {message ? <p className="pill accent mt-2">{message}</p> : null}
      <p className="muted mt-2" style={{ marginBottom: 0, fontSize: 12 }}>
        计划只是排期，不是门禁；没完成不会锁内容。按全站平均 19 分钟/节估算；目标日期所需节奏超过分钟容量时，会提示加时或改期。
      </p>
    </div>
  );
}
