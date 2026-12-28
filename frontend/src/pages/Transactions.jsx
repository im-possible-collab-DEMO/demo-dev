// src/pages/Transactions.jsx
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import CategoryIcon from '../components/common/CategoryIcon';
import { ChevronIcon } from '../components/common/Icons';
import PagerNav from '../components/common/PagerNav';
import RecordSheet from '../components/common/RecordSheet';
import { formatDay, formatMonth, monthOf, shiftMonth, thisMonth } from '../data/dates';
import { getSpending } from '../data/stats';
import { removeRecord, useVillage } from '../data/village';
import './Transactions.css';

// 같은 날짜의 거래를 한 카드로 묶음
function groupByDay(records) {
  const groups = [];
  records.forEach((r) => {
    const group = groups.find((g) => g.day === r.day);
    if (group) group.items.push(r);
    else groups.push({ day: r.day, items: [r] });
  });
  return groups;
}

const describe = (r) => {
  if (r.payment) return `결제: ${r.payment}`;
  return r.building ? `건물: ${r.building}` : '직접 기록';
};

function CategoryDetail({ category, onMove, onClose, onAdd }) {
  const handleRemove = (r) => {
    if (window.confirm(`'${r.memo}' ${r.amount.toLocaleString()}원 기록을 삭제할까요?`)) removeRecord('spend', r.id);
  };

  return (
    <>
      <PagerNav
        label={category.label}
        onPrev={() => onMove(-1)}
        onNext={() => onMove(1)}
        onLabelClick={onClose}
      />

      <div className="tx-total">
        <div className="tx-total-icon">
          <CategoryIcon category={category} />
        </div>
        <div className="tx-total-info">
          <p className="tx-total-label">총 지출</p>
          <p className="tx-total-value">{category.total.toLocaleString()} 원</p>
          <div className="bar-track">
            <div
              className="bar-fill"
              style={{ width: `${category.percent}%`, background: category.color }}
            />
          </div>
        </div>
      </div>

      <div className="tx-list">
        <button className="add-record tx-add" onClick={onAdd}>
          + {category.label} 기록 추가
        </button>
        {!category.records.length && <p className="empty-note">이 달에는 아직 기록이 없어요.</p>}
        {groupByDay(category.records).map((group) => (
          <div key={group.day} className="card tx-day">
            <p className="tx-date">{formatDay(group.day, { weekday: true })}</p>
            {group.items.map((r) => (
              <div key={r.id} className="tx-row">
                <div className="tx-info">
                  <p className="tx-merchant">{r.memo}</p>
                  <p className="tx-payment">{describe(r)}</p>
                </div>
                <p className="tx-amount">{r.amount.toLocaleString()}원</p>
                {!r.sample && (
                  <button className="record-remove" onClick={() => handleRemove(r)} aria-label={`${r.memo} 기록 삭제`}>
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </>
  );
}

function CategoryOverview({ spending, onMonth, onSelect, onAdd }) {
  const { month, total, remaining, budgetPercent, categories } = spending;
  return (
    <>
      <div className="card spend-summary">
        <div className="spend-summary-month">
          <button onClick={() => onMonth(-1)} aria-label="이전 달">
            <ChevronIcon size={15} direction="left" />
          </button>
          <p className="spend-summary-label">{formatMonth(month)} 달 지출</p>
          <button onClick={() => onMonth(1)} aria-label="다음 달" disabled={month === thisMonth()}>
            <ChevronIcon size={15} direction="right" />
          </button>
        </div>
        <p className="spend-summary-value">
          {total.toLocaleString()} <span>원</span>
        </p>
        <div className="bar-track">
          <div
            className="bar-fill"
            style={{ width: `${budgetPercent}%`, background: remaining < 0 ? 'var(--up)' : 'var(--blue)' }}
          />
        </div>
        <p className="spend-summary-remain">
          {remaining < 0
            ? `예산을 ${(-remaining).toLocaleString()}원 넘었어요`
            : `남은 예산 ${remaining.toLocaleString()}원`}
        </p>
      </div>

      <button className="add-record" onClick={onAdd}>
        + 소비 기록 추가
      </button>

      <p className="category-title">카테고리별 지출</p>
      <div className="category-list">
        {categories
          .filter((cat) => cat.key !== 'etc' || cat.total > 0)
          .map((cat) => (
            <button key={cat.key} className="card category-item" onClick={() => onSelect(cat.key)}>
              <span className="category-icon">
                <CategoryIcon category={cat} />
              </span>
              <span className="category-info">
                <span className="category-row">
                  <span>{cat.label}</span>
                  <span className="category-percent">{cat.percent}%</span>
                </span>
                <span className="bar-track">
                  <span
                    className="bar-fill"
                    style={{ width: `${cat.percent}%`, background: cat.color }}
                  />
                </span>
              </span>
            </button>
          ))}
      </div>
    </>
  );
}

function Transactions() {
  // 카테고리, 달, 추가 창은 주소(?category=mall&month=2026-07&add=1)로 관리 → 메인 화면과 연결됨
  const [searchParams, setSearchParams] = useSearchParams();
  const village = useVillage();
  const requested = searchParams.get('month');
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) && requested <= thisMonth() ? requested : thisMonth();
  const spending = useMemo(() => getSpending(village, month), [village, month]);
  const { categories } = spending;
  const index = categories.findIndex((c) => c.key === searchParams.get('category'));
  const selected = categories[index]?.key;

  // 값이 없는 항목은 주소에서 뺌
  const go = (params, options) => {
    const next = { month: month === thisMonth() ? undefined : month, category: selected, ...params };
    setSearchParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)), options);
  };

  const move = (step) => {
    const next = categories[(index + step + categories.length) % categories.length];
    go({ category: next.key }, { replace: true });
  };

  return (
    <div className="page">
      <TopBar title="소비 기록" />
      {index >= 0 ? (
        <CategoryDetail
          category={categories[index]}
          onMove={move}
          onClose={() => go({ category: undefined })}
          onAdd={() => go({ add: 1 })}
        />
      ) : (
        <CategoryOverview
          spending={spending}
          onMonth={(step) => go({ month: shiftMonth(month, step) }, { replace: true })}
          onSelect={(key) => go({ category: key })}
          onAdd={() => go({ add: 1 })}
        />
      )}
      <BottomNav active="record" />
      {searchParams.has('add') && (
        <RecordSheet
          mode="spend"
          initialCategory={selected}
          onClose={() => go({}, { replace: true })}
          onSaved={(r) => go({ category: r.category, month: monthOf(r.day) }, { replace: true })}
        />
      )}
    </div>
  );
}

export default Transactions;
