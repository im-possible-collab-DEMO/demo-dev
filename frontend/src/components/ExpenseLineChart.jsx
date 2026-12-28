import TrendChart from './common/TrendChart';

// current, previous: 하루하루 쌓인 지출 [{ day, value: 만원 }]
export default function ExpenseLineChart({ current, previous, labels }) {
  return <TrendChart current={current} previous={previous} currentLabel={labels[0]} previousLabel={labels[1]} />;
}
