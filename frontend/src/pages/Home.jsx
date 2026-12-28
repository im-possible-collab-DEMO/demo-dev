// 첫 화면(/)과 메인(/main)을 함께 관리.
// 시작 화면 뒤에 메인을 미리 띄워 두어서, 구름이 지나가면 3D 마을이 바로 보임
import { useLocation } from 'react-router-dom';
import Login from './Login';
import Main from './Main';
import './Home.css';

function Home() {
  const covered = useLocation().pathname === '/';

  return (
    <>
      <div className={covered ? 'home-behind' : 'home-main'} inert={covered}>
        <Main />
      </div>
      {covered && <Login />}
    </>
  );
}

export default Home;
