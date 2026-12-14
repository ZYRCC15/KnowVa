// Displays peer-reviewer decision, rubric scores, general comments, and required revisions for a project
import React from 'react';
import { badge } from '../ui/BadgesAndMetrics.jsx';
import InfoField from '../ui/InfoField.jsx';

// Renders a single peer review record with scores, comments, and required revisions.
export default function ReviewFeedbackCard({ review, fallbackReviewer }) {
  const scores = review?.scores && typeof review.scores === 'object' ? review.scores : null;
  const hasFeedback = Boolean(review?.comments || review?.revisions || scores || review?.reviewedAt);

  return (
    <div style={{ border: '1px solid #e6ebf2', borderRadius: 10, padding: 14, marginTop: 12, background: '#fafbfe' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        <div>
          <strong>{review?.reviewerName || fallbackReviewer || 'Assigned Reviewer'}</strong>
          {review?.reviewedAt && (
            <small style={{ display: 'block', color: '#6b778c' }}>
              Reviewed on {new Date(review.reviewedAt).toLocaleString('en-PH')}
            </small>
          )}
        </div>
        {badge(review?.status || 'ASSIGNED')}
      </div>

      {!hasFeedback ? (
        <div className="muted" style={{ fontSize: 13 }}>
          No reviewer comments or required revisions have been submitted yet.
        </div>
      ) : (
        <>
          {scores && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              {Object.entries(scores).map(([k, v]) => (
                <span
                  key={k}
                  style={{
                    fontSize: 12,
                    padding: '4px 9px',
                    borderRadius: 6,
                    background: '#eef2ff',
                    color: '#2745b7',
                    fontWeight: 600
                  }}
                >
                  {k}: {v}/5
                </span>
              ))}
            </div>
          )}
          <InfoField label="GENERAL COMMENTS" value={review?.comments || 'No general comments provided.'} />
          <InfoField label="REQUIRED REVISIONS" value={review?.revisions || 'No required revisions specified.'} />
        </>
      )}
    </div>
  );
}
