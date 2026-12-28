// 이번 달 / 지난 달 비교 선 그래프 (라이브러리 없이 SVG로 직접 그림)
// current, previous: [{ day, value }] (value 단위: 만원)
import { useState } from 'react';
import './TrendChart.css';

const WIDTH = 330;
const HEIGHT = 150;
const PAD = { top: 10, right: 12, bottom: 18, left: 38 };

// 값의 범위에 맞춰 보기 좋은 간격(1, 2, 5 × 10ⁿ)으로 눈금을 만듦
function createTicks(values, zoomToData) {
  const max = Math.max(...values, 1);
  const min = zoomToData ? Math.min(...values) : 0;
  const rough = Math.max((max - min) / 5, max / 50, 0.2);
  const unit = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].find((n) => n * unit >= rough) * unit;
  const first = Math.floor(min / step);
  const count = Math.ceil(max / step) - first;
  return Array.from({ length: count + 1 }, (_, i) => Math.round((first + i) * step * 10) / 10);
}

// zoomToData: 세로축을 0부터가 아니라 값이 있는 범위에서 시작
function TrendChart({ current, previous, currentLabel, previousLabel, zoomToData = false }) {
  const [hoverDay, setHoverDay] = useState(null);

  const lastDay = Math.max(current.length, previous.length, 28);
  const xTicks = [1, 5, 10, 15, 20, 25, lastDay];
  const firstDay = 1;
  const yTicks = createTicks([...current, ...previous].map((d) => d.value), zoomToData);
  const minY = yTicks[0];
  const maxY = yTicks[yTicks.length - 1];

  const x = (day) =>
    PAD.left + ((day - firstDay) / (lastDay - firstDay)) * (WIDTH - PAD.left - PAD.right);
  const y = (value) => HEIGHT - PAD.bottom - ((value - minY) / (maxY - minY)) * (HEIGHT - PAD.top - PAD.bottom);
  const toPoints = (data) => data.map((d) => `${x(d.day)},${y(d.value)}`).join(' ');

  const last = current[current.length - 1];

  // 손가락/마우스와 가장 가까운 날짜의 값을 범례에 표시
  const handlePointer = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * WIDTH;
    const nearest = (current.length > previous.length ? current : previous).reduce((a, b) =>
      Math.abs(x(b.day) - px) < Math.abs(x(a.day) - px) ? b : a
    );
    setHoverDay(nearest.day);
  };

  const describe = (label, data) => {
    const value = data.find((d) => d.day === hoverDay)?.value;
    return value == null ? label : `${label} ${value.toLocaleString()}만`;
  };

  return (
    <div className="trend-chart">
      <div className="trend-legend">
        <span className="trend-legend-current">{describe(currentLabel, current)}</span>
        <span className="trend-legend-previous">{describe(previousLabel, previous)}</span>
        {hoverDay != null && <span className="trend-legend-day">{hoverDay}일</span>}
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={`${currentLabel}, ${previousLabel} 비교 그래프`}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        onPointerLeave={() => setHoverDay(null)}
      >
        {yTicks.map((tick) => (
          <g key={tick}>
            <line className="trend-grid" x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} />
            <text x={PAD.left - 5} y={y(tick) + 2.5} textAnchor="end">
              {tick.toLocaleString()}만
            </text>
          </g>
        ))}
        {xTicks.map((day) => (
          <text key={day} x={x(day)} y={HEIGHT - 4} textAnchor="middle">
            {day}일
          </text>
        ))}
        {hoverDay != null && (
          <line className="trend-cursor" x1={x(hoverDay)} x2={x(hoverDay)} y1={PAD.top} y2={HEIGHT - PAD.bottom} />
        )}
        <polyline className="trend-previous" points={toPoints(previous)} />
        <polyline className="trend-current" points={toPoints(current)} />
        <circle className="trend-dot" cx={x(last.day)} cy={y(last.value)} r="4" />
      </svg>
    </div>
  );
}

export default TrendChart;
