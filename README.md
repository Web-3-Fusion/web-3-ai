# AI & Web3 Fusion

A full-stack decentralized application that combines artificial intelligence with Stellar's Soroban smart contracts for on-chain data fusion and analysis.

## Architecture

```
ai-web3-fusion/
├── contracts/          # Stellar Soroban smart contract (Rust)
├── backend/            # Node.js/Express API server
├── frontend/           # React + Vite dashboard
└── package.json        # Root orchestration scripts
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Smart Contract** | Rust, Soroban SDK 21.7.7, Stellar Network |
| **Backend** | Node.js 24, Express 5, @stellar/stellar-sdk |
| **Frontend** | React 19, Vite 8, Recharts, Lucide React |
| **AI** | OpenAI API (optional), weighted fusion fallback |

## Smart Contract

The Soroban contract (`contracts/src/lib.rs`) provides:

- **`register_source`** — Register an AI data source with a trust score
- **`submit_inference`** — Submit an inference result on-chain
- **`fuse_data`** — Compute a trust-weighted consensus value from all sources
- **`update_trust_score`** / **`deactivate_source`** — Manage source reputation

### Build & Test

```bash
cd contracts
cargo build --release --target wasm32v1-none
cargo test
```

The compiled WASM binary is at `contracts/target/wasm32v1-none/release/ai_fusion_contract.wasm`.

## Backend API

The Express server runs on port `3001` by default.

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/market/prices` | GET | Mock crypto prices (BTC, ETH, SOL, XLM) |
| `/api/market/signals` | GET | Trading signals (RSI, MACD, etc.) |
| `/api/ai/analyze` | POST | Run AI analysis on market data |
| `/api/ai/fuse` | POST | Fuse multiple predictions via weighted consensus |
| `/api/contract/register-source` | POST | Register a data source on Stellar |
| `/api/contract/submit-inference` | POST | Submit inference to Stellar |
| `/api/contract/source/:publicKey` | GET | Get source info |
| `/api/contract/fuse/:dataKey` | GET | Get fused data from chain |

### Run

```bash
cd backend
cp .env.example .env   # configure your keys
npm start
```

## Frontend

React dashboard with four panels:

- **Dashboard** — Price cards, AI prediction chart, trading signals
- **Market** — Asset bar chart, technical indicators, price table
- **Analysis** — AI market analysis, off-chain fusion, on-chain query
- **Contract** — Register sources, submit inferences, transaction log

### Run

```bash
cd frontend
npm run dev
```

The dev server proxies `/api` requests to the backend (port 3001).

## Quick Start

```bash
# From project root
npm install                    # installs concurrently
npm run dev                    # runs backend + frontend concurrently

# Or run individually:
npm run contract:test          # test the smart contract
npm run backend:dev            # API server on :3001
npm run frontend:dev           # React dev server on :5173
```

## Deployment

### Smart Contract

1. Install the Soroban CLI: `cargo install soroban-cli`
2. Build: `cargo build --release --target wasm32v1-none`
3. Deploy:
   ```bash
   soroban contract deploy \
     --wasm target/wasm32v1-none/release/ai_fusion_contract.wasm \
     --source <YOUR_SECRET_KEY> \
     --rpc-url https://soroban-testnet.stellar.org \
     --network-passphrase "Test SDF Network ; September 2025"
   ```
4. Copy the deployed contract ID into `backend/.env` as `CONTRACT_ID`.

### Backend

Set environment variables in `backend/.env`:

```
PORT=3001
STELLAR_RPC_URL=https://soroban-testnet.stellar.org
STELLAR_NETWORK_PASSPHRASE=Test SDF Network ; September 2025
CONTRACT_ID=<deployed-contract-id>
AI_API_KEY=<optional-openai-key>
```

## License

MIT
