// 도넛 차트 + 범례. data: [{ label, percent, color }]
import './DonutChart.css';

function buildGradient(data) {
  // 비율 합계가 100이 아니어도 원이 꽉 차도록 합계 기준으로 계산
  if (!data.length) return '#e3e9ef';
  const total = data.reduce((sum, d) => sum + d.percent, 0);
  let acc = 0;
  const stops = data.map(({ color, percent }) => {
    const start = (acc / total) * 100;
    acc += percent;
    return `${color} ${start}% ${(acc / total) * 100}%`;
  });
  return `conic-gradient(${stops.join(', ')})`;
}

function DonutChart({ data: all, title }) {
  const data = all.filter((d) => d.percent > 0);
  return (
    <div className="card donut-card">
      <div className="donut" style={{ background: buildGradient(data) }}>
        <div className="donut-center">{title}</div>
      </div>
      <ul className="donut-legend">
        {!data.length && <li>아직 기록이 없어요</li>}
        {data.map((d) => (
          <li key={d.label}>
            <i style={{ background: d.color }} />
            {d.label} <b>{d.percent}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default DonutChart;
