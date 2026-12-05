// Admin database & infrastructure health monitor (/app/health)
import React from 'react';
import { Info } from 'lucide-react';
import Panel from '../../components/ui/Panel.jsx';
import { IS_DEMO } from '../../config/env.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// System connectivity and database health monitor (/app/health) displaying environment status and backend telemetry notices.
export default function Health({ ctx }) {
  if (!IS_DEMO) return (
    <div className="page-intro">
      <div>
        <h1>Database Health</h1>
        <p>Live database health monitoring will appear when the backend metrics endpoint is available.</p>
      </div>
    </div>
  );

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
  )
}
