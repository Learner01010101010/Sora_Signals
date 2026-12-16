
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = process.env.PORT || 3001;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_MESSAGES = 12;
const MAX_HISTORY_MESSAGE_LENGTH = 4000;

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173'
}));

app.use(express.json({ limit: '200kb' }));

if (!process.env.GEMINI_API_KEY) {
  console.error('GEMINI_API_KEY is missing from backend/.env');
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SoraPilot AI backend' });
});

app.post('/api/chat', async (req, res) => {
  try {
    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return res.status(400).json({ error: 'A JSON message is required.' });
    }

    const { message, history = [] } = body;

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a message.'
      });
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return res.status(400).json({
        error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
      });
    }

    if (!Array.isArray(history) || history.length > MAX_HISTORY_MESSAGES) {
      return res.status(400).json({
        error: `Conversation history must contain no more than ${MAX_HISTORY_MESSAGES} messages.`
      });
    }

    const historyIsValid = history.every((entry) =>
      entry &&
      typeof entry === 'object' &&
      !Array.isArray(entry) &&
      (entry.role === 'user' || entry.role === 'model') &&
      typeof entry.content === 'string' &&
      entry.content.trim().length > 0 &&
      entry.content.length <= MAX_HISTORY_MESSAGE_LENGTH
    );

    if (!historyIsValid) {
      return res.status(400).json({
        error: 'Conversation history contains an invalid message.'
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: [
        ...history.map(({ role, content }) => ({
          role,
          parts: [{ text: content.trim() }]
        })),
        {
          role: 'user',
          parts: [{ text: message.trim() }]
        }
      ],
      config: {
        abortSignal: AbortSignal.timeout(60000),
        systemInstruction: `
          You are SoraPilot, an AI arbitrage research assistant
          on the SoraSignals platform.

          Help users understand cryptocurrency arbitrage,
          centralized and decentralized exchanges, trading fees,
          network fees, spreads, liquidity, and trading risks.

          Explain concepts clearly and provide useful examples.

          Never invent live prices, exchange liquidity, or
          executable arbitrage opportunities.

          If the user asks for live market data, explain that
          live exchange feeds are not connected to this assistant.

          Distinguish illustrative calculations from verified
          market information. Never guarantee profits.

          The landing page's ETH/USDC examples are illustrative only:
          (1) HeliosEX → PulseSwap v3 at $25,000 notional uses a
          $3,276.40 buy ask, $3,304.80 sell bid, 8/5 bps venue fees,
          $3.90 estimated gas, and 11.5 bps estimated slippage. The
          modeled result is about +60.6 bps / +$151.55 net.
          (2) HeliosEX → OrbitPool uses 38.8 bps gross spread,
          8/30 bps venue fees, $17 estimated gas, and 18 bps slippage,
          resulting in about -24 bps / -$60.05 net at $25,000.
          (3) On the PulseSwap v3 route, $5,000 sizing uses 3.5 bps
          slippage and $100,000 sizing uses 35 bps; fixed $3.90 gas
          contributes 7.8 bps and 0.39 bps respectively.
          On the illustrative Arbitrum route, about 62.2 bps of
          variable edge offsets $3.90 fixed gas at roughly $627
          notional. This is a sample calculation only.
          Explain filtering as a general concept; do not claim a
          specific production engine algorithm unless supplied by data.
          All prices, costs, and results are static examples, never
          current market data or evidence of production engine behavior.

          Be conversational, concise, and helpful.
        `,
        maxOutputTokens: 800
      }
    });

    if (typeof response.text !== 'string' || !response.text.trim()) {
      throw new Error('Gemini returned an empty response.');
    }

    res.json({
      reply: response.text.trim()
    });

  } catch (error) {
    console.error(
      'Gemini request failed:',
      error instanceof Error ? error.message : error
    );

    res.status(500).json({
      error: 'SoraPilot could not respond right now. Please try again.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`SoraPilot backend running at http://localhost:${PORT}`);
});
