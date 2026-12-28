// src/pages/InvestRecords.jsx
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import CategoryIcon from '../components/common/CategoryIcon';
import PagerNav from '../components/common/PagerNav';
import RecordSheet from '../components/common/RecordSheet';
import { formatDay } from '../data/dates';
import { getInvesting } from '../data/stats';
import { removeRecord, useVillage } from '../data/village';
import './InvestRecords.css';

const arrow = (value) => (value >= 0 ? '▲' : '▼');
const returnOf = (r) => Math.round((((r.value ?? r.amount) - r.amount) / r.amount) * 1000) / 10;

function Valuation({ investedLabel, invested, value, returnRate }) {
  return (
    <div className="ir-valuation">
      <p>
        {investedLabel}: {invested.toLocaleString()}원
      </p>
      <p className="ir-valuation-main">
        총 평가 금액: <strong>{value.toLocaleString()}</strong> 원
      </p>
      <p className="ir-valuation-return">
        총 수익률:{' '}
        <span className={returnRate >= 0 ? 'ir-gain' : 'ir-loss'}>
          {arrow(returnRate)} {Math.abs(returnRate)}%
        </span>
      </p>
    </div>
  );
}

function InvestDetailView({ item, onMove, onClose, onAdd }) {
  const handleRemove = (r) => {
    if (window.confirm(`'${r.memo}' ${r.amount.toLocaleString()}원 기록을 삭제할까요?`)) removeRecord('invest', r.id);
  };

  return (
    <>
      <PagerNav
        label={item.label}
        onPrev={() => onMove(-1)}
        onNext={() => onMove(1)}
        onLabelClick={onClose}
      />

      <div className="ir-total">
        <div className="ir-total-icon">
          <CategoryIcon category={item} />
        </div>
        <Valuation
          investedLabel="총 투자 금액"
          invested={item.invested}
          value={item.value}
          returnRate={item.returnRate}
        />
      </div>

      <h2 className="ir-holdings-title">{item.key === 'stock' ? '보유 종목' : '투자 내역'}</h2>
      <button className="add-record" onClick={onAdd}>
        + {item.label} 기록 추가
      </button>
      {!item.records.length && <p className="empty-note">아직 기록이 없어요.</p>}
      <div className="ir-holdings">
        {item.records.map((r) => {
          const change = returnOf(r);
          return (
            <div key={r.id} className="card ir-holding-card">
              <div className="ir-holding">
                <span>
                  {r.memo}
                  <small>
                    {formatDay(r.day)} · {r.amount.toLocaleString()}원{r.building ? ` · ${r.building}` : ''}
                  </small>
                </span>
                <span className="ir-holding-qty">{r.qty ? `${r.qty}주` : ''}</span>
                <span className={change >= 0 ? 'ir-up' : 'ir-down'}>
                  {arrow(change)} {Math.abs(change)}%
                </span>
                {!r.sample && (
                  <button className="record-remove" onClick={() => handleRemove(r)} aria-label={`${r.memo} 기록 삭제`}>
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

function InvestOverview({ investing, onSelect, onAdd }) {
  return (
    <>
      <div className="card ir-summary">
        <Valuation investedLabel="총 투자한 자산" {...investing} />
      </div>

      <button className="add-record" onClick={onAdd}>
        + 투자 기록 추가
      </button>

      <p className="ir-section-title">자산 현황 (건물별)</p>
      <div className="ir-list">
        {investing.categories
          .filter((d) => !['company3', 'etc'].includes(d.key) || d.invested > 0)
          .map((d) => (
            <button key={d.key} className="card ir-item" onClick={() => onSelect(d.key)}>
              <span className="ir-item-icon">
                <CategoryIcon category={d} />
              </span>
              <span className="ir-item-info">
                <span className="ir-item-row">
                  <span>{d.label}</span>
                  <span className="ir-item-percent">{d.percent}%</span>
                </span>
                <span className="bar-track">
                  <span className="bar-fill" style={{ width: `${d.percent}%`, background: d.color }} />
                </span>
              </span>
            </button>
          ))}
      </div>
    </>
  );
}

function InvestRecord() {
  // 선택한 항목과 추가 창은 주소(?category=stock&add=1)로 관리 → 투자 메인과 연결됨
  const [searchParams, setSearchParams] = useSearchParams();
  const village = useVillage();
  const investing = useMemo(() => getInvesting(village), [village]);
  const { categories } = investing;
  const index = categories.findIndex((d) => d.key === searchParams.get('category'));
  const selected = categories[index]?.key;
  const at = (category) => (category ? { category } : {});

  const move = (step) => {
    const next = categories[(index + step + categories.length) % categories.length];
    setSearchParams(at(next.key), { replace: true });
  };
  const openSheet = () => setSearchParams({ ...at(selected), add: 1 });

  return (
    <div className="page">
      <TopBar title="투자 기록" homePath="/invest" />
      {index >= 0 ? (
        <InvestDetailView
          item={categories[index]}
          onMove={move}
          onClose={() => setSearchParams({})}
          onAdd={openSheet}
        />
      ) : (
        <InvestOverview investing={investing} onSelect={(key) => setSearchParams(at(key))} onAdd={openSheet} />
      )}
      <BottomNav active="record" mode="invest" />
      {searchParams.has('add') && (
        <RecordSheet
          mode="invest"
          initialCategory={selected}
          onClose={() => setSearchParams(at(selected), { replace: true })}
          onSaved={(r) => setSearchParams(at(r.category), { replace: true })}
        />
      )}
    </div>
  );
}

export default InvestRecord;
