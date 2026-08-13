import React, { useState, useEffect } from 'react';
import CreditScoreCard from '../components/CreditScoreCard';
import ScoreChart from '../components/ScoreChart';
import AlertsPanel from '../components/AlertsPanel';
import ParticleBackground from '../components/ParticleBackground';
import StatsCard from '../components/StatsCard';
import LoanManager from '../components/LoanManager';
import AIPrediction from '../components/AIPrediction';
import MultiChainScore from '../components/MultiChainScore';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function Dashboard() {
  const [address, setAddress] = useState('');
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (!address) return;
    fetchStats();
  }, [address]);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/stats/${address}`);
      setStats(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 relative">
      <ParticleBackground />
      
      <header className="relative z-10 bg-gray-800/80 backdrop-blur-md border-b border-gray-700">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-4xl">🔥</div>
            <h1 className="text-4xl font-bold gradient-text neon-text">
              Rialo Reactive Credit Scoring
            </h1>
          </div>
          <p className="text-gray-400 mt-2 text-lg">
            On-chain credit scoring with reactive transaction alerts
          </p>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
              System Online
            </div>
            <div className="text-sm text-gray-500">
              Built for Rialo Challenge
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="🔍 Enter wallet address to analyze..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-gray-800/80 backdrop-blur-md border-2 border-gray-700 rounded-xl px-6 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-rialo transition-all duration-200 text-lg"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">🔍</div>
          </div>
        </div>

        {address && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <StatsCard
              icon="💎"
              title="Credit Score"
              value={stats?.avgScore || '--'}
              subtitle="Average across users"
              color="text-rialo"
            />
            <StatsCard
              icon="📊"
              title="Total Transactions"
              value={stats?.totalTx || '--'}
              subtitle="On-chain activity"
              color="text-blue-400"
            />
            <StatsCard
              icon="💰"
              title="Total Volume"
              value={stats?.totalVolume || '--'}
              subtitle="ETH processed"
              color="text-green-400"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <CreditScoreCard address={address} />
          <ScoreChart address={address} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <AIPrediction address={address} />
          <MultiChainScore address={address} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <LoanManager address={address} />
          <AlertsPanel address={address} />
        </div>
      </main>

      <footer className="relative z-10 text-center py-8 text-gray-500 text-sm border-t border-gray-800">
        <p>Built for Rialo Challenge - Reactive Credit Scoring System</p>
        <p className="text-xs mt-2">Powered by Rialo Infrastructure</p>
      </footer>
    </div>
  );
}

export default Dashboard;
