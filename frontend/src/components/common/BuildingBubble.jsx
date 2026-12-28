// 직접 만든 건물을 눌렀을 때 뜨는 말풍선: 이름, 누적 금액, 다음 층까지 진행률
import { getLevel, getTotal } from '../../data/village';
import './BuildingBubble.css';

function BuildingBubble({ building, mode }) {
  const total = getTotal(building);
  const { floor, progress } = getLevel(mode, total);
  return (
    <span className="village-bubble building-bubble">
      <b>{building.name}</b>
      <span>{total.toLocaleString()}원</span>
      <span className="building-bubble-track">
        <span style={{ width: `${progress}%` }} />
      </span>
      <small>Lv.{floor} · 한 번 더 누르면 기록하기</small>
    </span>
  );
}

export default BuildingBubble;
