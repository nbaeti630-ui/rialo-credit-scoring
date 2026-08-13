# Frontend Deployment — Vercel (Super Simple)

## Step 1: Import Repo
1. Buka https://vercel.com/new
2. Import `rialo-credit-scoring`
3. Root Directory: pilih `frontend`

## Step 2: Add Environment Variables
Klik **Environment Variables** lalu tambahkan:

```
REACT_APP_API_URL=https://your-backend-url.railway.app
REACT_APP_CREDIT_SCORING_ADDRESS=0x38b8349339A886871dD4d8089FB2A2cCfb60cfDa
REACT_APP_LOAN_MANAGER_ADDRESS=0xF94bEa6A3c1e038f3b3E54d1Ad082cfB55c8a7Aa
```

> Ganti `REACT_APP_API_URL` dengan URL backend Railway nanti

## Step 3: Deploy
- Framework Preset: **React**
- Build: `npm run build`
- Output: `build`
- Klik **Deploy**

## Step 4: Set Custom Domain (Optional)
- Settings → Domains → Add domain kamu
