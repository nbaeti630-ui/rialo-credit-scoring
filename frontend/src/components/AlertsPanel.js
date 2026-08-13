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

    // WebSocket connection for real-time alerts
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
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-xl font-semibold mb-4">Reactive Alerts</h3>
      <div className="space-y-2">
        {alerts.length === 0 && (
          <p className="text-gray-400 text-sm">No alerts yet</p>
        )}
        {alerts.map((alert, i) => (
          <div key={i} className="bg-gray-700 rounded p-3 border-l-4 border-rialo">
            <p className="text-sm font-semibold">{alert.alert_type?.replace('_', ' ')}</p>
            <p className="text-xs text-gray-300">{alert.message}</p>
            <p className="text-xs text-gray-500 mt-1">
              {new Date(alert.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AlertsPanel;
