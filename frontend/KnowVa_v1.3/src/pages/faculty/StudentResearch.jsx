// Faculty advisee research tracker (/app/student-research)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardCheck, FileText, GraduationCap, Search } from 'lucide-react';
import ResearchTable from '../../components/research/ResearchTable.jsx';
import { metric } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { isStudentResearchForFaculty } from '../../utils/research.js';

// Dedicated tracker (/app/student-research) for student research projects assigned to the signed-in faculty adviser.
export default function StudentResearch({ ctx }) {
  const nav = useNavigate();
  const [search, setSearch] = useState(''), [status, setStatus] = useState('All Stages'), [type, setType] = useState('All Types');

  const items = ctx.projects.filter(p => isStudentResearchForFaculty(p, ctx.session)).filter(p => (status === 'All Stages' || p.stage === status) && (type === 'All Types' || p.type === type) && [p.title, p.id, p.lead, p.type].join(' ').toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Student Research</h1>
          <p>
            Projects assigned to you as faculty adviser or mentor. These are separate from your own research and peer-review assignments.
          </p>
        </div>
        <HeaderActions>
          <div className="search-field">
            <Search size={16} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Find a student, research title, or research type..."
            />
          </div>
          <Button variant="outline" onClick={() => nav('/app/mentorship')}>
            <GraduationCap size={15} />
            Open Mentorship Hub
          </Button>
        </HeaderActions>
      </div>
      <div className="stats-grid three">
        {
          metric('Supervised Projects', ctx.projects.filter(p => isStudentResearchForFaculty(p, ctx.session)).length, 'Linked to your faculty account', GraduationCap)
        }

        {
          metric('Need Revision', items.filter(p => p.status === 'Revision Required').length, 'Student follow-up needed', FileText, 'amber')
        }

        {
          metric('Under Review', items.filter(p => p.status === 'Under Review').length, 'Review workflow', ClipboardCheck, 'green')
        }

      </div>
      <div className="filter-box">
        <select value={status} onChange={e => setStatus(e.target.value)}>
          <option>All Stages</option>
          {
            [... new Set(ctx.projects.filter(p => isStudentResearchForFaculty(p, ctx.session)).map(p => p.stage))].map(v => <option key={v}>{v}</option>)
          }

        </select>
        <select aria-label="Filter student research type" value={type} onChange={e => setType(e.target.value)}>
          <option>All Types</option>
          {
            [... new Set(ctx.projects.filter(p => isStudentResearchForFaculty(p, ctx.session)).map(p => p.type))].map(v => <option key={v}>{v}</option>)
          }

        </select>
      </div>

      <Panel title="Student Projects">
        <ResearchTable
          projects={items}
          onOpen={p => nav('/app/detail/' + p.id, { state: { from: '/app/student-research' } })}
        />
        {
          items.length === 0 && <p className="empty-message">
            No student projects are assigned to this faculty member yet. Adviser assignments must be recorded in the database.
          </p>
        }

      </Panel>
    </>
  )
}
