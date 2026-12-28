// src/pages/MyPage.jsx
// 내 정보: 내 마을 요약, 직접 만든 건물, 마을 자리 관리
import { useNavigate, useSearchParams } from 'react-router-dom';
import dandi from '../assets/dandi.png';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import BuildingThumb from '../components/common/BuildingThumb';
import { getCategory } from '../data/categories';
import { countMyRecords, getInvesting, getSpending } from '../data/stats';
import {
  MODES,
  clearSlot,
  findSlot,
  getLevel,
  getSlots,
  getTotal,
  nameOfBuilding,
  removeBuilding,
  setShowSamples,
  toMode,
  useVillage,
} from '../data/village';
import './MyPage.css';

function BuildingCard({ building, mode, slot }) {
  const navigate = useNavigate();
  const total = getTotal(building);
  const { floor, remaining, progress } = getLevel(mode, total);

  const handleRemove = () => {
    if (window.confirm(`'${building.name}' 건물과 기록 ${building.records.length}건을 삭제할까요?`)) {
      removeBuilding(mode, building.key);
    }
  };

  return (
    <div className="card my-building">
      <button className="my-building-main" onClick={() => navigate(`/mypage/build/${building.key}?mode=${mode}`)}>
        <span className={`my-building-thumb thumb-${mode}`}>
          <BuildingThumb building={building} mode={mode} />
        </span>
        <span className="my-building-info">
          <span className="my-building-name">{building.name}</span>
          <span className="my-building-meta">
            {getCategory(mode, building.category).label} · {slot ? `${slot} 자리` : '보관 중'}
          </span>
          <span className="my-building-total">{total.toLocaleString()}원</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${progress}%`, background: 'var(--blue)' }} />
          </span>
          <span className="my-building-next">
            Lv.{floor} {remaining ? `· 다음 층까지 ${remaining.toLocaleString()}원` : '· 끝까지 다 자랐어요'}
          </span>
        </span>
      </button>
      <button className="my-building-remove" onClick={handleRemove} aria-label={`${building.name} 삭제`}>
        ×
      </button>
    </div>
  );
}

function MyPage() {
  const navigate = useNavigate();
  const village = useVillage();
  const [searchParams, setSearchParams] = useSearchParams();
  const mode = toMode(searchParams.get('mode'));
  const { label, home, recordPath } = MODES[mode];
  const slots = getSlots(village, mode);
  const buildings = village.buildings[mode];
  const placed = village.placements[mode];

  const stats = [
    { label: '이번 달 지출', value: `${getSpending(village).total.toLocaleString()}원` },
    { label: '투자 평가 금액', value: `${getInvesting(village).value.toLocaleString()}원` },
    { label: '내가 남긴 기록', value: `${countMyRecords(village)}건` },
  ];

  return (
    <div className="page">
      <TopBar title="내 정보" homePath={home} />

      <div className="card my-profile">
        <img src={dandi} alt="" />
        <div>
          <p className="my-profile-title">나의 마을</p>
          <p className="my-profile-text">기록할수록 내가 만든 건물이 한 층씩 자라요.</p>
        </div>
        <dl>
          {stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="segment my-tabs">
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            className={mode === key ? 'active' : ''}
            aria-pressed={mode === key}
            onClick={() => setSearchParams({ mode: key }, { replace: true })}
          >
            {m.label} 마을
          </button>
        ))}
      </div>

      <h2 className="my-section">내가 만든 건물</h2>
      <div className="my-list">
        {buildings.map((b) => (
          <BuildingCard key={b.key} building={b} mode={mode} slot={slots.find(({ id }) => id === findSlot(village, mode, b.key))?.name} />
        ))}
        <button className="my-new" onClick={() => navigate(`/mypage/build?mode=${mode}`)}>
          <span>+</span>
          {label} 기록하고 건물 만들기
        </button>
        <button className="my-link" onClick={() => navigate(`${recordPath}?add=1`)}>
          건물 없이 {label} 기록만 추가하기
        </button>
      </div>

      <h2 className="my-section">{label} 마을 자리</h2>
      <div className="card my-slots">
        {slots.map(({ id: slot, name: slotName, extra }) => {
          const name = placed[slot] && nameOfBuilding(village, mode, placed[slot]);
          return (
            <div key={slot} className={`my-slot ${name ? 'filled' : ''}`}>
              <span className="my-slot-number">{parseInt(slotName, 10)}</span>
              <span className="my-slot-name">{name || (extra ? '빈 자리 (넓힌 땅)' : '빈 자리')}</span>
              {name && (
                <button onClick={() => clearSlot(mode, slot)} aria-label={`${slotName} 자리 비우기`}>
                  비우기
                </button>
              )}
            </div>
          );
        })}
      </div>

      <label className="card my-samples">
        <span>
          <b>예시 데이터 함께 보기</b>
          끄면 내가 남긴 기록만으로 모든 화면을 계산해요.
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={village.showSamples}
          onChange={(e) => setShowSamples(e.target.checked)}
        />
      </label>

      <BottomNav active="mypage" mode={mode} />
    </div>
  );
}

export default MyPage;
