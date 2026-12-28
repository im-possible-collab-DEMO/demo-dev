// src/pages/InvestDetail.jsx
// 증권 상세는 투자 기록 화면(InvestRecords)이 코드로 그리므로 그쪽으로 연결
import { Navigate } from 'react-router-dom';

function InvestDetail() {
  return <Navigate to="/investrecord?category=stock" replace />;
}

export default InvestDetail;
