// src/components/common/BottomNav.jsx
import { useNavigate } from 'react-router-dom';
import iconMypage from '../../assets/icon-mypage.png';
import iconAnalysis from '../../assets/icon-analysis.png';
import iconRecord from '../../assets/icon-record.png';
import iconEmotion from '../../assets/icon-emotion.png';
import iconSettings from '../../assets/icon-settings.png';
import './BottomNav.css';

const SPEND_ITEMS = [
  { key: 'mypage', label: '내 정보', icon: iconMypage, path: '/mypage' },
  { key: 'analysis', label: '분석', icon: iconAnalysis, path: '/report' },
  { key: 'record', label: '소비 기록', icon: iconRecord, path: '/transactions' },
  { key: 'emotion', label: '감정 zone', icon: iconEmotion, path: '/emotion' },
  { key: 'settings', label: '설정', icon: iconSettings, path: '/mypage' }, // TODO: 실제 경로로 교체
];

// 투자관리 모드에서 달라지는 메뉴
const INVEST_OVERRIDES = {
  mypage: { path: '/mypage?mode=invest' },
  settings: { path: '/mypage?mode=invest' },
  analysis: { path: '/analysis' },
  record: { label: '투자 기록', path: '/investrecord' },
};

const NAV_ITEMS = {
  spend: SPEND_ITEMS,
  invest: SPEND_ITEMS.map((item) => ({ ...item, ...INVEST_OVERRIDES[item.key] })),
};

// mode: 'spend'(소비관리) | 'invest'(투자관리)
// variant: 'solid'(흰 배경) | 'clear'(배경 투명) | 'dark'(배경 투명 + 흰 글씨)
function BottomNav({ active, mode = 'spend', variant = 'solid' }) {
  const navigate = useNavigate();

  return (
    <nav className={`bottom-nav bottom-nav-${variant}`}>
      {NAV_ITEMS[mode].map((item) => (
        <button
          key={item.key}
          className="nav-item"
          aria-current={active === item.key ? 'page' : undefined}
          onClick={() => navigate(item.path)}
        >
          <img src={item.icon} alt="" className="nav-icon" />
          <span className="nav-label">{item.label}</span>
        </button>
      ))}
    </nav>
  );
}

export default BottomNav;
