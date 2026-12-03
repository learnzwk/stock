import type { ReactNode } from 'react';

export function Callout({
  type = 'note',
  title,
  children,
}: {
  type?: 'note' | 'warn' | 'danger';
  title?: string;
  children: ReactNode;
}) {
  const labels = { note: '提示', warn: '注意', danger: '风险' };
  return (
    <div className={`callout ${type}`}>
      <span className="callout-title">{title ?? labels[type]}</span>
      {children}
    </div>
  );
}

export function Formula({ children }: { children: ReactNode }) {
  return <div className="formula">{children}</div>;
}

export function Checklist({ children }: { children: ReactNode }) {
  return <div className="checklist">{children}</div>;
}

export function KeyValue({ items }: { items: Array<{ k: string; v: ReactNode }> }) {
  return (
    <table>
      <tbody>
        {items.map((item) => (
          <tr key={item.k}>
            <th>{item.k}</th>
            <td>{item.v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export const mdxComponents = {
  Callout,
  Formula,
  Checklist,
  KeyValue,
};
