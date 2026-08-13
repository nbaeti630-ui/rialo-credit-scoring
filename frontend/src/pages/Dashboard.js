import React from 'react';
import CreditScoreCard from '../components/CreditScoreCard';
import ScoreChart from '../components/ScoreChart';
import AlertsPanel from '../components/AlertsPanel';

function Dashboard() {
  const [address, setAddress] = React.useState('');

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="container mx-auto px-6 py-4">
          <h1 className="text-3xl font-bold text-rialo">Rialo Reactive Credit Scoring</h1>
          <p className="text-gray-400 mt-1">On-chain credit scoring with reactive transaction alerts</p>
        </div>
      </header>

      <main className="container mx-auto px-6 py-8">
        <div className="mb-6">
          <input
            type="text"
            placeholder="Enter wallet address..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-rialo"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CreditScoreCard address={address} />
          <ScoreChart address={address} />
          <div className="lg:col-span-2">
            <AlertsPanel address={address} />
          </div>
        </div>
      </main>

      <footer className="text-center py-8 text-gray-500 text-sm">
        Built for Rialo Challenge - Reactive Credit Scoring System
      </footer>
    </div>
  );
}

export default Dashboard;
