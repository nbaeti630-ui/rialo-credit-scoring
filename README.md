# Rialo Reactive Credit Scoring System

On-chain credit scoring dengan reactive transaction alerts, dibangun untuk challenge Rialo.

## 🏗️ Architecture

```
rialo-credit-scoring/
├── contracts/          # Solidity smart contracts
│   ├── CreditScoring.sol
│   ├── LoanManager.sol
│   └── CollateralVault.sol
├── scripts/            # Deployment scripts
├── test/              # Contract tests
├── backend/           # Node.js + Express API
│   ├── indexer/       # On-chain event listeners
│   ├── database/      # PostgreSQL schema
│   └── api/           # REST API endpoints
├── frontend/          # React dashboard
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   └── utils/
│   └── public/
└── docs/              # Documentation

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18
- PostgreSQL >= 14
- Hardhat

### Setup
```bash
npm install
cp .env.example .env
# Edit .env with your credentials
```

### Deploy Contracts
```bash
npm run compile
npm run deploy -- --network sepolia
```

### Start Backend
```bash
cd backend
npm install
npm start
```

### Start Frontend
```bash
cd frontend
npm install
npm start
```

## 📋 Features

- **Credit Scoring Engine** - Real-time on-chain credit scoring
- **Reactive Alerts** - Automatic notifications on score changes
- **Loan Management** - Create and manage loans with dynamic rates
- **Collateral Vault** - Secure collateral management
- **Dashboard** - Real-time visualization and analytics

## 🔗 Tech Stack

- **Blockchain:** Solidity, Hardhat
- **Backend:** Node.js, Express, PostgreSQL
- **Frontend:** React, Tailwind CSS
- **Indexer:** Custom event listeners + The Graph

## 📄 License

MIT
