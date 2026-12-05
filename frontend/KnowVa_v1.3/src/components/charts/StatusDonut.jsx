// Research status breakdown donut chart
import React from 'react';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { isFinalRecord } from '../../utils/research.js';

// Recharts donut chart visualizing project counts across Published, Under Review, Revision, Screening, and Other statuses.
export default function StatusDonut({ projects }) {
  let items = [{
    name: 'Published',
    value: Math.max(1, projects.filter(p => isFinalRecord(p)).length),
    color: '#10b981'
  }, {
    name: 'Under Review',
    value: Math.max(1, projects.filter(p => p.status === 'Under Review').length),
    color: '#2850c6'
  }, { name: 'Others', value: 2, color: '#e0e4ef' }, {
    name: 'Revision',
    value: Math.max(1, projects.filter(p => p.status === 'Revision Required').length),
    color: '#f59e0b'
  }, {
    name: 'Screening',
    value: Math.max(1, projects.filter(p => p.status === 'Screening' || p.status === 'Submitted').length),
    color: '#846cf0'
  }];

  return (
    <div className="donut-chart">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={items} dataKey="value" innerRadius={69} outerRadius={106} strokeWidth={0} paddingAngle={2}>
            {
              items.map((x, i) => <Cell key={i} fill={x.color} />)
            }

          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" iconType="circle" iconSize={8} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
