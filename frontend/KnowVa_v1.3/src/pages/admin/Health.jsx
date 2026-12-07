// Admin database & infrastructure health monitor (/app/health)
import React, { useEffect, useState } from 'react';
import { Info } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Panel from '../../components/ui/Panel.jsx';
import InfoField from '../../components/ui/InfoField.jsx';
import { IS_DEMO } from '../../config/env.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// System connectivity and database health monitor (/app/health) displaying live NeonDB latency and API uptime.
export default function Health() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (IS_DEMO) return;
    apiRequest('/health')
      .then(data => setHealth(data))
      .catch(err => setError(err.message || 'Unable to reach /api/health'));
  }, []);

  if (!IS_DEMO) {
    return (
      <>
        <div className="page-intro">
          <div>
            <h1>Database Health</h1>
            <p>Live NeonDB PostgreSQL and Express API status.</p>
          </div>
          <HeaderActions>
            <span className={`status-badge ${health?.ok ? 'status-approved' : 'status-sample-results'}`}>
              {health?.ok ? 'ONLINE' : error ? 'OFFLINE' : 'CHECKING...'}
            </span>
          </HeaderActions>
        </div>

        <Panel title="System Connectivity">
          {error ? (
            <div className="notice-inline">
              <Info size={18} />
              {error}
            </div>
          ) : (
            <div className="info-grid">
              <InfoField label="DATABASE" value={health?.db || 'Connecting...'} />
              <InfoField label="QUERY LATENCY" value={health ? `${health.latencyMs} ms` : '—'} />
              <InfoField label="API UPTIME" value={health ? `${health.uptimeSeconds}s` : '—'} />
              <InfoField label="STORAGE" value={health?.storage || '—'} />
              <InfoField label="SERVER TIME" value={health?.server_time ? new Date(health.server_time).toLocaleString('en-PH') : '—'} />
            </div>
          )}
        </Panel>
      </>
    );
  }

  return (
    <>
      <div className="page-intro">
        <h1>Database Health</h1>
        <HeaderActions>
          <span className="status-badge status-sample-results">DEMO ENVIRONMENT</span>
        </HeaderActions>
      </div>

      <Panel title="System Connectivity">
        <div className="notice-inline">
          <Info size={18} />
          The frontend runs locally and persists state using browser localStorage. Database backups, health checks, storage utilization, and true uptime cannot be shown until the backend is connected.
        </div>
      </Panel>
    </>
  );
}
