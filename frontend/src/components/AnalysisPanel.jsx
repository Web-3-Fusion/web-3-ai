import { useState } from 'react';
import { Brain, BarChart3, Send } from 'lucide-react';
import { analyzeData, fusePredictions, getFusedData } from '../api';

export default function AnalysisPanel() {
  const [inputData, setInputData] = useState('{"BTC": 67400, "ETH": 3450, "volume": 25000000000}');
  const [analysisResult, setAnalysisResult] = useState(null);
  const [fusedResult, setFusedResult] = useState(null);
  const [dataKey, setDataKey] = useState('BTC_PRICE');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    try {
      const data = JSON.parse(inputData);
      const res = await analyzeData(data);
      setAnalysisResult(res.data.data);
    } catch (e) { alert('Error: ' + e.message); }
    setLoading(false);
  };

  const handleFuse = async () => {
    setLoading(true);
    try {
      const predictions = [
        { value: 67500, confidence: 85 },
        { value: 67200, confidence: 78 },
        { value: 67800, confidence: 70 },
      ];
      const res = await fusePredictions(predictions);
      setFusedResult(res.data.data);
    } catch (e) { alert('Error: ' + e.message); }
    setLoading(false);
  };

  const handleChainFuse = async () => {
    setLoading(true);
    try {
      const res = await getFusedData(dataKey);
      setFusedResult(res.data.data);
    } catch (e) { setFusedResult({ error: e.message }); }
    setLoading(false);
  };

  return (
    <div className="panel analysis-panel">
      <div className="panel-header">
        <h2><Brain size={20} /> AI Analysis Engine</h2>
      </div>

      <div className="card">
        <h3>Market Analysis</h3>
        <label>Input Data (JSON)</label>
        <textarea
          value={inputData}
          onChange={(e) => setInputData(e.target.value)}
          rows={4}
          className="input mono"
        />
        <button className="btn-primary" onClick={handleAnalyze} disabled={loading}>
          <BarChart3 size={16} /> Analyze
        </button>
        {analysisResult && (
          <div className="result-box">
            <div className="result-item">
              <span>Prediction</span>
              <strong>{analysisResult.prediction?.toLocaleString()}</strong>
            </div>
            <div className="result-item">
              <span>Confidence</span>
              <strong>{analysisResult.confidence}%</strong>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3>Data Fusion (Off-Chain)</h3>
        <p className="hint">Fuse multiple AI predictions using weighted consensus</p>
        <button className="btn-primary" onClick={handleFuse} disabled={loading}>
          Fuse Predictions
        </button>
        {fusedResult && !fusedResult.error && (
          <div className="result-box">
            <div className="result-item">
              <span>Fused Value</span>
              <strong>{fusedResult.fusedValue?.toLocaleString()}</strong>
            </div>
            <div className="result-item">
              <span>Confidence</span>
              <strong>{fusedResult.confidence}%</strong>
            </div>
            <div className="result-item">
              <span>Sources</span>
              <strong>{fusedResult.sourceCount}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="card">
        <h3>On-Chain Fused Data</h3>
        <label>Data Key</label>
        <input value={dataKey} onChange={(e) => setDataKey(e.target.value)} className="input" />
        <button className="btn-primary" onClick={handleChainFuse} disabled={loading}>
          <Send size={16} /> Query Stellar Contract
        </button>
        {fusedResult && fusedResult.error && (
          <div className="result-box error">
            <p>Not deployed yet — deploy the contract first</p>
            <code>{fusedResult.error}</code>
          </div>
        )}
      </div>
    </div>
  );
}
