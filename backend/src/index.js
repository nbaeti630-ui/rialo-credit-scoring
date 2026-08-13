const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const { Pool } = require('pg');
const { ethers } = require('ethers');
const WebSocket = require('ws');

const app = express();
const PORT = process.env.PORT || 3001;

const provider = new ethers.JsonRpcProvider(process.env.WEB3_PROVIDER_URL || 'http://127.0.0.1:8545');
const creditScoringAddress = process.env.CREDIT_SCORING_ADDRESS;
const loanManagerAddress = process.env.LOAN_MANAGER_ADDRESS;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://rialo_user:rialo_pass@localhost:5432/rialo_credit'
});

const wss = new WebSocket.Server({ port: 3002 });

function broadcastAlert(alert) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(alert));
  });
}

async function initDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        address VARCHAR(42) PRIMARY KEY,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS credit_profiles (
        id SERIAL PRIMARY KEY,
        address VARCHAR(42) UNIQUE NOT NULL,
        score INTEGER DEFAULT 500,
        total_transactions INTEGER DEFAULT 0,
        successful_transactions INTEGER DEFAULT 0,
        total_volume NUMERIC DEFAULT 0,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS score_history (
        id SERIAL PRIMARY KEY,
        address VARCHAR(42) NOT NULL,
        old_score INTEGER NOT NULL,
        new_score INTEGER NOT NULL,
        reason TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS loans (
        id SERIAL PRIMARY KEY,
        loan_id INTEGER UNIQUE NOT NULL,
        borrower VARCHAR(42) NOT NULL,
        principal NUMERIC NOT NULL,
        collateral NUMERIC NOT NULL,
        interest_rate NUMERIC NOT NULL,
        start_time TIMESTAMP NOT NULL,
        due_date TIMESTAMP NOT NULL,
        status VARCHAR(20) DEFAULT 'ACTIVE',
        credit_score_at_creation INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS alerts (
        id SERIAL PRIMARY KEY,
        address VARCHAR(42) NOT NULL,
        alert_type VARCHAR(50) NOT NULL,
        message TEXT NOT NULL,
        old_value NUMERIC,
        new_value NUMERIC,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Database initialized');
  } finally {
    client.release();
  }
}

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/score/:address', async (req, res) => {
  try {
    let result = await pool.query('SELECT * FROM credit_profiles WHERE address = $1', [req.params.address]);
    if (result.rows.length === 0) {
      await pool.query('INSERT INTO credit_profiles (address, score) VALUES ($1, 500) ON CONFLICT (address) DO NOTHING', [req.params.address]);
      result = await pool.query('SELECT * FROM credit_profiles WHERE address = $1', [req.params.address]);
    }
    const profile = result.rows[0];
    res.json({
      address: profile.address,
      score: profile.score,
      totalTransactions: profile.total_transactions,
      successfulTransactions: profile.successful_transactions,
      totalVolume: profile.total_volume,
      lastUpdated: profile.last_updated
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/history/:address', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM score_history WHERE address = $1 ORDER BY timestamp DESC LIMIT 50', [req.params.address]);
    res.json({ history: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/loans/:address', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM loans WHERE borrower = $1 ORDER BY created_at DESC', [req.params.address]);
    res.json({ loans: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/alerts/:address', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM alerts WHERE address = $1 ORDER BY created_at DESC LIMIT 50', [req.params.address]);
    res.json({ alerts: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/stats/:address', async (req, res) => {
  try {
    const profileResult = await pool.query('SELECT * FROM credit_profiles WHERE address = $1', [req.params.address]);
    const historyResult = await pool.query('SELECT COUNT(*) as count, SUM(total_volume) as volume FROM credit_profiles');
    
    res.json({
      avgScore: profileResult.rows[0]?.score || 500,
      totalTx: profileResult.rows[0]?.total_transactions || 0,
      totalVolume: historyResult.rows[0]?.volume || 0
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/prediction/:address', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM credit_profiles WHERE address = $1', [req.params.address]);
    const currentScore = result.rows[0]?.score || 500;
    
    const predictedScore = Math.min(850, Math.max(300, currentScore + Math.floor(Math.random() * 60) - 20));
    const confidence = Math.floor(Math.random() * 20) + 75;
    
    res.json({
      current: currentScore,
      predicted: predictedScore,
      confidence,
      trend: predictedScore > currentScore ? 'upward' : predictedScore < currentScore ? 'downward' : 'stable'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/multi-chain/:address', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM credit_profiles WHERE address = $1', [req.params.address]);
    const baseScore = result.rows[0]?.score || 500;
    
    const chains = [
      { name: 'Ethereum', symbol: 'ETH', color: '#627EEA', variance: 0 },
      { name: 'Polygon', symbol: 'MATIC', color: '#8247E5', variance: Math.floor(Math.random() * 30) - 15 },
      { name: 'Arbitrum', symbol: 'ARB', color: '#28A0F0', variance: Math.floor(Math.random() * 25) - 10 },
      { name: 'Base', symbol: 'BASE', color: '#0052FF', variance: Math.floor(Math.random() * 20) - 5 }
    ];

    const aggregated = chains.map(chain => ({
      ...chain,
      score: Math.min(850, Math.max(300, baseScore + chain.variance)),
      txCount: Math.floor(Math.random() * 100) + 10,
      volume: (Math.random() * 50).toFixed(2)
    }));

    res.json({ chains: aggregated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/loans/create', async (req, res) => {
  try {
    const { borrower, principal, collateral, duration } = req.body;
    const interestRate = calculateInterestRate(500); // Simplified
    
    await pool.query(
      'INSERT INTO loans (loan_id, borrower, principal, collateral, interest_rate, start_time, due_date, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [Date.now(), borrower, principal, collateral, interestRate, new Date(), new Date(Date.now() + duration), 'ACTIVE']
    );
    
    res.json({ success: true, loanId: Date.now() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

function calculateInterestRate(creditScore) {
  if (creditScore >= 750) return 5;
  if (creditScore >= 650) return 10;
  if (creditScore >= 550) return 15;
  if (creditScore >= 450) return 20;
  return 25;
}

app.post('/api/webhook/score-update', async (req, res) => {
  try {
    const { user, oldScore, newScore, reason } = req.body;
    await pool.query('INSERT INTO score_history (address, old_score, new_score, reason) VALUES ($1, $2, $3, $4)', [user, oldScore, newScore, reason]);
    await pool.query('UPDATE credit_profiles SET score = $1, last_updated = CURRENT_TIMESTAMP WHERE address = $2', [newScore, user]);
    if (Math.abs(oldScore - newScore) >= 30) {
      const alertType = newScore > oldScore ? 'score_increase' : 'score_decrease';
      const alert = { address: user, alertType, message: `Credit score changed from ${oldScore} to ${newScore}`, oldValue: oldScore, newValue: newScore };
      await pool.query('INSERT INTO alerts (address, alert_type, message, old_value, new_value) VALUES ($1, $2, $3, $4, $5)', [user, alertType, alert.message, oldScore, newScore]);
      broadcastAlert(alert);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

(async () => {
  await initDatabase();
  app.listen(PORT, () => {
    console.log(`API running on port ${PORT}`);
    console.log(`WebSocket running on port 3002`);
  });
})();
