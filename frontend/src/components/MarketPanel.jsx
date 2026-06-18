import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RefreshCw } from 'lucide-react';
import { getPrices, getSignals } from '../api';

export default function MarketPanel() {
  const [prices, setPrices] = useState(null);
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([getPrices(), getSignals()]);
      setPrices(pRes.data.data);
      setSignals(sRes.data.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const barData = prices
    ? Object.entries(prices).map(([k, v]) => ({ name: k, price: v.price }))
    : [];

  return (
    <div className="panel market-panel">
      <div className="panel-header">
        <h2>Market Data</h2>
        <button className="btn-secondary" onClick={fetchData} disabled={loading}>
          <RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh
        </button>
      </div>

      <div className="chart-section">
        <h3>Asset Prices</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
            <XAxis dataKey="name" stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid #333' }} />
            <Bar dataKey="price" fill="#7c3aed" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="signals-section">
        <h3>Technical Indicators</h3>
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

      {prices && (
        <div className="price-table-section">
          <h3>All Prices</h3>
          <table className="price-table">
            <thead>
              <tr><th>Asset</th><th>Price</th><th>24h Change</th></tr>
            </thead>
            <tbody>
              {Object.entries(prices).map(([k, v]) => (
                <tr key={k}>
                  <td><strong>{k}</strong></td>
                  <td>${k === 'XLM' ? v.price.toFixed(4) : v.price.toFixed(2)}</td>
                  <td className={v.change > 0 ? 'green' : 'red'}>{v.change.toFixed(2)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
