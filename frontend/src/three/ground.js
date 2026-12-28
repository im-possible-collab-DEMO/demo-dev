// 바닥에 입힐 그림(벽돌길, 도로 등)과 섬 모양을 만드는 도구
import * as THREE from 'three';

export function createCanvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// 현재 clip 영역을 벽돌 무늬로 채움
export function paintBricks(ctx, area, { size, colors, gap, random }) {
  const [x0, y0, x1, y1] = area;
  const [w, h] = size;
  ctx.fillStyle = gap;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let row = 0, y = y0; y < y1; y += h, row += 1) {
    for (let x = x0 - (row % 2 ? w / 2 : 0); x < x1; x += w) {
      ctx.fillStyle = colors[Math.floor(random() * colors.length)];
      ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
    }
  }
}

// 위에서 본 외곽선(points: [x, z])으로 판을 만듦. top은 윗면 높이
export function createSlab(points, { depth, top, color, scale = 1, texture, bounds }) {
  const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x * scale, -z * scale)));
  const group = new THREE.Group();

  const side = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true })
  );
  side.rotation.x = -Math.PI / 2;
  side.position.y = top - depth;
  side.receiveShadow = true;
  group.add(side);

  if (texture) {
    const geo = new THREE.ShapeGeometry(shape);
    const pos = geo.attributes.position;
    const [x0, z0, x1, z1] = bounds;
    for (let i = 0; i < pos.count; i += 1) {
      geo.attributes.uv.setXY(i, (pos.getX(i) - x0) / (x1 - x0), 1 - (-pos.getY(i) - z0) / (z1 - z0));
    }
    const surface = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texture, roughness: 0.95 }));
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = top + 0.004;
    surface.receiveShadow = true;
    group.add(surface);
  }
  return group;
}

// 건물을 지을 수 있는 빈 자리 표시 (점선 원 + 더하기)
export function createSlotMarker(radius, { fill, line }) {
  const texture = createCanvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 10]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(128, 98);
    ctx.lineTo(128, 158);
    ctx.moveTo(98, 128);
    ctx.lineTo(158, 128);
    ctx.stroke();
  });
  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 40),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  return mesh;
}
