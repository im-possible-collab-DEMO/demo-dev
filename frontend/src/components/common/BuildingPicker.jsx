// 빈 자리(+)를 눌렀을 때 뜨는 건물 선택 팝업 (소비/투자 메인 공용)
// options: 기본 건물 [{ key, label, image }], custom: 직접 만든 건물
import { useNavigate } from 'react-router-dom';
import BuildingThumb from './BuildingThumb';
import './BuildingPicker.css';

function BuildingPicker({ mode, slot, options, custom, top, onSelect }) {
  const navigate = useNavigate();

  return (
    <div className="building-picker" style={{ top: `max(${top}px, 200px)` }}>
      {options.map((option) => (
        <button key={option.key} onClick={() => onSelect(option.key)} title={option.label}>
          <img src={option.image} alt={option.label} className="pixel-img" />
        </button>
      ))}
      {custom.map((building) => (
        <button
          key={building.key}
          className="building-picker-custom"
          onClick={() => onSelect(building.key)}
          title={building.name}
          aria-label={building.name}
        >
          <BuildingThumb building={building} mode={mode} />
        </button>
      ))}
      <button
        className="building-picker-new"
        onClick={() => navigate(`/mypage/build?mode=${mode}&slot=${slot}`)}
      >
        직접
        <br />
        만들기
      </button>
    </div>
  );
}

export default BuildingPicker;
