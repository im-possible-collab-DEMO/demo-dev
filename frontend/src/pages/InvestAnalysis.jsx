// src/pages/InvestAnalysis.jsx
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import PagerNav from '../components/common/PagerNav';
import DonutChart from '../components/common/DonutChart';
import InvestmentLineChart from '../components/InvestmentLineChart';
import { formatMonth, shiftMonth, thisMonth } from '../data/dates';
import { getInvesting, getInvestingTrend, getSpending } from '../data/stats';
import { useVillage } from '../data/village';
import './InvestAnalysis.css';

// 기록에서 계산한 한눈 요약 (자세한 해석은 단디에게 물어보기로 연결)
function describe(investing, spendingGap) {
  const owned = investing.categories.filter((c) => c.invested).sort((a, b) => b.invested - a.invested);
  if (!owned.length) return '아직 투자 기록이 없어요.\n기록을 추가하면 자산 비중을 분석해 드려요.';
  const [top] = owned;
  return [
    `${owned.length}가지 자산에 나누어 투자하고 있고,\n${top.label} 비중이 ${top.percent}%로 가장 커요.`,
    top.percent >= 50 ? '한 곳에 절반 넘게 모여 있으니 분산을 살펴보세요.' : '',
    spendingGap > 0 ? `소비는 전달보다 ${spendingGap.toLocaleString()}원 적어요.` : '',
  ]
    .filter(Boolean)
    .join('\n');
}

const toChange = (now, before) => (before ? Math.round(((now - before) / before) * 1000) / 10 : null);

function InvestAnalysis() {
  const navigate = useNavigate();
  const village = useVillage();
  const [month, setMonth] = useState(thisMonth);
  const isNow = month === thisMonth();

  const { investing, trend, valuations, comment } = useMemo(() => {
    const [now, before, older] = [0, -1, -2].map((step) => getInvesting(village, shiftMonth(month, step)));
    const gap = getSpending(village, shiftMonth(month, -1)).total - getSpending(village, month).total;
    return {
      investing: now,
      trend: getInvestingTrend(village, month),
      comment: describe(now, gap),
      valuations: [
        { value: now.value, change: toChange(now.value, before.value), current: true },
        { value: before.value, change: toChange(before.value, older.value) },
      ],
    };
  }, [village, month]);
  const labels = isNow ? ['이번 달 평가금액', '지난 달 평가금액'] : [`${formatMonth(month)} 평가금액`, '그 전 달 평가금액'];

  return (
    <div className="page">
      <TopBar title="분석" homePath="/invest" />
      <PagerNav
        label={formatMonth(month)}
        onPrev={() => setMonth(shiftMonth(month, -1))}
        onNext={() => setMonth(shiftMonth(month, 1))}
        nextDisabled={isNow}
      />

      <div className="card ia-comment">
        <h2>한눈에 분석</h2>
        <p>{comment}</p>
        <button
          onClick={() => navigate(`/dandi?mode=invest&ask=${encodeURIComponent('내 투자 비중을 자세히 분석해 줘')}`)}
        >
          AI 단디에게 자세히 물어보기 ›
        </button>
      </div>

      <DonutChart data={investing.categories} title="자산 비중" />

      <div className="card ia-profit">
        <h2>평가금액 변화</h2>
        <InvestmentLineChart {...trend} labels={labels} />
        <div className="ia-valuations">
          {valuations.map((v, i) => (
            <div key={labels[i]} className="ia-valuation">
              <span>{labels[i]}</span>
              <span className={`ia-change ${v.change < 0 ? 'ia-change-down' : ''}`}>
                {v.change === null ? '' : `${v.change >= 0 ? '▲' : '▼'} ${Math.abs(v.change)}%`}
              </span>
              <span className={`ia-value ${v.current ? 'ia-value-current' : ''}`}>
                {v.value.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      <BottomNav active="analysis" mode="invest" />
    </div>
  );
}

export default InvestAnalysis;
