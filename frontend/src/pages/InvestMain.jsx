// src/pages/InvestMain.jsx
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import ModeToggle from '../components/common/ModeToggle';
import BuildingPicker from '../components/common/BuildingPicker';
import VillageScene from '../components/common/VillageScene';
import BuildingBubble from '../components/common/BuildingBubble';
import { getPresets, getSlots, placeBuilding, resolveBuildings, useVillage } from '../data/village';
import './InvestMain.css';

// 기본 자리의 구분. 앞쪽 자리에는 고층 빌딩, 넓힌 자리에는 모든 건물을 지을 수 있음
const SLOT_TYPES = { 1: 'low', 2: 'low', 3: 'low', 4: 'tower', 5: 'tower', 6: 'tower' };

function InvestMain() {
  const navigate = useNavigate();
  const village = useVillage();
  // { 자리 id: 기본 건물 key 또는 직접 만든 건물 }
  const buildings = useMemo(() => resolveBuildings(village, 'invest'), [village]);
  const [picker, setPicker] = useState(null); // 건물 선택 팝업 { id, top }
  const [activeSlotId, setActiveSlotId] = useState(null); // 말풍선을 띄운 자리 (직접 만든 건물)

  const handleSelectBuilding = (key) => {
    placeBuilding('invest', picker.id, key);
    setPicker(null);
  };

  const handleSlotClick = (e, slot) => {
    const building = buildings[slot.id];
    if (typeof building === 'string') {
      navigate(`/investrecord?category=${building}`);
      return;
    }
    if (building) {
      // 첫 클릭: 말풍선 표시, 한 번 더 클릭: 건물 화면으로 이동
      setPicker(null);
      if (activeSlotId === slot.id) navigate(`/mypage/build/${building.key}?mode=invest`);
      else setActiveSlotId(slot.id);
      return;
    }
    setActiveSlotId(null);
    const container = e.currentTarget.closest('.invest-container');
    const top = e.currentTarget.getBoundingClientRect().top - container.getBoundingClientRect().top;
    setPicker((prev) => (prev?.id === slot.id ? null : { id: slot.id, top }));
  };

  return (
    <div className="invest-container">
      <VillageScene
        type="invest"
        buildings={buildings}
        dandiMessage="투자는 여유자금으로! 궁금한 게 있으면 물어봐줘"
        onEdit={() => {
          setPicker(null);
          setActiveSlotId(null);
        }}
      >
        {getSlots(village, 'invest').map((slot) => {
          const building = buildings[slot.id];
          const custom = typeof building === 'object' ? building : null;
          const option = getPresets('invest').find((o) => o.key === building);
          return (
            <button
              key={slot.id}
              className="village-anchor"
              data-anchor={slot.id}
              aria-label={custom?.name ?? option?.label ?? '건물 추가'}
              style={{ zIndex: activeSlotId === slot.id ? 6 : undefined }}
              onClick={(e) => handleSlotClick(e, slot)}
            >
              {custom && activeSlotId === slot.id && <BuildingBubble building={custom} mode="invest" />}
            </button>
          );
        })}
      </VillageScene>

      <TopBar theme="dark" />
      <ModeToggle mode="invest" />
      {picker && (
        <BuildingPicker
          mode="invest"
          slot={picker.id}
          custom={village.buildings.invest}
          options={getPresets('invest').filter((o) => !SLOT_TYPES[picker.id] || o.type === SLOT_TYPES[picker.id])}
          top={picker.top}
          onSelect={handleSelectBuilding}
        />
      )}

      <button className="record-button" onClick={() => navigate('/investrecord?add=1')}>
        투자 기록하기
      </button>
      <BottomNav mode="invest" variant="dark" />
    </div>
  );
}

export default InvestMain;
