// src/pages/EmotionZone.jsx
import { useMemo, useState } from 'react';
import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import { HeartIcon, TrendDownIcon, TrendUpIcon } from '../components/common/Icons';
import moodGreat from '../assets/mood-great.png';
import moodCalm from '../assets/mood-calm.png';
import moodNormal from '../assets/mood-normal.png';
import moodTired from '../assets/mood-tired.png';
import moodStress from '../assets/mood-stress.png';
import { dateOf, formatDay, monthOf, thisMonth, today } from '../data/dates';
import { MOOD_LEVEL, getDaySpending, getMoodPattern, getMoods } from '../data/stats';
import { saveMood, useVillage } from '../data/village';
import './EmotionZone.css';

const TABS = [
  { key: 'record', label: '기록' },
  { key: 'stats', label: '통계' },
];

const MOODS = [
  { key: 'great', image: moodGreat, label: '좋음' },
  { key: 'calm', image: moodCalm, label: '평온' },
  { key: 'normal', image: moodNormal, label: '보통' },
  { key: 'tired', image: moodTired, label: '지침' },
  { key: 'stress', image: moodStress, label: '스트레스' },
];

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const LEGEND = [
  { level: 'calm', label: '안정' },
  { level: 'normal', label: '보통' },
  { level: 'stress', label: '스트레스' },
];

const moodOf = (key) => MOODS.find((m) => m.key === key);

// 앞뒤 달 날짜까지 포함해서 주 단위로 꽉 채운 달력 칸 만들기
function buildCalendar(month) {
  const [y, m] = month.split('-').map(Number);
  const offset = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();
  const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;
  return Array.from({ length: cellCount }, (_, i) => {
    const date = new Date(y, m - 1, i - offset + 1);
    const inMonth = date.getMonth() === m - 1;
    return { id: i, date: date.getDate(), day: inMonth ? `${month}-${String(date.getDate()).padStart(2, '0')}` : null };
  });
}

function RecordTab() {
  const village = useVillage();
  const mine = village.moods.find((m) => m.day === today());
  const [selectedMood, setSelectedMood] = useState(mine?.mood ?? 'normal');
  const [diary, setDiary] = useState(mine?.text ?? '');
  const [saved, setSaved] = useState(false);
  const recent = getMoods(village).slice(0, 3);
  const spentToday = getDaySpending(village, today());

  const handleSubmit = () => {
    saveMood({ day: today(), mood: selectedMood, text: diary.trim() });
    setSaved(true);
  };

  return (
    <div className="emotion-record">
      <div className="card bpm-card">
        <HeartIcon size={20} />
        <span className="bpm-label">오늘 평균 심박수</span>
        <span className="bpm-value">76 bpm</span>
      </div>
      <div className="card bpm-card">
        <TrendUpIcon size={20} />
        <span className="bpm-label">오늘 지출</span>
        <span className="bpm-value">{spentToday.toLocaleString()}원</span>
      </div>

      <p className="section-label">오늘 기분은 어땠나요?</p>
      <div className="mood-row">
        {MOODS.map((mood) => (
          <button
            key={mood.key}
            className={`mood-item ${selectedMood === mood.key ? 'selected' : ''}`}
            aria-pressed={selectedMood === mood.key}
            onClick={() => {
              setSelectedMood(mood.key);
              setSaved(false);
            }}
          >
            <span className="mood-face">
              <img src={mood.image} alt="" />
            </span>
            <span className="mood-label">{mood.label}</span>
          </button>
        ))}
      </div>

      <label className="section-label" htmlFor="diary">
        한 줄 일기
      </label>
      <textarea
        id="diary"
        className="card diary-input"
        placeholder="오늘 하루는 어땠나요?"
        value={diary}
        onChange={(e) => {
          setDiary(e.target.value);
          setSaved(false);
        }}
      />

      <button className="emotion-submit" onClick={handleSubmit}>
        {saved ? '기록했어요 ✓' : mine ? '오늘 기록 수정하기' : '기록하기'}
      </button>

      <p className="section-label">최근 기록</p>
      <div className="recent-list">
        {!recent.length && <p className="empty-note">아직 기록이 없어요.</p>}
        {recent.map((rec) => {
          const mood = moodOf(rec.mood);
          return (
            <div key={rec.day} className="card recent-item">
              <img src={mood.image} alt="" className="recent-face" />
              <div>
                <p className="recent-title">
                  {mood.label} / 지출 {getDaySpending(village, rec.day).toLocaleString()}원
                </p>
                <p className="recent-text">
                  {formatDay(rec.day)}
                  {rec.text && ` / ${rec.text}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function describePatterns({ difference, stressTop }) {
  const patterns = [];
  if (difference !== null) {
    const more = difference >= 0;
    patterns.push({
      type: more ? 'negative' : 'positive',
      icon: more ? <TrendUpIcon size={22} /> : <TrendDownIcon size={22} />,
      text: '스트레스받거나 지친 날, 하루 평균 지출이 안정적인 날보다 ',
      strong: `${Math.abs(difference)}% ${more ? '많았어요.' : '적었어요.'}`,
    });
  }
  if (stressTop) {
    patterns.push({
      type: 'negative',
      icon: <HeartIcon size={22} />,
      text: '스트레스받거나 지친 날 가장 많이 쓴 곳은 ',
      strong: `${stressTop.label} (${stressTop.total.toLocaleString()}원)이에요.`,
    });
  }
  return patterns;
}

function StatsTab() {
  const village = useVillage();
  const month = thisMonth();
  const [selected, setSelected] = useState(today);
  const moods = useMemo(
    () => Object.fromEntries(getMoods(village).filter((m) => monthOf(m.day) === month).map((m) => [m.day, m.mood])),
    [village, month]
  );
  const patterns = describePatterns(getMoodPattern(village, month));

  return (
    <div className="emotion-stats">
      <div className="card calendar-card">
        <div className="calendar-header">
          <span>{Number(month.slice(5))}월 감정 캘린더</span>
          <span>{month.replace('-', '.')}</span>
        </div>
        <div className="calendar-grid">
          {WEEKDAYS.map((w) => (
            <span key={w} className="calendar-weekday">
              {w}
            </span>
          ))}
          {buildCalendar(month).map((cell) =>
            cell.day ? (
              <button
                key={cell.id}
                className={`calendar-day ${moods[cell.day] ? `level-${MOOD_LEVEL[moods[cell.day]]}` : ''}`}
                aria-pressed={selected === cell.day}
                disabled={cell.day > today()}
                onClick={() => setSelected(cell.day)}
              >
                {dateOf(cell.day)}
              </button>
            ) : (
              <span key={cell.id} className="calendar-day level-outside">
                {cell.date}
              </span>
            )
          )}
        </div>
        <div className="calendar-legend">
          {LEGEND.map((item) => (
            <span key={item.level}>
              <i className={`level-${item.level}`} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <p className="calendar-selected">
        {formatDay(selected)} · {moods[selected] ? moodOf(moods[selected]).label : '감정 기록 없음'} · 지출{' '}
        <b>{getDaySpending(village, selected).toLocaleString()}원</b>
      </p>

      <p className="pattern-title">이번 달 발견한 패턴</p>
      {!patterns.length && <p className="empty-note">감정과 소비 기록이 더 쌓이면 패턴을 찾아 드려요.</p>}
      {patterns.map((p) => (
        <div key={p.text} className={`pattern-card ${p.type}`}>
          {p.icon}
          <p>
            {p.text}
            <strong>{p.strong}</strong>
          </p>
        </div>
      ))}
    </div>
  );
}

function EmotionZone() {
  const [tab, setTab] = useState('record'); // record | stats

  return (
    <div className="page">
      <TopBar title="감정 zone" />

      <div className="emotion-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={tab === t.key ? 'active' : ''}
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'record' ? <RecordTab /> : <StatsTab />}

      <BottomNav active="emotion" />
    </div>
  );
}

export default EmotionZone;
