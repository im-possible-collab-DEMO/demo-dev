// 직접 만든 건물의 작은 그림 (3D 모델을 한 장 찍어서 보여 줌)
import { useEffect, useState } from 'react';

function BuildingThumb({ building, mode }) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    let cancelled = false;
    import('../../three/createPreview')
      .then(({ renderThumbnail }) => {
        if (!cancelled) setSrc(renderThumbnail(building, mode));
      })
      .catch(() => {}); // 3D를 쓸 수 없는 기기에서는 빈 칸으로 둠
    return () => {
      cancelled = true;
    };
  }, [building, mode]);

  return src ? <img src={src} alt="" className="pixel-img" /> : null;
}

export default BuildingThumb;
