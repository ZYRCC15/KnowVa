// Research repository & filterable table (/app/research and /app/database)
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Download, Plus, Search } from 'lucide-react';
import ResearchTable from '../../components/research/ResearchTable.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { downloadCSV } from '../../utils/export.js';
import { ownsResearch } from '../../utils/research.js';

// Paginated research repository (/app/research and /app/database) with status tabs, department/stage/type filters, and CSV export for admins.
export default function Research({ ctx, admin = false }) {
  const nav = useNavigate(), loc = useLocation(), [filter, setFilter] = useState(() => new URLSearchParams(loc.search).get('status') || 'All Research'), [query, setQuery] = useState(new URLSearchParams(loc.search).get('q') || ''), [department, setDepartment] = useState('All Departments'), [stage, setStage] = useState('All Stages'), [researchType, setResearchType] = useState('All Types'), [page, setPage] = useState(1);
  const filters = ['All Research', 'Drafts', 'Submitted', 'Application Approved', 'Under Review', 'Revision Required', 'Validation', 'Approved', 'Published', 'Rejected'];

  useEffect(() => {
    const selected = new URLSearchParams(loc.search).get('status');
    setFilter(selected && filters.includes(selected) ? selected : 'All Research');
    setPage(1)
  }, [loc.search]);

  const items = ctx.projects.filter(p => (admin || ownsResearch(p, ctx.session)) && (filter === 'All Research' || p.status === filter || filter === 'Drafts' && p.status === 'Draft' || filter === 'Validation' && ['Validation Pending', 'Validation'].includes(p.stage)) && [p.title, p.id, p.lead, p.keywords].join(' ').toLowerCase().includes(query.toLowerCase()) && (department === 'All Departments' || p.department === department) && (stage === 'All Stages' || p.stage === stage) && (researchType === 'All Types' || p.type === researchType));
  const paged = items.slice((page - 1) * 8, page * 8);

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>{admin ? 'Centralized Research Database' : 'My Research'}</h1>
          {
            admin && <p>Search and manage university research records.</p>
          }

        </div>
        <HeaderActions>
          <div className="inline-actions">
            <div className="search-field compact">
              <Search size={16} />
              <input
                value={query}
                onChange={e => { setQuery(e.target.value); setPage(1) }}
                placeholder="Search research ID or title..."
              />
            </div>
            <Button onClick={() => admin ? downloadCSV(ctx.projects, 'knowva-research.csv') : nav('/app/new')}>
              {
                admin ? <Download size={16} /> : <Plus size={16} />
              }

              {admin ? 'Export Records' : 'New Research'}
            </Button>
          </div>
        </HeaderActions>
      </div>

      {
        !admin ? <>
          <div className="research-filter-combined" role="group" aria-label="Research type and status filters">
            <div className="research-type-filter">
              <label htmlFor="research-type-filter">Research type</label>
              <select
                id="research-type-filter"
                value={researchType}
                onChange={e => { setResearchType(e.target.value); setPage(1) }}
              >
                <option value="All Types">All Types</option>
                {
                  [... new Set(ctx.projects.map(p => p.type).filter(Boolean))].sort((a, b) => a.localeCompare(b)).map(x => <option value={x} key={x}>{x}</option>)
                }

              </select>
            </div>
            <div className="tabs filter-tabs" role="group" aria-label="Research status filters">
              {
                filters.map(f => <button
                  type="button"
                  key={f}
                  aria-pressed={filter === f}
                  className={filter === f ? 'selected' : ''}
                  onClick={() => { setFilter(f); setPage(1) }}
                >
                  {f}
                </button>)
              }

            </div>
          </div>
        </> : <div className="filter-bar admin-research-filters" role="group" aria-label="Research record filters">
          <label>
            Research type
            <select
              aria-label="Research type"
              value={researchType}
              onChange={e => { setResearchType(e.target.value); setPage(1) }}
            >
              <option value="All Types">All Types</option>
              {
                [... new Set(ctx.projects.map(p => p.type).filter(Boolean))].sort((a, b) => a.localeCompare(b)).map(x => <option value={x} key={x}>{x}</option>)
              }

            </select>
          </label>
          <label>
            Department
            <select
              aria-label="Department"
              value={department}
              onChange={e => { setDepartment(e.target.value); setPage(1) }}
            >
              {
                ['All Departments', ... new Set(ctx.projects.map(p => p.department))].map(x => <option key={x}>{x}</option>)
              }

            </select>
          </label>
          <label>
            Stage
            <select aria-label="Stage" value={stage} onChange={e => { setStage(e.target.value); setPage(1) }}>
              {
                ['All Stages', ... new Set(ctx.projects.map(p => p.stage))].map(x => <option key={x}>{x}</option>)
              }

            </select>
          </label>
          <label>
            Status
            <select
              aria-label="Status"
              value={filter}
              onChange={e => { setFilter(e.target.value); setPage(1) }}
            >
              {
                filters.map(x => <option key={x}>{x}</option>)
              }

            </select>
          </label>
        </div>
      }

      <Panel title="" className="table-panel">
        <ResearchTable projects={paged} onOpen={p => nav('/app/detail/' + p.id)} />
        <div className="pagination">
          <span>
            Showing
            {paged.length ? ((page - 1) * 8 + 1) : 0}
            to
            {Math.min(page * 8, items.length)}
            of
            {items.length}
            research projects
          </span>
          <div>
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(x => x - 1)}>
              Previous
            </Button>
            <span className="current-page">{page}</span>
            <Button variant="outline" disabled={page * 8 >= items.length} onClick={() => setPage(x => x + 1)}>
              Next
            </Button>
          </div>
        </div>
      </Panel>
    </>
  )
}
