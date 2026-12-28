// 저장된 기록을 모아 각 화면(기록, 분석, 감정 zone, 내 정보, 단디)에 필요한 숫자를 계산
import { CATEGORIES } from './categories';
import { dateOf, daysInMonth, formatMonth, monthOf, shiftMonth, thisMonth, today } from './dates';
import { createSampleMoods, createSampleRecords } from './samples';
import { getLevel, getTotal } from './village';

export const MONTH_BUDGET = 994000; // 한 달 예산 (임시)

const newestFirst = (a, b) => (a.day < b.day ? 1 : a.day > b.day ? -1 : 0);
export const sumOf = (records, field = 'amount') => records.reduce((sum, r) => sum + (r[field] ?? r.amount), 0);

// 건물에 쌓은 기록 + 따로 추가한 기록 + 예시 데이터 (최신순)
export function getRecords(village, mode) {
  const inBuildings = village.buildings[mode].flatMap((b) =>
    b.records.map((r) => ({ ...r, category: b.category, building: b.name }))
  );
  const samples = village.showSamples ? createSampleRecords()[mode] : [];
  return [...village.records[mode], ...inBuildings, ...samples].sort(newestFirst);
}

export const countMyRecords = (village) =>
  ['spend', 'invest'].reduce(
    (n, mode) => n + village.records[mode].length + village.buildings[mode].reduce((m, b) => m + b.records.length, 0),
    0
  );

const inMonth = (records, month) => records.filter((r) => monthOf(r.day) === month);
const toPercent = (part, whole) => (whole ? Math.round((part / whole) * 100) : 0);

// 한 달 소비: 합계, 남은 예산, 종류별 금액과 비율
export function getSpending(village, month = thisMonth()) {
  const records = inMonth(getRecords(village, 'spend'), month);
  const total = sumOf(records);
  return {
    month,
    records,
    total,
    remaining: MONTH_BUDGET - total,
    budgetPercent: Math.min(100, (total / MONTH_BUDGET) * 100),
    categories: CATEGORIES.spend.map((c) => {
      const own = records.filter((r) => r.category === c.key);
      return { ...c, records: own, total: sumOf(own), percent: toPercent(sumOf(own), total) };
    }),
  };
}

const returnOf = (invested, value) => (invested ? Math.round(((value - invested) / invested) * 10000) / 100 : 0);

// month 말까지 투자한 자산: 투자 금액, 평가 금액, 수익률, 종류별 현황
export function getInvesting(village, month = thisMonth()) {
  const records = getRecords(village, 'invest').filter((r) => monthOf(r.day) <= month);
  const invested = sumOf(records);
  const value = sumOf(records, 'value');
  return {
    month,
    records,
    invested,
    value,
    returnRate: returnOf(invested, value),
    categories: CATEGORIES.invest.map((c) => {
      const own = records.filter((r) => r.category === c.key);
      const [i, v] = [sumOf(own), sumOf(own, 'value')];
      return { ...c, records: own, invested: i, value: v, returnRate: returnOf(i, v), percent: toPercent(i, invested) };
    }),
  };
}

const toMan = (won) => Math.round(won / 1000) / 10; // 원 → 만원

// 하루하루 쌓인 금액 [{ day: 1, value: 만원 }]. 이번 달은 오늘까지만
function getDailyTotals(records, month, { base = 0, field } = {}) {
  const last = month === thisMonth() ? dateOf(today()) : daysInMonth(month);
  const byDate = {};
  inMonth(records, month).forEach((r) => {
    byDate[dateOf(r.day)] = (byDate[dateOf(r.day)] ?? 0) + (r[field] ?? r.amount);
  });
  let sum = base;
  return Array.from({ length: last }, (_, i) => {
    sum += byDate[i + 1] ?? 0;
    return { day: i + 1, value: toMan(sum) };
  });
}

export function getSpendingTrend(village, month) {
  const records = getRecords(village, 'spend');
  return {
    current: getDailyTotals(records, month),
    previous: getDailyTotals(records, shiftMonth(month, -1)),
  };
}

export function getInvestingTrend(village, month) {
  const records = getRecords(village, 'invest');
  const valueBefore = (m) => sumOf(records.filter((r) => monthOf(r.day) < m), 'value');
  const build = (m) => getDailyTotals(records, m, { base: valueBefore(m), field: 'value' });
  return { current: build(month), previous: build(shiftMonth(month, -1)) };
}

/* ---------- 감정 ---------- */
export const MOOD_LEVEL = { great: 'calm', calm: 'calm', normal: 'normal', tired: 'stress', stress: 'stress' };

// 하루에 하나. 직접 남긴 기록이 예시보다 우선
export function getMoods(village) {
  const mine = new Set(village.moods.map((m) => m.day));
  const samples = village.showSamples ? createSampleMoods().filter((m) => !mine.has(m.day)) : [];
  return [...village.moods, ...samples].sort(newestFirst);
}

export const getDaySpending = (village, day) => sumOf(getRecords(village, 'spend').filter((r) => r.day === day));

// 감정과 소비를 날짜로 이어서 찾은 이번 달 패턴
export function getMoodPattern(village, month = thisMonth()) {
  const { records } = getSpending(village, month);
  const days = { calm: [], normal: [], stress: [] };
  getMoods(village)
    .filter((m) => monthOf(m.day) === month)
    .forEach((m) => days[MOOD_LEVEL[m.mood]].push(m.day));

  const spentOn = (list) => records.filter((r) => list.includes(r.day));
  const average = (list) => (list.length ? sumOf(spentOn(list)) / list.length : 0);
  const [stress, calm] = [average(days.stress), average(days.calm)];

  const byCategory = CATEGORIES.spend
    .map((c) => ({ label: c.label, total: sumOf(spentOn(days.stress).filter((r) => r.category === c.key)) }))
    .sort((a, b) => b.total - a.total);
  return {
    stressDays: days.stress.length,
    calmDays: days.calm.length,
    // 스트레스받은 날이 안정적인 날보다 몇 % 더(+), 덜(-) 썼는지
    difference: calm && days.stress.length ? Math.round(((stress - calm) / calm) * 100) : null,
    stressTop: byCategory[0].total ? byCategory[0] : null,
  };
}

/* ---------- 단디(AI)에게 전달할 요약 ---------- */
const won = (n) => `${n.toLocaleString()}원`;

// 일기 내용은 개인적인 글이라 보내지 않음
export function describeForDandi(village) {
  const month = thisMonth();
  const now = getSpending(village, month);
  const before = getSpending(village, shiftMonth(month, -1));
  const invest = getInvesting(village, month);
  const pattern = getMoodPattern(village, month);
  const line = (r) => `- ${r.day} ${r.memo} ${won(r.amount)}`;
  return [
    `오늘: ${today()}`,
    village.showSamples ? '주의: 아래 숫자에는 앱 체험용 예시 데이터가 섞여 있음' : '',
    `[${formatMonth(month)} 소비] 합계 ${won(now.total)}, 예산 ${won(MONTH_BUDGET)}, 남은 예산 ${won(now.remaining)}, 지난달 합계 ${won(before.total)}`,
    ...now.categories.filter((c) => c.total).map((c) => `- ${c.label}: ${won(c.total)} (${c.percent}%)`),
    '최근 소비:',
    ...now.records.slice(0, 12).map(line),
    `[투자] 투자 금액 ${won(invest.invested)}, 평가 금액 ${won(invest.value)}, 수익률 ${invest.returnRate}%`,
    ...invest.categories.filter((c) => c.invested).map((c) => `- ${c.label}: ${won(c.invested)} (${c.percent}%), 수익률 ${c.returnRate}%`),
    `[감정] 이번 달 안정적인 날 ${pattern.calmDays}일, 스트레스받은 날 ${pattern.stressDays}일`,
    '[직접 만든 건물]',
    ...['spend', 'invest'].flatMap((mode) =>
      village.buildings[mode].map((b) => `- ${b.name}: 누적 ${won(getTotal(b))}, ${getLevel(mode, getTotal(b)).floor}층`)
    ),
  ]
    .filter(Boolean)
    .join('\n');
}
