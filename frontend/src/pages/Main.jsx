// src/pages/Main.jsx
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import ModeToggle from '../components/common/ModeToggle';
import BuildingPicker from '../components/common/BuildingPicker';
import VillageScene from '../components/common/VillageScene';
import BuildingBubble from '../components/common/BuildingBubble';
import { getSpending } from '../data/stats';
import { getPresets, getSlots, placeBuilding, resolveBuildings, useVillage } from '../data/village';
import './Main.css';

function Main() {
  const navigate = useNavigate();
  const village = useVillage();
  // { 자리 id: 카테고리 key 또는 직접 만든 건물 }
  const buildings = useMemo(() => resolveBuildings(village, 'spend'), [village]);
  const { categories } = useMemo(() => getSpending(village), [village]);
  const [picker, setPicker] = useState(null); // 건물 선택 팝업 { id, top }
  const [activeSlotId, setActiveSlotId] = useState(null); // 지출 말풍선을 띄운 자리

  const handleSelectBuilding = (key) => {
    placeBuilding('spend', picker.id, key);
    setActiveSlotId(picker.id);
    setPicker(null);
  };

  const handleEmptyClick = (e, id) => {
    const container = e.currentTarget.closest('.main-container');
    const top = e.currentTarget.getBoundingClientRect().top - container.getBoundingClientRect().top;
    setActiveSlotId(null);
    setPicker((prev) => (prev?.id === id ? null : { id, top }));
  };

  // 첫 클릭: 말풍선 표시, 한 번 더 클릭: 상세 화면으로 이동
  const handleBuildingClick = (id, path) => {
    setPicker(null);
    if (activeSlotId === id) navigate(path);
    else setActiveSlotId(id);
  };

  return (
    <div className="main-container">
      <VillageScene
        type="spend"
        buildings={buildings}
        dandiMessage="안녕! 소비에 대해 궁금한 게 있으면 물어봐줘"
        onEdit={() => {
          setPicker(null);
          setActiveSlotId(null);
        }}
      >
        {getSlots(village, 'spend').map(({ id }) => {
          const custom = typeof buildings[id] === 'object' ? buildings[id] : null;
          if (custom) {
            return (
              <button
                key={id}
                className="village-anchor"
                data-anchor={id}
                aria-label={custom.name}
                style={{ zIndex: activeSlotId === id ? 6 : undefined }}
                onClick={() => handleBuildingClick(id, `/mypage/build/${custom.key}?mode=spend`)}
              >
                {activeSlotId === id && <BuildingBubble building={custom} mode="spend" />}
              </button>
            );
          }
          const category = categories.find((c) => c.key === buildings[id]);
          if (!category) {
            return (
              <button
                key={id}
                className="village-anchor"
                data-anchor={id}
                aria-label="건물 추가"
                onClick={(e) => handleEmptyClick(e, id)}
              />
            );
          }
          return (
            <button
              key={id}
              className="village-anchor"
              data-anchor={id}
              aria-label={category.label}
              style={{ zIndex: activeSlotId === id ? 6 : undefined }}
              onClick={() => handleBuildingClick(id, `/transactions?category=${category.key}`)}
            >
              {activeSlotId === id && (
                <span className="village-bubble spend-bubble">
                  <span>{category.label} 지출</span>
                  <span className="spend-bubble-track">
                    <span className="spend-bubble-fill" style={{ width: `${category.percent}%` }} />
                    <span className="spend-bubble-percent">{category.percent}%</span>
                  </span>
                </span>
              )}
            </button>
          );
        })}
      </VillageScene>

      <TopBar />
      <ModeToggle mode="spend" />
      {picker && (
        <BuildingPicker
          mode="spend"
          slot={picker.id}
          options={getPresets('spend')}
          custom={village.buildings.spend}
          top={picker.top}
          onSelect={handleSelectBuilding}
        />
      )}

      <button className="record-button" onClick={() => navigate('/transactions?add=1')}>
        <span className="record-button-plus">+</span>
        소비 기록하기
      </button>
      <BottomNav variant="clear" />
    </div>
  );
}

export default Main;
