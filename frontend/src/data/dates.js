// 날짜 도구. 날짜는 '2026-07-18', 달은 '2026-07' 형태의 문자열로 다룸 (그대로 비교, 정렬 가능)
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const pad = (n) => String(n).padStart(2, '0');

export const toDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => toDay(new Date());
export const thisMonth = () => today().slice(0, 7);
export const monthOf = (day) => day.slice(0, 7);
export const dateOf = (day) => Number(day.slice(8));

export function shiftMonth(month, step) {
  const [y, m] = month.split('-').map(Number);
  return toDay(new Date(y, m - 1 + step, 1)).slice(0, 7);
}

export function daysInMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

// 올해가 아니면 연도도 함께 표시
export function formatMonth(month) {
  const [y, m] = month.split('-').map(Number);
  return y === new Date().getFullYear() ? `${m}월` : `${y}년 ${m}월`;
}

export function formatDay(day, { weekday = false } = {}) {
  const [y, m, d] = day.split('-').map(Number);
  const text = `${m}월 ${d}일`;
  return weekday ? `${text} ${WEEKDAYS[new Date(y, m - 1, d).getDay()]}요일` : text;
}
