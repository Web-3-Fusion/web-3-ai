require('dotenv').config();
const express = require('express');
const cors = require('cors');
const StellarService = require('./services/stellar');
const AIService = require('./services/aiService');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const stellarService = new StellarService(
  process.env.STELLAR_RPC_URL || 'https://soroban-testnet.stellar.org',
  process.env.STELLAR_NETWORK_PASSPHRASE || 'Test SDF Network ; September 2025',
  process.env.CONTRACT_ID || ''
);

const aiService = new AIService(
  process.env.AI_API_KEY || '',
  process.env.AI_MODEL_ENDPOINT
);

const contractRoutes = require('./routes/contract')(stellarService);
const aiRoutes = require('./routes/ai')(aiService);
const marketRoutes = require('./routes/market');

app.use('/api/contract', contractRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/market', marketRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', network: 'Stellar Soroban', version: '1.0.0' });
});

app.listen(PORT, () => {
  console.log(`AI Web3 Fusion Backend running on port ${PORT}`);
  console.log(`Stellar Network: ${process.env.STELLAR_RPC_URL || 'testnet'}`);
});

module.exports = app;
