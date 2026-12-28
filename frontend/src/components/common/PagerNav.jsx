// "‹ 7월 ›" 형태의 이전/다음 이동 바
import { ChevronIcon } from './Icons';
import './PagerNav.css';

function PagerNav({ label, onPrev, onNext, onLabelClick, nextDisabled = false }) {
  return (
    <div className="pager-nav">
      <button onClick={onPrev} aria-label="이전">
        <ChevronIcon size={24} direction="left" />
      </button>
      {onLabelClick ? (
        <button className="pager-label" onClick={onLabelClick} title="목록으로">
          {label}
        </button>
      ) : (
        <span className="pager-label">{label}</span>
      )}
      <button onClick={onNext} aria-label="다음" disabled={nextDisabled}>
        <ChevronIcon size={24} direction="right" />
      </button>
    </div>
  );
}

export default PagerNav;
