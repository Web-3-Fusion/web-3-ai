const express = require('express');
const router = express.Router();

router.get('/prices', async (req, res) => {
  const { data } = req.body;
  const mockPrices = {
    BTC: { price: 67450 + Math.random() * 500, change: (Math.random() - 0.5) * 4 },
    ETH: { price: 3450 + Math.random() * 100, change: (Math.random() - 0.5) * 5 },
    SOL: { price: 145 + Math.random() * 10, change: (Math.random() - 0.5) * 6 },
    XLM: { price: 0.12 + Math.random() * 0.01, change: (Math.random() - 0.5) * 3 },
  };
  res.json({ success: true, data: mockPrices });
});

router.get('/signals', async (req, res) => {
  const signals = [
    { indicator: 'RSI', value: Math.round(30 + Math.random() * 40), signal: Math.random() > 0.5 ? 'BUY' : 'SELL' },
    { indicator: 'MACD', value: parseFloat((Math.random() * 200).toFixed(2)), signal: Math.random() > 0.5 ? 'BUY' : 'SELL' },
    { indicator: 'Moving Avg', value: Math.round(65000 + Math.random() * 3000), signal: 'NEUTRAL' },
    { indicator: 'Bollinger', value: parseFloat((Math.random() * 5000 + 62000).toFixed(2)), signal: Math.random() > 0.5 ? 'BUY' : 'SELL' },
  ];
  res.json({ success: true, data: signals });
});

module.exports = router;
