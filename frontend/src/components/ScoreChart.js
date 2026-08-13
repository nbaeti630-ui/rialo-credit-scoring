import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function ScoreChart({ address }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (!address) return;
    fetch(`${API_URL}/api/history/${address}`)
      .then(res => res.json())
      .then(data => {
        const chartData = data.history.map((h, i) => ({
          index: i + 1,
          score: h.new_score,
          time: new Date(h.timestamp).toLocaleTimeString()
        }));
        setHistory(chartData.reverse());
      })
      .catch(console.error);
  }, [address]);

  return (
    <div className="neon-card rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold gradient-text">Score History</h3>
        <span className="text-2xl">📈</span>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={history}>
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#FF5C1D" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#FF5C1D" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="index" stroke="#9CA3AF" />
          <YAxis stroke="#9CA3AF" domain={[300, 850]} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1F2937', 
              border: '1px solid #FF5C1D',
              borderRadius: '8px',
              color: '#F3F4F6'
            }}
            labelStyle={{ color: '#FF5C1D' }}
          />
          <Area 
            type="monotone" 
            dataKey="score" 
            stroke="#FF5C1D" 
            strokeWidth={3}
            fill="url(#scoreGradient)"
            dot={{ fill: '#FF5C1D', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, fill: '#FF8C42' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ScoreChart;
