// src/components/common/TopBar.jsx
import { useNavigate } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { BellIcon, ChevronIcon, MenuIcon } from './Icons';
import './TopBar.css';

// title이 있으면 제목(누르면 homePath로 이동), 없으면 로고를 표시
function TopBar({ theme, title, homePath = '/main', showBack = false }) {
  const navigate = useNavigate();

  return (
    <header className={`top-bar ${theme === 'dark' ? 'top-bar-dark' : ''}`}>
      <div className="top-bar-left">
        {showBack && (
          <button onClick={() => navigate(-1)} aria-label="뒤로 가기">
            <ChevronIcon size={24} />
          </button>
        )}
        {title ? (
          <h1 className="top-bar-title">
            <button onClick={() => navigate(homePath)} title="홈으로">
              {title}
            </button>
          </h1>
        ) : (
          <button className="logo-button" onClick={() => navigate('/')}>
            <img src={logo} alt="im finease" />
          </button>
        )}
      </div>
      <div className="top-bar-icons">
        <button onClick={() => navigate('/notifications')} aria-label="알림">
          <BellIcon />
        </button>
        <button onClick={() => navigate('/guide')} aria-label="메뉴">
          <MenuIcon />
        </button>
      </div>
    </header>
  );
}

export default TopBar;
