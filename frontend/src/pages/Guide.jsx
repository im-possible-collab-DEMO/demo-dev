import TopBar from '../components/common/TopBar';
import './Guide.css';

const GUIDE_ITEMS = [
  { title: '섬이란?', desc: '소비 기록을 하면 섬 위에 건물이 하나씩 생겨요.' },
  { title: '건물 종류', desc: '레스토랑(식비), 몰(쇼핑), 카페(카페/간식), 은행(저축) 등 카테고리별로 다른 건물이 생겨요.' },
  { title: '내 건물 만들기', desc: '내 정보에서 소비나 투자를 기록하고 건물을 직접 디자인할 수 있어요. 기록한 금액이 쌓이면 건물이 한 층씩 자라요.' },
  { title: '마을 둘러보기', desc: '두 손가락이나 +/− 버튼으로 확대하고, 좌우로 끌면 마을이 돌아가요. 확대했거나 마을을 넓힌 뒤에는 끌면 이동하고, 두 손가락을 비틀거나 Shift를 누른 채 끌면 돌아가요.' },
  { title: '마을 넓히기', desc: '자리가 부족하면 메인 화면의 마을 넓히기에서 길을 놓고, 길 옆에 건물 자리를 만들 수 있어요. 건물 옮기기와 지우기도 할 수 있어요.' },
  { title: '투자관리 전환', desc: '상단 토글로 소비관리 ↔ 투자관리 화면을 전환할 수 있어요.' },
  { title: '단디', desc: '섬을 돌아다니는 캐릭터예요. 누르고 대화하기를 선택하면 AI 단디와 이야기할 수 있어요.' },
];

function Guide() {
  return (
    <div className="guide-container">
      <TopBar showBack />
      <div className="guide-header">
        <h1>구성 안내</h1>
      </div>
      <div className="guide-list">
        {GUIDE_ITEMS.map((item, i) => (
          <div key={i} className="guide-item">
            <p className="guide-title">{item.title}</p>
            <p className="guide-desc">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Guide;