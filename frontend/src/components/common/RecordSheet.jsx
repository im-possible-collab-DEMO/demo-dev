// 아래에서 올라오는 기록 추가 창 (소비/투자 공용)
import { useState } from 'react';
import { CATEGORIES, getCategory } from '../../data/categories';
import { today } from '../../data/dates';
import { MODES, addRecord, useVillage } from '../../data/village';
import MoneyInput from './MoneyInput';
import './RecordSheet.css';

function RecordSheet({ mode, initialCategory, onClose, onSaved }) {
  const village = useVillage();
  const { label } = MODES[mode];
  const [category, setCategory] = useState(initialCategory ?? CATEGORIES[mode][0].key);
  const [buildingKey, setBuildingKey] = useState(null);
  const [memo, setMemo] = useState('');
  const [amount, setAmount] = useState(0);
  const [value, setValue] = useState(0);
  const [day, setDay] = useState(today);

  const buildings = village.buildings[mode].filter((b) => b.category === category);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!amount || !day) return;
    const record = { category, day, memo: memo.trim() || getCategory(mode, category).label, amount, value };
    addRecord(mode, record, buildingKey);
    onSaved(record);
  };

  return (
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form
        className="sheet"
        role="dialog"
        aria-label={`${label} 기록 추가`}
        onSubmit={handleSubmit}
        onKeyDown={(e) => e.key === 'Escape' && onClose()}
      >
        <div className="sheet-header">
          <h2>{label} 기록 추가</h2>
          <button type="button" onClick={onClose} aria-label="닫기">
            ×
          </button>
        </div>

        <div className="chips" role="group" aria-label="종류">
          {CATEGORIES[mode].map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={category === c.key}
              onClick={() => {
                setCategory(c.key);
                setBuildingKey(null);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>

        <label className="sheet-field">
          <span>금액</span>
          <MoneyInput value={amount} onChange={setAmount} placeholder="0원" autoFocus />
        </label>
        <label className="sheet-field">
          <span>내용</span>
          <input
            className="text-input"
            value={memo}
            maxLength={20}
            placeholder={mode === 'spend' ? '예: 친구랑 저녁' : '예: KODEX 200'}
            onChange={(e) => setMemo(e.target.value)}
          />
        </label>
        {mode === 'invest' && (
          <label className="sheet-field">
            <span>평가 금액</span>
            <MoneyInput value={value} onChange={setValue} placeholder="지금 가치 (선택)" />
          </label>
        )}
        <label className="sheet-field">
          <span>날짜</span>
          <input
            className="text-input"
            type="date"
            value={day}
            max={today()}
            required
            onChange={(e) => setDay(e.target.value)}
          />
        </label>

        {buildings.length > 0 && (
          <div className="sheet-building">
            <span>내 건물에 쌓으면 건물이 자라요</span>
            <div className="chips">
              {buildings.map((b) => (
                <button
                  key={b.key}
                  type="button"
                  aria-pressed={buildingKey === b.key}
                  onClick={() => setBuildingKey(buildingKey === b.key ? null : b.key)}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>
        )}

        <button type="submit" className="record-button" disabled={!amount}>
          기록하기
        </button>
      </form>
    </div>
  );
}

export default RecordSheet;
