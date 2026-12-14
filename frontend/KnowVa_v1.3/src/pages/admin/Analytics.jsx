// Admin university-wide research analytics & department charts (/app/analytics)
import React from 'react';
import { BookOpen, Clock, Download, ShieldCheck } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import StatusDonut from '../../components/charts/StatusDonut.jsx';
import TrendChart from '../../components/charts/TrendChart.jsx';
import { metric } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { downloadCSV } from '../../utils/export.js';

// University-wide research analytics (/app/analytics) featuring KPI metrics, department output bar chart, quarterly trends, status breakdown, and CSV report export.
export default function Analytics({ ctx }) {
  let p = ctx.projects;
  let data = ['CompEng', 'IT', 'ElecEng', 'Health Sci', 'Soc Sci', 'Nat Sci'].map((n, i) => ({
    name: n,
    total: p.filter(x => i === 0 ? (x.department || '').includes('Computer') : i === 1 ? (x.department || '').includes('Information') : i === 2 ? (x.department || '').includes('Electrical') : false).length
  }));

  return (
    <>
      <div className="page-intro">
        <h1>University Research Analytics</h1>
        <HeaderActions>
          <Button onClick={() => downloadCSV(ctx.projects, 'knowva-annual-research.csv')}>
            <Download size={16} />
            Download Annual Report
          </Button>
        </HeaderActions>
      </div>
      <div className="stats-grid three">
        {metric('Review Efficiency', '5.2 Days', 'Sample UI metric', Clock)}
        {
          metric('Publication Rate', p.length ? Math.round(p.filter(x => x.status === 'Published').length / p.length * 100) + '%' : '0%', 'Based on demo project data', BookOpen)
        }

        {
          metric('Originality Index', 'N/A', 'Validation integration required', ShieldCheck, 'green')
        }

      </div>

      <Panel title="Research Output by Department">
        <div className="chart-wrap tall">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid stroke="#eef1f6" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="total" fill="#2745b7" maxBarSize={84} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <div className="dash-grid">
        <Panel title="Submission Trends (Quarterly)"><TrendChart projects={p} /></Panel>
        <Panel title="Reviewer Workload Distribution"><StatusDonut projects={p} /></Panel>
      </div>
    </>
  )
}
