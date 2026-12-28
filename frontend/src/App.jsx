import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Assets from './pages/Assets';
import Transactions from './pages/Transactions';
import Budget from './pages/Budget';
import Report from './pages/Report';
import MyPage from './pages/MyPage';
import BuildingStudio from './pages/BuildingStudio';
import DandiChat from './pages/DandiChat';
import Notifications from './pages/Notifications';
import Guide from './pages/Guide';
import InvestMain from './pages/InvestMain';
import InvestRecord from './pages/InvestRecords';
import InvestDetail from './pages/InvestDetail';
import InvestAnalysis from './pages/InvestAnalysis';
import EmotionZone from './pages/EmotionZone';
import CloudTransition from './components/common/CloudTransition';

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <CloudTransition>
          <Routes>  
            {/* 두 주소가 같은 화면을 공유해서, 넘어갈 때 3D 마을을 다시 만들지 않음 */}
            <Route element={<Home />}>
              <Route path="/" element={null} />
              <Route path="/main" element={null} />
            </Route>
            <Route path="/assets" element={<Assets />} />  
            <Route path="/transactions" element={<Transactions />} />  
            <Route path="/budget" element={<Budget />} />  
            <Route path="/report" element={<Report />} />  
            <Route path="/mypage" element={<MyPage />} />  
            <Route path="/dandi" element={<DandiChat />} />
            <Route path="/mypage/build" element={<BuildingStudio />} />
            <Route path="/mypage/build/:key" element={<BuildingStudio />} />
            <Route path="/notifications" element={<Notifications />} />  
            <Route path="/guide" element={<Guide />} />  
            <Route path="/invest" element={<InvestMain />} />  
            <Route path="/investrecord" element={<InvestRecord />} />  
            <Route path="/investdetail" element={<InvestDetail />} />  
            <Route path="/analysis" element={<InvestAnalysis />} />  
            <Route path="/emotion" element={<EmotionZone />} />  
          </Routes>
        </CloudTransition>
      </div>
    </BrowserRouter>
  );
}

export default App;