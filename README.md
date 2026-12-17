# SoraSignals Assignment

A React and TypeScript editorial fintech interface for exploring a fictional cross-venue arbitrage workflow. The project includes an opportunity scanner, profitability calculator, analytics previews, alert/watchlist concepts, and SoraPilot chat backed by Google's Gemini API through a Node.js/Express server.

The figures, venues, exchanges, quotes, alerts, and opportunities shown in the app are static or illustrative sample data. The project does not connect to live exchange feeds or execute trades.

## Features

- Responsive editorial landing page and section navigation
- Light/dark themes with persisted preference
- Filterable and sortable fictional opportunity scanner
- Opportunity detail preview and calculator handoff
- Profitability calculator with fee, slippage, and gas inputs
- Alerts/watchlist conceptual preview
- Gemini-backed SoraPilot chat with follow-up history
- Public Binance live market ticker snapshots and WebSocket streaming with configurable pairs
- Ethereum Uniswap V3 ETH/USDC pool data from official pool state calls
- Binance/Uniswap CEX-DEX quote and estimated-cost monitor
- Keyboard/focus styling and reduced-motion support

## Technology stack

- Frontend: React, TypeScript, Vite
- Frontend tooling: Oxlint
- Backend: Node.js, Express
- AI integration: Google Gen AI SDK
- Styling: plain CSS

## Repository layout

- `src/` - React application
- `public/` - static public assets
- `backend/` - Express/Gemini API server
- `backend/.env.example` - backend environment template
- `.env.example` - frontend environment template

## Local frontend setup

Prerequisites: Node.js 20 or newer and npm.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

By default, Vite proxies `/api` requests to `http://localhost:3001`, so leave `VITE_API_BASE_URL` empty for local development.

For a separately hosted backend, set `VITE_API_BASE_URL` in the frontend environment to the backend origin (for example, `https://api.example.com`). Do not include a trailing `/`; the app requests `/api/chat`.

Frontend market-stream variables are optional:

- `VITE_MARKET_DATA_PAIRS` - comma-separated fallback symbols used before the backend snapshot loads
- The frontend connects to the existing Express backend's `/ws/market-data` relay.

The frontend will normally run at `http://localhost:5173`.

## Local backend setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm start
```

Edit `backend/.env` and provide your own Gemini API key. `backend/.env` is ignored by Git and must never be committed.

Backend variables:

- `GEMINI_API_KEY` - required server-side Gemini API key
- `PORT` - optional Express port (defaults to `3001`)
- `FRONTEND_URL` - allowed frontend origin for CORS (defaults to `http://localhost:5173`)
- `BINANCE_BASE_URL` - public Binance API origin (defaults to `https://api.binance.com`)
- `MARKET_DATA_PAIRS` - comma-separated Binance symbols (defaults to `BTCUSDT,ETHUSDT,SOLUSDT,BNBUSDT,XRPUSDT`)
- `MARKET_DATA_CACHE_MS` - backend cache lifetime in milliseconds (defaults to `15000`)
- `BINANCE_TIMEOUT_MS` - upstream request timeout in milliseconds (defaults to `8000`)
- `BINANCE_WS_URL` - public Binance WebSocket origin used by the backend relay (defaults to `wss://stream.binance.com:9443`)
- `ETHEREUM_RPC_URL` - Ethereum JSON-RPC endpoint for Uniswap V3 pool calls (defaults to `https://ethereum.publicnode.com`)
- `DEX_DATA_CACHE_MS` - DEX endpoint cache lifetime (defaults to `30000`)
- `DEX_REQUEST_TIMEOUT_MS` - Ethereum RPC timeout (defaults to `10000`)
- `TELEGRAM_BOT_TOKEN` - Telegram bot token kept only in backend environment variables
- `TELEGRAM_CHAT_ID` - optional default Telegram chat ID
- `TELEGRAM_API_BASE` - Telegram Bot API origin (defaults to `https://api.telegram.org`)

For development, run the frontend and backend in separate terminals. The backend health endpoint is `http://localhost:3001/api/health`.
The public market snapshot endpoint is `http://localhost:3001/api/market-data`; it uses Binance public endpoints and does not require an API key.

## Frontend scripts

```powershell
npm run dev
npm run lint
npm run build
npm run preview
```

## Backend scripts

```powershell
cd backend
npm start
npm run dev
```

## Environment and secrets

- Store `GEMINI_API_KEY` only in `backend/.env` or the backend hosting provider's secret environment.
- Never add a Gemini key to `VITE_*` variables or to committed files.
- `.env`, `.env.*`, and backend environment files are ignored except for tracked `.env.example` templates.
- Frontend environment values are public to browsers; use `VITE_API_BASE_URL` only for a non-secret backend origin.

## Separate deployment

Deploy the frontend and backend as separate services.

### Frontend

Suitable platforms include Vercel or Netlify. Configure the build command as `npm run build` and the publish directory as `dist`. Set `VITE_API_BASE_URL` to the deployed backend origin.

Example:

```text
VITE_API_BASE_URL=https://your-backend.example.com
```

Configure the frontend host as a SPA if the platform requires explicit SPA routing. This project currently uses section/hash navigation and does not require client-side routes.

### Backend

Suitable platforms include Render or Railway. Set the backend root directory to `backend`, start command to `npm start`, and configure `GEMINI_API_KEY`, `PORT` if required by the platform, and `FRONTEND_URL` to the exact deployed frontend origin. Do not upload `backend/.env`; use the host's secret/environment settings.

Because CORS is configured for `FRONTEND_URL`, update that value when the frontend origin changes. If the platform supplies `PORT`, allow the server to read it; otherwise keep the default `3001`.

## Verification

From the repository root:

```powershell
npm run lint
npm run build
```

With the backend running:

```powershell
Invoke-RestMethod http://localhost:3001/api/health
```

Browser verification for responsive layouts and interactions is documented in the final QA report.
