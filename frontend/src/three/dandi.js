// 단디 3D 모델과 걷기 애니메이션
import * as THREE from 'three';
import { ModelBuilder } from './ModelBuilder';

const BLUE = '#93c3e2';
const DARK_BLUE = '#6fa8cd';
const NAVY = '#27305c';

const WALK_SPEED = 0.32; // 초당 이동 거리 (아주 천천히)
const WALK_TIME = 6; // 이만큼 걷고
const REST_TIME = 2.6; // 이만큼 멈춰서 화면을 보며 손을 흔듦

function part(build, x = 0, y = 0, z = 0) {
  const b = new ModelBuilder();
  build(b);
  const group = b.build();
  group.position.set(x, y, z);
  return group;
}

function createModel() {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  body.add(
    part((b) => {
      b.ball(0.33, BLUE, 0, 0.42, 0, { sy: 0.9, sz: 0.85 });
    })
  );

  // 위에서 내려다봐도 얼굴이 보이도록 고개를 살짝 들게 함
  const head = new THREE.Group();
  head.position.set(0, 0.6, 0);
  head.rotation.x = -0.24;
  body.add(head);
  head.add(
    part((b) => {
      // 머리: 하얀 얼굴 + 뒤통수와 정수리를 덮는 파란 모자
      b.ball(0.53, '#ffffff', 0, 0.94, 0.04, { sx: 1.12, sy: 0.88 });
      b.ball(0.52, BLUE, 0, 0.99, -0.13, { sx: 1.07, sy: 0.9 });
      b.add(new THREE.SphereGeometry(0.56, 28, 12, 0, Math.PI * 2, 0, 1.06), BLUE, 0, 0.97, 0.02, { sx: 1.12, sy: 0.98 });
      b.cylinder(0.05, 0.13, 0.12, DARK_BLUE, 0, 1.48, 0);
      b.ball(0.1, BLUE, 0, 1.64, 0).ball(0.085, BLUE, -0.12, 1.62, 0, { rz: 0.6, sx: 1.4 }).ball(0.08, BLUE, 0.11, 1.65, 0.01, { rz: 0.9, sx: 1.4 });
      // 얼굴: 웃는 눈, 볼터치, 부리
      [-0.23, 0.23].forEach((x) => {
        b.add(new THREE.TorusGeometry(0.075, 0.02, 8, 16, Math.PI), NAVY, x, 0.98, 0.52, { rx: -0.05, ry: x * 1.1 });
        b.ball(0.085, '#ffb3c7', x * 1.35, 0.87, 0.475, { sy: 0.6, sz: 0.3, ry: x * 1.8 });
      });
      b.add(new THREE.OctahedronGeometry(0.1), '#f5ad27', 0, 0.9, 0.56, { sy: 0.72, sz: 0.9 });
    }, 0, -0.6, 0)
  );

  const wing = (side) =>
    part((b) => b.ball(0.14, DARK_BLUE, side * 0.15, -0.12, 0, { sx: 0.75, sy: 1.7, sz: 0.6, rz: side * 0.7 }), side * 0.27, 0.55, 0.02);
  const leg = (side) =>
    part((b) => b.cylinder(0.035, 0.035, 0.17, '#f5ad27', 0, -0.17, 0, { segments: 8 }).ball(0.085, '#f5ad27', 0, -0.17, 0.045, { sy: 0.4, sz: 1.35 }), side * 0.13, 0.19, 0);

  const wings = [wing(-1), wing(1)];
  const legs = [leg(-1), leg(1)];
  body.add(...wings);
  root.add(...legs);
  return { root, body, wings, legs };
}

function turnToward(from, to, amount) {
  const diff = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + diff * amount;
}

// path: THREE.Curve (닫힌 길). 길을 따라 조금 걷고 쉬기를 계속 반복
export function createDandi(path, { scale = 1, start = 0, still = false } = {}) {
  const { root, body, wings, legs } = createModel();
  root.scale.setScalar(scale);

  const length = path.getLength();
  const tangent = new THREE.Vector3();
  let progress = start;
  let timer = 0;
  let stride = 0; // 0: 멈춤, 1: 걷는 중 (부드럽게 전환)
  let step = 0;
  let time = 0;

  path.getPointAt(progress, root.position);

  const update = (dt, { talking, cameraYaw }) => {
    time += dt;
    if (!talking) timer = (timer + dt) % (WALK_TIME + REST_TIME);
    const walking = !talking && !still && timer < WALK_TIME;
    stride += ((walking ? 1 : 0) - stride) * Math.min(1, dt * 5);

    progress = (progress + (WALK_SPEED * stride * dt) / length) % 1;
    path.getPointAt(progress, root.position);
    path.getTangentAt(progress, tangent);
    // 걸을 때도 얼굴이 보이도록 화면 쪽으로 살짝 몸을 돌림
    const heading = walking ? turnToward(Math.atan2(tangent.x, tangent.z), cameraYaw, 0.35) : cameraYaw;
    root.rotation.y = turnToward(root.rotation.y, heading, Math.min(1, dt * 4));

    // 뒤뚱뒤뚱 걷는 동작
    step += dt * 7.5 * stride;
    const swing = Math.sin(step) * stride;
    legs[0].rotation.x = swing * 0.75;
    legs[1].rotation.x = -swing * 0.75;
    body.rotation.z = swing * 0.085;
    body.position.y = Math.abs(Math.cos(step)) * 0.045 * stride + Math.sin(time * 2.2) * 0.012 * (1 - stride);
    const wave = (1 - stride) * (still ? 0 : 1);
    wings[0].rotation.set(-swing * 0.5, 0, 0);
    wings[1].rotation.set(swing * 0.5, 0, wave * (1.35 + Math.sin(time * 9) * 0.3));
  };

  return { object: root, update };
}
