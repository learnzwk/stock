import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StudyDashboard } from '@/components/study/StudyDashboard';
import { StudyPlanForm } from '@/components/study/StudyPlanForm';
import { ExamCenter } from '@/components/study/ExamCenter';
import { buildStudyChapters } from '@/lib/study-view';
import { STAGES, totals } from '@/lib/curriculum';
import { quizCounts } from '@/lib/quiz';

export const metadata: Metadata = {
  title: '学习中心',
  description: '学习进度、学习计划、考试与数据导入导出。',
};

export default function StudyPage() {
  const chapters = buildStudyChapters();
  const sectionIds = chapters.flatMap((chapter) => chapter.sections.map((section) => section.id));

  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '学习中心' }]} />
        <span className="eyebrow">学习中心</span>
        <h1 className="display">进度、计划、考试，放在一页</h1>
        <p className="lead">
          本机浏览器记录你的学习状态；进度按节计算，计划按目标日期折算，考试从 {quizCounts.questions.toLocaleString()} 道题里抽一套。
        </p>
        <div className="row mt-3">
          <span className="pill accent">{totals.sections.toLocaleString()} 节</span>
          <span className="pill">{quizCounts.questions.toLocaleString()} 题</span>
          <span className="pill">本机保存</span>
        </div>
      </section>

      <section className="container section-block">
        <StudyDashboard
          chapters={chapters}
          stages={STAGES.map((stage) => ({ no: stage.no, name: stage.name, color: stage.color }))}
        />
      </section>

      <section className="container section-block">
        <div className="section-head">
          <div>
            <span className="eyebrow">学习计划</span>
            <h2>把剩余节数摊到日历上</h2>
            <p>计划不是门禁，只是排期；不完成也不会锁下一节。</p>
          </div>
        </div>
        <StudyPlanForm sectionIds={sectionIds} />
      </section>

      <section className="container section-block" id="exam">
        <div className="section-head">
          <div>
            <span className="eyebrow">题库</span>
            <h2>先按范围练，再按章巩固</h2>
            <p>题库覆盖术语与章节两类；100 章均有章末题，节级自动检查尚未上线。</p>
          </div>
        </div>
        <ExamCenter />
      </section>
    </>
  );
}
