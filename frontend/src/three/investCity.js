// 투자관리: 밤의 금융 도시
import * as THREE from 'three';
import { ModelBuilder, createRandom } from './ModelBuilder';
import { createCanvasTexture, createSlab, paintBricks } from './ground';
import { financeBank } from './buildings';

const BOUNDS = [-10, -10, 10, 16];
const PX = 80;

const EDGE = (() => {
  const random = createRandom(5);
  const corners = [
    [-5.6, -4.6], [-3.6, -6.0], [0, -6.8], [3.4, -6.9], [6.2, -5.6], [9.5, -4.4], [9.5, 15.5], [-9.5, 15.5], [-8.2, 8.5], [-6.6, 4], [-5.9, 0],
  ];
  return corners.flatMap(([x, z], i) => {
    const [nx, nz] = corners[(i + 1) % corners.length];
    return Array.from({ length: 9 }, (_, k) => [
      x + ((nx - x) * k) / 9 + (random() - 0.5) * 0.3,
      z + ((nz - z) * k) / 9 + (random() - 0.5) * 0.3,
    ]);
  });
})();

const PLAZA = { x0: -1.25, x1: 2.0, z0: -1.55, z1: 5.3 };

function paintCity(ctx) {
  const random = createRandom(17);
  ctx.scale(PX, PX);
  ctx.translate(10, 10);
  const px = (fn) => {
    ctx.save();
    ctx.scale(1 / PX, 1 / PX);
    fn();
    ctx.restore();
  };
  px(() =>
    paintBricks(ctx, [-10 * PX, -10 * PX, 10 * PX, 16 * PX], { size: [34, 34], colors: ['#87847f', '#8f8c86', '#807d78', '#94918b'], gap: '#6f6c68', random })
  );

  const road = (x, z, w, h) => {
    ctx.fillStyle = '#b5b2aa';
    ctx.fillRect(x - 0.07, z - 0.07, w + 0.14, h + 0.14);
  };
  const asphalt = (x, z, w, h) => {
    ctx.fillStyle = '#484a52';
    ctx.fillRect(x, z, w, h);
  };
  const roads = [
    [-10, -2.95, 20, 1.15],
    [2.35, -10, 1.35, 26],
    [-10, 5.65, 20, 1.3],
    [-10, 0.95, 8.4, 0.85],
    [-1.6 - 0.75, -2.95, 0.75, 9.9],
  ];
  roads.forEach((r) => road(...r));
  roads.forEach((r) => asphalt(...r));
  for (let i = 0; i < 160; i += 1) {
    ctx.fillStyle = 'rgba(20,20,28,.16)';
    ctx.beginPath();
    ctx.arc(random() * 20 - 10, random() * 26 - 10, random() * 0.25, 0, 7);
    ctx.fill();
  }

  const dashed = (x0, z0, x1, z1, color, dash) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.05;
    ctx.setLineDash(dash);
    ctx.beginPath();
    ctx.moveTo(x0, z0);
    ctx.lineTo(x1, z1);
    ctx.stroke();
    ctx.setLineDash([]);
  };
  dashed(-10, -2.375, 10, -2.375, '#e8c65a', [0.4, 0.28]);
  dashed(3.025, -10, 3.025, 16, '#e8c65a', [0.4, 0.28]);
  dashed(-10, 6.3, 10, 6.3, '#e8c65a', [0.4, 0.28]);
  dashed(-10, 1.375, -2.35, 1.375, '#dcdcd6', [0.3, 0.25]);

  // 횡단보도
  ctx.fillStyle = '#e4e2da';
  const zebraX = (x, z, h) => {
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x + i * 0.17, z, 0.09, h);
  };
  const zebraZ = (x, z, w) => {
    for (let i = 0; i < 4; i += 1) ctx.fillRect(x, z + i * 0.17, w, 0.09);
  };
  zebraX(1.55, -2.85, 0.95);
  zebraZ(2.45, -1.6, 1.15);
  zebraX(1.55, 5.75, 1.1);
  zebraX(-3.1, 1.0, 0.75);
  zebraZ(2.45, 4.85, 1.15);

  // 광장: 산책로가 둘러싼 공원
  const { x0, x1, z0, z1 } = PLAZA;
  const rounded = (pad, r) => {
    ctx.beginPath();
    ctx.roundRect(x0 + pad, z0 + pad, x1 - x0 - pad * 2, z1 - z0 - pad * 2, r);
  };
  ctx.save();
  rounded(0, 0.5);
  ctx.clip();
  px(() =>
    paintBricks(ctx, [x0 * PX, z0 * PX, x1 * PX, z1 * PX], { size: [20, 11], colors: ['#c9a878', '#bf9c6b', '#d2b388'], gap: '#94764f', random })
  );
  ctx.restore();
  ctx.fillStyle = '#d9d2c3';
  rounded(0.82, 0.38);
  ctx.fill();
  ctx.fillStyle = '#4d7f49';
  rounded(0.89, 0.33);
  ctx.fill();
  for (let i = 0; i < 90; i += 1) {
    ctx.fillStyle = i % 2 ? 'rgba(110,160,90,.5)' : 'rgba(50,95,55,.45)';
    ctx.beginPath();
    ctx.arc(x0 + 1.1 + random() * (x1 - x0 - 2.2), z0 + 1.1 + random() * (z1 - z0 - 2.2), 0.05 + random() * 0.1, 0, 7);
    ctx.fill();
  }

  // 가로등 불빛
  LAMPS.forEach(([x, z]) => {
    const g = ctx.createRadialGradient(x, z, 0, x, z, 1.1);
    g.addColorStop(0, 'rgba(255,214,130,.6)');
    g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 1.1, z - 1.1, 2.2, 2.2);
  });
}

const LAMPS = [
  [-1.35, -1.65], [2.1, -1.65], [-1.35, 1.9], [2.1, 1.9], [-1.35, 5.4], [2.1, 5.4], [-5.2, 0.65], [-5.4, 5.2], [4.3, -3.4], [4.9, 1.6], [-4.6, 7.3], [0.4, 7.4],
];

const DECK_WIDTH = 1.25;
const deckCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(10, 1.5, -3.4), new THREE.Vector3(7, 1.5, -2.6), new THREE.Vector3(4.6, 1.5, -0.6), new THREE.Vector3(4.2, 1.5, 1.9), new THREE.Vector3(5.6, 1.5, 4.0), new THREE.Vector3(8, 1.5, 5.0), new THREE.Vector3(11, 1.5, 5.4),
]);

// 곡선을 따라 휘어지는 고가도로
function addOverpass(b) {
  const count = 60;
  const point = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const length = deckCurve.getLength() / count;
  for (let i = 0; i <= count; i += 1) {
    deckCurve.getPointAt(i / count, point);
    deckCurve.getTangentAt(i / count, tangent);
    const ry = Math.atan2(tangent.x, tangent.z);
    const nx = Math.cos(ry);
    const nz = -Math.sin(ry);
    const piece = (w, h, color, offset, y, extra = 1.25) =>
      b.box(w, h, length * extra, color, point.x + nx * offset, y, point.z + nz * offset, { ry });
    piece(DECK_WIDTH, 0.14, '#5a5c64', 0, point.y - 0.14);
    piece(DECK_WIDTH + 0.12, 0.16, '#8f8c86', 0, point.y - 0.31);
    [-1, 1].forEach((s) => piece(0.08, 0.2, '#b9b5ac', s * (DECK_WIDTH / 2 + 0.02), point.y - 0.05));
    if (i % 2) piece(0.05, 0.012, '#e8c65a', 0, point.y, 0.8);
    if (i % 9 === 4) {
      b.box(0.3, point.y - 0.3, 0.3, '#8a8781', point.x, 0, point.z, { ry }).box(0.9, 0.16, 0.36, '#97948d', point.x, point.y - 0.46, point.z, { ry });
    }
    if (i % 12 === 2) b.lamp(point.x + nx * 0.62, point.z + nz * 0.62, { y: point.y, lit: true, h: 0.7 });
  }
}

function createCar(color) {
  const b = new ModelBuilder();
  b.box(0.34, 0.14, 0.72, color, 0, 0.07, 0).box(0.29, 0.13, 0.36, '#1d2735', 0, 0.2, -0.04).box(0.27, 0.02, 0.32, color, 0, 0.33, -0.04);
  [-0.11, 0.11].forEach((x) => {
    b.box(0.07, 0.05, 0.02, '#fff3c4', x, 0.12, 0.365, { glow: true }).box(0.07, 0.04, 0.02, '#ff5a4a', x, 0.13, -0.365, { glow: true });
    [-0.22, 0.22].forEach((z) => b.cylinder(0.07, 0.07, 0.05, '#15161b', x * 1.45, 0.04, z, { rz: Math.PI / 2, segments: 10 }));
  });
  return b.build();
}

const line = (...points) => new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.1);

export function createInvestCity() {
  const group = new THREE.Group();
  group.add(
    createSlab(EDGE, { depth: 0.35, top: 0, color: '#6f7a55', texture: createCanvasTexture(1600, 2080, paintCity), bounds: BOUNDS }),
    createSlab(EDGE, { depth: 0.8, top: -0.33, color: '#5b5148', scale: 0.98 }),
    createSlab(EDGE, { depth: 0.9, top: -1.1, color: '#453f3d', scale: 0.94 })
  );

  const b = new ModelBuilder();
  LAMPS.forEach(([x, z]) => b.lamp(x, z, { lit: true }));
  addOverpass(b);
  // 공원과 가로수
  const night = ['#2f6b3c', '#3b7d47', '#275a33'];
  [[0.0, -0.2, 0.75], [0.85, 0.35, 0.65], [0.1, 3.1, 0.7], [0.75, 3.9, 0.8]].forEach(([x, z, s]) => b.tree(x, z, s, 0, night));
  b.cylinder(0.5, 0.54, 0.14, '#a9a49a', 0.38, 0, 1.75, { segments: 24 }).cylinder(0.42, 0.42, 0.02, '#4fb4e8', 0.38, 0.14, 1.75, { segments: 24, glow: true });
  b.cylinder(0.06, 0.09, 0.32, '#c9c4b8', 0.38, 0.12, 1.75).cylinder(0.2, 0.07, 0.07, '#dcd7cb', 0.38, 0.42, 1.75).ball(0.08, '#bfeaff', 0.38, 0.53, 1.75, { glow: true });
  const random = createRandom(41);
  EDGE.forEach(([x, z], i) => {
    if (z > 9 || i % 2) return;
    const inX = x * 0.94;
    const inZ = z * 0.94;
    if (i % 6 === 0) b.tree(inX, inZ, 0.6 + random() * 0.3, 0, night);
    else b.rock(0.12 + random() * 0.16, i % 4 ? '#4a6a45' : '#6b645c', inX, 0.05, inZ, { detail: i % 4 ? 1 : 0 });
  });
  // ATM
  b.box(0.42, 0.72, 0.34, '#2f5d94', 1.15, 0, -3.75).box(0.48, 0.13, 0.4, '#1c3b66', 1.15, 0.72, -3.75).box(0.24, 0.2, 0.02, '#a9e4ff', 1.15, 0.4, -3.575, { glow: true });
  b.sign('ATM', 0.4, 0.11, 1.15, 0.785, -3.545, { bg: '#1c3b66', fg: '#ffffff' });
  group.add(b.build());

  const bank = financeBank();
  bank.position.set(-2.0, 0, -4.3);
  group.add(bank);

  const cars = [
    { curve: line([-6, 0.01, -2.1], [9, 0.01, -2.1]), color: '#a5463a', speed: 0.55, offset: 0.45 },
    { curve: line([-8, 0.01, 6.6], [9, 0.01, 6.6]), color: '#e9e9ec', speed: 0.5, offset: 0.3 },
    { curve: line([2.7, 0.01, 14], [2.7, 0.01, -6.5]), color: '#e0b23f', speed: 0.45, offset: 0.62 },
    { curve: deckCurve, color: '#3f6fb0', speed: 0.7, offset: 0.35 },
  ].map(({ color, ...car }) => {
    const object = createCar(color);
    group.add(object);
    return { ...car, object, length: car.curve.getLength() };
  });

  // 단디가 도는 공원 산책로
  const { x0, x1, z0, z1 } = PLAZA;
  const m = 0.42;
  const c = 0.45;
  const [l, r, t, d] = [x0 + m, x1 - m, z0 + m, z1 - m];
  const mid = (t + d) / 2;
  const path = new THREE.CatmullRomCurve3(
    [
      [l + c, d], [(l + r) / 2, d], [r - c, d], [r, d - c], [r, (mid + d) / 2], [r, mid], [r, (mid + t) / 2], [r, t + c], [r - c, t], [(l + r) / 2, t], [l + c, t], [l, t + c], [l, (mid + t) / 2], [l, mid], [l, (mid + d) / 2], [l, d - c],
    ].map(([x, z]) => new THREE.Vector3(x, 0, z)),
    true,
    'catmullrom',
    0.5
  );

  const tangent = new THREE.Vector3();
  return {
    group,
    path,
    dandiScale: 0.95,
    slotRadius: 0.95,
    marker: { fill: 'rgba(150,152,160,.8)', line: '#ffffff' },
    slots: {
      1: { x: 4.55, z: -4.35, scale: 0.95 },
      2: { x: -3.75, z: -0.55, scale: 0.95 },
      3: { x: -3.75, z: 3.7, scale: 0.98 },
      4: { x: -3.6, z: 8.9, scale: 0.82 },
      5: { x: 1.3, z: 9.3, scale: 0.85 },
      6: { x: 3.7, z: 8.6, scale: 0.8 },
    },
    camera: { span: 12.2, spanV: 12, pitch: 39, target: [0, 0, 0.4], centerY: 0.545, maxYaw: 0.32 },
    light: { sky: '#d3dcff', ground: '#6b6270', hemi: 1.7, sun: '#ffe9cf', sunPower: 1.5, sunFrom: [-5, 11, 7] },
    update(time) {
      cars.forEach(({ object, curve, speed, offset, length }) => {
        const u = (offset + (time * speed) / length) % 1;
        curve.getPointAt(u, object.position);
        curve.getTangentAt(u, tangent);
        object.rotation.y = Math.atan2(tangent.x, tangent.z);
      });
    },
  };
}
