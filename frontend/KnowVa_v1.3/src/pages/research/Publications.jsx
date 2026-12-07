// Published research archive (/app/publications)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import ResearchTable from '../../components/research/ResearchTable.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// Searchable and filterable archive (/app/publications) of approved, completed, and published university research records.
export default function Publications({ ctx }) {
  const nav = useNavigate(), [q, setQ] = useState(''), [status, setStatus] = useState('All');
  let items = ctx.projects.filter(p => ['Published', 'Approved', 'Completed'].includes(p.status) && [p.title, p.id, p.lead].join(' ').toLowerCase().includes(q.toLowerCase()) && (status === 'All' || p.status === status));

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Publications</h1>
          <p>Approved manuscripts and university publication records.</p>
        </div>
      </div>
      <HeaderActions>
        <div className="search-field">
          <Search size={16} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search publications..." />
        </div>
      </HeaderActions>
      <div className="filter-box filter-box--compact" aria-label="Publication status filter">
        <select
          aria-label="Filter publications by status"
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          {
            ['All', 'Published', 'Approved'].map(x => <option key={x} value={x}>{x}</option>)
          }

        </select>
      </div>

      <Panel title="Publication Records">
        <ResearchTable projects={items} onOpen={p => nav('/app/detail/' + p.id)} />
      </Panel>
    </>
  )
}
