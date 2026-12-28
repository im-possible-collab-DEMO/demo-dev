// 사용자가 고른 디자인으로 만드는 건물
import * as THREE from 'three';
import { getLevel, getTotal } from '../data/village';
import { ModelBuilder, createRandom } from './ModelBuilder';

const BASE = 0.1;
const GROUND = 0.68; // 1층 높이 (문과 간판이 들어가서 조금 높음)

const SIZES = {
  house: { w: 1.45, d: 1.15, floor: 0.5, extra: 0 },
  shop: { w: 1.65, d: 1.1, floor: 0.5, extra: 0 },
  classic: { w: 1.6, d: 1.05, floor: 0.52, extra: 0 },
  round: { w: 1.3, d: 1.3, floor: 0.5, extra: 0 },
  tower: { w: 1.1, d: 1.1, floor: 0.44, extra: 2 },
};

const mix = (color, target, amount) => `#${new THREE.Color(color).lerp(new THREE.Color(target), amount).getHexString()}`;

function addWindow(b, style, angle, wall, u, y, paint, glow) {
  const [w, h] = { square: [0.2, 0.25], arch: [0.18, 0.22], wide: [0.34, 0.22] }[style];
  const at = (out) => [Math.sin(angle) * (wall + out) + Math.cos(angle) * u, Math.cos(angle) * (wall + out) - Math.sin(angle) * u];
  const [fx, fz] = at(0);
  const [gx, gz] = at(0.015);
  b.box(w + 0.06, h + 0.06, 0.05, '#fff8ea', fx, y - 0.03, fz, { ry: angle });
  b.box(w, h, 0.05, paint, gx, y, gz, { ry: angle, glow });
  if (style === 'arch') {
    const half = (r, color, x, z, g) => {
      const geo = new THREE.CylinderGeometry(r, r, 0.05, 16, 1, false, Math.PI / 2, Math.PI);
      geo.rotateX(Math.PI / 2);
      b.add(geo, color, x, y + h, z, { ry: angle, glow: g });
    };
    half(w / 2 + 0.03, '#fff8ea', fx, fz, false);
    half(w / 2, paint, gx, gz, glow);
  }
}

function addWindows(b, { shape, w, d, design, y, night, random }) {
  const paint = () => {
    const on = night ? random() < 0.6 : false;
    return on ? ['#ffd98a', true] : [night ? '#3f6a96' : '#9adbe6', false];
  };
  if (shape === 'round') {
    const count = design.window === 'wide' ? 7 : 9;
    for (let i = 0; i < count; i += 1) addWindow(b, design.window, (i / count) * Math.PI * 2, w / 2 - 0.01, 0, y, ...paint());
    return;
  }
  [[0, w, d], [Math.PI, w, d], [Math.PI / 2, d, w], [-Math.PI / 2, d, w]].forEach(([angle, along, depth]) => {
    const count = Math.max(1, Math.floor((along - 0.1) / (design.window === 'wide' ? 0.5 : 0.38)));
    for (let i = 0; i < count; i += 1) addWindow(b, design.window, angle, depth / 2, ((i + 0.5) / count - 0.5) * (along - 0.12), y, ...paint());
  });
}

function addRoof(b, { shape, w, d, y, design }) {
  const { roof, roofColor: color } = design;
  const round = shape === 'round';
  const dark = mix(color, '#000000', 0.22);
  const slab = (grow, h, c, at) =>
    round
      ? b.cylinder(w / 2 + grow, w / 2 + grow, h, c, 0, at, 0, { segments: 32 })
      : b.box(w + grow * 2, h, d + grow * 2, c, 0, at);

  slab(0.07, 0.09, dark, y);
  const top = y + 0.09;
  if (roof === 'gable' || roof === 'pyramid') {
    if (round) {
      const h = roof === 'gable' ? 0.95 : 0.6;
      b.cylinder(0.02, w / 2 + 0.12, h, color, 0, top, 0, { segments: 32 }).ball(0.06, '#ffe08a', 0, top + h + 0.03, 0);
      return top + h;
    }
    if (roof === 'gable') {
      const h = w * 0.42;
      b.prism(w + 0.2, h, d + 0.2, color, 0, top, 0).prism(w - 0.1, h * 0.82, d + 0.23, design.wall, 0, top, 0);
      [0, Math.PI].forEach((a) => b.cylinder(0.1, 0.1, 0.04, '#fff8ea', 0, top + h * 0.3, Math.cos(a) * (d / 2 + 0.12), { rx: Math.PI / 2 }));
      return top + h;
    }
    const h = 0.62;
    const geo = new THREE.CylinderGeometry(0.02, Math.SQRT1_2, h, 4);
    geo.rotateY(Math.PI / 4);
    b.add(geo, color, 0, top + h / 2, 0, { sx: w + 0.2, sz: d + 0.2 }).ball(0.06, '#ffe08a', 0, top + h + 0.03, 0);
    return top + h;
  }
  if (roof === 'dome') {
    const r = Math.min(w, d) * 0.46;
    b.cylinder(r * 1.05, r * 1.08, 0.1, mix(color, '#ffffff', 0.55), 0, top, 0, { segments: 32 });
    b.add(new THREE.SphereGeometry(r, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2), color, 0, top + 0.1, 0);
    b.cylinder(0.015, 0.04, 0.22, '#ffe08a', 0, top + 0.08 + r, 0);
    return top + 0.3 + r;
  }
  if (roof === 'garden') {
    slab(-0.03, 0.03, '#7dbb58', top);
    b.tree(-w * 0.24, -d * 0.18, 0.5, top).tree(w * 0.26, d * 0.02, 0.42, top);
    [[0, 0.25], [-0.28, 0.24], [0.1, -0.28]].forEach(([x, z], i) => {
      b.rock(0.09, '#5fae45', x * w, top + 0.06, z * d, { detail: 1 }).ball(0.035, ['#ffb3c7', '#ffe27a', '#ffffff'][i], x * w, top + 0.15, z * d);
    });
    return top + 0.55;
  }
  slab(0.02, 0.07, color, top);
  slab(-0.07, 0.02, mix(color, '#000000', 0.12), top + 0.065);
  b.box(0.3, 0.16, 0.24, '#a1a4a8', w * 0.18, top + 0.08, -d * 0.15);
  return top + 0.16;
}

function addDecorations(b, { w, d, top, design, night }) {
  const has = (key) => design.decorations.includes(key);
  const side = w / 2 + 0.16;
  const front = d / 2 + 0.24;
  if (has('tree')) b.tree(-side, front - 0.1, 0.62, 0.05).tree(side, -d / 2 + 0.1, 0.55, 0.05);
  if (has('flower')) {
    [-0.36, 0.36].forEach((x, i) => {
      b.cylinder(0.09, 0.07, 0.13, '#b4603b', x, BASE, d / 2 + 0.14).ball(0.1, '#4fa04a', x, BASE + 0.18, d / 2 + 0.14);
      [[-0.05, 0.04], [0.05, 0.05], [0, -0.03]].forEach(([dx, dz], k) => b.ball(0.035, ['#ff9db5', '#ffe27a', '#ffffff'][(k + i) % 3], x + dx, BASE + 0.27, d / 2 + 0.14 + dz));
    });
  }
  if (has('bench')) b.bench(side - 0.1, front + 0.1, 0);
  if (has('lamp')) b.lamp(-side + 0.02, front + 0.16, { lit: night });
  if (has('flag')) {
    b.cylinder(0.015, 0.02, 0.62, '#e8e8ea', 0, top - 0.04, 0).box(0.34, 0.2, 0.02, '#46c6a4', 0.18, top + 0.36, 0);
  }
  if (has('balloon')) {
    [['#ff8fa8', -0.12, 0.5], ['#ffd35c', 0.08, 0.66], ['#7cc4f0', 0.02, 0.42]].forEach(([color, dx, h], i) => {
      const x = side - 0.02 + dx;
      const z = d * 0.1 + i * 0.09 - 0.1;
      b.cylinder(0.006, 0.006, 0.75 + h, '#ffffff', x, BASE, z, { segments: 5 }).ball(0.13, color, x, BASE + 0.85 + h, z, { sy: 1.2 });
    });
  }
}

// building: { design, records }, mode: 'spend' | 'invest'
export function createCustomBuilding(building, mode) {
  const { design } = building;
  const { shape } = design;
  const night = mode === 'invest';
  const { w, d, floor, extra } = SIZES[shape];
  const floors = getLevel(mode, getTotal(building)).floor + extra;
  const random = createRandom(97);
  const light = mix(design.wall, '#ffffff', 0.45);
  const b = new ModelBuilder();
  const round = shape === 'round';

  if (round) b.cylinder(0.95, 1.0, BASE, '#b3a898', 0, 0, 0, { segments: 32 });
  else b.box(w + 0.42, BASE, d + 0.5, '#b3a898', 0, 0, 0.04);

  // 몸통과 층 구분선
  const height = GROUND + (floors - 1) * floor;
  if (round) b.cylinder(w / 2, w / 2, height, design.wall, 0, BASE, 0, { segments: 32 });
  else b.box(w, height, d, design.wall, 0, BASE);
  for (let i = 0; i < floors; i += 1) {
    const y = BASE + (i === 0 ? 0 : GROUND + (i - 1) * floor);
    const h = i === 0 ? 0.08 : 0.045;
    if (round) b.cylinder(w / 2 + 0.03, w / 2 + 0.03, h, light, 0, y, 0, { segments: 32 });
    else b.box(w + 0.06, h, d + 0.06, light, 0, y);
    if (i > 0) addWindows(b, { shape, w, d, design, y: y + 0.13, night, random });
  }

  // 1층: 문과 양옆 창문
  const face = d / 2;
  b.box(0.36, 0.48, 0.08, '#5d3a24', 0, BASE, face).box(0.27, 0.41, 0.1, mix(design.roofColor, '#000000', 0.1), 0, BASE + 0.01, face);
  b.box(0.17, 0.15, 0.12, night ? '#ffd98a' : '#bdeef5', 0, BASE + 0.22, face, { glow: night });
  if (!round) {
    [-1, 1].forEach((s) => {
      const x = s * (w / 4 + 0.09);
      const size = shape === 'shop' ? [0.44, 0.34] : [0.24, 0.28];
      b.box(size[0] + 0.07, size[1] + 0.07, 0.05, '#fff8ea', x, BASE + 0.11, face).box(size[0], size[1], 0.07, night ? '#ffd98a' : '#9adbe6', x, BASE + 0.145, face, { glow: night });
      [0, 1].forEach((k) => addWindow(b, design.window, (s * Math.PI) / 2, w / 2, (k - 0.5) * d * 0.5, BASE + 0.2, night ? '#ffd98a' : '#9adbe6', night));
    });
  }
  if (shape === 'shop') {
    const count = 11;
    const step = (w + 0.06) / count;
    for (let i = 0; i < count; i += 1) {
      b.box(step, 0.04, 0.34, i % 2 ? '#fff8ea' : design.roofColor, -w / 2 - 0.03 + step * (i + 0.5), BASE + 0.5, face + 0.13, { rx: 0.5 });
    }
  }
  if (shape === 'classic') {
    [-0.72, -0.27, 0.27, 0.72].forEach((x) => b.cylinder(0.06, 0.075, height - 0.05, light, x, BASE, face + 0.15));
    b.box(w + 0.12, 0.09, 0.34, light, 0, BASE + height - 0.09, face + 0.12);
  }

  const text = design.sign.trim();
  if (text) {
    const sw = Math.min(w * 0.86, 0.34 + text.length * 0.13);
    const z = face + (shape === 'classic' ? 0.27 : 0.07);
    const y = BASE + 0.61;
    b.box(sw + 0.07, 0.24, 0.06, '#5d3a24', 0, y - 0.12, z);
    b.sign(text, sw, 0.18, 0, y, z + 0.034, night ? { bg: '#16233a', fg: '#ffd98a' } : { bg: '#fff3d6', fg: '#5b2c19' });
  }

  const top = addRoof(b, { shape, w, d: shape === 'classic' ? d + 0.36 : d, y: BASE + height, design });
  addDecorations(b, { w, d, top, design, night });
  return b.build();
}
