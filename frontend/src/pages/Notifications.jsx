import TopBar from '../components/common/TopBar';
import BottomNav from '../components/common/BottomNav';
import './Notifications.css';

const NOTICES = [
  { id: 1, date: '7월 18일', title: '7월 예산 설정을 아직 안 하셨어요', body: '이번 달 예산을 등록하고 소비를 관리해보세요.' },
  { id: 2, date: '7월 15일', title: '감정 zone 새 패턴 발견', body: '심박수가 높았던 날의 소비 패턴을 확인해보세요.' },
  { id: 3, date: '7월 10일', title: '쇼핑 카테고리 지출 주의', body: '이번 달 쇼핑 지출이 예산의 50%를 넘었어요.' },
];

function Notifications() {
  return (
    <div className="notifications-container">
      <TopBar title="알림" showBack />
      <div className="notice-list">
        {NOTICES.map((n) => (
          <div key={n.id} className="notice-item">
            <span className="notice-date">{n.date}</span>
            <p className="notice-title">{n.title}</p>
            <p className="notice-body">{n.body}</p>
          </div>
        ))}
      </div>
      <BottomNav active={null} />
    </div>
  );
}

export default Notifications;