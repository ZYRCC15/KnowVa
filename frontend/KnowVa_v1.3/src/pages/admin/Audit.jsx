// Admin security & activity audit log viewer (/app/audit)
import React, { useState } from 'react';
import { Download, Search } from 'lucide-react';
import AuditTable from '../../components/research/AuditTable.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { IS_DEMO } from '../../config/env.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { auditSeed } from '../../data/demoSeed.js';
import { downloadCSV, downloadJSON } from '../../utils/export.js';

// Global security and activity audit log viewer (/app/audit) with keyword search, severity filtering, and CSV/JSON export.
export default function Audit({ ctx }) {
  const [q, setQ] = useState(''), [severity, setSeverity] = useState('All Severity');

  let items = (IS_DEMO ? auditSeed : []).filter(x => [x.action, x.source, x.ip].join(' ').toLowerCase().includes(q.toLowerCase()) && (severity === 'All Severity' || x.severity === severity));

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Global Audit Trail</h1>
          <p>Sample security events. Live auditing requires server-side logging.</p>
        </div>
        <HeaderActions>
          <div className="search-field">
            <Search size={16} />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search by description, user ID, or IP..."
            />
          </div>
          <div className="inline-actions">
            <Button variant="outline" onClick={() => downloadJSON(auditSeed, 'knowva-demo-audit.json')}>
              Export JSON
            </Button>
            <Button onClick={() => downloadCSV(auditSeed, 'knowva-demo-audit.csv')}>
              <Download size={14} />
              Export CSV
            </Button>
          </div>
        </HeaderActions>
      </div>
      <div className="filter-box filter-box--compact" aria-label="Audit severity filter">
        <select aria-label="Filter by severity" value={severity} onChange={e => setSeverity(e.target.value)}>
          {
            ['All Severity', 'CRITICAL', 'INFO', 'WARNING'].map(x => <option>{x}</option>)
          }

        </select>
      </div>

      <Panel title=""><AuditTable items={items} /></Panel>
    </>
  )
}
