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
    return subscribeStudy(sync);
  }, [sectionId]);

  const status = record?.status ?? 'none';
  const done = status === 'done';

  return (
    <div className="row" style={{ gap: 8 }}>
      {done ? (
        <span className="btn small primary" aria-label="已完成">
          <Check size={15} /> 已掌握
        </span>
      ) : (
        <button
          type="button"
          className="btn small"
          onClick={() => updateStudyPage(sectionId, { status: 'done' })}
        >
          <Circle size={15} /> 标记完成
        </button>
      )}
      {done ? (
        <button
          type="button"
          className="btn small ghost"
          onClick={() => updateStudyPage(sectionId, { status: 'review' })}
        >
          <RotateCcw size={14} /> 加入复习
        </button>
      ) : null}
      {done ? (
        <button
          type="button"
          className="btn small ghost"
          onClick={() => updateStudyPage(sectionId, { status: 'learning' })}
        >
          取消完成
        </button>
      ) : null}
      <span className="pill">{status === 'done' ? '完成' : status === 'review' ? '待复习' : status === 'learning' ? '学习中' : '未开始'}</span>
    </div>
  );
}
