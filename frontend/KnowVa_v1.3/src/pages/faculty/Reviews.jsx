// Assigned and completed peer reviews list (/app/assigned & /app/completed)
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import ReviewTable from '../../components/research/ReviewTable.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { assignedReviewsFor } from '../../utils/research.js';

// Filtered view (/app/assigned and /app/completed) of pending or completed peer-review assignments for the signed-in faculty member.
export default function Reviews({ ctx, completed = false }) {
  const [query, setQuery] = useState('');

  const own = assignedReviewsFor(ctx.reviews, ctx.session);
  const filtered = {
    ...ctx,
    reviews: own.filter(r => [r.id, r.lead].join(' ').toLowerCase().includes(query.toLowerCase()))
  };

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>{completed ? 'Completed Reviews' : 'Assigned Reviews'}</h1>
          <p>Evaluate manuscripts and manage your assigned peer reviews.</p>
        </div>
      </div>
      <HeaderActions>
        <div className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search assigned research..."
          />
        </div>
      </HeaderActions>

      <Panel title={completed ? 'Completed Research Reviews' : 'Currently Assigned for Review'}>
        <ReviewTable ctx={filtered} completed={completed} />
      </Panel>
    </>
  )
}
