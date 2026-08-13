import React, { useState, useEffect, useCallback } from 'react';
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
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // Simulate initial load animation
    const timer = setTimeout(() => setIsLoaded(true), 500);
    return () => clearTimeout(timer);
  }, []);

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
      
      {/* Animated gradient orbs */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-rialo/20 rounded-full blur-3xl float-animate"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl float-animate" style={{ animationDelay: '1s' }}></div>
      </div>

      <header className={`relative z-10 bg-gray-800/80 backdrop-blur-md border-b border-gray-700 transition-all duration-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="text-4xl float-animate">🔥</div>
            <h1 className="text-4xl md:text-5xl font-bold gradient-text neon-text holographic">
              Rialo Reactive Credit Scoring
            </h1>
          </div>
          <p className="text-gray-400 mt-2 text-lg typing-effect">
            On-chain credit scoring with reactive transaction alerts
          </p>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              System Online
            </div>
            <div className="text-sm text-gray-500">
              Built for Rialo Challenge
            </div>
            <div className="text-sm text-rialo font-semibold">
              v2.0 Advanced
            </div>
          </div>
        </div>
      </header>

      <main className="relative z-10 container mx-auto px-6 py-8">
        {/* Search Bar with Shimmer */}
        <div className={`mb-8 transition-all duration-1000 delay-300 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-rialo to-purple-600 rounded-xl blur opacity-30 group-hover:opacity-75 transition duration-500"></div>
            <input
              type="text"
              placeholder="🔍 Enter wallet address to analyze..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="relative w-full bg-gray-800/90 backdrop-blur-md border-2 border-gray-700 rounded-xl px-6 py-4 text-white placeholder-gray-500 focus:outline-none focus:border-rialo transition-all duration-200 text-lg"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl">🔍</div>
          </div>
        </div>

        {/* Stats Cards with staggered animation */}
        {address && (
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 transition-all duration-1000 delay-500 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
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

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className={`transition-all duration-1000 delay-700 ${isLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>
            <CreditScoreCard address={address} />
          </div>
          <div className={`transition-all duration-1000 delay-800 ${isLoaded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}>
            <ScoreChart address={address} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className={`transition-all duration-1000 delay-900 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <AIPrediction address={address} />
          </div>
          <div className={`transition-all duration-1000 delay-1000 ${isLoaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <MultiChainScore address={address} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className={`transition-all duration-1000 delay-1100 ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <LoanManager address={address} />
          </div>
          <div className={`transition-all duration-1000 delay-1200 ${isLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
            <AlertsPanel address={address} />
          </div>
        </div>
      </main>

      {/* Footer with shimmer */}
      <footer className={`relative z-10 text-center py-8 text-gray-500 text-sm border-t border-gray-800 transition-all duration-1000 delay-1300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
        <div className="shimmer absolute inset-0"></div>
        <p className="relative">Built for Rialo Challenge - Reactive Credit Scoring System</p>
        <p className="text-xs mt-2 relative">Powered by Rialo Infrastructure</p>
      </footer>
    </div>
  );
}

export default Dashboard;
