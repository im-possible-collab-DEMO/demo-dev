// 작은 도형들을 모아 하나의 3D 모델로 합쳐 주는 도구.
// 색을 꼭짓점에 저장하고 한 덩어리로 합치기 때문에 휴대폰에서도 가볍게 그려짐.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const solidMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
const glowMaterial = new THREE.MeshBasicMaterial({ vertexColors: true }); // 불 켜진 창문, 조명

const matrix = new THREE.Matrix4();
const euler = new THREE.Euler();
const quaternion = new THREE.Quaternion();

// 실행할 때마다 같은 결과가 나오는 난수 (나무 위치 등이 매번 바뀌지 않게)
export function createRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function createSignTexture(text, { bg, fg, width, height, border }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.max(32, Math.round((512 * height) / width));
  const ctx = canvas.getContext('2d');
  const { width: w, height: h } = canvas;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = h * 0.12;
    ctx.strokeRect(0, 0, w, h);
  }
  let size = h * 0.68;
  ctx.font = `800 ${size}px Pretendard, sans-serif`;
  size *= Math.min(1, (w * 0.86) / ctx.measureText(text).width);
  ctx.font = `800 ${size}px Pretendard, sans-serif`;
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h * 0.53);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export class ModelBuilder {
  solid = [];
  glow = [];
  signs = [];

  add(geometry, color, x, y, z, { rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, glow } = {}) {
    let geo = geometry;
    if (geo.index) {
      geo = geometry.toNonIndexed();
      geometry.dispose();
    }
    geo.deleteAttribute('uv');
    euler.set(rx, ry, rz);
    matrix.compose(
      new THREE.Vector3(x, y, z),
      quaternion.setFromEuler(euler),
      new THREE.Vector3(sx, sy, sz)
    );
    geo.applyMatrix4(matrix);

    const c = new THREE.Color(color);
    const count = geo.attributes.position.count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) colors.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    (glow ? this.glow : this.solid).push(geo);
    return this;
  }

  // 아래 도형들의 y는 모두 "바닥" 높이
  box(w, h, d, color, x = 0, y = 0, z = 0, options) {
    return this.add(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, options);
  }

  cylinder(top, bottom, h, color, x = 0, y = 0, z = 0, options = {}) {
    const geo = new THREE.CylinderGeometry(top, bottom, h, options.segments ?? 14);
    return this.add(geo, color, x, y + h / 2, z, options);
  }

  ball(r, color, x, y, z, options) {
    return this.add(new THREE.SphereGeometry(r, 20, 14), color, x, y, z, options);
  }

  rock(r, color, x, y, z, options) {
    return this.add(new THREE.IcosahedronGeometry(r, options?.detail ?? 0), color, x, y, z, options);
  }

  // 삼각 지붕 모양 (정면에서 삼각형이 보임)
  prism(w, h, d, color, x, y, z, options) {
    const shape = new THREE.Shape([
      new THREE.Vector2(-w / 2, 0),
      new THREE.Vector2(w / 2, 0),
      new THREE.Vector2(0, h),
    ]);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    geo.translate(0, 0, -d / 2);
    return this.add(geo, color, x, y, z, options);
  }

  // 벽면에 창문을 격자로 배치. side: front | left | right, wall: 중심에서 벽까지 거리
  windows({ side = 'front', cols, rows, width, height, x = 0, y, z = 0, wall, w, h, color, frame, lit }) {
    const random = createRandom(cols * 31 + rows * 7 + 5);
    const ww = w ?? (width / cols) * 0.62;
    const wh = h ?? (height / rows) * 0.62;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const u = -width / 2 + (width / cols) * (c + 0.5);
        const wy = y + (height / rows) * (r + 0.5) - wh / 2;
        const on = lit && random() < lit.ratio;
        const paint = on ? lit.color : color;
        const place = (pw, ph, py, depth, col, glow) => {
          if (side === 'front') this.box(pw, ph, depth, col, x + u, py, z + wall, { glow });
          else this.box(depth, ph, pw, col, x + (side === 'left' ? -wall : wall), py, z + u, { glow });
        };
        if (frame) place(ww + 0.05, wh + 0.05, wy - 0.025, 0.04, frame, false);
        place(ww, wh, wy, 0.07, paint, on);
      }
    }
    return this;
  }

  sign(text, w, h, x, y, z, { bg = '#5a2d1c', fg = '#fff3d6', border, ry = 0, rx = 0 } = {}) {
    const texture = createSignTexture(text, { bg, fg, border, width: w, height: h });
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: texture })
    );
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, 0);
    this.signs.push(mesh);
    return this;
  }

  tree(x, z, s = 1, y = 0, colors = ['#4f9a3c', '#62b04a', '#3f8733']) {
    this.cylinder(0.07 * s, 0.1 * s, 0.5 * s, '#7a4b2b', x, y, z, { segments: 7 });
    this.rock(0.42 * s, colors[0], x, y + 0.75 * s, z, { detail: 1 });
    this.rock(0.32 * s, colors[1], x - 0.24 * s, y + 0.92 * s, z + 0.1 * s, { detail: 1 });
    this.rock(0.33 * s, colors[1], x + 0.22 * s, y + 0.98 * s, z - 0.04 * s, { detail: 1 });
    this.rock(0.28 * s, colors[2], x + 0.08 * s, y + 0.64 * s, z + 0.26 * s, { detail: 1 });
    return this;
  }

  pine(x, z, s = 1, y = 0) {
    this.cylinder(0.06 * s, 0.09 * s, 0.35 * s, '#6d4428', x, y, z, { segments: 7 });
    this.cylinder(0, 0.46 * s, 0.62 * s, '#2c6b45', x, y + 0.28 * s, z, { segments: 9 });
    this.cylinder(0, 0.37 * s, 0.55 * s, '#347a4e', x, y + 0.62 * s, z, { segments: 9 });
    this.cylinder(0, 0.27 * s, 0.48 * s, '#3f8b5a', x, y + 0.95 * s, z, { segments: 9 });
    return this;
  }

  lamp(x, z, { y = 0, lit = false, h = 0.95 } = {}) {
    this.cylinder(0.07, 0.09, 0.08, '#2e2f3c', x, y, z, { segments: 8 });
    this.cylinder(0.025, 0.035, h, '#2e2f3c', x, y, z, { segments: 6 });
    this.ball(0.085, lit ? '#ffe2a0' : '#fff1c9', x, y + h + 0.05, z, { glow: lit });
    this.cylinder(0.02, 0.1, 0.07, '#2e2f3c', x, y + h + 0.11, z, { segments: 8 });
    return this;
  }

  bench(x, z, ry = 0, color = '#c4552f') {
    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const at = (dx, dz) => [x + dx * cos + dz * sin, z - dx * sin + dz * cos];
    const part = (w, h, d, c, dx, y, dz) => {
      const [px, pz] = at(dx, dz);
      this.box(w, h, d, c, px, y, pz, { ry });
    };
    part(0.75, 0.05, 0.24, color, 0, 0.18, 0);
    part(0.75, 0.2, 0.05, color, 0, 0.26, -0.13);
    part(0.05, 0.18, 0.2, '#4a3428', -0.3, 0, 0);
    part(0.05, 0.18, 0.2, '#4a3428', 0.3, 0, 0);
    return this;
  }

  build() {
    const group = new THREE.Group();
    [
      [this.solid, solidMaterial],
      [this.glow, glowMaterial],
    ].forEach(([list, material]) => {
      if (!list.length) return;
      const mesh = new THREE.Mesh(mergeGeometries(list), material);
      list.forEach((g) => g.dispose());
      mesh.castShadow = material === solidMaterial;
      mesh.receiveShadow = material === solidMaterial;
      group.add(mesh);
    });
    this.signs.forEach((mesh) => group.add(mesh));
    return group;
  }
}
