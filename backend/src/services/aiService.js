const axios = require('axios');

class AIService {
  constructor(apiKey, modelEndpoint = 'https://api.openai.com/v1') {
    this.apiKey = apiKey;
    this.modelEndpoint = modelEndpoint;
  }

  async analyzeMarket(data) {
    if (this.apiKey) {
      try {
        const response = await axios.post(
          `${this.modelEndpoint}/chat/completions`,
          {
            model: 'gpt-4',
            messages: [
              {
                role: 'system',
                content: 'You are a Web3 market analyst. Analyze the provided data and return a JSON with prediction value (integer) and confidence (0-100).',
              },
              {
                role: 'user',
                content: `Analyze this market data and predict the next trend value: ${JSON.stringify(data)}`,
              },
            ],
            temperature: 0.3,
          },
          { headers: { Authorization: `Bearer ${this.apiKey}` } }
        );
        const content = response.data.choices[0].message.content;
        return JSON.parse(content);
      } catch (err) {
        console.error('AI API error, using fallback:', err.message);
        return this.fallbackAnalysis(data);
      }
    }
    return this.fallbackAnalysis(data);
  }

  fallbackAnalysis(data) {
    const values = Object.values(data).filter(v => typeof v === 'number');
    const avg = values.length > 0
      ? values.reduce((a, b) => a + b, 0) / values.length
      : 50000;
    const noise = (Math.random() - 0.5) * avg * 0.1;
    return {
      prediction: Math.round(avg + noise),
      confidence: Math.min(85, Math.round(60 + Math.random() * 25)),
    };
  }

  async fusePredictions(predictions) {
    const weights = predictions.map(p => p.confidence);
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const weightedSum = predictions.reduce(
      (sum, p) => sum + p.value * p.confidence,
      0
    );
    const fusedValue = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;
    const avgConfidence = Math.round(
      predictions.reduce((sum, p) => sum + p.confidence, 0) / predictions.length
    );
    return {
      fusedValue,
      confidence: avgConfidence,
      sourceCount: predictions.length,
    };
  }
}

module.exports = AIService;
