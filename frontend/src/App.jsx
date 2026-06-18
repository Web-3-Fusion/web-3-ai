import { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import MarketPanel from './components/MarketPanel';
import AnalysisPanel from './components/AnalysisPanel';
import ContractPanel from './components/ContractPanel';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'market' && <MarketPanel />}
        {activeTab === 'analysis' && <AnalysisPanel />}
        {activeTab === 'contract' && <ContractPanel />}
      </main>
    </div>
  );
}
