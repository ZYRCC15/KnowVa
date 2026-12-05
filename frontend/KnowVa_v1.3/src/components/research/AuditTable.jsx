// Reusable security & system audit log table
import React from 'react';
import { badge } from '../ui/BadgesAndMetrics.jsx';
import { IS_DEMO } from '../../config/env.js';
import { auditSeed } from '../../data/demoSeed.js';

// Displays security and system audit log events (with a compact 3-row mode for dashboards).
export default function AuditTable({ short = false, items = IS_DEMO ? auditSeed : [] }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>TIME (UTC+8)</th>
            <th>SEVERITY</th>
            <th>EVENT SOURCE</th>
            <th>ACTION PERFORMED</th>
            <th>IP ADDRESS</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          {
            items.slice(0, short ? 3 : 999).map((x, i) => <tr key={i}>
              <td>{x.time}</td>
              <td>{badge(x.severity)}</td>
              <td><a>{x.source}</a></td>
              <td>{x.action}</td>
              <td>{x.ip}</td>
              <td>{badge(x.status)}</td>
            </tr>)
          }

        </tbody>
      </table>
    </div>
  )
}
