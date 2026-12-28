// 3D 장면을 화면에 그리고, HTML 버튼(+ 자리, 건물, 단디)을 3D 위치에 맞춰 옮겨 주는 역할
import * as THREE from 'three';
import { BUILDING_FACTORIES } from './buildings';
import { createCustomBuilding } from './customBuilding';
import { createDandi } from './dandi';
import { createSlotMarker } from './ground';
import { createInvestCity } from './investCity';
import { createCellMarkers, createLand } from './landExtension';
import { createSpendIsland } from './spendIsland';
import { LAND, cellAt, cellCenter, plotId } from '../data/land';

const SCENES = { spend: createSpendIsland, invest: createInvestCity };
const CAMERA_DISTANCE = 27;
const MAX_ZOOM = 3.2;
const SHADOW_RANGE = 11;
const PLOT_SCALE = { spend: 0.98, invest: 0.95 };
const BUBBLE_MARGIN = 104; // 말풍선이 화면 밖으로 나가지 않게 두는 여유(px)

function disposeObject(object) {
  object.traverse((child) => {
    child.geometry?.dispose();
    child.material?.map?.dispose();
  });
}

export function createWorld(container, type, { onReady, onZoom } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.domElement.className = 'village-canvas';
  container.prepend(renderer.domElement);

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const data = SCENES[type]();
  const scene = new THREE.Scene();
  scene.add(data.group);

  const { light } = data;
  scene.add(new THREE.HemisphereLight(light.sky, light.ground, light.hemi));
  const sun = new THREE.DirectionalLight(light.sun, light.sunPower);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(sun);

  // 넓힌 땅까지 그림자가 지도록 범위를 맞춤
  const fitShadow = (range) => {
    const k = range / SHADOW_RANGE;
    sun.position.set(...light.sunFrom).multiplyScalar(1.4 * k);
    Object.assign(sun.shadow.camera, { left: -range, right: range, top: range, bottom: -range, near: 1, far: 45 * k });
    sun.shadow.camera.updateProjectionMatrix();
  };
  fitShadow(SHADOW_RANGE);

  const dandi = createDandi(data.path, { scale: data.dandiScale, still });
  scene.add(dandi.object);

  /* ---------- 건물 자리 ---------- */
  const slots = {};
  const addSlot = (id, place) => {
    const group = new THREE.Group();
    group.position.set(place.x, 0, place.z);
    const marker = createSlotMarker(data.slotRadius, data.marker);
    group.add(marker);
    scene.add(group);
    const r = data.slotRadius;
    const emptyBox = new THREE.Box3(
      new THREE.Vector3(place.x - r, 0, place.z - r),
      new THREE.Vector3(place.x + r, 0, place.z + r)
    );
    slots[id] = { group, marker, place, emptyBox, box: emptyBox, key: undefined, building: null, grow: 1 };
  };
  const removeSlot = (id) => {
    scene.remove(slots[id].group);
    disposeObject(slots[id].group);
    delete slots[id];
  };
  Object.entries(data.slots).forEach(([id, place]) => addSlot(id, place));

  // key: 기본 건물 이름(문자열) 또는 직접 만든 건물 정보(객체)
  const createBuilding = (key) =>
    typeof key === 'string' ? BUILDING_FACTORIES[key]() : createCustomBuilding(key, type);

  let placed = {};
  const setBuildings = (buildings) => {
    placed = buildings;
    Object.entries(slots).forEach(([id, slot]) => {
      const key = buildings[id];
      if (slot.key === key) return;
      if (slot.building) {
        slot.group.remove(slot.building);
        disposeObject(slot.building);
      }
      slot.key = key;
      slot.building = key ? createBuilding(key) : null;
      slot.marker.visible = !key;
      slot.box = slot.emptyBox;
      if (slot.building) {
        slot.building.scale.setScalar(slot.place.scale);
        slot.group.add(slot.building);
        slot.group.updateMatrixWorld(true);
        slot.box = new THREE.Box3().setFromObject(slot.building);
        slot.grow = still ? 1 : 0; // 땅에서 솟아나는 효과
      }
    });
  };

  /* ---------- 넓힌 땅 ---------- */
  let land = {};
  let landModel = null;
  let markers = null;
  let editing = false;
  let candidates = [];
  const base = { x0: -6, x1: 6, z0: -6, z1: 6 };
  let bounds = base; // 카메라가 보여 줘야 하는 범위

  const replace = (old, next) => {
    if (old) {
      scene.remove(old);
      disposeObject(old);
    }
    if (next) scene.add(next);
    return next;
  };

  const updateBounds = () => {
    const wasFitted = zoomGoal <= minZoom() + 0.001;
    const half = LAND[type].size / 2;
    bounds = { ...base };
    [...Object.keys(land), ...candidates].forEach((cell) => {
      const [x, z] = cellCenter(type, cell);
      bounds.x0 = Math.min(bounds.x0, x - half);
      bounds.x1 = Math.max(bounds.x1, x + half);
      bounds.z0 = Math.min(bounds.z0, z - half);
      bounds.z1 = Math.max(bounds.z1, z + half);
    });
    fitShadow(Math.max(SHADOW_RANGE, ...Object.values(bounds).map((v) => Math.abs(v) * 1.15)));
    // 전체를 보며 편집하던 중이면 넓어진 만큼 더 멀리서 보여 줌
    if (editing && wasFitted) fitAll();
    else refreshView();
  };

  const setLand = (next) => {
    if (next === land) return;
    land = next;
    landModel = replace(landModel, createLand(type, land));
    Object.keys(slots).forEach((id) => {
      if (id.startsWith('p:') && land[id.slice(2)] !== 'plot') removeSlot(id);
    });
    Object.entries(land).forEach(([cell, kind]) => {
      if (kind !== 'plot' || slots[plotId(cell)]) return;
      const [x, z] = cellCenter(type, cell);
      addSlot(plotId(cell), { x, z, scale: PLOT_SCALE[type] });
    });
    setBuildings(placed);
    updateBounds();
  };

  // 편집 중일 때 놓을 수 있는 칸을 표시. null이면 편집을 끝냄
  const setEditing = (next) => {
    const started = !editing && next;
    editing = Boolean(next);
    candidates = next?.cells ?? [];
    markers = replace(markers, next ? createCellMarkers(type, candidates, next.kind) : null);
    updateBounds();
    if (started) fitAll();
    else if (!editing) zoomTo(Math.max(zoomGoal, minZoom()));
  };

  /* ---------- 카메라 ---------- */
  let time = 0;
  const view = data.camera;
  const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);
  const target = new THREE.Vector3(...view.target);
  let width = 1;
  let height = 1;
  let yaw = 0;
  let yawGoal = 0;
  let zoomGoal = 1;
  let zoom = 1;
  let pxPerUnit = 1;
  let restAt = 2; // 시작 화면에 가려져 있으면 이 시간(초)까지만 그리고 쉼
  const targetGoal = target.clone();

  const resize = () => {
    width = container.clientWidth || 1;
    height = container.clientHeight || 1;
    renderer.setSize(width, height, false);
    restAt = Math.max(restAt, time + 0.2); // 크기가 바뀌면 다시 그려야 함
    // 섬이 가로로 꽉 차되, 세로가 짧은 화면에서는 버튼과 겹치지 않게 줄임
    pxPerUnit = Math.min(width / view.span, (height * 0.62) / view.spanV);
    camera.aspect = width / height;
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(height / pxPerUnit / 2 / CAMERA_DISTANCE));
    camera.setViewOffset(width, height, 0, (0.5 - view.centerY) * height, width, height);
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  const placeCamera = () => {
    const pitch = THREE.MathUtils.degToRad(view.pitch);
    const distance = CAMERA_DISTANCE / Math.min(1, zoom); // 원래보다 작게 볼 때는 카메라가 뒤로 물러남
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      target.y + Math.sin(pitch) * distance,
      target.z + Math.cos(yaw) * Math.cos(pitch) * distance
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
  };

  /* ---------- 확대, 이동, 회전 ---------- */
  const raycaster = new THREE.Raycaster();
  const floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const pointer = new THREE.Vector2();
  const hit = new THREE.Vector3();

  const isExpanded = () => bounds.x0 < base.x0 || bounds.x1 > base.x1 || bounds.z0 < base.z0 || bounds.z1 > base.z1;
  // 손가락 하나로 끌 때: 확대했거나 마을을 넓혔으면 이동, 아니면 회전
  const canPan = () => editing || zoomGoal > 1 || isExpanded();

  // 넓힌 땅이 한 화면에 들어오는 배율 (기본 마을만 있으면 1)
  const minZoom = () => {
    if (!isExpanded()) return 1;
    const spanX = bounds.x1 - bounds.x0;
    const spanZ = bounds.z1 - bounds.z0;
    return THREE.MathUtils.clamp(Math.min(view.span / spanX, (view.span * 1.3) / spanZ), 0.3, 1);
  };

  // 넓힌 땅까지 모두 보이게 가운데를 맞춤
  const fitAll = () => {
    zoomGoal = minZoom();
    if (isExpanded()) targetGoal.set((bounds.x0 + bounds.x1) / 2, view.target[1], (bounds.z0 + bounds.z1) / 2);
    else targetGoal.set(...view.target);
    refreshView();
  };

  const refreshView = () => {
    zoomGoal = Math.max(zoomGoal, minZoom());
    clampTarget();
    // 마을을 끌어 옮길 수 있을 때는 페이지 스크롤을 막음
    container.style.touchAction = canPan() ? 'none' : '';
    onZoom?.({ zoomed: zoomGoal > 1.001, canZoomOut: zoomGoal > minZoom() + 0.001 });
  };

  // 확대할수록 멀리까지 움직일 수 있고, 넓힌 땅이 있으면 그 끝까지 갈 수 있음
  const clampTarget = () => {
    const limit = view.span * 0.62 * Math.max(0, 1 - 1 / zoomGoal);
    const edge = LAND[type].size;
    const [x, , z] = view.target;
    const beyond = (value, start, inner) => (value === start ? inner : value); // 넓히지 않은 쪽은 원래 범위 유지
    targetGoal.x = THREE.MathUtils.clamp(
      targetGoal.x,
      Math.min(x - limit, beyond(bounds.x0, base.x0, x - edge) + edge),
      Math.max(x + limit, beyond(bounds.x1, base.x1, x + edge) - edge)
    );
    targetGoal.z = THREE.MathUtils.clamp(
      targetGoal.z,
      Math.min(z - limit * 1.25, beyond(bounds.z0, base.z0, z - edge) + edge),
      Math.max(z + limit * 1.25, beyond(bounds.z1, base.z1, z + edge) - edge)
    );
  };

  // (clientX, clientY)가 가리키는 곳을 기준으로 확대/축소
  const pointAt = (clientX, clientY) => {
    const rect = container.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / width) * 2 - 1, 1 - ((clientY - rect.top) / height) * 2);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(floor, hit);
  };
  const zoomTo = (next) => {
    zoomGoal = next;
    refreshView();
  };
  const zoomBy = (factor, clientX, clientY) => {
    const next = THREE.MathUtils.clamp(zoomGoal * factor, minZoom(), MAX_ZOOM);
    if (next === zoomGoal) return false;
    if (next === minZoom()) {
      fitAll();
      return true;
    }
    if (clientX !== undefined && pointAt(clientX, clientY)) targetGoal.lerp(hit, 1 - zoomGoal / next);
    zoomTo(next);
    return true;
  };

  const panBy = (dx, dy) => {
    const scale = 1 / (pxPerUnit * zoomGoal);
    const right = -dx * scale;
    const forward = (-dy * scale) / Math.sin(THREE.MathUtils.degToRad(view.pitch));
    targetGoal.x += right * Math.cos(yaw) + forward * Math.sin(yaw);
    targetGoal.z += -right * Math.sin(yaw) + forward * Math.cos(yaw);
    clampTarget();
  };

  const rotateBy = (angle) => {
    yawGoal = THREE.MathUtils.clamp(yawGoal + angle, -view.maxYaw, view.maxYaw);
  };

  // 손가락 하나: 회전 또는 이동(canPan) / 손가락 둘: 확대, 이동, 비틀어 회전 / Shift+끌기: 회전
  const pointers = new Map();
  let travelled = 0;
  const onDown = (e) => {
    if (pointers.size === 0) travelled = 0;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onMove = (e) => {
    const point = pointers.get(e.pointerId);
    if (!point) return;
    const dx = e.clientX - point.x;
    const dy = e.clientY - point.y;
    const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(point.x - other.x, point.y - other.y);
      const after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      zoomBy(after / Math.max(1, before), (e.clientX + other.x) / 2, (e.clientY + other.y) / 2);
      panBy(dx / 2, dy / 2);
      const twist = Math.atan2(e.clientY - other.y, e.clientX - other.x) - Math.atan2(point.y - other.y, point.x - other.x);
      rotateBy(Math.atan2(Math.sin(twist), Math.cos(twist)));
      travelled += 10;
    } else {
      travelled += Math.abs(dx) + Math.abs(dy);
      if (canPan() && !e.shiftKey) panBy(dx, dy);
      else if (travelled > 6) rotateBy(-dx * 0.007);
    }
    point.x = e.clientX;
    point.y = e.clientY;
  };
  const onUp = (e) => {
    if (!pointers.delete(e.pointerId) || pointers.size > 0 || travelled <= 6) return;
    // 끌기가 끝날 때 버튼이 눌리지 않도록 바로 다음 click 한 번만 무시
    const block = (event) => {
      event.stopPropagation();
      event.preventDefault();
    };
    container.addEventListener('click', block, { capture: true, once: true });
    setTimeout(() => container.removeEventListener('click', block, { capture: true }), 0);
  };
  const onWheel = (e) => {
    // 더 확대/축소할 수 없을 때는 페이지가 스크롤되도록 둠
    if (zoomBy(Math.exp(-e.deltaY * 0.0016), e.clientX, e.clientY)) e.preventDefault();
  };
  // 두 손가락 동작을 브라우저가 스크롤로 가로채지 않게 함
  const onTouchStart = (e) => {
    if (e.touches.length > 1 && e.cancelable) e.preventDefault();
  };
  container.addEventListener('touchstart', onTouchStart, { passive: false });
  container.addEventListener('pointerdown', onDown);
  container.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  /* ---------- HTML 버튼 위치 맞추기 ---------- */
  const corner = new THREE.Vector3();
  const dandiBox = new THREE.Box3();
  const boxOf = (name) => {
    if (name !== 'dandi') return slots[name]?.box;
    const { x, y, z } = dandi.object.position;
    const s = data.dandiScale;
    dandiBox.min.set(x - 0.5 * s, y, z - 0.4 * s);
    dandiBox.max.set(x + 0.5 * s, y + 1.65 * s, z + 0.4 * s);
    return dandiBox;
  };
  const placeAnchors = () => {
    container.querySelectorAll('[data-anchor]').forEach((el) => {
      const box = boxOf(el.dataset.anchor);
      if (!box) return;
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      for (let i = 0; i < 8; i += 1) {
        corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
        const px = ((corner.x + 1) / 2) * width;
        const py = ((1 - corner.y) / 2) * height;
        x0 = Math.min(x0, px);
        x1 = Math.max(x1, px);
        y0 = Math.min(y0, py);
        y1 = Math.max(y1, py);
      }
      const center = (x0 + x1) / 2;
      const nudge = THREE.MathUtils.clamp(center, BUBBLE_MARGIN, width - BUBBLE_MARGIN) - center;
      el.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px)`;
      el.style.width = `${(x1 - x0).toFixed(1)}px`;
      el.style.height = `${(y1 - y0).toFixed(1)}px`;
      el.style.setProperty('--nudge', `${nudge.toFixed(1)}px`);
    });
  };

  /* ---------- 매 프레임 ---------- */
  let talking = false;
  let last = performance.now();
  let ready = false;

  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (time > restAt && container.closest('[inert]')) return;
    time += dt;
    const follow = Math.min(1, dt * 9);
    yaw += (yawGoal - yaw) * follow;
    target.lerp(targetGoal, follow);
    if (Math.abs(zoom - zoomGoal) > 0.0005) {
      zoom += (zoomGoal - zoom) * follow;
      camera.zoom = Math.max(1, zoom);
      camera.updateProjectionMatrix();
    }
    if (markers) markers.children.forEach((m) => m.scale.setScalar(1 + Math.sin(time * 4) * 0.035));

    if (!still) data.update(time);
    dandi.update(dt, { talking, cameraYaw: yaw });
    Object.values(slots).forEach((slot) => {
      if (!slot.building || slot.grow >= 1) return;
      slot.grow = Math.min(1, slot.grow + dt * 1.9);
      const t = slot.grow - 1;
      const eased = 1 + 2.4 * t * t * t + 1.4 * t * t; // 살짝 튕기며 커짐
      const s = slot.place.scale;
      slot.building.scale.set(s, Math.max(0.01, s * eased), s);
    });

    placeCamera();
    renderer.render(scene, camera);
    placeAnchors();
    if (!ready) {
      ready = true;
      onReady?.();
    }
  });

  return {
    setBuildings,
    setLand,
    setEditing,
    // 화면에서 누른 곳의 칸
    pickCell(clientX, clientY) {
      return pointAt(clientX, clientY) ? cellAt(type, hit.x, hit.z) : null;
    },
    isDragging: () => travelled > 6,
    zoomBy,
    resetView() {
      targetGoal.set(...view.target);
      zoomTo(1);
      yawGoal = 0;
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw)); // 여러 바퀴 돌렸어도 가까운 쪽으로 되돌아옴
    },
    setTalking(value) {
      talking = value;
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('pointerdown', onDown);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      disposeObject(scene);
      sun.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
