// 구름 화면 전환: 짧은 구름 띠가 아래에서 위로 빠르게 지나가고,
// 구름이 지나간 자리부터(아래→위) 뒤에 미리 준비된 다음 화면이 드러남
import { useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { CloudContext } from './cloudContext';
import { paintCloud } from './cloudPainter';
import './CloudTransition.css';

const PASS_MS = 2000; // 구름이 지나가는 시간
const EASING = 'cubic-bezier(0.35, 0.1, 0.65, 0.95)';
const MAX_WAIT_MS = 4000; // 3D 준비가 늦어도 이 시간이 지나면 넘어감

// 화면 높이 대비 비율. 뒤쪽 옅은 구름이 앞뒤로 조금 더 길게 이어져 깊이감을 줌
const LAYERS = [
  { edge: 0.67, body: 0.64, light: [240, 247, 254], shade: [186, 210, 234], opacity: 0.6 },
  { edge: 0.63, body: 0.64, light: [255, 255, 255], shade: [178, 204, 230], opacity: 1 },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 3D를 막 만든 직후에는 화면이 잠깐 멈추므로, 움직임이 매끄러워질 때까지 기다림
async function waitUntilSmooth() {
  const until = performance.now() + 1500;
  let last = performance.now();
  for (let smooth = 0; smooth < 4 && last < until; ) {
    await new Promise(requestAnimationFrame);
    const now = performance.now();
    smooth = now - last < 40 ? smooth + 1 : 0;
    last = now;
  }
}

function CloudTransition({ children }) {
  const navigate = useNavigate();
  const overlayRef = useRef(null);
  const sheetsRef = useRef(null); // 미리 그려 둔 구름
  const busyRef = useRef(false);
  const readyRef = useRef(false); // 다음 화면의 3D 마을이 그려졌는지
  const onReadyRef = useRef(null);

  // 버튼을 눌렀을 때 바로 움직이도록 구름을 미리 그려 둠
  const prepare = useCallback(() => {
    const { clientWidth: width, clientHeight: height } = overlayRef.current.parentElement;
    const cached = sheetsRef.current;
    if (cached?.width === width && cached.height === height) return cached;
    const items = LAYERS.map(({ edge, body, ...paint }) => {
      const total = (edge * 2 + body) * height;
      const canvas = paintCloud({ ...paint, width, height: total, edge: edge * height });
      canvas.style.height = `${total}px`;
      return { canvas, total };
    });
    sheetsRef.current = { width, height, items };
    return sheetsRef.current;
  }, []);

  const notifyReady = useCallback((ready) => {
    readyRef.current = ready;
    if (ready) onReadyRef.current?.();
  }, []);

  // cover: 다음 화면을 가리고 있는 현재 화면. 구름을 따라 아래에서부터 걷힘
  const start = useCallback(
    async (path, cover) => {
      if (busyRef.current) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        navigate(path);
        return;
      }
      busyRef.current = true;
      const { height, items } = prepare();
      if (!readyRef.current) {
        await Promise.race([
          new Promise((resolve) => {
            onReadyRef.current = resolve;
          }),
          wait(MAX_WAIT_MS),
        ]);
        onReadyRef.current = null;
        await waitUntilSmooth();
      }

      const overlay = overlayRef.current;
      overlay.replaceChildren(...items.map((s) => s.canvas));
      overlay.hidden = false;
      const options = { duration: PASS_MS, easing: EASING, fill: 'forwards' };
      const animations = items.map(({ canvas, total }) =>
        canvas.animate([{ transform: `translateY(${height}px)` }, { transform: `translateY(${-total}px)` }], options)
      );

      // 앞쪽 구름의 한가운데를 경계로 현재 화면을 잘라 냄.
      // 바깥은 올리고 안쪽은 그만큼 내려서, 내용은 제자리에 있고 보이는 범위만 줄어듦
      if (cover) {
        const { total } = items.at(-1);
        const from = total / 2 / (height + total);
        const wipe = (distance) => [
          { transform: 'translateY(0)' },
          { transform: 'translateY(0)', offset: from },
          { transform: `translateY(${distance}px)`, offset: 1 - from },
          { transform: `translateY(${distance}px)` },
        ];
        animations.push(
          cover.animate(wipe(-height), options),
          cover.firstElementChild.animate(wipe(height), options)
        );
      }

      // 도중에 화면을 벗어나 취소되더라도 정리는 마침
      await Promise.allSettled(animations.map((a) => a.finished));
      navigate(path);
      overlay.hidden = true;
      overlay.replaceChildren();
      items.forEach((s) => s.canvas.getAnimations().forEach((a) => a.cancel()));
      busyRef.current = false;
    },
    [navigate, prepare]
  );

  const value = useMemo(() => ({ start, prepare, notifyReady }), [start, prepare, notifyReady]);

  return (
    <CloudContext.Provider value={value}>
      {children}
      <div ref={overlayRef} className="cloud-overlay" aria-hidden="true" hidden />
    </CloudContext.Provider>
  );
}

export default CloudTransition;
