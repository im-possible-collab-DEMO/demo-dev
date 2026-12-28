// 건물 만들기 화면 위쪽의 3D 미리보기
import { useEffect, useRef, useState } from 'react';
import './PreviewStage.css';

function PreviewStage({ building, mode, children }) {
  const containerRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let instance = null;
    let cancelled = false;
    import('../../three/createPreview')
      .then(({ createPreview }) => {
        if (cancelled) return;
        instance = createPreview(containerRef.current, mode);
        setPreview(instance);
      })
      .catch((error) => {
        console.error('3D 미리보기를 만들지 못했습니다.', error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      instance?.dispose();
      setPreview(null);
    };
  }, [mode]);

  useEffect(() => {
    preview?.setBuilding(building);
  }, [preview, building]);

  return (
    <div className={`preview-stage preview-${mode}`}>
      <div ref={containerRef} className="preview-canvas" />
      {failed && <p className="preview-error">이 기기에서는 3D 미리보기를 표시할 수 없어요.</p>}
      {children}
    </div>
  );
}

export default PreviewStage;
