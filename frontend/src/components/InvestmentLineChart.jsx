import TrendChart from './common/TrendChart';

// current, previous: 날짜별 평가 금액 [{ day, value: 만원 }]
export default function InvestmentLineChart({ current, previous, labels }) {
  return (
    <TrendChart current={current} previous={previous} currentLabel={labels[0]} previousLabel={labels[1]} zoomToData />
  );
}
