import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function MultiChainScore({ address }) {
  const [scores, setScores] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address) return;
    generateMultiChainScores();
  }, [address]);

  const generateMultiChainScores = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/score/${address}`);
      const baseScore = res.data.score;
      
      // Simulate multi-chain aggregation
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

      setScores(aggregated);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!address) {
    return (
      <div className="neon-card rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Enter a wallet address to view multi-chain scores</p>
      </div>
    );
  }

  const avgScore = scores.length > 0 
    ? Math.round(scores.reduce((sum, chain) => sum + chain.score, 0) / scores.length)
    : 0;

  return (
    <div className="neon-card rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold gradient-text">⛓️ Multi-Chain Reputation</h3>
        <span className="text-2xl">🌐</span>
      </div>

      <div className="bg-gray-700/50 rounded-lg p-4 mb-6 border border-gray-600">
        <div className="text-center">
          <p className="text-sm text-gray-400 mb-2">Aggregated Score</p>
          <p className="text-5xl font-bold text-rialo neon-text score-animate">{avgScore}</p>
          <p className="text-xs text-gray-500 mt-2">Across {scores.length} chains</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {scores.map((chain, i) => (
            <div key={i} className="bg-gray-700/50 rounded-lg p-4 border border-gray-600 hover:border-rialo/50 transition">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: chain.color }}
                  >
                    {chain.symbol[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-white">{chain.name}</p>
                    <p className="text-xs text-gray-400">{chain.txCount} transactions</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold" style={{ color: chain.color }}>{chain.score}</p>
                  <p className="text-xs text-gray-400">{chain.volume} ETH</p>
                </div>
              </div>
              <div className="mt-2 w-full bg-gray-600 rounded-full h-1.5">
                <div 
                  className="h-1.5 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${((chain.score - 300) / 550) * 100}%`,
                    backgroundColor: chain.color
                  }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MultiChainScore;
