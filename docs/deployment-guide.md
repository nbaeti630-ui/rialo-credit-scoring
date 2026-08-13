# Rialo Reactive Credit Scoring — Deployment Guide

**Status:** Production-Ready  
**Target:** Live demo for Rialo Challenge judges  
**Estimated Time:** 30-45 minutes

---

## Prerequisites

Before deploying, ensure you have:
- ✅ GitHub repo: `https://github.com/nbaeti630-ui/rialo-credit-scoring`
- ✅ Node.js v18+ and npm installed
- ✅ MetaMask wallet with Sepolia ETH (for contract deployment)
- ✅ Accounts on Railway, Vercel, and Sepolia RPC access

---

## Phase 1: Smart Contract Deployment to Sepolia

### 1.1 Get Sepolia ETH
1. Visit https://sepoliafaucet.com/
2. Enter your wallet address
3. Request test ETH (0.5 - 1 ETH per request)
4. Wait 1-2 minutes for confirmation

### 1.2 Configure Environment
Edit `.env` file in project root:
```env
PRIVATE_KEY=0xYOUR_WALLET_PRIVATE_KEY
ETHEREUM_RPC_URL=https://rpc.sepolia.org
ETHERSCAN_API_KEY=your_etherscan_api_key
```

**Security:** Never commit `.env` to git. It's already in `.gitignore`.

### 1.3 Deploy Contracts
```bash
cd /home/ubuntu/rialo-credit-scoring
npx hardhat run scripts/deploy.js --network sepolia
```

Expected output:
```
Starting deployment script...
Deploying CreditScoring...
CreditScoring deployed to: 0x...
Deploying LoanManager...
LoanManager deployed to: 0x...
```

### 1.4 Update .env with Deployed Addresses
```env
CREDIT_SCORING_ADDRESS=0xDEPLOYED_CREDIT_SCORING_ADDRESS
LOAN_MANAGER_ADDRESS=0xDEPLOYED_LOAN_MANAGER_ADDRESS
```

### 1.5 Verify Contracts on Etherscan
```bash
npx hardhat verify --network sepolia CREDIT_SCORING_ADDRESS
npx hardhat verify --network sepolia LOAN_MANAGER_ADDRESS
```

---

## Phase 2: Backend Deployment to Railway

### 2.1 Prepare Backend
Create `backend/Procfile`:
```
web: node src/index.js
```

Create `backend/.env.example`:
```env
PORT=3001
DATABASE_URL=postgresql://user:pass@host:5432/rialo_credit
ETHEREUM_RPC_URL=https://rpc.sepolia.org
CREDIT_SCORING_ADDRESS=0x...
LOAN_MANAGER_ADDRESS=0x...
```

### 2.2 Deploy to Railway

**Option A: Railway CLI**
```bash
cd /home/ubuntu/rialo-credit-scoring/backend
npm install -g railway
railway login
railway init
railway up
```

**Option B: Railway Web Dashboard**
1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select `rialo-credit-scoring` repo
4. Set **Root Directory** to `backend`
5. Add environment variables:
   - `PORT`: 3001
   - `DATABASE_URL`: (Railway will provide PostgreSQL)
   - `ETHEREUM_RPC_URL`: https://rpc.sepolia.org
   - `CREDIT_SCORING_ADDRESS`: your deployed address
   - `LOAN_MANAGER_ADDRESS`: your deployed address
6. Click "Deploy"

### 2.3 Add PostgreSQL on Railway
1. In Railway project, click "New" → "Database" → "PostgreSQL"
2. Railway will auto-create `DATABASE_URL` variable
3. Update backend code to use `process.env.DATABASE_URL`

### 2.4 Run Database Migrations
```bash
# Connect to Railway PostgreSQL and run schema
psql $DATABASE_URL -f backend/database/schema.sql
```

---

## Phase 3: Frontend Deployment to Vercel

### 3.1 Prepare Frontend
Create `frontend/.env.production`:
```env
REACT_APP_API_URL=https://your-backend-url.railway.app
REACT_APP_CREDIT_SCORING_ADDRESS=0x...
REACT_APP_LOAN_MANAGER_ADDRESS=0x...
```

Update `frontend/package.json`:
```json
{
  "homepage": "https://your-app.vercel.app"
}
```

### 3.2 Deploy to Vercel

**Option A: Vercel CLI**
```bash
cd /home/ubuntu/rialo-credit-scoring/frontend
npm install -g vercel
vercel login
vercel --prod
```

**Option B: Vercel Web Dashboard**
1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import `rialo-credit-scoring` repo
4. Set **Root Directory** to `frontend`
5. Add environment variables:
   - `REACT_APP_API_URL`: your Railway backend URL
   - `REACT_APP_CREDIT_SCORING_ADDRESS`: your deployed address
   - `REACT_APP_LOAN_MANAGER_ADDRESS`: your deployed address
6. Click "Deploy"

### 3.3 Verify Deployment
- Frontend: https://your-app.vercel.app
- Backend: https://your-backend.railway.app/health
- Expected: `{"status":"ok"}`

---

## Phase 4: Judge Access Setup

### 4.1 Public Demo URL
Once deployed, share these URLs with judges:

**Main Demo:**
- Frontend Dashboard: `https://your-app.vercel.app`
- Backend API: `https://your-backend.railway.app`
- GitHub Repo: `https://github.com/nbaeti630-ui/rialo-credit-scoring`

### 4.2 Demo Wallet Addresses
Pre-load these addresses for demo purposes:
```
0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (High Score: 750)
0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (Medium Score: 650)
0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC (Low Score: 450)
```

### 4.3 Test the Live Demo
1. Open frontend URL
2. Enter demo wallet address
3. Click "+ Success" to simulate transaction
4. Watch score update in real-time
5. Check alerts panel for reactive notifications

---

## Phase 5: Alternative Free Hosting (No CLI Needed)

If Railway/Vercel CLI installation fails, use these alternatives:

### Backend: Render
1. Go to https://render.com
2. "New" → "Web Service"
3. Connect GitHub repo
4. Root directory: `backend`
5. Build command: `npm install`
6. Start command: `node src/index.js`
7. Add environment variables

### Backend: Fly.io
```bash
cd /home/ubuntu/rialo-credit-scoring/backend
fly launch
fly deploy
```

### Frontend: Netlify
1. Go to https://netlify.com
2. "New site from Git"
3. Connect repo, root: `frontend`
4. Build command: `npm run build`
5. Publish directory: `build`

---

## Phase 6: Post-Deployment Checklist

### Immediate Checks
- [ ] Frontend loads without errors
- [ ] Backend health endpoint returns 200
- [ ] Database connection works
- [ ] Smart contracts verified on Etherscan
- [ ] Demo wallet addresses show scores

### Performance Checks
- [ ] Page load time < 3 seconds
- [ ] API response time < 500ms
- [ ] WebSocket connection stable
- [ ] Mobile responsive (test on phone)

### Documentation
- [ ] Update `docs/proposal.md` with live URLs
- [ ] Add demo instructions to README
- [ ] Update GitHub repo description
- [ ] Pin repository on GitHub profile

---

## Troubleshooting

### Issue: Railway PostgreSQL connection fails
**Solution:** Check `DATABASE_URL` format and ensure Railway PostgreSQL is running. Run migrations manually.

### Issue: Vercel build fails
**Solution:** Check Node.js version (must be 18+). Ensure all dependencies are in `package.json`.

### Issue: Contracts fail to deploy
**Solution:** Check Sepolia RPC endpoint. Ensure wallet has enough ETH for gas. Verify contract compilation.

### Issue: WebSocket not connecting
**Solution:** Ensure backend WebSocket server is running on correct port. Check firewall settings.

---

## Cost Estimate

All services have free tiers suitable for demo:
- **Railway:** $5/month credit (free tier)
- **Vercel:** Free for personal projects
- **Sepolia ETH:** Free from faucet
- **PostgreSQL:** Included with Railway

**Total cost for demo:** $0

---

## Support

If you encounter issues:
1. Check Railway/Vercel logs
2. Verify environment variables
3. Test backend API locally first
4. Ensure contracts are deployed

---

**Last Updated:** August 14, 2026  
**Status:** Ready for production deployment
