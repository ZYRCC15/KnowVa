// Monthly submission trend line chart
import React from 'react';
import { Activity } from 'lucide-react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { IS_DEMO } from '../../config/env.js';
import { initialLine } from '../../data/demoSeed.js';

// Recharts line chart displaying monthly research submission trends in demo mode (or a backend-required placeholder in production).
export default function TrendChart() {
  if (!IS_DEMO) return (
    <div className="empty-network">
      <Activity size={27} />
      <p>Analytics will appear when live metrics are available from the KnowVa API.</p>
    </div>
  );

  return (
    <div className="chart-wrap">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={initialLine}>
          <CartesianGrid stroke="#edf0f5" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ba4b3' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#9ba4b3' }} axisLine={false} tickLine={false} />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#254ac0" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
