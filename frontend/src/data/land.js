// 마을 넓히기: 기본 마을 둘레의 칸(cell)에 길과 건물 자리를 놓는 규칙
// 칸은 'x,z' 문자열(예: '3,0'), 땅은 { 칸: 'road' | 'plot' } 형태로 저장
export const LAND = {
  spend: {
    size: 2.4,
    origin: [0, 0],
    blocked: ([x, z]) => Math.max(Math.abs(x), Math.abs(z)) <= 2, // 기본 섬이 차지한 칸
    range: { x: [-6, 6], z: [-6, 6] },
    // 기본 마을의 길과 이어지는 칸. to: 이어질 지점
    gates: {
      '0,3': { to: [0, 4.4] },
      '0,-3': { to: [0, -4.4] },
      '3,0': { to: [4.4, 0] },
      '-3,0': { to: [-4.4, 0] },
    },
  },
  invest: {
    size: 2.892,
    origin: [3.025, -2.375],
    blocked: ([x, z]) => (x >= -3 && x <= 2 && z >= -1 && z <= 6) || (x === -4 && z >= 4 && z <= 6),
    range: { x: [-7, 5], z: [-5, 9] },
    gates: {
      '-4,0': { to: [-5.2, -2.375] },
      '-4,3': { to: [-6.6, 6.3] },
      '3,0': { to: [9.2, -2.375] },
      '3,3': { to: [9.2, 6.3] },
      '0,-2': { to: [3.025, -6.4] },
      '0,7': { to: [3.025, 15.1] },
    },
  },
};

export const MAX_CELLS = 40; // 휴대폰에서도 부드럽게 움직이도록 둔 한도

export const parseCell = (cell) => cell.split(',').map(Number);
export const plotId = (cell) => `p:${cell}`;
export const cellOfSlot = (id) => (String(id).startsWith('p:') ? String(id).slice(2) : null);

export const cellCenter = (mode, cell) => {
  const { size, origin } = LAND[mode];
  const [x, z] = parseCell(cell);
  return [origin[0] + x * size, origin[1] + z * size];
};

export const cellAt = (mode, x, z) => {
  const { size, origin } = LAND[mode];
  return `${Math.round((x - origin[0]) / size)},${Math.round((z - origin[1]) / size)}`;
};

export const neighbors = (cell) => {
  const [x, z] = parseCell(cell);
  return [`${x + 1},${z}`, `${x - 1},${z}`, `${x},${z + 1}`, `${x},${z - 1}`];
};

function isFree(mode, land, cell) {
  const { blocked, range } = LAND[mode];
  const [x, z] = parseCell(cell);
  const inside = x >= range.x[0] && x <= range.x[1] && z >= range.z[0] && z <= range.z[1];
  return inside && !blocked([x, z]) && !land[cell];
}

// 지금 놓을 수 있는 칸. 길은 마을 입구나 다른 길 옆, 건물 자리는 길 옆에만 놓을 수 있음
export function getCandidates(mode, land, kind) {
  if (Object.keys(land).length >= MAX_CELLS) return [];
  const cells = new Set(kind === 'road' ? Object.keys(LAND[mode].gates) : []);
  Object.entries(land).forEach(([cell, type]) => {
    if (type === 'road') neighbors(cell).forEach((n) => cells.add(n));
  });
  return [...cells].filter((cell) => isFree(mode, land, cell));
}

// 지웠을 때 마을과 끊어지는 땅이 생기면 지울 수 없음
export function canRemove(mode, land, cell) {
  const rest = { ...land };
  delete rest[cell];
  const reached = new Set();
  const queue = Object.keys(LAND[mode].gates).filter((g) => rest[g] === 'road');
  while (queue.length) {
    const current = queue.pop();
    if (reached.has(current)) continue;
    reached.add(current);
    if (rest[current] === 'road') queue.push(...neighbors(current).filter((n) => rest[n]));
  }
  return Object.keys(rest).every((c) => reached.has(c));
}

// 마을 넓히기 도구
export const LAND_TOOLS = [
  { key: 'road', label: '길', icon: '┼', hint: '파란 칸을 누르면 길이 이어져요.' },
  { key: 'plot', label: '건물 자리', icon: '⌂', hint: '길 옆의 초록 칸을 누르면 건물 자리가 생겨요.' },
  { key: 'move', label: '건물 옮기기', icon: '⇄', hint: '옮길 건물을 눌러 주세요.' },
  { key: 'erase', label: '지우기', icon: '×', hint: '지울 길이나 자리를 눌러 주세요. 건물은 보관돼요.' },
];
