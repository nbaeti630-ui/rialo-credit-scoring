import React from 'react';

function StatsCard({ icon, title, value, subtitle, color }) {
  return (
    <div className="neon-card rounded-lg p-4 border border-gray-700 flex items-center gap-4">
      <div className="text-3xl">{icon}</div>
      <div className="flex-1">
        <p className="text-sm text-gray-400">{title}</p>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}

export default StatsCard;
