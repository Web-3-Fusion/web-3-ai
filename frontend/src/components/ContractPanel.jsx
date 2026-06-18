import { useState } from 'react';
import { Shield, Plus, Activity, Code } from 'lucide-react';
import { registerSource, submitInference, getSource } from '../api';

export default function ContractPanel() {
  const [secretKey, setSecretKey] = useState('');
  const [sourceName, setSourceName] = useState('');
  const [trustScore, setTrustScore] = useState(85);
  const [dataKey, setDataKey] = useState('BTC_PRICE');
  const [value, setValue] = useState(67000);
  const [confidence, setConfidence] = useState(80);
  const [publicKey, setPublicKey] = useState('');
  const [sourceInfo, setSourceInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (msg, type = 'info') => {
    setLogs((prev) => [{ msg, type, time: new Date().toLocaleTimeString() }, ...prev]);
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const res = await registerSource(secretKey, sourceName, trustScore);
      addLog(`Source "${sourceName}" registered — tx: ${res.data.txHash?.slice(0, 16)}...`, 'success');
    } catch (e) { addLog(`Error: ${e.message}`, 'error'); }
    setLoading(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await submitInference(secretKey, dataKey, value, confidence);
      addLog(`Inference submitted for ${dataKey} — tx: ${res.data.txHash?.slice(0, 16)}...`, 'success');
    } catch (e) { addLog(`Error: ${e.message}`, 'error'); }
    setLoading(false);
  };

  const handleGetSource = async () => {
    setLoading(true);
    try {
      const res = await getSource(publicKey);
      setSourceInfo(res.data.data);
      addLog(`Source data retrieved for ${publicKey.slice(0, 8)}...`, 'info');
    } catch (e) { addLog(`Error: ${e.message}`, 'error'); }
    setLoading(false);
  };

  return (
    <div className="panel contract-panel">
      <div className="panel-header">
        <h2><Shield size={20} /> Stellar Smart Contract</h2>
        <span className="badge">Soroban</span>
      </div>

      <div className="contract-grid">
        <div className="card">
          <h3><Plus size={16} /> Register Data Source</h3>
          <label>Secret Key</label>
          <input value={secretKey} onChange={(e) => setSecretKey(e.target.value)} type="password" className="input mono" />
          <label>Source Name</label>
          <input value={sourceName} onChange={(e) => setSourceName(e.target.value)} className="input" />
          <label>Trust Score (0-100)</label>
          <div className="range-group">
            <input type="range" min={0} max={100} value={trustScore} onChange={(e) => setTrustScore(Number(e.target.value))} />
            <span>{trustScore}</span>
          </div>
          <button className="btn-primary" onClick={handleRegister} disabled={loading}>
            Register Source
          </button>
        </div>

        <div className="card">
          <h3><Activity size={16} /> Submit Inference</h3>
          <label>Secret Key</label>
          <input value={secretKey} onChange={(e) => setSecretKey(e.target.value)} type="password" className="input mono" />
          <label>Data Key</label>
          <input value={dataKey} onChange={(e) => setDataKey(e.target.value)} className="input mono" />
          <label>Value</label>
          <input type="number" value={value} onChange={(e) => setValue(Number(e.target.value))} className="input" />
          <label>Confidence (0-100)</label>
          <div className="range-group">
            <input type="range" min={0} max={100} value={confidence} onChange={(e) => setConfidence(Number(e.target.value))} />
            <span>{confidence}</span>
          </div>
          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            Submit Inference
          </button>
        </div>

        <div className="card">
          <h3><Code size={16} /> Query Source</h3>
          <label>Public Key</label>
          <input value={publicKey} onChange={(e) => setPublicKey(e.target.value)} className="input mono" />
          <button className="btn-secondary" onClick={handleGetSource} disabled={loading}>
            Get Source
          </button>
          {sourceInfo && (
            <div className="result-box">
              <div className="result-item"><span>Name</span><strong>{sourceInfo.name}</strong></div>
              <div className="result-item"><span>Trust Score</span><strong>{sourceInfo.trust_score}</strong></div>
              <div className="result-item"><span>Active</span><strong>{sourceInfo.is_active ? 'Yes' : 'No'}</strong></div>
            </div>
          )}
        </div>
      </div>

      <div className="log-section">
        <h3>Transaction Log</h3>
        <div className="log-container">
          {logs.length === 0 && <p className="hint">No transactions yet. Deploy the contract and interact above.</p>}
          {logs.map((log, i) => (
            <div key={i} className={`log-entry ${log.type}`}>
              <span className="log-time">{log.time}</span>
              <span className="log-msg">{log.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
