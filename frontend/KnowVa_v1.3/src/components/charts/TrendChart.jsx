// Monthly submission trend line chart
import React from 'react';
import { Activity } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { IS_DEMO } from '../../config/env.js';
import { initialLine } from '../../data/demoSeed.js';

// Recharts line chart displaying monthly research submission trends from live projects (or demoSeed in demo mode).
export default function TrendChart({ projects = [] }) {
  let chartData = initialLine;

  if (!IS_DEMO) {
    if (!projects.length) {
      return (
        <div className="empty-network">
          <Activity size={27} />
          <p>No submission activity recorded yet.</p>
        </div>
      );
    }

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const counts = new Map();
    for (const p of projects) {
      const d = p.createdAt ? new Date(p.createdAt) : null;
      if (!d || Number.isNaN(d.getTime())) continue;
      const key = `${months[d.getMonth()]} ${d.getFullYear()}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    chartData = Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
  }

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid stroke="#edf0f5" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ba4b3' }} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#9ba4b3' }} axisLine={false} tickLine={false} />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#254ac0" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
