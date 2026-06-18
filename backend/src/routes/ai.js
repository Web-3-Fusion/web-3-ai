const express = require('express');
const router = express.Router();

module.exports = function (aiService) {
  router.post('/analyze', async (req, res) => {
    try {
      const { data } = req.body;
      const result = await aiService.analyzeMarket(data);
      res.json({ success: true, data: result });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/fuse', async (req, res) => {
    try {
      const { predictions } = req.body;
      const result = await aiService.fusePredictions(predictions);
      res.json({ success: true, data: result });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
};
