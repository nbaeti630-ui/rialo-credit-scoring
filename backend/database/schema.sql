-- Rialo Credit Scoring System Database Schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    address VARCHAR(42) PRIMARY KEY,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Credit profiles table
CREATE TABLE IF NOT EXISTS credit_profiles (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) UNIQUE NOT NULL,
    score INTEGER DEFAULT 500,
    total_transactions INTEGER DEFAULT 0,
    successful_transactions INTEGER DEFAULT 0,
    total_volume NUMERIC DEFAULT 0,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (address) REFERENCES users(address)
);

-- Score history table
CREATE TABLE IF NOT EXISTS score_history (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) NOT NULL,
    old_score INTEGER NOT NULL,
    new_score INTEGER NOT NULL,
    reason TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (address) REFERENCES users(address)
);

-- Loans table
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
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (borrower) REFERENCES users(address)
);

-- Alerts table for reactive notifications
CREATE TABLE IF NOT EXISTS alerts (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) NOT NULL,
    alert_type VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    old_value NUMERIC,
    new_value NUMERIC,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (address) REFERENCES users(address)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_credit_profiles_address ON credit_profiles(address);
CREATE INDEX IF NOT EXISTS idx_score_history_address ON score_history(address);
CREATE INDEX IF NOT EXISTS idx_loans_borrower ON loans(borrower);
CREATE INDEX IF NOT EXISTS idx_alerts_address ON alerts(address);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(created_at DESC);
