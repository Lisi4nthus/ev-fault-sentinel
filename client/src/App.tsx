import { useState } from 'react';
import Header from './components/layout/Header';
import TabNav from './components/layout/TabNav';
import FaultPage from './pages/FaultPage';
import HistoryPage from './pages/HistoryPage';

function App() {
  const [activeTab, setActiveTab] = useState<'fault' | 'history'>('fault');

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <TabNav activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'fault' ? <FaultPage /> : <HistoryPage />}
    </div>
  );
}

export default App;
