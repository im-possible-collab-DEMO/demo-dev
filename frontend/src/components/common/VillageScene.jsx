// 3D 마을 화면 (소비/투자 메인 공용): 확대, 단디 말풍선, 마을 넓히기
// type: 'spend' | 'invest', buildings: { 자리 id: 건물 key }
// children: data-anchor="자리 id"를 가진 버튼들 → 3D 위치에 맞춰 자동으로 배치됨
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LAND_TOOLS, cellOfSlot, getCandidates } from '../../data/land';
import {
  addCell,
  isFull,
  moveBuilding,
  nameOfBuilding,
  removeCell,
  restoreLand,
  useVillage,
} from '../../data/village';
import { useCloudTransition } from './cloudContext';
import LandEditor from './LandEditor';
import './VillageScene.css';

function VillageScene({ type, buildings, dandiMessage, onEdit, children }) {
  const navigate = useNavigate();
  const village = useVillage();
  const land = village.land[type];
  const placements = village.placements[type];
  const containerRef = useRef(null);
  const [world, setWorld] = useState(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState({ zoomed: false, canZoomOut: false });
  const [talking, setTalking] = useState(false);
  const { notifyReady } = useCloudTransition();

  // 마을 넓히기
  const [tool, setTool] = useState(null); // null이면 편집 중이 아님
  const [moving, setMoving] = useState(null); // 옮기려고 고른 자리
  const [notice, setNotice] = useState(null);
  const [history, setHistory] = useState([]);
  const candidates = useMemo(
    () => (tool === 'road' || tool === 'plot' ? getCandidates(type, land, tool) : []),
    [type, land, tool]
  );

  useEffect(() => {
    let instance = null;
    let cancelled = false;
    import('../../three/createWorld')
      .then(({ createWorld }) => {
        if (cancelled) return;
        instance = createWorld(containerRef.current, type, { onReady: () => notifyReady(true), onZoom: setZoom });
        setWorld(instance);
      })
      .catch((error) => {
        if (cancelled) return;
        console.error('3D 화면을 만들지 못했습니다.', error);
        setFailed(true);
        notifyReady(true);
      });
    return () => {
      cancelled = true;
      notifyReady(false);
      instance?.dispose();
      setWorld(null);
    };
  }, [type, notifyReady]);

  useEffect(() => {
    world?.setLand(land);
  }, [world, land]);

  useEffect(() => {
    world?.setBuildings(buildings);
  }, [world, buildings]);

  useEffect(() => {
    world?.setTalking(talking);
  }, [world, talking]);

  useEffect(() => {
    world?.setEditing(tool ? { cells: candidates, kind: tool } : null);
  }, [world, tool, candidates]);

  const selectTool = (next) => {
    setTool(next);
    setMoving(null);
    setNotice(null);
  };

  const startEditing = () => {
    setTalking(false);
    setHistory([]);
    selectTool('road');
    onEdit?.();
  };

  const remember = () => setHistory((list) => [...list, { land, placements }]);

  const undo = () => {
    restoreLand(type, history.at(-1));
    setHistory((list) => list.slice(0, -1));
    setMoving(null);
    setNotice(null);
  };

  const editAt = (slot, cell) => {
    setNotice(null);
    if (tool === 'road' || tool === 'plot') {
      if (candidates.includes(cell)) {
        remember();
        addCell(type, cell, tool);
      } else if (!candidates.length) {
        setNotice(tool === 'plot' ? '먼저 길을 놓아 주세요.' : '더 넓힐 수 있는 곳이 없어요.');
      }
    } else if (tool === 'erase') {
      if (!land[cell]) return;
      if (removeCell(type, cell)) remember();
      else setNotice('여기를 지우면 마을이 끊겨요. 바깥쪽부터 지워 주세요.');
    } else if (moving) {
      if (slot && slot !== moving) {
        remember();
        moveBuilding(type, moving, slot);
      }
      if (slot) setMoving(null);
    } else if (placements[slot]) {
      setMoving(slot);
      setNotice(`'${nameOfBuilding(village, type, placements[slot])}' 건물을 세울 자리를 눌러 주세요.`);
    }
  };

  // 편집 중에는 건물 버튼 대신 여기서 누른 위치를 처리
  const handleEditClick = (e) => {
    if (e.target.closest('.village-zoom')) return;
    e.stopPropagation();
    if (world.isDragging()) return;
    const slot = e.target.closest('[data-anchor]')?.dataset.anchor;
    editAt(slot, slot ? cellOfSlot(slot) : world.pickCell(e.clientX, e.clientY));
  };

  const full = isFull(village, type);

  return (
    <>
      <div
        ref={containerRef}
        className={`village village-${type} ${zoom.zoomed ? 'zoomed' : ''} ${tool ? 'editing' : ''}`}
        onClickCapture={tool && world ? handleEditClick : undefined}
      >
        {failed && <p className="village-error">이 기기에서는 3D 화면을 표시할 수 없어요.</p>}
        <div className="village-anchors" hidden={!world}>
          {children}
          {!tool && (
            <div className="village-anchor village-dandi" data-anchor="dandi">
              <button
                className="village-dandi-body"
                aria-label="단디"
                aria-expanded={talking}
                onClick={() => setTalking((v) => !v)}
              />
              {talking && (
                <div className="village-bubble dandi-message">
                  <p>{dandiMessage}</p>
                  <button onClick={() => navigate(`/dandi?mode=${type}`)}>대화하기</button>
                </div>
              )}
            </div>
          )}
        </div>
        {world && (
          <div className="village-zoom">
            <button onClick={() => world.zoomBy(1.4)} aria-label="확대">
              +
            </button>
            <button onClick={() => world.zoomBy(1 / 1.4)} aria-label="축소" disabled={!zoom.canZoomOut}>
              −
            </button>
            <button className="village-zoom-reset" onClick={() => world.resetView()}>
              원위치
            </button>
          </div>
        )}
      </div>
      {world && !tool && (
        <button className={`village-expand ${full ? 'full' : ''}`} onClick={startEditing}>
          {full ? '자리가 꽉 찼어요! 마을 넓히기' : '마을 넓히기'}
        </button>
      )}
      {tool && (
        <LandEditor
          tool={tool}
          message={notice ?? LAND_TOOLS.find((t) => t.key === tool).hint}
          canUndo={history.length > 0}
          onTool={selectTool}
          onUndo={undo}
          onDone={() => selectTool(null)}
        />
      )}
    </>
  );
}

export default VillageScene;
