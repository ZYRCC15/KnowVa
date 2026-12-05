// Completeness checklist & readiness score dial for a research project
import React from 'react';
import { Check, Clock } from 'lucide-react';
import { getReadiness } from '../../utils/research.js';

// Renders a client-side completeness score dial and item-by-item readiness checklist for a manuscript.
export default function ValidationReadiness({ project, draftMode = false }) {
  let r = getReadiness(project);

  return (
    <div className="readiness-content">
      <div className="readiness-summary">
        <div className="readiness-dial"><b>{r.completed}/{r.total}</b> <small>ready</small></div>
        <div>
          <h3>
            {r.ready ? 'Document preflight complete' : 'Document preflight checklist'}
          </h3>
          <p>
            {
              draftMode ? 'You can prepare your draft now. Formal validation occurs later in the approved journal workflow.' : 'This is a client-side completeness check based on the information entered. It cannot identify AI-generated text or search for copied sources.'
            }

          </p>
        </div>
      </div>
      <div className="readiness-list">
        {
          r.checks.map(c => <div className="readiness-item" key={c.label}>
            <span className={c.ok ? 'check-ok' : 'check-wait'}>
              {
                c.ok ? <Check size={16} /> : <Clock size={16} />
              }

            </span>
            <div><strong>{c.label}</strong> <small>{c.detail}</small></div>
            <span className={c.ok ? 'ready-state' : 'pending-state'}>{c.ok ? 'READY' : 'MISSING'}</span>
          </div>)
        }

      </div>
    </div>
  )
}
