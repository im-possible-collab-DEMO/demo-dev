// src/pages/Report.jsx
import { useMemo, useState } from 'react';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import PagerNav from '../components/common/PagerNav';
import DonutChart from '../components/common/DonutChart';
import ExpenseLineChart from '../components/ExpenseLineChart';
import { formatMonth, shiftMonth, thisMonth } from '../data/dates';
import { getSpending, getSpendingTrend } from '../data/stats';
import { useVillage } from '../data/village';
import './Report.css';

function Report() {
  const village = useVillage();
  const [month, setMonth] = useState(thisMonth);
  const spending = useMemo(() => getSpending(village, month), [village, month]);
  const before = useMemo(() => getSpending(village, shiftMonth(month, -1)), [village, month]);
  const trend = useMemo(() => getSpendingTrend(village, month), [village, month]);
  const isNow = month === thisMonth();
  const labels = isNow ? ['이번 달 지출', '지난 달 지출'] : [`${formatMonth(month)} 지출`, '그 전 달 지출'];

  const summary = [
    { label: `${formatMonth(month)} 총지출`, value: spending.total },
    { label: `${formatMonth(month)} ${spending.remaining < 0 ? '예산 초과' : '잔여 예산'}`, value: Math.abs(spending.remaining) },
  ];

  return (
    <div className="page">
      <TopBar title="분석" />
      <PagerNav
        label={formatMonth(month)}
        onPrev={() => setMonth(shiftMonth(month, -1))}
        onNext={() => setMonth(shiftMonth(month, 1))}
        nextDisabled={isNow}
      />

      <div className="report-summary">
        {summary.map(({ label, value }) => (
          <div key={label} className="card report-summary-box">
            <p className="report-summary-label">{label}</p>
            <p className="report-summary-value">
              {value.toLocaleString()} <span>원</span>
            </p>
          </div>
        ))}
      </div>

      <DonutChart data={spending.categories} title={'카테고리별\n지출 비율'} />

      <div className="card speed-card">
        <h2 className="speed-title">지출 속도</h2>
        <ExpenseLineChart {...trend} labels={labels} />
        <dl className="speed-compare">
          <div>
            <dt>{labels[0]}</dt>
            <dd className="speed-current">{spending.total.toLocaleString()}원</dd>
          </div>
          <div>
            <dt>{labels[1]}</dt>
            <dd>{before.total.toLocaleString()}원</dd>
          </div>
        </dl>
      </div>

      <BottomNav active="analysis" />
    </div>
  );
}

export default Report;
