import Link from '@/components/ui/Link';
import { ArrowRight, Compass, Network, Sparkles } from 'lucide-react';
import { StageRail } from '@/components/curriculum/StageRail';
import { StageCard } from '@/components/curriculum/StageCard';
import { CollegeCard } from '@/components/curriculum/CollegeCard';
import { STAGES, allColleges, totals } from '@/lib/curriculum';

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">股票学习路径</span>
            <h1 className="display">
              从看见市场
              <br />
              到<span className="grad">实战整合</span>
            </h1>
            <p className="hero-lead">
              从市场规则、财务数学、会计与估值，到交易系统、衍生品和量化整合。
              <strong>10 个学院、100 章、1,000 节</strong>，每一章都按同一个顺序推进：先提出问题，再建立概念，有公式的章再算一遍，最后练一遍、复盘一遍。
            </p>
            <div className="hero-actions">
              <Link href="/learn/" className="btn primary">
                查看课程目录 <ArrowRight size={16} />
              </Link>
              <Link href="/mindmap/" className="btn">
                <Network size={16} /> 打开学习地图
              </Link>
              <Link href="/study/" className="btn ghost">
                学习中心
              </Link>
            </div>
          </div>
          <div className="hero-stats glass">
            <div className="hero-stat">
              <strong>{totals.colleges}</strong>
              <span>学院</span>
            </div>
            <div className="hero-stat">
              <strong>{totals.chapters}</strong>
              <span>章</span>
            </div>
            <div className="hero-stat">
              <strong>{totals.sections.toLocaleString()}</strong>
              <span>节</span>
            </div>
            <div className="hero-stat">
              <strong>{Math.round(totals.minutes / 60)}</strong>
              <span>目标学时</span>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        <StageRail />
      </div>

      <section className="section-block container">
        <div className="section-head">
          <div>
            <span className="eyebrow">六个阶段</span>
            <h2>六个阶段，六个明确的能力目标</h2>
            <p>S1 建立市场地图；S2 学会读财报和图表；S3 独立完成分析；S4 设计并回测系统；S5 进入专题；S6 用项目做整合。</p>
          </div>
          <Link href="/learn/" className="btn small">
            查看完整目录
          </Link>
        </div>
        <div className="card-grid">
          {STAGES.map((stage) => (
            <StageCard key={stage.no} stage={stage} />
          ))}
        </div>
      </section>

      <section className="section-block container">
        <div className="section-head">
          <div>
            <span className="eyebrow">十个学院</span>
            <h2>十个学院，覆盖股票研究的全部基础</h2>
            <p>市场、数学、会计、估值、技术、资金、固收、宏观、系统、量化。每个学院 10 章，按主题纵向排列；起点不同：市场与数学从 S1 起，系统从 S3 起，量化横跨 S1/S5/S6。</p>
          </div>
          <Link href="/learn/#colleges" className="btn small">
            按学院浏览
          </Link>
        </div>
        <div className="card-grid">
          {allColleges.map((college) => (
            <CollegeCard key={college.id} college={college} />
          ))}
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 28 }}>
          <div className="section-head">
            <div>
              <span className="eyebrow">每章十节</span>
              <h2>每章十节，按同一条路径走完</h2>
              <p>前四节建立理解，中间三节动手，最后三节检验。每节有明确任务，练习节附检查点。</p>
            </div>
          </div>
          <div className="arc">
            {[
              '前测与问题',
              '概念与定义',
              '机制与流程',
              '公式与口径',
              '示范算账',
              '引导练习',
              '独立练习',
              '案例与反例',
              '决策与工具',
              '证据与复盘',
            ].map((label, index) => (
              <div className="arc-step" key={label}>
                <span className="i">{String(index + 1).padStart(2, '0')}</span>
                <span className="r">{label}</span>
                <span className="m">{index < 4 ? '建立理解' : index < 7 ? '动手练习' : '检验结果'}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
          <div className="glass" style={{ padding: 28 }}>
            <span className="eyebrow">第一次来</span>
            <h2 style={{ margin: '12px 0' }}>从 S1 开始，先把地图铺开</h2>
            <p className="muted">
              S1 讲市场、产品、规则、财务数学、会计、公司、图表、资金、债券入门和研究入门。每节 15–25 分钟，先做前测，再往下学。学完能说清楚自己在交易什么、钱怎么流动、风险在哪里。
            </p>
            <div className="row mt-2">
              <Link href="/stage/s1/" className="btn small primary">
                进入 S1 <ArrowRight size={14} />
              </Link>
              <span className="pill">12 章 · 120 节</span>
            </div>
          </div>
          <div className="glass" style={{ padding: 28 }}>
            <span className="eyebrow">有基础</span>
            <h2 style={{ margin: '12px 0' }}>从分析或系统切入</h2>
            <p className="muted">
              做过交易、看得懂财报，可以直接从 S3 分析或 S4 系统开始。只想查词去术语库；准备考试去学习中心。课程不锁顺序，但每章仍建议按 10 节走完。
            </p>
            <div className="row mt-2">
              <Link href="/stage/s3/" className="btn small">
                进入 S3
              </Link>
              <Link href="/stage/s4/" className="btn small">
                进入 S4
              </Link>
              <Link href="/glossary/" className="btn small ghost">
                查术语
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block container">
        <div className="glass" style={{ padding: 32, textAlign: 'center' }}>
          <Compass size={28} style={{ color: 'var(--accent)' }} />
          <h2 style={{ margin: '12px 0 8px' }}>不知道从哪开始？</h2>
          <p className="muted" style={{ maxWidth: '58ch', margin: '0 auto 18px' }}>
            先看一眼六阶学习地图，找到自己现在的位置；再回到课程目录，从对应阶段的第一章开始。
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Link href="/mindmap/" className="btn primary">
              打开学习地图 <Sparkles size={16} />
            </Link>
            <Link href="/learn/" className="btn">
              浏览 100 章
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

