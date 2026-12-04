import type { Metadata } from 'next';
import Link from '@/components/ui/Link';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { totals } from '@/lib/curriculum';
import { glossaryCount } from '@/lib/glossary';
import { quizCounts } from '@/lib/quiz';
import { PRACTICE_COUNTS } from '@/lib/practice';

export const metadata: Metadata = {
  title: '关于课程',
  description: '股票六阶成长体系的课程结构、学习方式和内容规模。',
};

const scale = [
  ['学院', '10 个'],
  ['章', '100 章'],
  ['节', '1,000 节'],
  ['目标学时', `${Math.round(totals.minutes / 60)} 小时`],
  ['术语与概念', `${glossaryCount} 条`],
  ['题库', `${quizCounts.questions.toLocaleString()} 道`],
  ['阶段', '6 阶'],
  ['实验室', `${PRACTICE_COUNTS.labs} 个`],
  ['重点实验室', `${PRACTICE_COUNTS.customLabs} 个`],
  ['案例库', `${PRACTICE_COUNTS.cases} 个`],
  ['计算器', '4 个'],
];

export default function AboutPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '关于课程' }]} />
        <span className="eyebrow">关于课程</span>
        <h1 className="display">一套可以按顺序学完的股票课程</h1>
        <p className="lead">
          股票六阶把股票研究拆成 10 个学院、100 章、1,000 节。每一节有明确任务和正文，每章有章末题库；节级自动检查尚未上线。你可以从 S1 走完，也可以按学院或主题查。
        </p>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <span className="eyebrow">课程规模</span>
          <h2 style={{ margin: '10px 0 14px' }}>一眼看清这套课有多大</h2>
          <div className="prose">
            <table>
              <tbody>
                {scale.map(([label, value]) => (
                  <tr key={label}>
                    <th style={{ width: '35%' }}>{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="card-grid">
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">课程目录</span>
            <h3 style={{ margin: '8px 0' }}>1,000 节已经排好</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              每章 10 节，从提问、概念、机制、口径，到算账、练习、案例、决策和复盘。章节顺序和前置关系已经固定。
            </p>
            <div className="row"><span className="pill">100 章</span><span className="pill">1,000 节</span></div>
          </div>
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">课程正文</span>
            <h3 style={{ margin: '8px 0' }}>每节都能直接读</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              1,000 节按“前测、概念、机制、公式/口径、示范算账、引导练习、独立练习、案例、决策、证据”展开。每节都有正文和下一步提示；练习节带检查点，不再只给目录。
            </p>
            <div className="row"><span className="pill">1,000 节正文</span><span className="pill">每节 15–25 分钟</span></div>
          </div>
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">实验室与案例</span>
            <h3 style={{ margin: '8px 0' }}>每章都有一次动手</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              {PRACTICE_COUNTS.labs} 个章节实验室把概念变成取数、计算、反证和多项交付，其中 {PRACTICE_COUNTS.customLabs} 个重点实验室已完成二轮定制；{PRACTICE_COUNTS.cases - PRACTICE_COUNTS.realCases} 个教学情景按正例、反例、失败链条各 {(PRACTICE_COUNTS.cases - PRACTICE_COUNTS.realCases) / 3} 个展开，另有 {PRACTICE_COUNTS.realCases} 个公开事件附监管或交易所来源。
            </p>
            <div className="row"><span className="pill">{PRACTICE_COUNTS.labs} 个实验室</span><span className="pill">{PRACTICE_COUNTS.customLabs} 个重点</span><span className="pill">{PRACTICE_COUNTS.cases} 个案例</span><span className="pill">{PRACTICE_COUNTS.sourcedCases} 个有来源</span></div>
          </div>
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">工具</span>
            <h3 style={{ margin: '8px 0' }}>能算、能查、能考</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              术语库按 10 个课程学院分类；题库覆盖术语和章节；四个计算器处理仓位、成本、复利和期望值。学习进度保存在本机浏览器。
            </p>
            <div className="row"><span className="pill">{glossaryCount} 条术语/概念</span><span className="pill">{quizCounts.questions} 题</span></div>
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 24 }}>
          <span className="eyebrow">课程规则</span>
          <h2 style={{ margin: '10px 0' }}>四条规则</h2>
          <div className="prose">
            <ol>
              <li><strong>每章十节。</strong>前测、概念、机制、公式/口径、示范算账、引导练习、独立练习、案例、决策、证据，每一环都要走；没有公式的章不强行套公式。</li>
              <li><strong>高阶内容在低阶有铺垫。</strong>会计、债券、衍生品、宏观不会等到最后才突然出现。</li>
              <li><strong>主路径清楚。</strong>阶段 → 学院 → 章 → 节；阶段页和学院页只是同一批章节的不同入口，阅读页始终指向上一节、下一节和所属章节。</li>
              <li><strong>验收分层。</strong>每章有章末题库；节级自动检查尚未上线。学完一节仍要能用自己的话解释、写清口径，并说出什么情况下会错。</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="card-grid">
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">零基础</span>
            <h3 style={{ margin: '8px 0' }}>从 S1 开始</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              先认识市场、产品、规则和财报。学完 S1，再看 S2 的分析工具，不会一上来就被公式劝退。
            </p>
            <Link href="/stage/s1/" className="btn small primary">进入 S1</Link>
          </div>
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">有经验</span>
            <h3 style={{ margin: '8px 0' }}>从 S3 或 S4 切入</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              已经会看财报和图表，可以直接做公司分析；想搭系统，就从仓位、回测、执行和心理开始。
            </p>
            <div className="row">
              <Link href="/stage/s3/" className="btn small">S3</Link>
              <Link href="/stage/s4/" className="btn small">S4</Link>
            </div>
          </div>
          <div className="glass" style={{ padding: 22 }}>
            <span className="eyebrow">只想查</span>
            <h3 style={{ margin: '8px 0' }}>术语库和导图</h3>
            <p className="muted" style={{ fontSize: 13 }}>
              遇到不熟的词，去术语库；不知道自己在哪，打开导图。两个入口都不要求按顺序学。
            </p>
            <div className="row">
              <Link href="/glossary/" className="btn small">术语库</Link>
              <Link href="/mindmap/" className="btn small">导图</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
