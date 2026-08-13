import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function LoanManager({ address }) {
  const [loans, setLoans] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [principal, setPrincipal] = useState('1.0');
  const [collateral, setCollateral] = useState('2.0');
  const [duration, setDuration] = useState('30');

  useEffect(() => {
    if (!address) return;
    fetchLoans();
  }, [address]);

  const fetchLoans = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/loans/${address}`);
      setLoans(res.data.loans || []);
    } catch (e) {
      console.error(e);
    }
  };

  const createLoan = async () => {
    try {
      await axios.post(`${API_URL}/api/loans/create`, {
        borrower: address,
        principal: parseFloat(principal),
        collateral: parseFloat(collateral),
        duration: parseInt(duration) * 24 * 60 * 60
      });
      setShowForm(false);
      await fetchLoans();
    } catch (e) {
      console.error(e);
    }
  };

  if (!address) {
    return (
      <div className="neon-card rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Enter a wallet address to view loans</p>
      </div>
    );
  }

  return (
    <div className="neon-card rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold gradient-text">💼 Loan Manager</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-rialo hover:bg-rialo-dark text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
        >
          {showForm ? 'Cancel' : '+ New Loan'}
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-700/50 rounded-lg p-4 mb-4 border border-gray-600">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Principal (ETH)</label>
              <input
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-rialo focus:outline-none"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Collateral (ETH)</label>
              <input
                type="number"
                value={collateral}
                onChange={(e) => setCollateral(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-rialo focus:outline-none"
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Duration (days)</label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:border-rialo focus:outline-none"
              />
            </div>
          </div>
          <button
            onClick={createLoan}
            className="mt-4 w-full bg-gradient-to-r from-rialo to-rialo-dark hover:from-rialo-dark hover:to-rialo text-white px-4 py-3 rounded-lg font-semibold transition"
          >
            Create Loan
          </button>
        </div>
      )}

      <div className="space-y-2">
        {loans.length === 0 && (
          <p className="text-gray-400 text-center py-4">No loans yet</p>
        )}
        {loans.map((loan) => (
          <div key={loan.id} className="bg-gray-700/50 rounded-lg p-4 border border-gray-600 hover:border-rialo/50 transition">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-semibold text-white">Loan #{loan.loan_id}</p>
                <p className="text-sm text-gray-400 mt-1">
                  {parseFloat(loan.principal).toFixed(2)} ETH • {parseFloat(loan.collateral).toFixed(2)} ETH collateral
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Due: {new Date(loan.due_date).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-rialo font-bold text-lg">{loan.interest_rate}%</p>
                <p className="text-xs text-gray-400">APR</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LoanManager;
