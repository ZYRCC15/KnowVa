// Peer review rubric scoring & recommendation page (/app/review/:id)
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Lock, ShieldAlert } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import AttachedFilesList from '../../components/research/AttachedFilesList.jsx';
import Button from '../../components/ui/Button.jsx';
import { secNames } from '../../constants/workflow.js';
import { assignedReviewsFor, isFinalRecord } from '../../utils/research.js';

// Split-pane peer review workspace (/app/evaluation/:id) displaying manuscript sections alongside a 5-criterion scoring rubric, recommendation selector, and feedback forms.
export default function Evaluation({ ctx }) {
  const nav = useNavigate(), id = useLocation().pathname.split('/').pop(), p = ctx.projects.find(x => String(x.id) === String(id)) || {
    id, title: 'Unavailable manuscript', sections: {}
  };

  const currentReview = assignedReviewsFor(ctx.reviews, ctx.session).find(r => String(r.id) === String(id));
  const initialRec = currentReview?.recommendation || (
    currentReview?.status === 'APPROVED'
      ? 'Accept'
      : currentReview?.status === 'REJECTED'
        ? 'Reject'
        : 'Major Revision'
  );

  const [recommendation, setRecommendation] = useState(initialRec), [scores, setScores] = useState(currentReview?.scores || { Quality: 4, Originality: 5, Methodology: 3, Relevance: 5, Organization: 4 }), [comments, setComments] = useState(currentReview?.comments || ''), [revisions, setRevisions] = useState(currentReview?.revisions || '');

  const assigned = Boolean(currentReview);

  // Saves a review draft or submits a final peer-review decision (Accept, Minor/Major Revision, Reject) that advances or returns the project workflow.
  async function submit(final) {
    if (isFinalRecord(p)) {
      ctx.setToast('Published manuscripts cannot be re-reviewed or changed.');
      return;
    }

    if (!assigned) {
      ctx.setToast('This research review is not assigned to your faculty account.');
      return
    }

    if (!ctx.isDemo) {
      try {
        const result = await apiRequest('/reviews/' + encodeURIComponent(id) + '/evaluation', {
          method: 'POST',
          body: { recommendation, scores, comments, revisions, final }
        });
        ctx.setReviews(v => v.map(r => String(r.id) === String(id) ? { ...r, ...(result.review || result), recommendation, id: r.id } : r));
        if (result.project) ctx.setProjects(v => v.map(pr => String(pr.id) === String(id) ? result.project : pr));
        ctx.setToast(final ? 'Review submitted to server' : 'Review draft saved to server');
        if (final) nav('/app/assigned')
      } catch (e) {
        ctx.setToast('Review could not be saved: ' + e.message)
      }

      return
    }

    if (!final) {
      ctx.notify('Review draft saved', 'Your evaluation draft was saved in this demo session.');
      return
    }

    ctx.setReviews(v => v.map(r => r.id === id ? { ...r, status: 'Completed', recommendation, comments, revisions, scores } : r));
    ctx.patchProject(p.id, {
      status: recommendation === 'Accept' ? 'Approved' : recommendation === 'Reject' ? 'Rejected' : 'Revision Required',
      stage: recommendation === 'Accept' ? 'Conference Preparation' : recommendation === 'Reject' ? 'Rejected' : 'Manuscript Revision',
      resumeStage: recommendation === 'Accept' ? 'Conference Preparation' : 'Validation Pending'
    });
    nav('/app/assigned')
  };

  if (isFinalRecord(p)) return (
    <div className="access-denied">
      <Lock size={28} />
      <h2>Published manuscript · Read Only</h2>
      <p>This finalized manuscript cannot receive new review decisions or edits.</p>
      <Button onClick={() => nav('/app/editor/' + id)}>View Final Manuscript</Button>
    </div>
  );
  if (!assigned) return (
    <div className="access-denied">
      <ShieldAlert size={28} />
      <h2>Review not assigned</h2>
      <p>Only reviews assigned to this faculty account can be evaluated.</p>
      <Button onClick={() => nav('/app/assigned')}>Back to Assigned Reviews</Button>
    </div>
  );

  return (
    <div className="evaluation-layout">
      <aside className="evaluation-nav">
        <div className="evaluation-nav-brand"><BookOpen size={17} /> MANUSCRIPT</div>
        {
          secNames.filter(x => x !== 'Title').map((s, i) => <a key={s} href={'#review-' + s}>{i + 1}. {s}</a>)
        }

        <div className="eval-author">RESEARCHER INFO <b>{p?.lead}</b> <small>{p?.department}</small></div>
      </aside>
      <div className="evaluation-document">
        <div className="evaluation-top">
          <div>
            <b>REVIEWING:{p.id}</b>
            <small>Version 2.0 • Sample manuscript</small>
          </div>
        </div>
        <article className="evaluation-paper">
          <h2>{p.title}</h2>
          {
            secNames.filter(x => x !== 'Title').map((s, i) => {
              const fallbackText = s === 'Abstract' ? p.abstract : s === 'Keywords' ? p.keywords : '';
              const sectionText = p.sections?.[s] || fallbackText;
              const isRef = s === 'References';
              const isSup = s === 'Supporting Docs';
              const showFiles = isRef || isSup;
              // Step 3 manuscript uploads appear only under References; Step 4 (and legacy uncategorized) uploads appear only under Supporting Docs.
              const sectionFiles = (p.files || []).filter(f =>
                isRef ? f?.category === 'manuscript' : f?.category !== 'manuscript'
              );
              return (
                <section id={'review-' + s} key={s}>
                  <h3>{i + 1}. {s}</h3>
                  <p>
                    {
                      sectionText || (showFiles && sectionFiles.length ? 'Uploaded file(s) attached below.' : `No ${s.toLowerCase()} content has been uploaded to this manuscript yet.`)
                    }
                  </p>
                  {showFiles && (
                    <AttachedFilesList
                      files={sectionFiles}
                      emptyMessage={isRef ? 'No manuscript file uploaded in Step 3 yet.' : 'No supporting documents uploaded in Step 4 yet.'}
                    />
                  )}
                </section>
              );
            })
          }

        </article>
      </div>

      <aside className="evaluation-controls">
        <h2>Review Evaluation</h2>
        <div className="evaluation-body">
          <h4>OVERALL RECOMMENDATION</h4>
          <div className="recommendation-grid">
            {
              ['Accept', 'Minor Revision', 'Major Revision', 'Reject'].map(x => <button
                key={x}
                className={recommendation === x ? 'selected' : ''}
                onClick={() => setRecommendation(x)}
              >
                {x}
              </button>)
            }

          </div>
          <h4>EVALUATION METRICS (1–5)</h4>
          {
            Object.entries(scores).map(([k, v]) => <div className="score-row" key={k}>
              <span>{k === 'Quality' ? 'Research Quality' : k}</span>
              <div>
                {
                  [1, 2, 3, 4, 5].map(n => <button
                    key={n}
                    onClick={() => setScores(s => ({ ...s, [k]: n }))}
                    className={n === v ? 'active' : ''}
                  >
                    {n}
                  </button>)
                }

              </div>
            </div>)
          }

          <h4>GENERAL COMMENTS</h4>
          <textarea
            rows={5}
            value={comments}
            onChange={e => setComments(e.target.value)}
            placeholder="Enter your high-level feedback..."
          />
          <h4>REQUIRED REVISIONS</h4>
          <textarea
            rows={5}
            value={revisions}
            onChange={e => setRevisions(e.target.value)}
            placeholder="Specify required changes..."
          />
        </div>
        <div className="evaluation-bottom">
          <Button variant="outline" onClick={() => submit(false)}>Save Draft</Button>
          <Button onClick={() => submit(true)}>Submit Review</Button>
        </div>
      </aside>
    </div>
  )
}
