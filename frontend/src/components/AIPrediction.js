import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function AIPrediction({ address }) {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!address) return;
    generatePrediction();
  }, [address]);

  const generatePrediction = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/api/score/${address}`);
      const currentScore = res.data.score;
      
      // Simulate AI prediction
      const predictedScore = Math.min(850, Math.max(300, currentScore + Math.floor(Math.random() * 60) - 20));
      const confidence = Math.floor(Math.random() * 20) + 75;
      const trend = predictedScore > currentScore ? 'upward' : predictedScore < currentScore ? 'downward' : 'stable';
      
      setPrediction({
        current: currentScore,
        predicted: predictedScore,
        confidence,
        trend,
        factors: [
          { name: 'Transaction History', impact: Math.random() > 0.5 ? 'positive' : 'neutral' },
          { name: 'Collateral Ratio', impact: Math.random() > 0.5 ? 'positive' : 'neutral' },
          { name: 'Market Conditions', impact: 'neutral' },
          { name: 'Repayment Behavior', impact: 'positive' }
        ]
      });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!address) {
    return (
      <div className="neon-card rounded-lg p-6 border border-gray-700">
        <p className="text-gray-400">Enter a wallet address to view AI prediction</p>
      </div>
    );
  }

  return (
    <div className="neon-card rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold gradient-text">🤖 AI Credit Prediction</h3>
        <span className="text-2xl">🧠</span>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="spinner"></div>
        </div>
      ) : prediction ? (
        <div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <p className="text-sm text-gray-400">Current</p>
              <p className="text-3xl font-bold text-rialo">{prediction.current}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Predicted</p>
              <p className="text-3xl font-bold text-green-400">{prediction.predicted}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Confidence</p>
              <p className="text-3xl font-bold text-blue-400">{prediction.confidence}%</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-gray-400">Trend</span>
              <span className={`font-semibold ${
                prediction.trend === 'upward' ? 'text-green-400' : 
                prediction.trend === 'downward' ? 'text-red-400' : 'text-yellow-400'
              }`}>
                {prediction.trend.toUpperCase()}
              </span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  prediction.trend === 'upward' ? 'bg-green-400' : 
                  prediction.trend === 'downward' ? 'bg-red-400' : 'bg-yellow-400'
                }`}
                style={{ width: `${prediction.confidence}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-gray-400 font-semibold">Key Factors</p>
            {prediction.factors.map((factor, i) => (
              <div key={i} className="flex justify-between items-center bg-gray-700/50 rounded-lg p-3">
                <span className="text-sm">{factor.name}</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  factor.impact === 'positive' ? 'bg-green-500/20 text-green-400' :
                  factor.impact === 'negative' ? 'bg-red-500/20 text-red-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {factor.impact}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-gray-400 text-center py-8">No prediction available</p>
      )}
    </div>
  );
}

export default AIPrediction;
