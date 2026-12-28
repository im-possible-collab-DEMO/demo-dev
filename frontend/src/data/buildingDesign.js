// 건물 디자인에서 고를 수 있는 것들. 3D 모양은 three/customBuilding.js에서 만듦
export const SHAPES = [
  { key: 'house', label: '집' },
  { key: 'shop', label: '상점' },
  { key: 'classic', label: '기둥 건물' },
  { key: 'round', label: '둥근 탑' },
  { key: 'tower', label: '빌딩' },
];

export const ROOFS = [
  { key: 'gable', label: '뾰족 지붕' },
  { key: 'pyramid', label: '사각뿔' },
  { key: 'dome', label: '돔' },
  { key: 'flat', label: '평평' },
  { key: 'garden', label: '옥상 정원' },
];

export const WINDOWS = [
  { key: 'square', label: '네모' },
  { key: 'arch', label: '아치' },
  { key: 'wide', label: '넓은 창' },
];

export const DECORATIONS = [
  { key: 'tree', label: '나무' },
  { key: 'flower', label: '꽃 화분' },
  { key: 'bench', label: '벤치' },
  { key: 'lamp', label: '가로등' },
  { key: 'flag', label: '깃발' },
  { key: 'balloon', label: '풍선' },
];

export const WALL_COLORS = ['#fbeccb', '#f3b63f', '#e9884a', '#d9654a', '#f2b8c6', '#93c3e2', '#3c9d92', '#8fc79a', '#a99bd6', '#dcd6c8', '#33507c'];
export const ROOF_COLORS = ['#cb4a30', '#8a4a30', '#e5a13c', '#2f8a80', '#4f9a3c', '#3f7fc0', '#27305c', '#8566b5', '#d9738c', '#5e6470', '#f5f1e8'];

export const DEFAULT_DESIGN = {
  spend: { shape: 'house', wall: '#fbeccb', roof: 'gable', roofColor: '#cb4a30', window: 'square', sign: '', decorations: ['flower'] },
  invest: { shape: 'tower', wall: '#33507c', roof: 'flat', roofColor: '#f5f1e8', window: 'wide', sign: '', decorations: ['lamp'] },
};

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const randomDesign = (sign) => ({
  shape: pick(SHAPES).key,
  wall: pick(WALL_COLORS),
  roof: pick(ROOFS).key,
  roofColor: pick(ROOF_COLORS),
  window: pick(WINDOWS).key,
  sign,
  decorations: DECORATIONS.filter(() => Math.random() < 0.4).map((d) => d.key),
});
