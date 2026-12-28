// function Assets() {
//   return <div>자산 현황 페이지</div>;
// }

// export default Assets;

// src/pages/Assets.jsx
import TopBar from '../components/common/TopBar';

function Assets() {
  return (
    <div>
      <TopBar showBack />
      <div>자산 현황 페이지</div>
    </div>
  );
}

export default Assets;