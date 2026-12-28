// 마을 넓히기 도구 모음 (화면 아래쪽)
import { LAND_TOOLS } from '../../data/land';
import './LandEditor.css';

function LandEditor({ tool, message, canUndo, onTool, onUndo, onDone }) {
  return (
    <div className="land-editor">
      <p className="land-hint" role="status">
        {message}
      </p>
      <div className="land-tools">
        {LAND_TOOLS.map((t) => (
          <button key={t.key} aria-pressed={tool === t.key} onClick={() => onTool(t.key)}>
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>
      <div className="land-actions">
        <button onClick={onUndo} disabled={!canUndo}>
          되돌리기
        </button>
        <button className="land-done" onClick={onDone}>
          완료
        </button>
      </div>
    </div>
  );
}

export default LandEditor;
