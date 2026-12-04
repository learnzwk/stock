import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CalculatorSuite } from '@/components/tools/CalculatorSuite';

export const metadata: Metadata = {
  title: '工具',
  description: '仓位、成本、复利、期望值四个计算器。',
};

export default function ToolsPage() {
  return (
    <>
      <section className="page-head container">
        <Breadcrumbs items={[{ label: '首页', href: '/' }, { label: '工具' }]} />
        <span className="eyebrow">工具</span>
        <h1 className="display">先把账算清楚，再谈判断</h1>
        <p className="lead">
          四个最小工具：仓位、成本、复利、期望值。每个都只做一件事，结果可以手算复核。
        </p>
      </section>
      <section className="container" style={{ paddingBottom: 60 }}>
        <CalculatorSuite />
        <div className="glass mt-3" style={{ padding: 20 }}>
          <p className="muted" style={{ margin: 0, fontSize: 12 }}>
            计算器只做教学估算，不构成投资建议；实际交易以券商/交易所规则为准。
          </p>
        </div>
      </section>
    </>
  );
}
