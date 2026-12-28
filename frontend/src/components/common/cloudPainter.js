// 구름을 노이즈로 계산해서 캔버스에 그림.
// 위아래 가장자리는 뭉게뭉게 피어오르고, 가운데는 화면을 완전히 덮는 구름 띠

const SIZE = 256;

function createNoise() {
  const perm = new Uint8Array(SIZE * 2);
  const gx = new Float32Array(SIZE);
  const gy = new Float32Array(SIZE);
  for (let i = 0; i < SIZE; i += 1) {
    perm[i] = i;
    const a = Math.random() * Math.PI * 2;
    gx[i] = Math.cos(a);
    gy[i] = Math.sin(a);
  }
  for (let i = SIZE - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  perm.copyWithin(SIZE, 0, SIZE);

  // 2D 펄린 노이즈 (-0.7 ~ 0.7)
  return (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    const dx = x - xf;
    const dy = y - yf;
    const xi = xf & 255;
    const yi = yf & 255;
    const u = dx * dx * dx * (dx * (dx * 6 - 15) + 10);
    const v = dy * dy * dy * (dy * (dy * 6 - 15) + 10);
    const a = perm[perm[xi] + yi];
    const b = perm[perm[xi + 1] + yi];
    const c = perm[perm[xi] + yi + 1];
    const d = perm[perm[xi + 1] + yi + 1];
    const top = gx[a] * dx + gy[a] * dy + u * (gx[b] * (dx - 1) + gy[b] * dy - gx[a] * dx - gy[a] * dy);
    const low = gx[c] * dx + gy[c] * (dy - 1);
    const bottom = low + u * (gx[d] * (dx - 1) + gy[d] * (dy - 1) - low);
    return top + v * (bottom - top);
  };
}

// 둥근 솜뭉치 무늬: 흩뿌린 점마다 봉긋한 언덕이 생김 (0 ~ 1)
function createPuffs() {
  const px = new Float32Array(SIZE * SIZE);
  const py = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < px.length; i += 1) {
    px[i] = Math.random();
    py[i] = Math.random();
  }
  return (x, y) => {
    const xf = Math.floor(x);
    const yf = Math.floor(y);
    let nearest = 4;
    for (let j = -1; j <= 1; j += 1) {
      for (let i = -1; i <= 1; i += 1) {
        const cell = ((yf + j) & 255) * SIZE + ((xf + i) & 255);
        const dx = xf + i + px[cell] - x;
        const dy = yf + j + py[cell] - y;
        const d = dx * dx + dy * dy;
        if (d < nearest) nearest = d;
      }
    }
    return Math.max(0, 1 - nearest);
  };
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (a, b, v) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// 가로세로로 번갈아 평균을 내어 부드럽게 만듦
function blur(source, w, h, radius) {
  const pass = (src, count, length, stepIn, stepOut) => {
    const out = new Float32Array(src.length);
    for (let line = 0; line < count; line += 1) {
      const at = (i) => line * stepOut + Math.min(length - 1, Math.max(0, i)) * stepIn;
      let sum = 0;
      for (let i = -radius; i <= radius; i += 1) sum += src[at(i)];
      for (let i = 0; i < length; i += 1) {
        out[at(i)] = sum / (radius * 2 + 1);
        sum += src[at(i + radius + 1)] - src[at(i - radius)];
      }
    }
    return out;
  };
  let result = source;
  for (let i = 0; i < 2; i += 1) {
    result = pass(result, h, w, 1, w);
    result = pass(result, w, h, w, 1);
  }
  return result;
}

// width, height, edge: 화면에 보일 크기(px). edge는 피어오르는 가장자리의 높이
export function paintCloud({ width, height, edge, light, shade, opacity = 1 }) {
  const step = 1.5; // 계산량을 줄이려고 1.5px 단위로 그린 뒤 부드럽게 확대
  const w = Math.ceil(width / step);
  const h = Math.ceil(height / step);
  const noise = createNoise();
  const puffs = createPuffs();
  const unit = (step / width) * 3; // 구름 덩어리의 크기

  // 1) 구름의 두께(높이) 계산: 크고 작은 솜뭉치를 겹쳐 뭉게구름의 덩어리를 만듦
  const field = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const py = y * step;
    const fromEdge = Math.min(py, height - py);
    const fade = 1 - smooth(0, edge * 0.5, fromEdge); // 그림 끝에서 구름이 뚝 잘리지 않게 함
    for (let x = 0; x < w; x += 1) {
      const nx = x * unit;
      const ny = y * unit;
      // 솜뭉치가 너무 동그랗지 않게 살짝 일그러뜨림
      const wx = nx + noise(nx * 1.7 + 9, ny * 1.7) * 0.3 + noise(nx * 7, ny * 7 + 5) * 0.07;
      const wy = ny + noise(nx * 1.7, ny * 1.7 + 31) * 0.3 + noise(nx * 7 + 3, ny * 7) * 0.07;
      let billow = 0;
      let amp = 0.5;
      let freq = 1;
      for (let o = 0; o < 4; o += 1) {
        billow += puffs(wx * freq + o * 17, wy * freq * 1.15 + o * 7) * amp;
        amp *= 0.46;
        freq *= 2.1;
      }
      // 봉우리마다 높이가 다르도록 가장자리 선을 굽이치게 함
      const upper = edge * (0.5 + noise(nx * 0.62, 3.3) * 0.75);
      const lower = edge * (0.5 + noise(nx * 0.62 + 40, 43.3) * 0.75);
      const cover = Math.min(py - upper, height - py - lower) / Math.max(edge * 0.42, 75); // 띠가 얇아도 뭉게뭉게한 윤곽이 남도록
      field[y * w + x] = Math.min(cover, 1.5) + (billow - 0.3) * 1.25 - fade * 1.2;
    }
  }

  // 2) 부드럽게 만든 두께의 기울기로 빛과 그림자를 계산 (빛은 왼쪽 위에서)
  const soft = blur(field, w, h, 5);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(w, h);
  const reach = 7;
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const i = y * w + x;
      const value = field[i];
      const alpha = smooth(0.2, 0.55, value);
      if (alpha <= 0) continue;
      const left = soft[y * w + Math.max(0, x - reach)];
      const right = soft[y * w + Math.min(w - 1, x + reach)];
      const up = soft[Math.max(0, y - reach) * w + x];
      const down = soft[Math.min(h - 1, y + reach) * w + x];
      const slope = (right - left) * 0.7 + (down - up) * 1.1;
      // 덩어리 사이 골은 푸르스름하게, 봉긋한 곳은 하얗게
      const depth = (value - soft[i]) * 0.55;
      const mist = noise(x * unit * 0.8 + 50, y * unit * 0.8) * 0.45;
      const lit = smooth(-0.1, 1, 0.66 + slope * 1.0 + depth + mist);
      const p = i * 4;
      for (let c = 0; c < 3; c += 1) image.data[p + c] = shade[c] + (light[c] - shade[c]) * lit;
      image.data[p + 3] = 255 * alpha * opacity;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
