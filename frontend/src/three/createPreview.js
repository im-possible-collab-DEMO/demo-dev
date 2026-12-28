// 건물 하나만 보여 주는 작은 3D 화면 (건물 만들기 미리보기, 목록 썸네일)
import * as THREE from 'three';
import { createCustomBuilding } from './customBuilding';

function createStage(mode) {
  const scene = new THREE.Scene();
  const night = mode === 'invest';
  scene.add(new THREE.HemisphereLight(night ? '#d3dcff' : '#ffffff', night ? '#6b6270' : '#d6dcc0', 1.8));
  const sun = new THREE.DirectionalLight(night ? '#ffe9cf' : '#fff3dc', night ? 1.5 : 2.1);
  sun.position.set(-4, 8, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 0.5, far: 24 });
  scene.add(sun);
  return { scene, sun };
}

const disposeModel = (model) =>
  model.traverse((child) => {
    child.geometry?.dispose();
    child.material?.map?.dispose();
  });

const PITCH = THREE.MathUtils.degToRad(20);

function aim(camera, height, yaw) {
  const middle = height * 0.48;
  const size = Math.max(height * 1.16, 2.7 / Math.min(1, camera.aspect));
  const distance = size / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + 1;
  camera.position.set(Math.sin(yaw) * Math.cos(PITCH) * distance, middle + Math.sin(PITCH) * distance, Math.cos(yaw) * Math.cos(PITCH) * distance);
  camera.lookAt(0, middle, 0);
}

const heightOf = (model) => new THREE.Box3().setFromObject(model).max.y;

export function createPreview(container, mode) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.prepend(renderer.domElement);

  const { scene, sun } = createStage(mode);
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.8, 0.14, 48),
    new THREE.MeshStandardMaterial({ color: mode === 'invest' ? '#7d7a76' : '#93cf58', roughness: 0.95 })
  );
  ground.position.y = -0.075;
  ground.receiveShadow = true;
  scene.add(ground);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 60);
  const resize = () => {
    renderer.setSize(container.clientWidth || 1, container.clientHeight || 1, false);
    camera.aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
    camera.updateProjectionMatrix();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(container);
  resize();

  let model = null;
  let height = 2;
  let goalHeight = 2;
  let yaw = 0.45;
  let dragX = null;
  let pop = 1;
  let last = performance.now();
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const onDown = (e) => {
    dragX = e.clientX;
  };
  const onMove = (e) => {
    if (dragX === null) return;
    yaw -= (e.clientX - dragX) * 0.012;
    dragX = e.clientX;
  };
  const onUp = () => {
    dragX = null;
  };
  container.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);

  renderer.setAnimationLoop((now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (dragX === null && !still) yaw += dt * 0.25;
    height += (goalHeight - height) * Math.min(1, dt * 6);
    pop = Math.min(1, pop + dt * 4);
    if (model) model.scale.setScalar(1 + Math.sin(pop * Math.PI) * 0.05); // 바꿀 때마다 살짝 통통
    aim(camera, height, yaw);
    renderer.render(scene, camera);
  });

  return {
    setBuilding(building) {
      if (model) {
        scene.remove(model);
        disposeModel(model);
      } else {
        height = 0;
      }
      model = createCustomBuilding(building, mode);
      goalHeight = heightOf(model);
      if (!height) height = goalHeight;
      pop = still ? 1 : 0;
      scene.add(model);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      container.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      disposeModel(scene);
      ground.material.dispose();
      sun.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}

let thumbnailRenderer = null;
const thumbnails = new WeakMap(); // 같은 건물은 한 번만 그림

export function renderThumbnail(building, mode) {
  if (thumbnails.has(building)) return thumbnails.get(building);
  if (!thumbnailRenderer) {
    thumbnailRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbnailRenderer.setSize(176, 176, false);
  }
  const { scene, sun } = createStage(mode);
  sun.castShadow = false;
  const model = createCustomBuilding(building, mode);
  scene.add(model);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.5, 60);
  aim(camera, heightOf(model), 0.45);
  thumbnailRenderer.render(scene, camera);
  const url = thumbnailRenderer.domElement.toDataURL('image/png');
  disposeModel(model);
  thumbnails.set(building, url);
  return url;
}
