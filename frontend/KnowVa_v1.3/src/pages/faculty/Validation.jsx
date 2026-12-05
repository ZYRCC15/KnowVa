// Research completeness & validation desk (/app/validation)
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle, ShieldCheck } from 'lucide-react';
import ValidationReadiness from '../../components/research/ValidationReadiness.jsx';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { dateToday, getReadiness, isFinalRecord } from '../../utils/research.js';

// Manuscript validation desk (/app/validation) displaying AI/similarity service placeholders, document readiness checklist, and demo clearance transition.
export default function Validation({ ctx }) {
  const loc = useLocation();
  const idFromQuery = new URLSearchParams(loc.search).get('project');
  const [project, setProject] = useState(idFromQuery || ctx.projects[0]?.id || ''), [preflight, setPreflight] = useState({});

  useEffect(() => { if (idFromQuery) setProject(idFromQuery) }, [idFromQuery]);
  const p = ctx.projects.find(x => x.id === project) || ctx.projects[0];
  if (!p) return <div className="empty-state">No manuscripts are available yet.</div>;
  const r = getReadiness(p);

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Manuscript Validation</h1>
          <p>Prepare your manuscript for AI content detection and similarity screening.</p>
        </div>

        {
          !isFinalRecord(p) && <HeaderActions>
            <Button onClick={
                () => {
                  setPreflight(v => ({ ...v, [p.id]: true }));
                  ctx.setToast('Local document preflight completed · no AI scan')
                }

              }>
              <ShieldCheck size={16} />
              Run Readiness Check
            </Button>
          </HeaderActions>
        }

      </div>
      <div className="filter-box">
        <label>SELECT MANUSCRIPT</label>
        <select value={p.id} onChange={e => setProject(e.target.value)}>
          {
            ctx.projects.map(x => <option value={x.id} key={x.id}>{x.id} • {x.title.slice(0, 65)}</option>)
          }

        </select>
      </div>
      <div className="validation-intro">
        <div><a>{p.id}</a> <h3>{p.title}</h3> <p>{p.date} • Current stage: {p.stage}</p></div>
        {badge('NOT SCANNED')}
      </div>
      <div className="dash-grid">
        <Panel title="AI Content Detection">
          <div className="score-ring green-ring"><b>—</b> <span>AI PROBABILITY</span></div>
          <p className="center muted">No AI content analysis performed.</p>
          <div className="validation-bottom">STATUS: SERVICE NOT CONNECTED</div>
        </Panel>

        <Panel title="Similarity Checking">
          <div className="score-ring blue-ring"><b>—</b> <span>SIMILARITY SCORE</span></div>
          <p className="center muted">No source database comparison performed.</p>
          <div className="validation-bottom">STATUS: SERVICE NOT CONNECTED</div>
        </Panel>
      </div>

      <Panel
        title="Document Readiness"
        className="validation-readiness-panel"
        action={
          <span className="readiness-heading-count">
            {r.completed}
            of
            {r.total}
            checks ready
          </span>
        }

      >
        <ValidationReadiness project={p} />
        {
          preflight[p.id] && <div className="readiness-finish">
            <CheckCircle size={18} />
            Local preflight completed. This does not confirm originality or validate manuscript authorship.
          </div>
        }

      </Panel>
      {
        !isFinalRecord(p) && ['Validation Pending', 'Validation'].includes(p.stage) && <div className="validation-next">
          <div>
            <h3>Peer Review (Demo Workflow)</h3>
            <p>
              After an authorized validation service and a human reviewer approve the checks, the manuscript moves to peer review. Use the demo control to preview that transition without recording any real AI result.
            </p>
          </div>
          <Button
            disabled={!r.ready}
            onClick={
              () => {
                ctx.patchProject(p.id, {
                  status: 'Under Review',
                  stage: 'Manuscript Review',
                  reviewer: p.reviewer || 'Ricardo Gomez',
                  validation: 'Demo transition, no AI scan'
                });
                ctx.setReviews(v => v.some(x => x.id === p.id) ? v : [...v, {
                  id: p.id,
                  deadline: 'Not set',
                  assigned: dateToday(),
                  status: 'New Assignment',
                  lead: p.lead
                }]);
                ctx.setToast('Demo peer review stage opened')
              }
            }

          >
            Simulate Validation Clearance
            <ArrowRight size={15} />
          </Button>
        </div>
      }

      <div className="integrity-notice">
        <AlertTriangle size={18} />
        <div>
          <b>Academic Integrity Notice</b>
          <p>
            KnowVa does not currently check for AI-generated content or plagiarism. No percentages are invented here. Real validation will need a backend provider, source-match evidence, thresholds, and qualified human review before manuscript approval.
          </p>
        </div>
      </div>
    </>
  )
}
