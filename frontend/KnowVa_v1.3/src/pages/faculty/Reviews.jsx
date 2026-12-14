// Assigned and completed peer reviews list (/app/assigned & /app/completed)
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCw, Search } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import ReviewFeedbackCard from '../../components/research/ReviewFeedbackCard.jsx';
import ReviewTable from '../../components/research/ReviewTable.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { assignedReviewsFor, ownsResearch } from '../../utils/research.js';

// Filtered view (/app/assigned and /app/completed) of pending or completed peer-review assignments for the signed-in faculty member.
export default function Reviews({ ctx, completed = false }) {
  const nav = useNavigate();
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

  const isStudent = ctx.session?.role === 'student';
  const own = assignedReviewsFor(ctx.reviews, ctx.session);
  const studentReviews = isStudent
    ? (ctx.reviews || []).filter(r => {
        const proj = ctx.projects.find(p => String(p.id) === String(r.projectId || r.id));
        const matchesOwner = proj ? ownsResearch(proj, ctx.session) : true;
        const text = [r.projectId || r.id, r.projectTitle || proj?.title, r.reviewerName, r.comments, r.revisions].join(' ').toLowerCase();
        return matchesOwner && text.includes(query.toLowerCase());
      })
    : [];
  const filtered = {
    ...ctx,
    reviews: own.filter(r => [r.id, r.lead].join(' ').toLowerCase().includes(query.toLowerCase()))
  };

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>{isStudent ? 'Peer Review Feedback' : completed ? 'Completed Reviews' : 'Assigned Reviews'}</h1>
          <p>{isStudent ? 'View reviewer decisions, general comments, and required revisions on your submissions.' : 'Evaluate manuscripts and manage your assigned peer reviews.'}</p>
        </div>
      </div>
      <HeaderActions>
        <div className="search-field">
          <Search size={16} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={isStudent ? 'Search review feedback...' : 'Search assigned research...'}
          />
        </div>
        {!ctx.isDemo && (
          <Button variant="outline" onClick={sync} disabled={refreshing}>
            <RefreshCw size={15} />
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </Button>
        )}
      </HeaderActions>

      {isStudent ? (
        <Panel title="Reviewer Comments & Required Revisions">
          {!studentReviews.length ? (
            <div className="empty-state">
              No peer-review feedback has been submitted for your research projects yet.
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {studentReviews.map((r, idx) => {
                const projId = r.projectId || r.id;
                const proj = ctx.projects.find(p => String(p.id) === String(projId));
                return (
                  <div key={r.reviewId || r.id || idx} style={{ borderBottom: '1px solid #eef1f6', paddingBottom: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <div>
                        <small style={{ color: '#2745b7', fontWeight: 700 }}>PROJECT #{projId}</small>
                        <h3 style={{ margin: '2px 0 0' }}>{r.projectTitle || proj?.title || 'Research Submission'}</h3>
                      </div>
                      <div className="inline-actions">
                        <Button variant="outline" onClick={() => nav('/app/detail/' + projId)}>View Research</Button>
                        <Button onClick={() => nav('/app/editor/' + projId)}>Open Editor</Button>
                      </div>
                    </div>
                    <ReviewFeedbackCard review={r} fallbackReviewer={proj?.reviewer} />
                  </div>
                );
              })}
            </div>
          )}
        </Panel>
      ) : (
        <Panel title={completed ? 'Completed Research Reviews' : 'Currently Assigned for Review'}>
          <ReviewTable ctx={filtered} completed={completed} />
        </Panel>
      )}
    </>
  )
}
