import { useEffect, useRef, useState } from 'react';
import logo from '../assets/logo.png';
import { useCloudTransition } from '../components/common/cloudContext';
import './Login.css';

function Login() {
  const { start, prepare } = useCloudTransition();
  const layerRef = useRef(null);
  const [starting, setStarting] = useState(false);

  // 버튼을 누르기 전에 구름을 미리 그려 둠
  useEffect(() => {
    const timer = setTimeout(prepare, 300);
    return () => clearTimeout(timer);
  }, [prepare]);

  const handleStart = () => {
    setStarting(true);
    start('/main', layerRef.current);
  };

  return (
    <div ref={layerRef} className="login-layer">
      <div className="login-container">
        <div className="login-logo">
          <img src={logo} alt="im finease" />
        </div>
        <button className="start-button" disabled={starting} onClick={handleStart}>
          start!
        </button>
      </div>
    </div>
  );
}

export default Login;
