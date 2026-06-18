const express = require('express');
const router = express.Router();

module.exports = function (stellarService) {
  router.post('/register-source', async (req, res) => {
    try {
      const { secretKey, name, trustScore } = req.body;
      const result = await stellarService.registerSource(secretKey, name, trustScore);
      res.json({ success: true, txHash: result.hash });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/submit-inference', async (req, res) => {
    try {
      const { secretKey, dataKey, value, confidence } = req.body;
      const result = await stellarService.submitInference(secretKey, dataKey, value, confidence);
      res.json({ success: true, txHash: result.hash });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get('/source/:publicKey', async (req, res) => {
    try {
      const source = await stellarService.getSource(req.params.publicKey);
      res.json({ success: true, data: source });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.get('/fuse/:dataKey', async (req, res) => {
    try {
      const fused = await stellarService.fuseData(req.params.dataKey);
      res.json({ success: true, data: fused });
    } catch (err) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
};
