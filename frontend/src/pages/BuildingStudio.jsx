// src/pages/BuildingStudio.jsx
// 건물 만들기: 소비/투자를 기록하고, 건물을 디자인해서, 마을 자리에 놓음
import { useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import MoneyInput from '../components/common/MoneyInput';
import PreviewStage from '../components/common/PreviewStage';
import { CATEGORIES, getCategory } from '../data/categories';
import { formatDay, today } from '../data/dates';
import {
  DECORATIONS,
  DEFAULT_DESIGN,
  ROOF_COLORS,
  ROOFS,
  SHAPES,
  WALL_COLORS,
  WINDOWS,
  randomDesign,
} from '../data/buildingDesign';
import {
  MODES,
  createKey,
  findSlot,
  getLevel,
  getSlots,
  getTotal,
  nameOfBuilding,
  saveBuilding,
  toMode,
  useVillage,
} from '../data/village';
import './BuildingStudio.css';

const TABS = [
  { key: 'record', label: '기록' },
  { key: 'design', label: '디자인' },
  { key: 'place', label: '자리' },
];

function Chips({ label, options, isOn, onPick }) {
  return (
    <fieldset className="studio-field">
      <legend>{label}</legend>
      <div className="chips">
        {options.map((o) => (
          <button key={o.key} type="button" aria-pressed={isOn(o.key)} onClick={() => onPick(o.key)}>
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Swatches({ label, colors, value, onPick }) {
  return (
    <fieldset className="studio-field">
      <legend>{label}</legend>
      <div className="studio-swatches">
        {colors.map((color, i) => (
          <button
            key={color}
            type="button"
            style={{ background: color }}
            aria-label={`${label} ${i + 1}`}
            aria-pressed={value === color}
            onClick={() => onPick(color)}
          />
        ))}
      </div>
    </fieldset>
  );
}

function RecordTab({ mode, draft, change, entry, setEntry, onAdd }) {
  return (
    <>
      <label className="studio-field">
        <span className="studio-label">건물 이름</span>
        <input
          className="text-input"
          value={draft.name}
          maxLength={14}
          placeholder={`${getCategory(mode, draft.category).label} 건물`}
          onChange={(e) => change({ name: e.target.value })}
        />
      </label>
      <Chips
        label="어떤 기록인가요?"
        options={CATEGORIES[mode]}
        isOn={(key) => draft.category === key}
        onPick={(category) => change({ category })}
      />

      <form
        className="studio-field"
        onSubmit={(e) => {
          e.preventDefault();
          onAdd();
        }}
      >
        <span className="studio-label">{MODES[mode].label} 내역</span>
        <div className="studio-entry">
          <input
            className="text-input"
            value={entry.memo}
            maxLength={20}
            aria-label="내용"
            placeholder={mode === 'spend' ? '예: 친구랑 저녁' : '예: KODEX 200'}
            onChange={(e) => setEntry({ ...entry, memo: e.target.value })}
          />
          <MoneyInput
            className="studio-amount"
            value={entry.amount}
            aria-label="금액"
            placeholder="금액(원)"
            onChange={(amount) => setEntry({ ...entry, amount })}
          />
          <button type="submit" className="studio-add" disabled={!entry.amount}>
            추가
          </button>
        </div>
      </form>

      {draft.records.length > 0 && (
        <ul className="studio-records">
          {draft.records.map((r) => (
            <li key={r.id}>
              <span className="studio-record-date">{formatDay(r.day)}</span>
              <span className="studio-record-memo">{r.memo}</span>
              <b>{r.amount.toLocaleString()}원</b>
              <button
                type="button"
                aria-label={`${r.memo} 기록 삭제`}
                onClick={() => change({ records: draft.records.filter((x) => x.id !== r.id) })}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function DesignTab({ draft, change }) {
  const { design } = draft;
  const set = (part) => change({ design: { ...design, ...part } });
  const toggle = (key) =>
    set({
      decorations: design.decorations.includes(key)
        ? design.decorations.filter((d) => d !== key)
        : [...design.decorations, key],
    });

  return (
    <>
      <button type="button" className="studio-random" onClick={() => change({ design: randomDesign(design.sign) })}>
        단디에게 맡기기 (랜덤 디자인)
      </button>
      <Chips label="건물 모양" options={SHAPES} isOn={(k) => design.shape === k} onPick={(shape) => set({ shape })} />
      <Swatches label="벽 색" colors={WALL_COLORS} value={design.wall} onPick={(wall) => set({ wall })} />
      <Chips label="지붕" options={ROOFS} isOn={(k) => design.roof === k} onPick={(roof) => set({ roof })} />
      <Swatches label="지붕 색" colors={ROOF_COLORS} value={design.roofColor} onPick={(roofColor) => set({ roofColor })} />
      <Chips label="창문" options={WINDOWS} isOn={(k) => design.window === k} onPick={(key) => set({ window: key })} />
      <Chips label="꾸미기 (여러 개 선택)" options={DECORATIONS} isOn={(k) => design.decorations.includes(k)} onPick={toggle} />
      <label className="studio-field">
        <span className="studio-label">간판 글자</span>
        <input
          className="text-input"
          value={design.sign}
          maxLength={8}
          placeholder="비워 두면 간판이 없어요"
          onChange={(e) => set({ sign: e.target.value })}
        />
      </label>
    </>
  );
}

function PlaceTab({ mode, draft, village, slot, setSlot }) {
  return (
    <div className="studio-field">
      <span className="studio-label">{MODES[mode].label} 마을 어디에 세울까요?</span>
      <div className="studio-slots">
        {getSlots(village, mode).map(({ id, name }) => {
          const key = village.placements[mode][id];
          const occupied = key && key !== draft.key && nameOfBuilding(village, mode, key);
          return (
            <button key={id} type="button" aria-pressed={slot === id} onClick={() => setSlot(id)}>
              <b>{name} 자리</b>
              <span>{occupied ? `${occupied} 대신` : '비어 있음'}</span>
            </button>
          );
        })}
        <button type="button" aria-pressed={slot === null} onClick={() => setSlot(null)}>
          <b>보관하기</b>
          <span>나중에 세울래요</span>
        </button>
      </div>
      <p className="studio-hint">자리가 부족하면 마을 화면의 &apos;마을 넓히기&apos;에서 길과 자리를 더 만들 수 있어요.</p>
    </div>
  );
}

function Studio({ mode, existing, requestedSlot, village }) {
  const navigate = useNavigate();
  const { label, home } = MODES[mode];
  const slots = getSlots(village, mode).map(({ id }) => id);
  const [tab, setTab] = useState('record');
  const [entry, setEntry] = useState({ memo: '', amount: 0 });
  const [draft, setDraft] = useState(
    () =>
      existing ?? {
        key: createKey(),
        name: '',
        category: CATEGORIES[mode][0].key,
        records: [],
        design: DEFAULT_DESIGN[mode],
      }
  );
  const [slot, setSlot] = useState(() => {
    if (existing) return findSlot(village, mode, existing.key);
    if (slots.includes(requestedSlot)) return requestedSlot;
    return slots.find((id) => !village.placements[mode][id]) ?? null;
  });

  const change = (part) => setDraft((d) => ({ ...d, ...part }));

  const withEntry = () => {
    if (!entry.amount) return draft.records;
    const record = { id: createKey(), day: today(), memo: entry.memo.trim() || getCategory(mode, draft.category).label, amount: entry.amount };
    return [record, ...draft.records];
  };

  const handleAdd = () => {
    change({ records: withEntry() });
    setEntry({ memo: '', amount: 0 });
  };

  const total = getTotal(draft);
  const { floor, remaining, progress } = getLevel(mode, total);
  const canSave = draft.records.length > 0 || entry.amount > 0;

  const handleSave = () => {
    if (!canSave) {
      setTab('record');
      return;
    }
    // 추가 버튼을 누르지 않고 적어 둔 내역도 함께 저장
    const name = draft.name.trim() || `${getCategory(mode, draft.category).label} 건물`;
    saveBuilding(mode, { ...draft, name, records: withEntry() }, slot);
    navigate(slot ? home : `/mypage?mode=${mode}`);
  };

  return (
    <div className="page studio">
      <TopBar title={existing ? '건물 꾸미기' : '건물 만들기'} homePath={`/mypage?mode=${mode}`} showBack />

      <div className="studio-top">
        <PreviewStage building={draft} mode={mode}>
          <div className="studio-level">
            <span>
              <b>Lv.{floor}</b> {total.toLocaleString()}원
            </span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${progress}%`, background: 'var(--blue)' }} />
            </div>
            <span className="studio-level-next">
              {remaining ? `${remaining.toLocaleString()}원 더 기록하면 한 층 더!` : '가장 높은 층까지 자랐어요'}
            </span>
          </div>
        </PreviewStage>

        <div className="segment studio-tabs">
          {TABS.map((t) => (
            <button key={t.key} className={tab === t.key ? 'active' : ''} aria-pressed={tab === t.key} onClick={() => setTab(t.key)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="studio-body">
        {tab === 'record' && (
          <RecordTab mode={mode} draft={draft} change={change} entry={entry} setEntry={setEntry} onAdd={handleAdd} />
        )}
        {tab === 'design' && <DesignTab draft={draft} change={change} />}
        {tab === 'place' && <PlaceTab mode={mode} draft={draft} village={village} slot={slot} setSlot={setSlot} />}
      </div>

      <div className="studio-footer">
        {!canSave && <p>{label} 내역을 하나 이상 기록하면 건물을 세울 수 있어요.</p>}
        <button className="record-button" onClick={handleSave} aria-disabled={!canSave}>
          {slot ? '저장하고 마을에 세우기' : '저장하고 보관하기'}
        </button>
      </div>
    </div>
  );
}

function BuildingStudio() {
  const { key } = useParams();
  const [searchParams] = useSearchParams();
  const village = useVillage();
  const mode = toMode(searchParams.get('mode'));
  const existing = village.buildings[mode].find((b) => b.key === key);

  if (key && !existing) return <Navigate to={`/mypage?mode=${mode}`} replace />;
  return (
    <Studio
      key={`${mode}-${key ?? 'new'}`}
      mode={mode}
      existing={existing}
      requestedSlot={searchParams.get('slot')}
      village={village}
    />
  );
}

export default BuildingStudio;
