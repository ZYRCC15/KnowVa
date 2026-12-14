// Single research project workspace (/app/research/:id) with tabs & workflow actions
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookMarked, BookOpen, CheckCircle, ChevronRight, Download, Edit3, Eye, FileText, Info, Lock, PenLine, Send, ShieldCheck, Users
}

from 'lucide-react';
import AuthorList from '../../components/research/AuthorList.jsx';
import ReviewFeedbackCard from '../../components/research/ReviewFeedbackCard.jsx';
import ValidationReadiness from '../../components/research/ValidationReadiness.jsx';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import InfoField from '../../components/ui/InfoField.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { workflowIndex, workflowStages } from '../../constants/workflow.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { downloadCSV } from '../../utils/export.js';
import { isFinalRecord, ownsResearch } from '../../utils/research.js';

// Single-project workspace (/app/detail/:id) with 7 detail tabs, 10-stage workflow tracker, context-sensitive next-step actions, and journal/conference/publication modals.
export default function Detail({ ctx }) {
  const nav = useNavigate();
  const id = useLocation().pathname.split('/').pop();
  const p = ctx.projects.find(p => String(p.id) === String(id));
  const [tab, setTab] = useState('Information');
  const [conf, setConf] = useState(''), [doi, setDoi] = useState(''), [journalName, setJournalName] = useState(''), [journalSchedule, setJournalSchedule] = useState(''), [showJournal, setShowJournal] = useState(false), [showConference, setShowConference] = useState(false), [showPublication, setShowPublication] = useState(false);

  if (!p) return (
    <div className="empty-state">
      Project not found.
      <Button onClick={() => nav('/app/research')}>Back to research</Button>
    </div>
  );
  const tabs = ['Information', 'Authors', 'Manuscript', 'Documents', 'Reviews', 'Validation', 'History'];
  const wi = workflowIndex(p);
  const stage = p.stage || 'Draft';

  // Determines and renders the appropriate next-step workflow button or read-only banner based on user ownership and current project stage.
  function actions() {
    if (!ownsResearch(p, ctx.session) && ctx.session.role !== 'admin') return (
      <div className="notice-inline">
        <Info size={16} />
        This student or assigned research is view-only. You can provide feedback using the appropriate mentorship or peer-review workspace.
      </div>
    );
    if (isFinalRecord(p)) return (
      <div className="workflow-success">
        <CheckCircle size={18} />
        This research is published in the demo repository.
      </div>
    );
    if (p.status === 'Draft') return (
      <Button className="wide" onClick={() => nav('/app/editor/' + id)}>
        Continue Research Draft
        <ArrowRight size={15} />
      </Button>
    );
    if (p.status === 'Revision Required') return (
      <Button
        className="wide"
        onClick={
          () => {
            ctx.patchProject(id, { status: 'Submitted', stage: p.resumeStage || 'Initial Screening' });
            ctx.notify('Resubmission queued', `${id} has returned to ${p.resumeStage||'Initial Screening'}.`)
          }
        }

      >
        Resubmit Revised Research
        <ArrowRight size={15} />
      </Button>
    );
    if (stage === 'Initial Screening' || stage === 'Screening') return <p>Concept-paper submission is awaiting the coordinator's initial screening.</p>;
    if (stage === 'Journal Record') return (
      <Button className="wide" onClick={() => setShowJournal(true)}>
        <BookMarked size={15} />
        Create Journal Record
      </Button>
    );
    if (stage === 'Authorship Review') return (
      <Button
        className="wide"
        onClick={
          () => {
            ctx.patchProject(id, { status: 'Application Approved', stage: 'Manuscript Development' });
            ctx.notify('Authorship confirmed', 'The journal manuscript development stage is now open.')
          }
        }

      >
        <Users size={15} />
        Confirm Authorship
      </Button>
    );
    if (stage === 'Manuscript Development' || stage === 'Manuscript Revision') return (
      <Button className="wide" onClick={() => nav('/app/editor/' + id)}>
        <PenLine size={15} />
        Continue Manuscript
      </Button>
    );
    if (stage === 'Validation Pending' || stage === 'Validation') return (
      <Button className="wide" onClick={() => nav('/app/validation?project=' + encodeURIComponent(id))}>
        <ShieldCheck size={15} />
        Open Validation Desk
      </Button>
    );
    if (stage === 'Manuscript Review' || p.status === 'Under Review') return (
      <Button className="wide" variant="outline" onClick={() => nav('/app/reviews')}>
        View Reviewer Information
      </Button>
    );
    if (stage === 'Conference Preparation' || p.status === 'Approved') return (
      <Button className="wide" onClick={() => setShowConference(true)}>
        <Send size={15} />
        Prepare Conference Submission
      </Button>
    );
    if (stage === 'Submitted to Conference') return (
      <Button className="wide" onClick={() => setShowPublication(true)}>
        <BookOpen size={15} />
        Record Publication Decision
      </Button>
    );
    return <p>Follow the research stages to progress your submission.</p>
  }

  return (
    <>
      <div className="detail-title">
        <div>
          <div className="detail-id">
            {p.id}
            {badge(p.status)}
            {
              isFinalRecord(p) && <span className="readonly-tag"><Lock size={12} /> Read Only</span>
            }

          </div>
          <h1>{p.title || 'Untitled draft'}</h1>
        </div>
        <HeaderActions>
          <div className="inline-actions">
            <Button variant="outline" onClick={() => downloadCSV([p], 'knowva-' + p.id + '.csv')}>
              <Download size={16} />
              Export
            </Button>

            {
              !isFinalRecord(p) && <Button onClick={() => nav('/app/editor/' + id)}><Edit3 size={16} /> Edit Research</Button>
            }

          </div>
        </HeaderActions>
      </div>
      <div className="tabs detail-tabs">
        {
          tabs.map(t => <button key={t} className={tab === t ? 'selected' : ''} onClick={() => setTab(t)}>{t}</button>)
        }

      </div>
      <div className="detail-grid">
        <div className="details-left">
          {
            tab === 'Information' ? <>
              <Panel title="Research Details">
                <div className="info-grid">
                  <InfoField label="RESEARCH TYPE" value={p.type} />
                  <InfoField label="RESEARCH CATEGORY" value={p.category} />
                  <InfoField label="DEPARTMENT" value={p.department} />
                  <InfoField label="KEYWORDS" value={p.keywords} />
                </div>
                <InfoField label="ABSTRACT" value={p.abstract} />
                <InfoField label="OBJECTIVES" value={p.objectives} />
                {
                  p.journal && <>
                    <div className="detail-record-heading">ASSIGNED JOURNAL</div>
                    <InfoField label="JOURNAL TITLE" value={p.journal.title} />
                    <InfoField label="PUBLICATION SCHEDULE" value={p.journal.schedule || 'To be determined'} />
                  </>
                }

              </Panel>

              <Panel title="Authors"><AuthorList authors={p.authors || []} /></Panel>
            </> : tab === 'Authors' ? <Panel title="Research Authors">
              <AuthorList authors={p.authors || []} />
              {
                !isFinalRecord(p) && <Button variant="outline" onClick={() => nav('/app/authors')}>Manage Co-Authors</Button>
              }

            </Panel> : tab === 'Manuscript' ? <Panel title="Manuscript Sections">
              <div className="vertical-links">
                {
                  Object.entries(p.sections || {}).map(([k, v]) => <button onClick={() => nav('/app/editor/' + id)} key={k}>
                    <FileText size={16} />
                    <b>{k}</b>
                    <small>{v.slice(0, 85)}...</small>
                    <ChevronRight size={16} />
                  </button>)
                }

              </div>
              <Button onClick={() => nav('/app/editor/' + id)}>
                {
                  isFinalRecord(p) ? <Eye size={15} /> : <PenLine size={15} />
                }

                {isFinalRecord(p) ? 'View Final Manuscript' : 'Open Manuscript Editor'}
              </Button>
            </Panel> : tab === 'Documents' ? <Panel title="Attached Documents">
              {
                (p.files || []).length ? (p.files || []).map((f, i) => <div className="document-item" key={i}>
                  <FileText size={20} />
                  <b>{typeof f === 'string' ? f : f.name}</b>
                  {f.url ? (
                    <a href={f.url} target="_blank" rel="noreferrer" className="text-button">
                      Open File
                    </a>
                  ) : (
                    <span>Saved metadata only</span>
                  )}
                </div>) : <div className="empty-state">
                  No document metadata has been added. Use the research wizard to add documents.
                </div>
              }

            </Panel> : tab === 'Reviews' ? <Panel title="Peer Review">
              <InfoField label="ASSIGNED REVIEWER" value={p.reviewer || 'Not yet assigned'} />
              <InfoField label="CURRENT STATUS" value={p.status} />
              {(() => {
                const projectReviews = (ctx.reviews || []).filter(r => String(r.projectId || r.id) === String(p.id));
                return projectReviews.length ? (
                  projectReviews.map((r, idx) => (
                    <ReviewFeedbackCard
                      key={r.reviewId || r.id || idx}
                      review={r}
                      fallbackReviewer={p.reviewer}
                    />
                  ))
                ) : (
                  <div className="empty-state" style={{ marginTop: 12 }}>
                    No peer-review feedback has been recorded for this paper yet.
                  </div>
                );
              })()}
              <div className="inline-actions" style={{ marginTop: 14 }}>
                {ctx.session.role !== 'student' && !isFinalRecord(p) && (
                  <Button onClick={() => nav('/app/evaluation/' + id)}>Open Review Workspace</Button>
                )}
                {ownsResearch(p, ctx.session) && !isFinalRecord(p) && (
                  <Button variant="outline" onClick={() => nav('/app/editor/' + id)}>Open Manuscript Editor</Button>
                )}
              </div>

            </Panel> : tab === 'Validation' ? <Panel title="Manuscript Validation" className="validation-readiness-panel">
              <ValidationReadiness project={p} />
            </Panel> : <Panel title="Activity History">
              <div className="timeline">
                {
                  (p.history || [{ event: p.stage || p.status, time: p.date, actor: p.lead }]).slice().reverse().map((h, i) => <div key={i}>
                    <span className="done" />
                    <div><b>{h.event}</b> <small>{h.time} · {h.actor}</small></div>
                  </div>)
                }

              </div>
            </Panel>
          }

        </div>
        <div className="details-right">
          <Panel title="Workflow Tracker">
            <div className="timeline">
              {
                workflowStages.map(([key, label], i) => <div key={key}>
                  <span className={i < wi ? 'done' : i === wi ? 'current' : 'future'} />
                  <div>
                    <b>{label}</b>
                    <small>
                      {
                        i < wi ? 'Completed' : i === wi ? stage : 'Pending'
                      }

                    </small>
                  </div>
                </div>)
              }

            </div>
          </Panel>
          <div className="next-step-card">
            <h3>Next Step</h3>
            <p>
              {
                p.status === 'Revision Required' ? 'The research requires edits before resubmission.' : isFinalRecord(p) ? 'Publication record complete.' : `Current workflow: ${stage}. Follow the next required action.`
              }

            </p>
            {actions()}
          </div>
        </div>
      </div>

      {
        // Modal dialog for assigning an approved concept paper to a target journal and publication schedule.
        showJournal && <Modal title="Create Journal Record" onClose={() => setShowJournal(false)}>
          <p className="muted">
            The approved concept application must be assigned to a journal record before authorship confirmation and manuscript development.
          </p>
          <label>Journal Title *</label>
          <input
            value={journalName}
            onChange={e => setJournalName(e.target.value)}
            placeholder="Journal or publication title"
          />
          <label>Proposed Publication Schedule</label>
          <input type="date" value={journalSchedule} onChange={e => setJournalSchedule(e.target.value)} />
          <Button
            disabled={!journalName.trim()}
            onClick={
              () => {
                ctx.patchProject(id, {
                  status: 'Application Approved',
                  stage: 'Authorship Review',
                  journal: { title: journalName, schedule: journalSchedule }
                });
                setShowJournal(false)
              }
            }

          >
            Save & Continue to Authorship
          </Button>
        </Modal>
      }

      {
        // Modal dialog for recording a conference or journal venue submission after review approval.
        showConference && <Modal title="Conference Submission" onClose={() => setShowConference(false)}>
          <p className="muted">
            Prepare the conference record after approval of the reviewed journal manuscript.
          </p>
          <label>Conference / Journal Venue *</label>
          <input
            value={conf}
            onChange={e => setConf(e.target.value)}
            placeholder="Name of conference or journal"
          />
          <Button
            disabled={!conf.trim()}
            onClick={
              () => {
                ctx.patchProject(id, {
                  status: 'Submitted to Conference',
                  stage: 'Submitted to Conference',
                  conference: conf
                });
                setShowConference(false)
              }
            }

          >
            Record Conference Submission
          </Button>
        </Modal>
      }

      {
        // Modal dialog for marking a submission as formally published with an optional DOI link.
        showPublication && <Modal title="Publication Record" onClose={() => setShowPublication(false)}>
          <p className="muted">
            Record a publication only when the venue has formally accepted and published the work. This creates a local demo record.
          </p>
          <label>DOI or Publication Link (optional)</label>
          <input value={doi} onChange={e => setDoi(e.target.value)} placeholder="https://doi.org/..." />
          <Button onClick={
              () => {
                ctx.patchProject(id, { status: 'Published', stage: 'Published', doi });
                setShowPublication(false)
              }

            }>
            Mark Published in Demo
          </Button>
        </Modal>
      }

    </>
  )
}
