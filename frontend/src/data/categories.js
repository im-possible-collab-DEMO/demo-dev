// 소비/투자 종류. key는 저장되는 값이므로 바꾸지 않는 것이 좋음
import mall from '../assets/mall.png';
import bank from '../assets/bank.png';
import food from '../assets/food.png';
import cafe from '../assets/cafe.png';
import bustop from '../assets/bustop.png';
import bro from '../assets/bro.png';
import insurance from '../assets/insurance.png';
import bok from '../assets/bok.png';
import co1 from '../assets/co1.png';
import co2 from '../assets/co2.png';
import co3 from '../assets/co3.png';

export const CATEGORIES = {
  spend: [
    { key: 'mall', label: '쇼핑', image: mall, color: '#729cc8' },
    { key: 'bank', label: '저축', image: bank, color: '#5ed9ff' },
    { key: 'food', label: '식비', image: food, color: '#b6eeff' },
    { key: 'cafe', label: '카페', image: cafe, color: '#97beca' },
    { key: 'bustop', label: '교통비', image: bustop, color: '#084e99' },
    { key: 'etc', label: '기타', color: '#c3cbd3' },
  ],
  // type: 기본 자리에 지을 때의 구분. 'low'(일반 건물) | 'tower'(고층 빌딩, 화면 앞쪽 자리)
  invest: [
    { key: 'exchange', label: '환율', type: 'low', image: bro, color: '#58abc4' },
    { key: 'insurance', label: '보험', type: 'low', image: insurance, color: '#7cbed2' },
    { key: 'stock', label: '증권', type: 'low', image: bok, color: '#2a8aa7' },
    { key: 'company1', label: '기업 1', type: 'tower', image: co1, color: '#084e99' },
    { key: 'company2', label: '기업 2', type: 'tower', image: co2, color: '#729cc8' },
    { key: 'company3', label: '기업 3', type: 'tower', image: co3, color: '#a9c6e4' },
    { key: 'etc', label: '기타', color: '#ccdce0' },
  ],
};

export const getCategory = (mode, key) =>
  CATEGORIES[mode].find((c) => c.key === key) ?? CATEGORIES[mode].find((c) => c.key === 'etc');

// 예전에 이름(label)으로 저장된 값도 읽을 수 있게 함
export function toCategoryKey(mode, value) {
  if (value === '기업') return 'company1';
  return CATEGORIES[mode].find((c) => c.key === value || c.label === value)?.key ?? 'etc';
}
