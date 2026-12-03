'use client';

import { useEffect, useState } from 'react';
import { Check, Circle, RotateCcw } from 'lucide-react';
import { loadStudyState, subscribeStudy, updateStudyPage } from '@/lib/study-store';
import type { PageRecord } from '@/lib/study-types';

export function SectionProgress({ sectionId }: { sectionId: string }) {
  const [record, setRecord] = useState<PageRecord | null>(null);

  useEffect(() => {
    const sync = () => setRecord(loadStudyState().pages[sectionId] ?? null);
    sync();
    const unsubscribe = subscribeStudy(sync);
    if (!loadStudyState().pages[sectionId]) {
      updateStudyPage(sectionId, { status: 'learning' });
    }
    return unsubscribe;
  }, [sectionId]);

  const status = record?.status ?? 'none';
  const done = status === 'done';

  return (
    <div className="row" style={{ gap: 8 }}>
      <button
        type="button"
        className={`btn small ${done ? 'primary' : ''}`}
        onClick={() => updateStudyPage(sectionId, { status: done ? 'learning' : 'done' })}
      >
        {done ? <Check size={15} /> : <Circle size={15} />}
        {done ? '已掌握' : '标记完成'}
      </button>
      {done ? (
        <button
          type="button"
          className="btn small ghost"
          onClick={() => updateStudyPage(sectionId, { status: 'review' })}
        >
          <RotateCcw size={14} /> 加入复习
        </button>
      ) : null}
      <span className="pill">{status === 'done' ? '完成' : status === 'review' ? '待复习' : status === 'learning' ? '学习中' : '未开始'}</span>
    </div>
  );
}
