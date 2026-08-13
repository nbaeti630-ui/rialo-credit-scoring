import { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function CreditScoreCard({ address }) {
  const [profile, setProfile] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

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
      await axios.post(`${API_URL}/api/webhook/score-update`, {
        user: address,
        oldScore: profile?.score || 500,
        newScore: profile ? profile.score + (success ? 30 : -20) : 500,
        reason: success ? `Successful transaction: ${amount} ETH` : `Failed transaction: ${amount} ETH`
      });
      setMessage(success ? '✓ Transaction successful' : '✗ Transaction failed');
      await fetchProfile();
      await fetchLoans();
      setTimeout(() => setMessage(''), 3000);
    } catch (e) {
      setMessage('Error processing transaction');
    } finally {
      setLoading(false);
    }
  };

  if (!address) {
    return (
      <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Enter a wallet address to view credit score</p>
      </div>
    );
  }

  const scoreColor = profile?.score >= 700 ? 'text-green-400' : 
                     profile?.score >= 600 ? 'text-yellow-400' : 'text-red-400';
  const riskLevel = profile?.score >= 700 ? 'Low Risk' : 
                    profile?.score >= 600 ? 'Medium Risk' : 'High Risk';

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-semibold mb-4">Credit Score</h3>
      
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className={`text-5xl font-bold ${scoreColor}`}>
            {profile?.score || 500}
          </div>
          <p className="text-gray-400 mt-2">Range: 300 - 850</p>
          <p className="text-sm text-gray-500 mt-1">{riskLevel}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">Total Transactions</p>
          <p className="text-2xl font-semibold">{profile?.totalTransactions || 0}</p>
          <p className="text-sm text-gray-400 mt-2">Successful</p>
          <p className="text-lg">{profile?.successfulTransactions || 0}</p>
        </div>
      </div>

      <div className="mb-4 pt-4 border-t border-gray-700">
        <p className="text-sm text-gray-400">Volume</p>
        <p className="text-lg font-semibold">{parseFloat(profile?.totalVolume || 0).toFixed(4)} ETH</p>
      </div>

      {message && (
        <div className="mb-4 p-2 bg-gray-700 rounded text-sm text-center">
          {message}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm text-gray-400">Simulate Transaction</p>
        <div className="flex gap-2">
          <button
            onClick={() => simulateTransaction(true, '1.0')}
            disabled={loading}
            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-3 py-2 rounded text-sm transition"
          >
            + Success
          </button>
          <button
            onClick={() => simulateTransaction(false, '0.5')}
            disabled={loading}
            className="flex-1 bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white px-3 py-2 rounded text-sm transition"
          >
            - Failure
          </button>
        </div>
      </div>

      {loans.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-700">
          <p className="text-sm text-gray-400 mb-2">Active Loans</p>
          {loans.map((loan) => (
            <div key={loan.id} className="bg-gray-700 rounded p-2 mb-2 text-sm">
              <div className="flex justify-between">
                <span>Loan #{loan.loan_id}</span>
                <span className="text-rialo">{loan.interest_rate}% APR</span>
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
