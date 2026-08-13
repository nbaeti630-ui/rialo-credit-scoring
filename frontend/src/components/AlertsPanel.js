import { useState, useEffect } from 'react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function AlertsPanel({ address }) {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    if (!address) return;
    fetch(`${API_URL}/api/alerts/${address}`)
      .then(res => res.json())
      .then(data => setAlerts(data.alerts || []))
      .catch(console.error);

    const ws = new WebSocket('ws://localhost:3002');
    ws.onmessage = (event) => {
      const alert = JSON.parse(event.data);
      if (alert.address === address) {
        setAlerts(prev => [alert, ...prev]);
      }
    };
    return () => ws.close();
  }, [address]);

  return (
    <div className="neon-card rounded-lg p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold gradient-text">⚡ Reactive Alerts</h3>
        {alerts.length > 0 && (
          <span className="bg-rialo/20 text-rialo px-3 py-1 rounded-full text-sm font-semibold">
            {alerts.length} active
          </span>
        )}
      </div>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {alerts.length === 0 && (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">🔔</div>
            <p className="text-gray-400">No alerts yet</p>
            <p className="text-xs text-gray-500 mt-1">Alerts will appear when score changes significantly</p>
          </div>
        )}
        {alerts.map((alert, i) => (
          <div 
            key={i} 
            className="bg-gray-700/50 rounded-lg p-4 border-l-4 border-rialo alert-animate hover:bg-gray-700/70 transition"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-semibold px-2 py-1 rounded ${
                    alert.alert_type === 'score_increase' 
                      ? 'bg-green-500/20 text-green-400' 
                      : 'bg-red-500/20 text-red-400'
                  }`}>
                    {alert.alert_type === 'score_increase' ? '📈 INCREASE' : '📉 DECREASE'}
                  </span>
                </div>
                <p className="text-sm font-semibold text-white">{alert.message}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(alert.created_at).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AlertsPanel;
