// 사용자가 넓힌 땅: 길과 건물 자리를 칸 단위로 그림
import * as THREE from 'three';
import { LAND, cellCenter, neighbors, parseCell } from '../data/land';
import { ModelBuilder, createRandom } from './ModelBuilder';
import { createCanvasTexture, paintBricks } from './ground';

const TOP = -0.012; // 기본 마을 바닥보다 살짝 낮게 두어 겹친 부분이 깜빡이지 않게 함

const STYLES = {
  spend: {
    road: 0.84,
    layers: [['#8fcb55', 0.32], ['#c97f4c', 0.58], ['#a9643b', 0.5]],
    edge: '#94572f',
    pad: '#f3d6a3',
    padEdge: '#c98a5c',
    shore: [['#d9f3ff', 0.26, -0.95], ['#4fa3d8', 0.58, -0.98]],
    bricks: { size: [34, 18], colors: ['#c98a5c', '#c07f52', '#d29768'], gap: '#a86a42' },
  },
  invest: {
    road: 1.2,
    layers: [['#85827d', 0.35], ['#5b5148', 0.78], ['#453f3d', 0.75]],
    edge: '#b5b2aa',
    pad: '#96938d',
    padEdge: '#b5b2aa',
    line: '#e8c65a',
  },
};

function createBrickTexture({ size, colors, gap }) {
  const texture = createCanvasTexture(204, 216, (ctx) =>
    paintBricks(ctx, [0, 0, 204, 216], { size, colors, gap, random: createRandom(7) })
  );
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// [x0, z0, x1, z1] 사각형들을 벽돌 무늬가 이어지는 한 장의 바닥으로 만듦
function createBrickFloor(rects, style, y) {
  const position = [];
  const uv = [];
  rects.forEach(([x0, z0, x1, z1]) => {
    [[x0, z0], [x0, z1], [x1, z1], [x0, z0], [x1, z1], [x1, z0]].forEach(([x, z]) => {
      position.push(x, y, z);
      uv.push(x / 1.4, -z / 1.48);
    });
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: createBrickTexture(style.bricks), roughness: 0.95 }));
  mesh.receiveShadow = true;
  return mesh;
}

export function createLand(type, land) {
  const { size, gates } = LAND[type];
  const style = STYLES[type];
  const b = new ModelBuilder();
  const roads = [];
  const half = size / 2;
  const w = style.road / 2;

  const flat = ([x0, z0, x1, z1], y, h, color) => b.box(x1 - x0, h, z1 - z0, color, (x0 + x1) / 2, y, (z0 + z1) / 2);
  const grow = ([x0, z0, x1, z1], n) => [x0 - n, z0 - n, x1 + n, z1 + n];
  // (x, z)에서 (tx, tz)까지 곧게 이어지는 폭 width의 사각형
  const strip = (x, z, tx, tz, width) =>
    x === tx
      ? [x - width, Math.min(z, tz), x + width, Math.max(z, tz)]
      : [Math.min(x, tx), z - width, Math.max(x, tx), z + width];
  const ground = (rect) => {
    let y = TOP;
    style.layers.forEach(([color, h]) => {
      y -= h;
      flat(rect, y, h, color);
    });
    style.shore?.forEach(([color, spread, at]) => flat(grow(rect, spread), at - 0.05, 0.05, color));
  };
  const dashes = (x, z, tx, tz) => {
    if (!style.line) return;
    const length = Math.hypot(tx - x, tz - z);
    const count = Math.max(1, Math.round(length / 0.68));
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      const [px, pz] = [x + (tx - x) * t, z + (tz - z) * t];
      b.box(x === tx ? 0.05 : 0.38, 0.004, x === tx ? 0.38 : 0.05, style.line, px, 0.014, pz);
    }
  };

  Object.entries(land).forEach(([cell, kind]) => {
    const [cx, cz] = cellCenter(type, cell);
    const [ix, iz] = parseCell(cell);
    const random = createRandom(Math.abs(ix * 7919 + iz * 104729) + 13);
    ground([cx - half, cz - half, cx + half, cz + half]);

    const linked = neighbors(cell).filter((n) => land[n] && (kind === 'road' || land[n] === 'road'));
    const arms = linked.map((n) => {
      const [nx, nz] = cellCenter(type, n);
      return [(cx + nx) / 2, (cz + nz) / 2];
    });

    if (kind === 'road') {
      roads.push([cx - w, cz - w, cx + w, cz + w]);
      const gate = gates[cell]?.to;
      if (gate) {
        // 기본 마을과 이어지는 길. 사이가 떨어져 있으면 다리가 됨
        arms.push(gate);
        const [gx, gz] = gate;
        const dx = Math.sign(cx - gx);
        const dz = Math.sign(cz - gz);
        const [sx, sz] = [cx - dx * half, cz - dz * half];
        ground(strip(sx, sz, sx - dx * 1.5, sz - dz * 1.5, w + 0.32));
      }
      arms.forEach(([ax, az]) => {
        const [sx, sz] = [cx + Math.sign(ax - cx) * (Math.abs(ax - cx) > 0.01 ? w : 0), cz + Math.sign(az - cz) * (Math.abs(az - cz) > 0.01 ? w : 0)];
        roads.push(strip(sx, sz, ax, az, w));
        dashes(sx, sz, ax, az);
      });
    } else {
      const r = type === 'spend' ? 1.0 : 1.12;
      if (type === 'spend') {
        b.cylinder(r + 0.07, r + 0.07, 0.01, style.padEdge, cx, TOP, cz, { segments: 40 });
        b.cylinder(r, r, 0.016, style.pad, cx, TOP, cz, { segments: 40 });
      } else {
        flat([cx - r - 0.06, cz - r - 0.06, cx + r + 0.06, cz + r + 0.06], TOP, 0.01, style.padEdge);
        flat([cx - r, cz - r, cx + r, cz + r], TOP, 0.016, style.pad);
      }
      // 옆 길에서 건물까지 들어오는 좁은 길
      arms.forEach(([ax, az]) => roads.push(strip(cx + Math.sign(ax - cx) * (Math.abs(ax - cx) > 0.01 ? r * 0.9 : 0), cz + Math.sign(az - cz) * (Math.abs(az - cz) > 0.01 ? r * 0.9 : 0), ax, az, w * 0.55)));
    }

    // 모서리 꾸미기: 나무, 덤불, 가로등
    const night = type === 'invest' ? ['#2f6b3c', '#3b7d47', '#275a33'] : undefined;
    const c = half - 0.36;
    [[-c, -c], [c, -c], [-c, c], [c, c]].forEach(([dx, dz], i) => {
      const [x, z] = [cx + dx + (random() - 0.5) * 0.2, cz + dz + (random() - 0.5) * 0.2];
      const pick = random();
      // 앞쪽(카메라 쪽) 모서리에는 건물을 가리지 않게 낮은 것만 둠
      if (kind === 'road' && i === 0) b.lamp(cx - w - 0.18, cz - w - 0.18, { lit: type === 'invest' });
      else if (i < 2 && pick < 0.5) b.tree(x, z, 0.55 + random() * 0.3, TOP, night);
      else if (i < 2 && pick < 0.7 && type === 'spend') b.pine(x, z, 0.7 + random() * 0.25, TOP);
      else b.rock(0.12 + random() * 0.1, type === 'spend' ? '#5fae45' : '#4a6a45', x, 0.05, z, { detail: 1, sy: 0.8 });
    });
    // 바깥 가장자리의 바위
    if (type === 'spend') {
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dz]) => {
        if (land[`${ix + dx},${iz + dz}`] || (gates[cell] && Math.sign(gates[cell].to[0] - cx) === dx && Math.sign(gates[cell].to[1] - cz) === dz)) return;
        for (let i = 0; i < 6; i += 1) {
          const along = (i / 5 - 0.5) * (size - 0.2);
          const size2 = 0.16 + random() * 0.2;
          b.rock(size2, ['#d98a52', '#c5743f', '#e6a266', '#b8693b'][Math.floor(random() * 4)], cx + dx * half + dz * along, -0.14 + random() * 0.08, cz + dz * half + dx * along, { ry: random() * 3, rx: random(), sy: 0.85 });
        }
      });
    }
  });

  const group = new THREE.Group();
  if (!roads.length && !Object.keys(land).length) return group;
  roads.forEach((r) => flat(grow(r, 0.045), TOP, 0.02, style.edge));
  if (style.bricks) group.add(createBrickFloor(roads, style, 0.011));
  else roads.forEach((r) => flat(r, TOP, 0.022, '#484a52'));
  group.add(b.build());
  return group;
}

// 놓을 수 있는 칸 표시
export function createCellMarkers(type, cells, kind) {
  const { size } = LAND[type];
  const group = new THREE.Group();
  if (!cells.length) return group;
  const color = kind === 'road' ? '#0b63b8' : '#0f8f6c';
  const texture = createCanvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 9;
    ctx.setLineDash([22, 14]);
    ctx.beginPath();
    ctx.roundRect(14, 14, 228, 228, 34);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(128, 88);
    ctx.lineTo(128, 168);
    ctx.moveTo(88, 128);
    ctx.lineTo(168, 128);
    ctx.stroke();
  });
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthTest: false });
  cells.forEach((cell) => {
    const [x, z] = cellCenter(type, cell);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.9, size * 0.9), material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.04, z);
    mesh.renderOrder = 1; // 나무나 건물에 가려지지 않게 맨 위에 그림
    group.add(mesh);
  });
  return group;
}
