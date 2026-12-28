// 소비관리 <-> 투자관리 전환 토글
import { useNavigate } from 'react-router-dom';
import './ModeToggle.css';

function ModeToggle({ mode }) {
  const navigate = useNavigate();
  const invest = mode === 'invest';

  return (
    <button
      className={`mode-toggle ${invest ? 'mode-toggle-invest' : ''}`}
      role="switch"
      aria-checked={invest}
      aria-label="투자관리 모드"
      onClick={() => navigate(invest ? '/main' : '/invest')}
    >
      <span className="mode-toggle-knob" />
      <span>{invest ? '소비관리 전환' : '투자관리 전환'}</span>
    </button>
  );
}

export default ModeToggle;
