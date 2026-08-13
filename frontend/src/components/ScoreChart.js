import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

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
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-semibold mb-4">Score History</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={history}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis dataKey="index" stroke="#9CA3AF" />
          <YAxis stroke="#9CA3AF" domain={[300, 850]} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
            labelStyle={{ color: '#F3F4F6' }}
          />
          <Line 
            type="monotone" 
            dataKey="score" 
            stroke="#FF5C1D" 
            strokeWidth={2}
            dot={{ fill: '#FF5C1D' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ScoreChart;
