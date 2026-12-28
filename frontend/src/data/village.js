// 내 마을 저장소: 소비/투자 기록, 직접 만든 건물, 마을 배치와 넓힌 땅, 감정 기록
// 지금은 브라우저(localStorage)에 저장. 나중에 BE API로 교체할 때 이 파일을 바꾸면 됨
import { useSyncExternalStore } from 'react';
import { CATEGORIES, toCategoryKey } from './categories';
import { today } from './dates';
import { canRemove, cellOfSlot, plotId } from './land';

const STORAGE_KEY = 'finease-village-v1';
const EMPTY = {
  buildings: { spend: [], invest: [] }, // 직접 만든 건물 (건물에 쌓은 기록은 건물 안의 records에 있음)
  records: { spend: [], invest: [] }, // 건물 없이 추가한 기록
  placements: { spend: {}, invest: {} }, // { 자리 번호: 건물 key }
  land: { spend: {}, invest: {} }, // 넓힌 땅 { 칸: 'road' | 'plot' }
  moods: [], // { day, mood, text }
  showSamples: true, // 예시 데이터 함께 보기
};

export const MODES = {
  spend: {
    label: '소비',
    home: '/main',
    recordPath: '/transactions',
    slots: [1, 2, 3, 4, 5],
    // 누적 기록 금액이 이 값을 넘을 때마다 한 층씩 올라감
    steps: [0, 50000, 150000, 300000, 500000],
  },
  invest: {
    label: '투자',
    home: '/invest',
    recordPath: '/investrecord',
    slots: [1, 2, 3, 4, 5, 6],
    steps: [0, 500000, 1500000, 3000000, 5000000],
  },
};

export const toMode = (value) => (value === 'invest' ? 'invest' : 'spend');

export const PRESET_LABELS = {
  food: '레스토랑', mall: '몰', cafe: '카페', bank: '은행', bustop: '정류장',
  exchange: '환율', insurance: '보험', stock: '증권', company1: '기업 1', company2: '기업 2', company3: '기업 3',
};

export const createKey = () => `my:${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// 예전 형식('12월 28일')으로 저장된 기록의 날짜를 바꿔 줌
function normalizeRecord({ date, ...record }) {
  if (record.day) return record;
  const [m, d] = (date?.match(/\d+/g) ?? []).map((n) => n.padStart(2, '0'));
  return { ...record, day: m && d ? `${today().slice(0, 4)}-${m}-${d}` : today() };
}

const normalizeBuildings = (mode, list = []) =>
  list.map((b) => ({ ...b, category: toCategoryKey(mode, b.category), records: b.records.map(normalizeRecord) }));

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return EMPTY;
    return {
      ...EMPTY,
      ...saved,
      buildings: {
        spend: normalizeBuildings('spend', saved.buildings?.spend),
        invest: normalizeBuildings('invest', saved.buildings?.invest),
      },
      records: { ...EMPTY.records, ...saved.records },
      placements: { ...EMPTY.placements, ...saved.placements },
      land: { ...EMPTY.land, ...saved.land },
    };
  } catch {
    return EMPTY;
  }
}

let state = load();
const listeners = new Set();

function update(change) {
  state = change(state);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 저장 공간이 없거나 막혀 있으면 이번 접속 동안만 유지
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useVillage = () => useSyncExternalStore(subscribe, () => state);

const setMode = (current, field, mode, value) => ({ ...current[field], [mode]: value });

/* ---------- 기록 ---------- */

// buildingKey가 있으면 그 건물에 쌓여서 건물이 자람
export function addRecord(mode, { category, day, memo, amount, value }, buildingKey) {
  const record = { id: createKey(), day, memo, amount, ...(value ? { value } : {}) };
  update((s) =>
    buildingKey
      ? {
          ...s,
          buildings: setMode(s, 'buildings', mode, s.buildings[mode].map((b) =>
            b.key === buildingKey ? { ...b, records: [record, ...b.records] } : b
          )),
        }
      : { ...s, records: setMode(s, 'records', mode, [{ ...record, category }, ...s.records[mode]]) }
  );
}

export function removeRecord(mode, id) {
  const without = (list) => list.filter((r) => r.id !== id);
  update((s) => ({
    ...s,
    records: setMode(s, 'records', mode, without(s.records[mode])),
    buildings: setMode(s, 'buildings', mode, s.buildings[mode].map((b) =>
      b.records.some((r) => r.id === id) ? { ...b, records: without(b.records) } : b
    )),
  }));
}

// 하루에 하나씩 남기고, 다시 기록하면 바뀜
export function saveMood(entry) {
  update((s) => ({ ...s, moods: [entry, ...s.moods.filter((m) => m.day !== entry.day)] }));
}

export function setShowSamples(showSamples) {
  update((s) => ({ ...s, showSamples }));
}

/* ---------- 건물과 자리 ---------- */

const withPlacement = (current, mode, slot, key) => {
  // 같은 건물이 두 자리에 있지 않도록 직접 만든 건물은 기존 자리에서 옮김
  const placed = Object.fromEntries(
    Object.entries(current.placements[mode]).filter(([, k]) => !(k === key && k.startsWith('my:')))
  );
  if (slot) placed[slot] = key;
  return setMode(current, 'placements', mode, placed);
};

export function placeBuilding(mode, slot, key) {
  update((s) => ({ ...s, placements: withPlacement(s, mode, slot, key) }));
}

export function clearSlot(mode, slot) {
  update((s) => {
    const placed = { ...s.placements[mode] };
    delete placed[slot];
    return { ...s, placements: setMode(s, 'placements', mode, placed) };
  });
}

// 건물을 다른 자리로 옮김. 이미 건물이 있으면 서로 바꿈
export function moveBuilding(mode, from, to) {
  update((s) => {
    const placed = { ...s.placements[mode] };
    const [a, b] = [placed[from], placed[to]];
    delete placed[from];
    placed[to] = a;
    if (b) placed[from] = b;
    return { ...s, placements: setMode(s, 'placements', mode, placed) };
  });
}

// slot이 null이면 마을에 놓지 않고 보관만 함
export function saveBuilding(mode, building, slot) {
  update((s) => {
    const list = s.buildings[mode];
    const exists = list.some((b) => b.key === building.key);
    return {
      ...s,
      buildings: setMode(s, 'buildings', mode,
        exists ? list.map((b) => (b.key === building.key ? building : b)) : [...list, building]
      ),
      placements: withPlacement(s, mode, slot, building.key),
    };
  });
}

export function removeBuilding(mode, key) {
  update((s) => ({
    ...s,
    buildings: setMode(s, 'buildings', mode, s.buildings[mode].filter((b) => b.key !== key)),
    placements: withPlacement(s, mode, null, key),
  }));
}

/* ---------- 땅 넓히기 ---------- */

export function addCell(mode, cell, kind) {
  update((s) => ({ ...s, land: setMode(s, 'land', mode, { ...s.land[mode], [cell]: kind }) }));
}

// 자리를 지우면 그 위의 건물은 보관함으로 돌아감
export function removeCell(mode, cell) {
  if (!canRemove(mode, state.land[mode], cell)) return false;
  update((s) => {
    const land = { ...s.land[mode] };
    const placed = { ...s.placements[mode] };
    delete land[cell];
    delete placed[plotId(cell)];
    return { ...s, land: setMode(s, 'land', mode, land), placements: setMode(s, 'placements', mode, placed) };
  });
  return true;
}

// 마을 넓히기의 "되돌리기"
export function restoreLand(mode, { land, placements }) {
  update((s) => ({
    ...s,
    land: setMode(s, 'land', mode, land),
    placements: setMode(s, 'placements', mode, placements),
  }));
}

/* ---------- 조회 ---------- */

// 기본 자리 + 넓힌 땅의 자리: [{ id, name }]
export function getSlots(village, mode) {
  const plots = Object.entries(village.land[mode]).filter(([, kind]) => kind === 'plot');
  return [...MODES[mode].slots.map(String), ...plots.map(([cell]) => plotId(cell))].map((id, i) => ({
    id,
    name: `${i + 1}번`,
    extra: cellOfSlot(id) !== null,
  }));
}

export const isFull = (village, mode) => getSlots(village, mode).every(({ id }) => village.placements[mode][id]);

export const getTotal = (building) => building.records.reduce((sum, r) => sum + r.amount, 0);

// 누적 금액 → 층수와 다음 층까지 남은 금액
export function getLevel(mode, total) {
  const { steps } = MODES[mode];
  const floor = steps.filter((step) => total >= step).length;
  const next = steps[floor];
  if (next === undefined) return { floor, remaining: 0, progress: 100 };
  const base = steps[floor - 1];
  return { floor, remaining: next - total, progress: ((total - base) / (next - base)) * 100 };
}

export const findSlot = (village, mode, key) =>
  Object.entries(village.placements[mode]).find(([, k]) => k === key)?.[0] ?? null;

export const nameOfBuilding = (village, mode, key) =>
  PRESET_LABELS[key] ?? village.buildings[mode].find((b) => b.key === key)?.name;

// 3D 화면에 넘길 { 자리: 기본 건물 key 또는 직접 만든 건물 정보 }
export function resolveBuildings(village, mode) {
  return Object.fromEntries(
    Object.entries(village.placements[mode])
      .map(([slot, key]) => [slot, key.startsWith('my:') ? village.buildings[mode].find((b) => b.key === key) : key])
      .filter(([, building]) => building)
  );
}

// 처음부터 고를 수 있는 기본 건물
export const getPresets = (mode) => CATEGORIES[mode].filter((c) => PRESET_LABELS[c.key]);
