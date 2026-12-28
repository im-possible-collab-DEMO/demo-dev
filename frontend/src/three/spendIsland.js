// 소비관리: 낮의 섬 마을
import * as THREE from 'three';
import { ModelBuilder, createRandom } from './ModelBuilder';
import { createCanvasTexture, createSlab, paintBricks } from './ground';

const RING_OUTER = 4.45;
const RING_INNER = 3.6;
const PATH_HALF = 0.42;
const BOUNDS = [-7, -7, 7, 7];
const PX = 2048 / 14;

const coastRadius = (a) =>
  6.05 + 0.22 * Math.sin(3 * a + 1) + 0.18 * Math.sin(5 * a + 2.2) + 0.1 * Math.sin(9 * a) + 0.06 * Math.sin(17 * a);

const coast = Array.from({ length: 120 }, (_, i) => {
  const a = (i / 120) * Math.PI * 2;
  return [Math.cos(a) * coastRadius(a), Math.sin(a) * coastRadius(a)];
});

function paintIsland(ctx) {
  const random = createRandom(11);
  ctx.scale(PX, PX);
  ctx.translate(7, 7);
  ctx.fillStyle = '#93cf58';
  ctx.fillRect(-7, -7, 14, 14);
  for (let i = 0; i < 420; i += 1) {
    ctx.fillStyle = ['rgba(120,190,70,.45)', 'rgba(170,220,105,.45)', 'rgba(100,170,65,.3)'][i % 3];
    ctx.beginPath();
    ctx.ellipse(random() * 14 - 7, random() * 14 - 7, 0.1 + random() * 0.45, 0.08 + random() * 0.25, random() * 3, 0, 7);
    ctx.fill();
  }
  for (let i = 0; i < 260; i += 1) {
    ctx.fillStyle = ['#fff', '#ffe27a', '#ffb3c7', '#e8894a'][i % 4];
    ctx.beginPath();
    ctx.arc(random() * 14 - 7, random() * 14 - 7, 0.03, 0, 7);
    ctx.fill();
  }

  const clipped = (path, paint) => {
    ctx.save();
    ctx.beginPath();
    path();
    ctx.clip('evenodd');
    paint();
    ctx.restore();
  };
  const scaled = (fn) => {
    // 벽돌 틈(1px 단위)이 자연스럽도록 픽셀 좌표계로 그림
    ctx.save();
    ctx.scale(1 / PX, 1 / PX);
    fn();
    ctx.restore();
  };
  const bricks = (size, colors, gap) =>
    scaled(() => paintBricks(ctx, [-7 * PX, -7 * PX, 7 * PX, 7 * PX], { size, colors, gap, random }));

  // 광장 (밝은 벽돌)
  clipped(
    () => ctx.arc(0, 0, RING_INNER, 0, 7),
    () => bricks([44, 22], ['#f3d6a3', '#efcd95', '#f7dfb4', '#ebc68b'], '#d9ae77')
  );
  // 십자 길 + 남쪽 입구
  const crossColors = ['#c98a5c', '#c07f52', '#d29768'];
  clipped(
    () => {
      ctx.rect(-PATH_HALF, -RING_INNER - 0.1, PATH_HALF * 2, 11);
      ctx.rect(-RING_INNER - 0.1, -PATH_HALF, RING_INNER + 0.1 - PATH_HALF, PATH_HALF * 2);
      ctx.rect(PATH_HALF, -PATH_HALF, RING_INNER + 0.1 - PATH_HALF, PATH_HALF * 2);
    },
    () => bricks([34, 18], crossColors, '#a86a42')
  );
  // 바깥 둥근 길
  clipped(
    () => {
      ctx.arc(0, 0, RING_OUTER, 0, 7);
      ctx.moveTo(RING_INNER, 0);
      ctx.arc(0, 0, RING_INNER, 0, 7);
    },
    () => {
      ctx.fillStyle = '#a86a42';
      ctx.fillRect(-7, -7, 14, 14);
      for (let row = 0; row < 5; row += 1) {
        const r = RING_INNER + 0.085 + row * 0.17;
        const count = Math.round((2 * Math.PI * r) / 0.27);
        for (let i = 0; i < count; i += 1) {
          const a = ((i + (row % 2) / 2) / count) * Math.PI * 2;
          ctx.strokeStyle = crossColors[Math.floor(random() * 3)];
          ctx.lineWidth = 0.15;
          ctx.beginPath();
          ctx.arc(0, 0, r, a, a + (Math.PI * 2) / count - 0.012);
          ctx.stroke();
        }
      }
    }
  );
  ctx.strokeStyle = '#94572f';
  ctx.lineWidth = 0.05;
  [RING_INNER, RING_OUTER].forEach((r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, 7);
    ctx.stroke();
  });
  // 가운데 둥근 분수 자리
  clipped(() => ctx.arc(0, 0, 0.75, 0, 7), () => bricks([26, 14], crossColors, '#a86a42'));
  ctx.strokeStyle = '#e3b98c';
  ctx.beginPath();
  ctx.arc(0, 0, 0.6, 0, 7);
  ctx.stroke();
}

function createScenery() {
  const b = new ModelBuilder();
  const random = createRandom(29);

  // 둥근 길 바깥 숲. 앞쪽(카메라 쪽)은 낮은 바위와 덤불로 채움
  [
    [-2.5, 1.0], [-2.05, 1.25], [-1.72, 1.45], [-1.42, 1.15], [-1.0, 1.25], [-0.72, 0.95], [2.95, 0.9], [-2.85, 0.95],
  ].forEach(([a, s]) => b.tree(Math.cos(a) * 5.25, Math.sin(a) * 5.25, s));
  [
    [-1.22, 1.0], [-0.52, 1.15], [-0.32, 1.35], [-0.12, 1.05], [0.42, 1.0], [2.62, 1.15], [-2.28, 0.9],
  ].forEach(([a, s]) => b.pine(Math.cos(a) * 5.3, Math.sin(a) * 5.3, s));

  for (let i = 0; i < 46; i += 1) {
    const a = 0.12 + (i / 45) * (Math.PI - 0.24);
    if (Math.abs(a - Math.PI / 2) < 0.13) continue; // 남쪽 입구는 비워 둠
    const r = coastRadius(a) - 0.12 + random() * 0.25;
    const size = 0.2 + random() * 0.3;
    b.rock(size, ['#d98a52', '#c5743f', '#e6a266', '#b8693b'][i % 4], Math.cos(a) * r, -0.08 + random() * 0.1, Math.sin(a) * r, {
      ry: random() * 3, rx: random(), sy: 0.85,
    });
  }
  for (let i = 0; i < 34; i += 1) {
    const a = random() * Math.PI * 2;
    if (Math.abs(a - Math.PI / 2) < 0.2) continue;
    const r = 4.75 + random() * 0.95;
    b.rock(0.1 + random() * 0.13, ['#5fae45', '#4f9a3c', '#78c257'][i % 3], Math.cos(a) * r, 0.07, Math.sin(a) * r, { detail: 1, sy: 0.8 });
  }

  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    b.lamp(Math.cos(a) * 4.62, Math.sin(a) * 4.62);
  }
  b.lamp(-0.55, 5.15).lamp(0.55, 5.15);
  b.bench(-0.75, -4.75).bench(0.75, -4.75).bench(3.2, -3.55, -0.75).bench(-3.35, -3.45, 0.77);

  // 빨간 공중전화 부스
  b.box(0.36, 0.06, 0.36, '#7d1f1f', 0.72, 0, -0.95).box(0.3, 0.72, 0.3, '#d23b32', 0.72, 0.06, -0.95).box(0.38, 0.08, 0.38, '#a92a25', 0.72, 0.78, -0.95);
  b.box(0.2, 0.46, 0.32, '#bfe8f2', 0.72, 0.24, -0.95).box(0.32, 0.46, 0.2, '#bfe8f2', 0.72, 0.24, -0.95);

  // 분수
  b.cylinder(0.42, 0.46, 0.16, '#d8cdbd', 0, 0, 0, { segments: 24 }).cylinder(0.35, 0.35, 0.02, '#6cc7ea', 0, 0.16, 0, { segments: 24 });
  b.cylinder(0.05, 0.08, 0.3, '#d8cdbd', 0, 0.14, 0).cylinder(0.17, 0.06, 0.07, '#e9e0d2', 0, 0.42, 0).ball(0.08, '#a9e4f7', 0, 0.52, 0);
  return b.build();
}

export function createSpendIsland() {
  const group = new THREE.Group();
  group.add(
    createSlab(coast, { depth: 0.32, top: 0, color: '#6fb244', texture: createCanvasTexture(2048, 2048, paintIsland), bounds: BOUNDS }),
    createSlab(coast, { depth: 0.6, top: -0.3, color: '#c97f4c', scale: 0.975 }),
    createSlab(coast, { depth: 0.6, top: -0.88, color: '#a9643b', scale: 0.92 }),
    createScenery()
  );

  // 섬을 둘러싼 바다와 물거품
  const water = [
    [1.075, '#4fa3d8', 0.9],
    [1.03, '#d9f3ff', 0.85],
  ].map(([scale, color, opacity], i) => {
    const shape = new THREE.Shape(coast.map(([x, z]) => new THREE.Vector2(x * scale, -z * scale)));
    const mesh = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = -0.95 + i * 0.03;
    group.add(mesh);
    return mesh;
  });

  // 단디가 도는 둥근 길. 화면 앞쪽 가운데에서 출발
  const r = (RING_INNER + RING_OUTER) / 2;
  const path = new THREE.CatmullRomCurve3(
    Array.from({ length: 24 }, (_, i) => {
      const a = Math.PI / 2 + 0.12 + (i / 24) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r);
    }),
    true
  );

  return {
    group,
    path,
    dandiScale: 1.0,
    slotRadius: 0.82,
    marker: { fill: 'rgba(176,122,78,.55)', line: '#5b3a24' },
    slots: {
      1: { x: -1.65, z: -1.95, scale: 0.98 },
      2: { x: 1.45, z: -2.6, scale: 0.98 },
      3: { x: 2.1, z: -0.3, scale: 0.92 },
      4: { x: -1.75, z: 1.6, scale: 0.98 },
      5: { x: 1.55, z: 2.3, scale: 0.98 },
    },
    camera: { span: 11.3, spanV: 11.5, pitch: 43, target: [0, 0, 0], centerY: 0.46, maxYaw: Infinity },
    light: { sky: '#ffffff', ground: '#c9d8a8', hemi: 1.7, sun: '#fff3dc', sunPower: 2.3, sunFrom: [-6, 11, 6] },
    update(time) {
      water.forEach((m, i) => m.scale.setScalar(1 + Math.sin(time * 0.9 + i * 1.6) * 0.007));
    },
  };
}
