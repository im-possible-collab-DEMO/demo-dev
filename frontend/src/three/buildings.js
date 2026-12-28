// 건물 3D 모델. 모두 정면이 +z 방향이고 바닥이 y = 0
import * as THREE from 'three';
import { ModelBuilder } from './ModelBuilder';

/* ---------- 소비관리 마을 ---------- */

function restaurant() {
  const b = new ModelBuilder();
  b.box(1.72, 0.1, 1.42, '#a08d78');
  b.box(1.5, 1.05, 1.2, '#f3b63f', 0, 0.1);
  b.box(1.54, 0.22, 1.24, '#b9744a', 0, 0.1);
  b.prism(1.5, 0.82, 1.18, '#f3b63f', 0, 1.15, 0);
  // 지붕 양쪽 경사면
  const angle = Math.atan2(0.82, 0.75);
  [-1, 1].forEach((side) => {
    b.box(1.3, 0.1, 1.46, '#cb4a30', side * 0.43, 1.53, 0, { rz: -side * angle });
    b.box(1.32, 0.04, 1.5, '#8f2f22', side * 0.41, 1.53, 0, { rz: -side * angle });
  });
  b.box(0.2, 0.55, 0.2, '#a5593c', 0.48, 1.55, -0.3).box(0.26, 0.07, 0.26, '#7c3c28', 0.48, 2.08, -0.3);
  b.box(0.36, 0.56, 0.06, '#6b3a22', 0, 0.1, 0.61).box(0.26, 0.4, 0.08, '#8fd0dc', 0, 0.2, 0.61);
  [-0.5, 0.5].forEach((x) => {
    b.box(0.36, 0.42, 0.06, '#7a4326', x, 0.34, 0.61).box(0.28, 0.34, 0.08, '#9adbe6', x, 0.38, 0.61);
    b.box(0.46, 0.05, 0.22, '#2f8f83', x, 0.8, 0.69, { rx: 0.5 });
    b.cylinder(0.16, 0.16, 0.03, '#a8683d', x * 1.1, 0.3, 0.95).cylinder(0.02, 0.02, 0.3, '#5d3a24', x * 1.1, 0, 0.95);
  });
  b.box(0.3, 0.32, 0.06, '#7a4326', 0, 1.36, 0.58).box(0.22, 0.24, 0.08, '#9adbe6', 0, 1.4, 0.58);
  b.windows({ side: 'right', cols: 2, rows: 1, width: 1, height: 0.5, y: 0.4, wall: 0.75, w: 0.26, h: 0.34, color: '#9adbe6', frame: '#7a4326' });
  b.windows({ side: 'left', cols: 2, rows: 1, width: 1, height: 0.5, y: 0.4, wall: 0.75, w: 0.26, h: 0.34, color: '#9adbe6', frame: '#7a4326' });
  b.box(1.08, 0.26, 0.05, '#6b3a22', 0, 0.94, 0.63);
  b.sign('RESTAURANT', 1.02, 0.2, 0, 1.07, 0.665, { bg: '#fff0cf', fg: '#5b2c19' });
  [-0.72, 0.74].forEach((x) => b.cylinder(0.1, 0.07, 0.16, '#b4603b', x, 0.1, 0.72).ball(0.14, '#4fa04a', x, 0.36, 0.72));
  return b.build();
}

function mall() {
  const b = new ModelBuilder();
  b.box(2.0, 0.08, 1.4, '#a59a8c');
  b.box(0.72, 1.5, 1.1, '#e58b3c', -0.6, 0.08).box(0.78, 0.12, 1.16, '#2f8a80', -0.6, 1.56);
  b.box(0.72, 1.5, 1.1, '#e2623f', 0.6, 0.08).box(0.78, 0.12, 1.16, '#a5452f', 0.6, 1.56);
  b.box(0.62, 2.0, 1.2, '#3c9d92', 0, 0.08).box(0.7, 0.12, 1.28, '#d98a3a', 0, 2.06);
  b.windows({ cols: 3, rows: 3, width: 0.5, height: 0.92, y: 1.02, wall: 0.6, color: '#8fd8e8', frame: '#21695f' });
  [-0.62, 0.62].forEach((x) => {
    b.windows({ cols: 2, rows: 1, width: 0.62, height: 0.4, x, y: 1.05, wall: 0.55, w: 0.22, h: 0.3, color: '#9adbe6', frame: '#6d3a25' });
    b.box(0.58, 0.48, 0.06, '#6d3a25', x, 0.14, 0.56).box(0.5, 0.4, 0.08, '#aee6ef', x, 0.18, 0.56);
    for (let i = 0; i < 5; i += 1) {
      b.box(0.125, 0.04, 0.26, i % 2 ? '#fff4e2' : '#2f8a80', x - 0.25 + i * 0.125, 0.7, 0.68, { rx: 0.45 });
    }
  });
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 3, rows: 2, width: 0.95, height: 1.15, y: 0.3, wall: 0.96, color: '#9adbe6', frame: '#6d3a25' })
  );
  b.box(0.48, 0.5, 0.08, '#21695f', 0, 0.08, 0.6).box(0.18, 0.42, 0.1, '#bdeef5', -0.11, 0.1, 0.6).box(0.18, 0.42, 0.1, '#bdeef5', 0.11, 0.1, 0.6);
  b.box(0.8, 0.32, 0.1, '#7a2f20', 0, 0.68, 0.66);
  b.sign('MALL', 0.74, 0.26, 0, 0.84, 0.715, { bg: '#fff0cf', fg: '#7a2f20' });
  [-0.35, 0.35].forEach((x) => b.cylinder(0.1, 0.07, 0.14, '#a5593c', x, 0.06, 0.78).ball(0.13, '#4fa04a', x, 0.3, 0.78));
  return b.build();
}

function bank() {
  const b = new ModelBuilder();
  b.box(2.1, 0.09, 1.55, '#b9ab93').box(1.95, 0.09, 1.42, '#cbbda3', 0, 0.09).box(1.8, 0.09, 1.3, '#d8cbb1', 0, 0.18);
  b.box(1.6, 1.05, 1.0, '#e4d4b4', 0, 0.27, -0.1);
  b.box(1.82, 0.2, 1.3, '#d3c19e', 0, 1.32);
  b.prism(1.94, 0.44, 1.36, '#e9dbbd', 0, 1.52, 0).prism(1.3, 0.28, 0.04, '#c5ae86', 0, 1.57, 0.69);
  [-0.74, -0.32, 0.32, 0.74].forEach((x) => {
    b.cylinder(0.085, 0.1, 0.95, '#f4e9d0', x, 0.32, 0.52);
    b.box(0.25, 0.06, 0.25, '#d3c19e', x, 0.27, 0.52).box(0.25, 0.07, 0.25, '#d3c19e', x, 1.25, 0.52);
  });
  b.box(0.42, 0.72, 0.06, '#5a3322', 0, 0.27, 0.41).box(0.16, 0.6, 0.08, '#8c4b30', -0.095, 0.29, 0.41).box(0.16, 0.6, 0.08, '#8c4b30', 0.095, 0.29, 0.41);
  [-0.53, 0.53].forEach((x) =>
    b.windows({ cols: 1, rows: 2, width: 0.3, height: 0.9, x, y: 0.36, wall: 0.4, w: 0.2, h: 0.28, color: '#5fa7a4', frame: '#5a4632' })
  );
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 3, rows: 2, width: 0.9, height: 0.95, y: 0.34, z: -0.1, wall: 0.8, w: 0.18, h: 0.28, color: '#5fa7a4', frame: '#5a4632' })
  );
  b.sign('BANK', 0.72, 0.17, 0, 1.42, 0.656, { bg: '#e9dbbd', fg: '#6b2f22' });
  b.cylinder(0.1, 0.1, 0.03, '#e5b13c', 0, 1.66, 0.72, { rx: Math.PI / 2 });
  return b.build();
}

function cafe() {
  const b = new ModelBuilder();
  b.box(1.65, 0.07, 1.3, '#a59a8c');
  b.box(1.42, 1.1, 0.95, '#fbeccb', 0, 0.07, -0.08);
  b.box(1.52, 0.1, 1.05, '#8a4a30', 0, 1.17, -0.08).box(1.34, 0.05, 0.87, '#c98b62', 0, 1.24, -0.08);
  b.box(0.72, 0.42, 0.06, '#6d3a25', -0.24, 0.36, 0.4).box(0.62, 0.32, 0.08, '#9adbe6', -0.24, 0.41, 0.4);
  b.box(0.34, 0.66, 0.06, '#6d3a25', 0.45, 0.07, 0.4).box(0.22, 0.3, 0.08, '#9adbe6', 0.45, 0.36, 0.4);
  for (let i = 0; i < 9; i += 1) {
    b.box(0.158, 0.045, 0.42, i % 2 ? '#fff4e2' : '#a8402f', -0.632 + i * 0.158, 0.82, 0.56, { rx: 0.5 });
  }
  b.box(0.62, 0.27, 0.08, '#6b3222', 0, 1.2, 0.42);
  b.sign('CAFÉ', 0.56, 0.22, 0, 1.335, 0.465, { bg: '#8a4a30', fg: '#fff0cf' });
  // 옥상 커피잔
  b.cylinder(0.17, 0.12, 0.2, '#ffffff', 0.42, 1.36, -0.15).cylinder(0.14, 0.14, 0.02, '#6b3a22', 0.42, 1.55, -0.15);
  b.add(new THREE.TorusGeometry(0.075, 0.022, 8, 14), '#ffffff', 0.61, 1.46, -0.15);
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 1, rows: 1, width: 0.6, height: 0.5, y: 0.4, z: -0.08, wall: 0.71, w: 0.4, h: 0.36, color: '#9adbe6', frame: '#6d3a25' })
  );
  b.cylinder(0.15, 0.15, 0.03, '#a8683d', -0.45, 0.3, 0.72).cylinder(0.02, 0.02, 0.3, '#5d3a24', -0.45, 0, 0.72);
  [-0.68, -0.2].forEach((x) => b.cylinder(0.08, 0.08, 0.17, '#a8402f', x, 0.05, 0.74));
  [0.62, 0.78].forEach((x, i) => b.cylinder(0.08, 0.06, 0.13, '#b4603b', x, 0.03, 0.62 + i * 0.05).ball(0.11, '#4fa04a', x, 0.24, 0.62 + i * 0.05));
  return b.build();
}

function busStop() {
  const b = new ModelBuilder();
  b.box(1.75, 0.07, 0.85, '#b3aca2');
  b.box(1.22, 0.1, 0.66, '#44566a', -0.18, 1.02, -0.05).box(1.12, 0.05, 0.56, '#6f8aa3', -0.18, 1.12, -0.05);
  [-0.74, 0.38].forEach((x) => [-0.3, 0.2].forEach((z) => b.box(0.05, 0.96, 0.05, '#3b4a5c', x, 0.07, z)));
  b.box(1.08, 0.72, 0.03, '#a9e0f2', -0.18, 0.22, -0.3).box(0.03, 0.72, 0.42, '#a9e0f2', -0.74, 0.22, -0.05);
  [-0.36, 0].forEach((x) => b.box(0.03, 0.72, 0.05, '#3b4a5c', x, 0.22, -0.29));
  b.box(0.2, 0.32, 0.02, '#f7d774', 0.18, 0.5, -0.275);
  b.box(0.82, 0.05, 0.22, '#b5673a', -0.22, 0.3, -0.12).box(0.82, 0.16, 0.04, '#b5673a', -0.22, 0.4, -0.23);
  [-0.52, 0.08].forEach((x) => b.box(0.05, 0.24, 0.18, '#3b4a5c', x, 0.07, -0.12));
  b.cylinder(0.025, 0.025, 1.0, '#3b4a5c', 0.7, 0.07, 0.1).box(0.4, 0.42, 0.06, '#2b3a4a', 0.7, 0.92, 0.1);
  b.sign('BUS', 0.32, 0.16, 0.7, 1.21, 0.135, { bg: '#ffe9a8', fg: '#2b3a4a' });
  b.sign('STOP', 0.32, 0.16, 0.7, 1.05, 0.135, { bg: '#ffe9a8', fg: '#2b3a4a' });
  // 버스를 기다리는 사람
  b.box(0.13, 0.16, 0.1, '#35507a', 0.48, 0.07, 0.24).box(0.18, 0.19, 0.13, '#c83e3a', 0.48, 0.23, 0.24);
  b.ball(0.095, '#f3c9a4', 0.48, 0.51, 0.24).ball(0.1, '#5a3322', 0.48, 0.54, 0.225, { sy: 0.8 });
  return b.build();
}

/* ---------- 투자관리 도시 (밤) ---------- */

const LIT = { ratio: 0.45, color: '#ffd98a' };
const NIGHT_TREE = ['#2f6b3c', '#3b7d47', '#275a33'];

export function financeBank() {
  const b = new ModelBuilder();
  b.box(4.5, 0.12, 2.5, '#8f8b84').box(4.3, 0.12, 2.3, '#a9a49a', 0, 0.12);
  [-1.42, 1.42].forEach((x) => {
    b.box(1.35, 2.9, 1.8, '#cfc8b8', x, 0.24).box(1.45, 0.14, 1.9, '#e6dfcf', x, 3.14).box(1.43, 0.1, 1.88, '#e6dfcf', x, 1.0);
    b.windows({ cols: 3, rows: 4, width: 1.22, height: 2.0, x, y: 1.14, wall: 0.9, w: 0.24, h: 0.34, color: '#28507c', frame: '#efe8d8', lit: LIT });
    b.windows({ cols: 3, rows: 1, width: 1.22, height: 0.7, x, y: 0.27, wall: 0.9, w: 0.26, h: 0.5, color: '#28507c', frame: '#efe8d8', lit: LIT });
    b.box(0.7, 0.24, 0.9, '#a9a49a', x, 3.28);
  });
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 4, rows: 5, width: 1.6, height: 2.75, y: 0.32, wall: 2.095, w: 0.22, h: 0.34, color: '#28507c', frame: '#efe8d8', lit: LIT })
  );
  b.box(1.56, 3.45, 2.0, '#ddd6c6', 0, 0.24).box(1.72, 0.16, 2.14, '#f0eadb', 0, 3.69).box(1.2, 0.18, 1.5, '#cfc8b8', 0, 3.85);
  b.box(1.0, 2.2, 0.08, '#17375f', 0, 1.02, 1.0);
  b.windows({ cols: 4, rows: 7, width: 0.96, height: 2.1, y: 1.07, wall: 1.02, w: 0.19, h: 0.24, color: '#2f7fb8', lit: { ratio: 0.3, color: '#7fd4ff' } });
  [-0.66, 0.66].forEach((x) => b.cylinder(0.1, 0.12, 2.95, '#f4eee0', x, 0.3, 1.06));
  b.box(0.62, 0.66, 0.1, '#16233a', 0, 0.24, 1.02).box(0.22, 0.54, 0.12, '#7fd4ff', -0.13, 0.26, 1.02, { glow: true }).box(0.22, 0.54, 0.12, '#7fd4ff', 0.13, 0.26, 1.02, { glow: true });
  for (let i = 0; i < 3; i += 1) b.box(1.7 - i * 0.2, 0.08, 0.7 - i * 0.18, '#bcb6a9', 0, i * 0.08, 1.35);
  b.sign('FINANCE BANK', 1.42, 0.24, 0, 3.46, 1.012, { bg: '#2a2f45', fg: '#ffd98a' });
  return b.build();
}

function exchange() {
  const b = new ModelBuilder();
  b.box(2.3, 0.1, 1.9, '#77736d');
  b.box(1.8, 1.15, 1.35, '#8d6a55', 0, 0.1, -0.1).box(1.9, 0.12, 1.45, '#5e4a40', 0, 1.25, -0.1);
  b.box(1.72, 0.1, 1.27, '#6f625a', 0, 1.3, -0.1);
  b.box(1.94, 0.3, 1.49, '#22252e', 0, 0.86, -0.1);
  b.sign('$  ¥  €  ₩', 1.7, 0.24, 0, 1.01, 0.652, { bg: '#171a22', fg: '#ffb545' });
  b.sign('₩  €  ¥', 1.2, 0.24, 0.975, 1.01, -0.1, { bg: '#171a22', fg: '#5fe39a', ry: Math.PI / 2 });
  b.windows({ cols: 5, rows: 1, width: 1.7, height: 0.66, y: 0.14, z: -0.1, wall: 0.68, w: 0.25, h: 0.46, color: '#35506a', frame: '#4a3a32', lit: { ratio: 0.6, color: '#ffd98a' } });
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 3, rows: 1, width: 1.2, height: 0.66, y: 0.14, z: -0.1, wall: 0.9, w: 0.28, h: 0.4, color: '#35506a', frame: '#4a3a32', lit: LIT })
  );
  b.box(0.4, 0.2, 0.34, '#8c8f94', 0.45, 1.4, -0.3).box(0.3, 0.16, 0.3, '#a1a4a8', 0.0, 1.4, -0.4);
  b.cylinder(0.02, 0.02, 0.5, '#c9ccd1', -0.55, 1.4, -0.2).add(new THREE.SphereGeometry(0.24, 14, 8, 0, Math.PI * 2, 0, 1), '#dfe3e8', -0.55, 1.78, -0.2, { rx: 2.3 });
  // 환전 수송 트럭
  b.box(0.52, 0.32, 0.3, '#c9773b', -0.55, 0.2, 0.92).box(0.18, 0.24, 0.28, '#e7a663', -0.92, 0.2, 0.92);
  [-0.88, -0.42].forEach((x) => b.cylinder(0.075, 0.075, 0.34, '#1d1e24', x, 0.0, 0.92, { rx: Math.PI / 2, segments: 10 }));
  b.tree(0.95, 0.85, 0.6, 0.05, NIGHT_TREE);
  return b.build();
}

function insurance() {
  const b = new ModelBuilder();
  b.box(2.5, 0.1, 1.8, '#77736d');
  b.box(2.0, 2.2, 1.2, '#8f5a48', 0, 0.1, -0.1);
  for (let i = 0; i < 6; i += 1) b.box(2.08, 0.07, 1.28, '#c9b9a6', 0, 0.1 + i * 0.44, -0.1);
  [-0.68, 0.68].forEach((x) =>
    b.windows({ cols: 3, rows: 5, width: 0.62, height: 2.2, x, y: 0.12, z: -0.1, wall: 0.6, w: 0.17, h: 0.27, color: '#5d93ad', lit: { ratio: 0.6, color: '#ffe3a6' } })
  );
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 4, rows: 5, width: 1.1, height: 2.2, y: 0.12, z: -0.1, wall: 1.0, w: 0.19, h: 0.27, color: '#5d93ad', lit: LIT })
  );
  b.box(0.66, 2.42, 0.2, '#a5644e', 0, 0.1, 0.5).box(0.76, 0.1, 0.28, '#d8c9b5', 0, 2.52, 0.5);
  b.box(0.46, 0.95, 0.04, '#1b2536', 0, 1.02, 0.61);
  [['#6fd3a0', 0.24], ['#ffc65c', 0.38], ['#6fb7ff', 0.52]].forEach(([c, h], i) =>
    b.box(0.09, h, 0.05, c, -0.14 + i * 0.14, 1.1, 0.62, { glow: true })
  );
  b.box(0.4, 0.5, 0.06, '#2b3a4a', 0, 0.1, 0.6).box(0.3, 0.42, 0.08, '#ffe3a6', 0, 0.12, 0.6, { glow: true });
  // 방패 모양 표식
  b.cylinder(0.19, 0.19, 0.06, '#ffffff', 0, 2.2, 0.63, { rx: Math.PI / 2 }).cylinder(0.14, 0.14, 0.08, '#3f8fd6', 0, 2.19, 0.63, { rx: Math.PI / 2 });
  b.box(1.3, 0.3, 0.08, '#2a2f3c', 0, 2.66, 0.45);
  b.sign('INSURANCE', 1.22, 0.24, 0, 2.81, 0.495, { bg: '#f4f1ea', fg: '#28507c' });
  [-1.05, 1.05].forEach((x) => b.tree(x, 0.72, 0.72, 0.06, NIGHT_TREE));
  return b.build();
}

function stock() {
  const b = new ModelBuilder();
  b.box(2.5, 0.1, 1.8, '#6e7078');
  b.box(2.05, 1.75, 1.15, '#1f3350', 0, 0.1, -0.1).box(2.12, 0.1, 1.22, '#c6c8cc', 0, 1.85, -0.1);
  [-1.0, -0.42, 0.42, 1.0].forEach((x) => b.box(0.13, 1.85, 0.16, '#d6d7da', x, 0.1, 0.5));
  [-0.71, 0.71].forEach((x) =>
    b.windows({ cols: 2, rows: 5, width: 0.44, height: 1.7, x, y: 0.12, z: -0.1, wall: 0.58, w: 0.17, h: 0.24, color: '#3a7fc0', lit: { ratio: 0.5, color: '#9adcff' } })
  );
  ['left', 'right'].forEach((side) =>
    b.windows({ side, cols: 4, rows: 5, width: 1.05, height: 1.7, y: 0.12, z: -0.1, wall: 1.025, w: 0.18, h: 0.24, color: '#3a7fc0', lit: LIT })
  );
  b.box(0.84, 2.3, 0.3, '#e4e5e8', 0, 0.1, 0.44).box(0.94, 0.1, 0.4, '#f5f5f7', 0, 2.4, 0.44);
  b.windows({ cols: 3, rows: 4, width: 0.66, height: 1.15, y: 0.78, wall: 0.6, w: 0.17, h: 0.22, color: '#3a7fc0', lit: { ratio: 0.7, color: '#ffe3a6' } });
  b.box(0.5, 0.5, 0.05, '#23252d', 0, 0.1, 0.6).box(0.38, 0.42, 0.07, '#ffd98a', 0, 0.12, 0.6, { glow: true });
  b.sign('STOCK', 0.72, 0.22, 0, 2.17, 0.602, { bg: '#16233a', fg: '#7fe0b0' });
  // 옥상 상승 그래프
  [0.2, 0.34, 0.5, 0.7].forEach((h, i) => b.box(0.14, h, 0.14, '#4fd394', -0.88 + i * 0.2, 1.95, -0.2, { glow: true }));
  [-1.08, 1.08].forEach((x) => b.tree(x, 0.74, 0.62, 0.06, NIGHT_TREE));
  return b.build();
}

// 위로 갈수록 좁아지는 사각 기둥
function taper(b, bottom, top, h, depthRatio, color, y, options) {
  const geo = new THREE.CylinderGeometry(top / Math.SQRT2, bottom / Math.SQRT2, h, 4);
  geo.rotateY(Math.PI / 4);
  return b.add(geo, color, options?.x ?? 0, y + h / 2, 0, { sz: depthRatio, ...options });
}

function company1() {
  const b = new ModelBuilder();
  const H = 5.4;
  const widthAt = (t) => 1.55 - t * 0.35;
  b.box(1.9, 0.3, 1.5, '#2c3950');
  taper(b, widthAt(0), widthAt(0.84), H * 0.84, 0.62, '#1c6fae', 0.3);
  for (let i = 1; i < 24; i += 1) {
    const w = widthAt((i / 24) * 0.84) + 0.03;
    b.box(w, 0.035, w * 0.62 + 0.02, i % 3 ? '#47b4ec' : '#9be4ff', 0, 0.3 + (H * 0.84 * i) / 24, 0, { glow: true });
  }
  // 꼭대기의 네모난 구멍
  const y = 0.3 + H * 0.84;
  [-0.52, 0.52].forEach((x) => b.box(0.2, 0.7, 0.7, '#1c6fae', x, y, 0).box(0.22, 0.03, 0.72, '#9be4ff', x, y + 0.35, 0, { glow: true }));
  b.box(1.24, 0.2, 0.74, '#2a86c6', 0, y + 0.66).box(1.26, 0.04, 0.76, '#b9efff', 0, y + 0.86, 0, { glow: true });
  return b.build();
}

function company2() {
  const b = new ModelBuilder();
  b.box(1.8, 0.35, 1.5, '#55585f').box(1.5, 0.12, 1.2, '#7b7f87', 0, 0.35);
  let y = 0.47;
  [[1.12, 1.35], [1.0, 1.05], [0.88, 0.8], [0.74, 0.58], [0.58, 0.4], [0.4, 0.3], [0.24, 0.24]].forEach(([w, h], tier) => {
    b.box(w, h, w, '#6c7078', 0, y);
    b.box(w * 0.5, h, w + 0.08, '#858a93', 0, y).box(w + 0.08, h, w * 0.5, '#858a93', 0, y);
    b.box(w + 0.14, 0.06, w + 0.14, '#b9bec7', 0, y + h - 0.03);
    if (tier < 5) {
      const rows = Math.max(1, Math.round(h / 0.2));
      const opt = { cols: 4, rows, width: w * 0.9, height: h - 0.08, y, wall: w / 2 + 0.03, w: 0.09, h: 0.1, color: '#39404d', lit: { ratio: 0.55, color: '#ffdf9a' } };
      ['front', 'left', 'right'].forEach((side) => b.windows({ ...opt, side }));
    }
    y += h;
  });
  b.cylinder(0.01, 0.07, 0.7, '#dfe3ea', 0, y).ball(0.05, '#ff6a5a', 0, y + 0.7, 0, { glow: true });
  return b.build();
}

function company3() {
  const b = new ModelBuilder();
  b.cylinder(1.0, 1.05, 0.35, '#39465c', 0, 0, 0, { segments: 6 });
  const floors = 26;
  const step = 0.23;
  for (let i = 0; i < floors; i += 1) {
    const t = i / floors;
    const r = 0.86 - t * 0.36;
    const y = 0.35 + i * step;
    const ry = t * 1.9; // 층마다 조금씩 비틀어 올림
    b.cylinder(r * 0.985, r, step * 0.8, i % 2 ? '#3f5f86' : '#35527a', 0, y, 0, { segments: 6, ry });
    b.cylinder(r * 0.95, r * 0.95, step * 0.2, i % 4 === 0 ? '#ffe3a6' : '#7fb6e6', 0, y + step * 0.8, 0, { segments: 6, ry, glow: true });
  }
  // 공사용 크레인
  const top = 0.35 + floors * step;
  b.box(0.08, 0.7, 0.08, '#c2412f', 0.1, top).box(1.05, 0.07, 0.07, '#c2412f', -0.18, top + 0.68, 0, { rz: -0.35 }).box(0.18, 0.12, 0.14, '#8c2d20', 0.36, top + 0.42);
  return b.build();
}

export const BUILDING_FACTORIES = {
  food: restaurant,
  mall,
  bank,
  cafe,
  bustop: busStop,
  exchange,
  insurance,
  stock,
  company1,
  company2,
  company3,
};
