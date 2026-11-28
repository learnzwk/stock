type Candle = { t: string; o: number; h: number; l: number; c: number; v: number };

export default function ChartSummary({ data, id, className = '' }: { data: Candle[]; id: string; className?: string }) {
  if (!data.length) return null;
  const first = data[0];
  const last = data[data.length - 1];
  const change = first.c !== 0 ? ((last.c - first.c) / first.c) * 100 : null;
  return (
    <table className={`chart-summary ${className}`} id={id}>
      <thead>
        <tr>
          <th scope="col">区间</th>
          <th scope="col">开盘</th>
          <th scope="col">收盘</th>
          <th scope="col">最高</th>
          <th scope="col">最低</th>
          <th scope="col">区间涨跌</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            {first.t} → {last.t}
          </td>
          <td>{first.o.toFixed(2)}</td>
          <td>{last.c.toFixed(2)}</td>
          <td>{Math.max(...data.map((d) => d.h)).toFixed(2)}</td>
          <td>{Math.min(...data.map((d) => d.l)).toFixed(2)}</td>
          <td className={change === null ? '' : change >= 0 ? 'is-up' : 'is-down'}>
            {change === null ? '—' : `${change >= 0 ? '+' : ''}${change.toFixed(2)}%`}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
