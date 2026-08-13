import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function CreditScoreCard({ address }) {
  const [profile, setProfile] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [prevScore, setPrevScore] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!address) return;
    fetchProfile();
    fetchLoans();
  }, [address]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/score/${address}`);
      setProfile(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchLoans = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/loans/${address}`);
      setLoans(res.data.loans || []);
    } catch (e) {
      console.error(e);
    }
  };

  const simulateTransaction = async (success, amount) => {
    setLoading(true);
    setMessage('Processing transaction...');
    try {
      const oldScore = profile?.score || 500;
      const newScore = Math.min(850, Math.max(300, oldScore + (success ? 30 : -20)));
      
      await axios.post(`${API_URL}/api/webhook/score-update`, {
        user: address,
        oldScore: oldScore,
        newScore: newScore,
        reason: success ? `Successful transaction: ${amount} ETH` : `Failed transaction: ${amount} ETH`
      });
      
      setPrevScore(oldScore);
      setMessage(success ? '✓ Transaction successful' : '✗ Transaction failed');
      
      if (success && newScore > oldScore) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 1500);
      }
      
      await fetchProfile();
      await fetchLoans();
      setTimeout(() => {
        setMessage('');
        setPrevScore(null);
      }, 3000);
    } catch (e) {
      setMessage('Error processing transaction');
    } finally {
      setLoading(false);
    }
  };

  if (!address) {
    return (
      <div className="neon-card rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Enter a wallet address to view credit score</p>
      </div>
    );
  }

  const scoreColor = profile?.score >= 700 ? 'text-green-400' : 
                     profile?.score >= 600 ? 'text-yellow-400' : 'text-red-400';
  const riskLevel = profile?.score >= 700 ? 'Low Risk' : 
                    profile?.score >= 600 ? 'Medium Risk' : 'High Risk';

  return (
    <div className="neon-card rounded-lg p-6 border border-gray-700 relative overflow-hidden">
      {/* Confetti container */}
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none z-20">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                background: ['#FF5C1D', '#FF8C42', '#FFB347', '#10B981'][Math.floor(Math.random() * 4)],
                animationDelay: `${Math.random() * 0.5}s`
              }}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold gradient-text">Credit Score</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
          profile?.score >= 700 ? 'bg-green-500/20 text-green-400' : 
          profile?.score >= 600 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-red-500/20 text-red-400'
        }`}>
          {riskLevel}
        </span>
      </div>
      
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className={`text-6xl font-bold ${scoreColor} score-animate score-count-animate`}>
            {profile?.score || 500}
          </div>
          {prevScore !== null && prevScore !== profile?.score && (
            <div className="text-sm mt-2 text-rialo font-semibold">
              {prevScore} → {profile?.score}
            </div>
          )}
          <p className="text-gray-400 mt-2">Range: 300 - 850</p>
        </div>
        <div className="text-right">
          <div className="text-4xl">📊</div>
          <p className="text-sm text-gray-400 mt-2">Total Tx</p>
          <p className="text-2xl font-semibold">{profile?.totalTransactions || 0}</p>
          <p className="text-sm text-gray-400 mt-2">Success</p>
          <p className="text-lg text-green-400">{profile?.successfulTransactions || 0}</p>
        </div>
      </div>

      {/* Animated progress bar */}
      <div className="mb-4 pt-4 border-t border-gray-700">
        <div className="w-full bg-gray-700 rounded-full h-2 overflow-hidden">
          <div 
            className="h-2 rounded-full bg-gradient-to-r from-rialo to-rialo-light transition-all duration-1000"
            style={{ width: `${((profile?.score || 500) - 300) / 550 * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="mb-4 pt-4 border-t border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-400">Volume</p>
            <p className="text-lg font-semibold">{parseFloat(profile?.totalVolume || 0).toFixed(4)} ETH</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">Last Updated</p>
            <p className="text-sm text-gray-300">
              {profile?.lastUpdated ? new Date(profile.lastUpdated).toLocaleTimeString() : 'Never'}
            </p>
          </div>
        </div>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-gray-700/50 rounded-lg text-sm text-center border border-rialo/30 alert-animate glitch">
          {message}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm text-gray-400 font-semibold">⚡ Simulate Transaction</p>
        <div className="flex gap-2">
          <button
            onClick={() => simulateTransaction(true, '1.0')}
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 transform hover:scale-105 disabled:scale-100 shadow-lg shadow-green-500/30 hover:shadow-green-500/50"
          >
            + Success
          </button>
          <button
            onClick={() => simulateTransaction(false, '0.5')}
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-600 disabled:to-gray-700 text-white px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 transform hover:scale-105 disabled:scale-100 shadow-lg shadow-red-500/30 hover:shadow-red-500/50"
          >
            - Failure
          </button>
        </div>
      </div>

      {loans.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="text-sm text-gray-400 mb-2 font-semibold">💼 Active Loans</p>
          {loans.map((loan) => (
            <div key={loan.id} className="bg-gray-700/50 rounded-lg p-3 mb-2 border border-gray-600 hover:border-rialo/50 transition">
              <div className="flex justify-between items-center">
                <span className="font-semibold">Loan #{loan.loan_id}</span>
                <span className="text-rialo font-bold">{loan.interest_rate}% APR</span>
              </div>
              <div className="text-xs text-gray-400 mt-1">
                {parseFloat(loan.principal).toFixed(2)} ETH • Due: {new Date(loan.due_date).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default CreditScoreCard;
