import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Activity, Database } from 'lucide-react';
import { getPrices, getSignals, health } from '../api';

export default function Dashboard() {
  const [prices, setPrices] = useState(null);
  const [signals, setSignals] = useState([]);
  const [healthStatus, setHealthStatus] = useState('');
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    health().then((r) => setHealthStatus(r.data.status)).catch(() => setHealthStatus('offline'));
    getPrices().then((r) => setPrices(r.data.data)).catch(() => {});
    getSignals().then((r) => setSignals(r.data.data)).catch(() => {});
    const mockChart = Array.from({ length: 24 }, (_, i) => ({
      time: `${i}:00`,
      value: 65000 + Math.random() * 4000,
      prediction: 66000 + Math.random() * 3000,
    }));
    setChartData(mockChart);
  }, []);

  return (
    <div className="panel dashboard-panel">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-header">
            <Activity size={20} />
            <span>Network</span>
          </div>
          <div className="stat-value">{healthStatus || '...'}</div>
          <div className="stat-sub">Stellar Soroban</div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <TrendingUp size={20} />
            <span>BTC / USD</span>
          </div>
          <div className="stat-value">
            {prices ? `$${prices.BTC?.price?.toFixed(2) || '...'}` : '...'}
          </div>
          <div className={`stat-sub ${prices?.BTC?.change > 0 ? 'green' : 'red'}`}>
            {prices ? `${prices.BTC?.change?.toFixed(2) || '0'}%` : '...'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <Database size={20} />
            <span>ETH / USD</span>
          </div>
          <div className="stat-value">
            {prices ? `$${prices.ETH?.price?.toFixed(2) || '...'}` : '...'}
          </div>
          <div className={`stat-sub ${prices?.ETH?.change > 0 ? 'green' : 'red'}`}>
            {prices ? `${prices.ETH?.change?.toFixed(2) || '0'}%` : '...'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-header">
            <TrendingDown size={20} />
            <span>XLM / USD</span>
          </div>
          <div className="stat-value">
            {prices ? `$${prices.XLM?.price?.toFixed(4) || '...'}` : '...'}
          </div>
          <div className={`stat-sub ${prices?.XLM?.change > 0 ? 'green' : 'red'}`}>
            {prices ? `${prices.XLM?.change?.toFixed(2) || '0'}%` : '...'}
          </div>
        </div>
      </div>

      <div className="chart-section">
        <h2>AI Price Prediction</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
            <XAxis dataKey="time" stroke="#888" />
            <YAxis stroke="#888" domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333', borderRadius: '8px' }} />
            <Line type="monotone" dataKey="value" stroke="#00d4aa" strokeWidth={2} dot={false} name="Actual" />
            <Line type="monotone" dataKey="prediction" stroke="#7c3aed" strokeWidth={2} strokeDasharray="5 5" dot={false} name="AI Prediction" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="signals-section">
        <h2>Trading Signals</h2>
        <div className="signals-grid">
          {signals.map((s, i) => (
            <div key={i} className="signal-card">
              <div className="signal-indicator">{s.indicator}</div>
              <div className="signal-value">{s.value}</div>
              <div className={`signal-badge ${s.signal === 'BUY' ? 'buy' : s.signal === 'SELL' ? 'sell' : 'neutral'}`}>
                {s.signal}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
