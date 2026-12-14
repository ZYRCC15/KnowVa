// Reusable table displaying research projects
import React from 'react';
import { ChevronRight } from 'lucide-react';
import { badge } from '../ui/BadgesAndMetrics.jsx';

// Reusable table listing research projects with ID, title, lead researcher, submission date, stage, reviewer, and status badge.
export default function ResearchTable({ projects, onOpen, compact = false }) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>RESEARCH ID & TITLE</th>
            {
              !compact && <th>LEAD RESEARCHER</th>
            }

            <th>SUBMITTED</th>
            <th>STAGE</th>
            {
              !compact && <th>REVIEWER</th>
            }

            <th>STATUS</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {
            projects.length ? projects.map(p => <tr key={p.id}>
              <td><a onClick={() => onOpen(p)}>{p.id}</a> <strong>{p.title}</strong></td>
              {
                !compact && <td>{p.lead}</td>
              }

              <td>
                {p.status === 'Draft'
                  ? 'Not submitted'
                  : (p.date || (p.createdAt ? new Date(p.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not submitted'))}
              </td>
              <td>{p.stage}</td>
              {
                !compact && <td>{p.reviewer || 'Unassigned'}</td>
              }

              <td>{badge(p.status)}</td>
              <td>
                <button className="tiny-icon" onClick={() => onOpen(p)}><ChevronRight size={17} /></button>
              </td>
            </tr>) : <tr>
              <td colSpan={7} className="empty-state">No research projects match your filters.</td>
            </tr>
          }

        </tbody>
      </table>
    </div>
  )
}
