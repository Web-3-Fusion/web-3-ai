import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: { 'Content-Type': 'application/json' },
});

export const health = () => API.get('/health');
export const getPrices = () => API.get('/market/prices');
export const getSignals = () => API.get('/market/signals');
export const analyzeData = (data) => API.post('/ai/analyze', { data });
export const fusePredictions = (predictions) => API.post('/ai/fuse', { predictions });
export const registerSource = (secretKey, name, trustScore) =>
  API.post('/contract/register-source', { secretKey, name, trustScore });
export const submitInference = (secretKey, dataKey, value, confidence) =>
  API.post('/contract/submit-inference', { secretKey, dataKey, value, confidence });
export const getSource = (publicKey) => API.get(`/contract/source/${publicKey}`);
export const getFusedData = (dataKey) => API.get(`/contract/fuse/${dataKey}`);

export default API;
