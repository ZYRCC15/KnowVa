// Reusable table displaying faculty peer-review assignments
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { badge } from '../ui/BadgesAndMetrics.jsx';
import Button from '../ui/Button.jsx';
import { assignedReviewsFor } from '../../utils/research.js';

// Displays peer-review assignments for the signed-in faculty member with deadline highlighting and direct links to the evaluation rubric.
export default function ReviewTable({ ctx, short = false, completed = false }) {
  const nav = useNavigate();
  const arr = assignedReviewsFor(ctx.reviews, ctx.session).filter(r => !completed || ['Completed', 'APPROVED', 'REJECTED'].includes(r.status));

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>RESEARCH TITLE</th>
            <th>LEAD RESEARCHER</th>
            <th>DATE ASSIGNED</th>
            <th>DEADLINE</th>
            <th>STATUS</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {
            arr.length ? arr.slice(0, short ? 4 : 99).map(r => {
              let p = ctx.projects.find(p => String(p.id) === String(r.id));

              return (
                <tr key={r.id}>
                  <td>
                    <strong>{p?.title || r.id}</strong>
                    <a onClick={() => nav('/app/evaluation/' + r.id)}>{r.id}</a>
                  </td>
                  <td>{r.lead}</td>
                  <td>{r.assigned}</td>
                  <td className={r.status === 'Overdue' ? 'danger-text' : ''}>{r.deadline}</td>
                  <td>{badge(r.status)}</td>
                  <td>
                    <Button
                      variant={r.status === 'Overdue' ? 'danger' : 'primary'}
                      onClick={() => nav('/app/evaluation/' + r.id)}
                    >
                      Review Manuscript
                    </Button>
                  </td>
                </tr>
              )
            }) : <tr>
              <td colSpan={6} className="empty-state">No completed reviews yet.</td>
            </tr>
          }

        </tbody>
      </table>
    </div>
  )
}
