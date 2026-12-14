// Assigned and completed peer reviews list (/app/assigned & /app/completed)
import React, { useEffect, useState } from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import ReviewTable from '../../components/research/ReviewTable.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { assignedReviewsFor } from '../../utils/research.js';

// Filtered view (/app/assigned and /app/completed) of pending or completed peer-review assignments for the signed-in faculty member.
export default function Reviews({ ctx, completed = false }) {
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const sync = async () => {
    if (ctx.isDemo) return;
    setRefreshing(true);
    try {
      const [revData, projData] = await Promise.all([apiRequest('/reviews'), apiRequest('/projects')]);
      if (revData?.reviews) ctx.setReviews(revData.reviews);
      if (projData?.projects) ctx.setProjects(projData.projects);
    } catch {
      // Ignore background sync errors
    } finally {
      setRefreshing(false);
    }
  };

  // Revalidate on mount and window focus (no background polling timer)
  useEffect(() => {
    if (ctx.isDemo) return;
    sync();
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, [ctx.isDemo]);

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
        {!ctx.isDemo && (
          <Button variant="outline" onClick={sync} disabled={refreshing}>
            <RefreshCw size={15} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        )}
      </HeaderActions>

      <Panel title={completed ? 'Completed Research Reviews' : 'Currently Assigned for Review'}>
        <ReviewTable ctx={filtered} completed={completed} />
      </Panel>
    </>
  )
}
