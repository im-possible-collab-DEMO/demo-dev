// 화면을 채워 보여 주기 위한 예시 데이터. 항상 이번 달을 기준으로 날짜를 맞춤
// 내 정보 화면에서 끌 수 있고, BE API가 연결되면 이 파일은 지우면 됨
import { daysInMonth, shiftMonth, thisMonth, today } from './dates';

const CARD = 'im뱅크 체크카드';
const AUTO = 'im뱅크 자동이체';

// [몇 달 전, 일, 종류, 내용, 금액, 결제 수단]
const SPEND = [
  [0, 12, 'food', '배달의민족', 24000, CARD],
  [0, 11, 'cafe', '스타벅스', 6500, CARD],
  [0, 10, 'mall', '무신사', 32240, CARD],
  [0, 9, 'mall', '무신사', 67340, CARD],
  [0, 9, 'mall', '올리브영', 17500, CARD],
  [0, 8, 'mall', '현대 백화점', 107200, CARD],
  [0, 7, 'mall', '지그재그', 47720, CARD],
  [0, 6, 'food', '동네 김밥천국', 8500, CARD],
  [0, 5, 'bank', '정기 적금', 100000, AUTO],
  [0, 4, 'cafe', '투썸플레이스', 12000, CARD],
  [0, 3, 'food', '이마트', 49100, CARD],
  [0, 2, 'cafe', '메가커피 정기권', 35900, CARD],
  [0, 1, 'bank', '자유 적립', 8800, AUTO],
  [0, 1, 'bustop', '대중교통', 27200, CARD],
  [1, 3, 'food', '이마트', 80000, CARD],
  [1, 5, 'bank', '정기 적금', 100000, AUTO],
  [1, 8, 'mall', '무신사', 80000, CARD],
  [1, 10, 'food', '배달의민족', 40000, CARD],
  [1, 13, 'bustop', '대중교통', 60000, CARD],
  [1, 15, 'cafe', '스타벅스', 50000, CARD],
  [1, 18, 'mall', '올리브영', 70000, CARD],
  [1, 21, 'food', '동네 김밥천국', 40000, CARD],
  [1, 25, 'cafe', '투썸플레이스', 45000, CARD],
  [1, 28, 'food', '배달의민족', 39577, CARD],
];

// [몇 달 전, 일, 종류, 내용, 투자 금액, 평가 금액, 수량]
const INVEST = [
  [2, 5, 'insurance', '연금보험', 813000, 829000],
  [2, 8, 'stock', 'KODEX 200', 555000, 583860, 5],
  [2, 12, 'exchange', '달러 예금', 976000, 1009000],
  [2, 15, 'company1', '기업 1 주식', 271000, 282000],
  [2, 20, 'etc', '금 투자', 1239000, 1281000],
  [1, 6, 'stock', 'TIGER 미국 S&P 500', 647500, 703832, 8],
  [1, 18, 'stock', 'SOL 미국배당', 277500, 274170, 6],
  [1, 22, 'company2', '기업 2 주식', 271000, 276000],
  [0, 3, 'stock', '삼성전자', 370000, 377770, 10],
];

const STRESS_DAYS = [4, 6, 7, 10, 13, 16, 21, 23, 26, 28];
const CALM_DAYS = [1, 3, 9, 14, 18, 19, 20];
const MOOD_NOTES = { 14: '오늘 컨디션이 괜찮았다.', 13: '야근해서 너무 피곤했다.' };

// 아직 오지 않은 날짜가 되지 않도록 맞춤
function toSampleDay(monthsAgo, date) {
  const month = shiftMonth(thisMonth(), -monthsAgo);
  const day = `${month}-${String(Math.min(date, daysInMonth(month))).padStart(2, '0')}`;
  return day > today() ? today() : day;
}

export const createSampleRecords = () => ({
  spend: SPEND.map(([ago, date, category, memo, amount, payment], i) => ({
    id: `sample-s${i}`, day: toSampleDay(ago, date), category, memo, amount, payment, sample: true,
  })),
  invest: INVEST.map(([ago, date, category, memo, amount, value, qty], i) => ({
    id: `sample-i${i}`, day: toSampleDay(ago, date), category, memo, amount, value, qty, sample: true,
  })),
});

export function createSampleMoods() {
  const now = Number(today().slice(8));
  return Array.from({ length: Math.min(now - 1, 28) }, (_, i) => i + 1).map((date) => {
    let mood = 'normal';
    if (STRESS_DAYS.includes(date)) mood = date % 2 ? 'tired' : 'stress';
    if (CALM_DAYS.includes(date)) mood = 'calm';
    return { day: toSampleDay(0, date), mood, text: MOOD_NOTES[date] ?? '', sample: true };
  });
}
