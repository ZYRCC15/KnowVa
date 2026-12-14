// Role-aware dashboard (/app/dashboard) for Student, Faculty, and Admin
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ChevronRight, ClipboardCheck, ShieldCheck, Users } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import { IS_DEMO } from '../../config/env.js';
import TrendChart from '../../components/charts/TrendChart.jsx';
import AuditTable from '../../components/research/AuditTable.jsx';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import StudentOverview, { ActivityItems, TodoList } from './StudentOverview.jsx';
import { assignedReviewsFor, ownsResearch } from '../../utils/research.js';

// Role-aware home dashboard (/app/dashboard) switching between Admin system telemetry, Faculty review/mentorship metrics, and Student overview widgets.
export default function Dashboard({ ctx }) {
  const { session, projects, reviews, notices } = ctx;
  const nav = useNavigate();
  const [health, setHealth] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  let r = session.role;

  useEffect(() => {
    if (IS_DEMO || r !== 'admin') return;
    let live = true;
    Promise.allSettled([apiRequest('/health'), apiRequest('/audit')]).then(([hRes, aRes]) => {
      if (!live) return;
      if (hRes.status === 'fulfilled') setHealth(hRes.value);
      if (aRes.status === 'fulfilled') {
        const mapped = (aRes.value?.logs || []).map(l => ({
          id: l.id,
          time: new Date(l.time).toLocaleString('en-PH'),
          severity: /CRITICAL|ERROR|FAILED|DELETE/i.test(l.event || '')
            ? 'CRITICAL'
            : /REJECTED|REVISION/i.test(l.event || '')
              ? 'WARNING'
              : 'INFO',
          source: l.actor || l.actorEmail || 'System',
          action: `${l.stage}: ${l.event}${l.projectTitle ? ` (${l.projectTitle})` : ''}`,
          ip: 'Server',
          status: 'Recorded',
        }));
        setAuditLogs(mapped);
      }
    });
    return () => { live = false; };
  }, [r]);
  const visibleProjects = session.role === 'admin' ? projects : projects.filter(p => ownsResearch(p, session));
  const facultyReviews = assignedReviewsFor(reviews, session);
  const count = (s) => visibleProjects.filter(p => p.status === s).length;
  const title = r === 'admin' ? 'System Administration Dashboard' : r === 'faculty' ? 'Faculty Research Workspace' : 'Good morning, ' + session.name.split(' ')[0] + '.';
  const subtitle = r === 'admin' ? 'Manage user accounts, research screening, reviewer access, and university records.' : r === 'faculty' ? 'Manage research, mentoring, and assigned peer reviews in one workspace.' : "Here is what’s happening with your research projects today.";

  return (
    <>
      <div className="page-intro"><div><h1>{title}</h1> <p>{subtitle}</p></div></div>
      {
        r === 'admin' ? <>
          <div className="dash-grid">
            <Panel title="User Growth & System Activity" action={<span className="muted">All Submissions</span>}>
              <TrendChart projects={projects} />
            </Panel>

            <Panel title="System Integrity">
              <div className="integrity-row">
                NeonDB Latency <b>{IS_DEMO ? '0.8s demo' : health ? `${health.latencyMs} ms` : 'Checking...'}</b>
              </div>
              <div className="meter"><i style={{ width: health?.ok ? '92%' : '40%' }} /></div>
              <div className="integrity-row">
                API Status <b>{IS_DEMO ? 'Demo' : health?.ok ? `Online (${health.db})` : 'Checking...'}</b>
              </div>
              <div className="meter"><i style={{ width: health?.ok ? '100%' : '20%' }} /></div>
              <div className="integrity-row">
                API Uptime <b>{IS_DEMO ? 'Local' : health ? `${health.uptimeSeconds}s` : '—'}</b>
              </div>
              <div className="meter"><i style={{ width: health?.ok ? '85%' : '15%' }} /></div>
              {IS_DEMO && (
                <div className="notice-inline">
                  <AlertTriangle size={17} />
                  Live integrity and security telemetry require a backend.
                </div>
              )}
            </Panel>
          </div>
          <div className="dash-grid">
            <Panel
              title="Research Workflow Actions"
              action={
                <button className="text-button" onClick={() => nav('/app/screening')}>Open Screening</button>
              }

            >
              <div className="admin-workflow-list">
                <div>
                  <ClipboardCheck size={18} />
                  <span>
                    <b>Concept-paper screening</b>
                    <small>Review submitted applications and request changes</small>
                  </span>
                  <Button variant="outline" onClick={() => nav('/app/screening')}>Manage</Button>
                </div>
                <div>
                  <Users size={18} />
                  <span>
                    <b>Reviewer assignments</b>
                    <small>Assign faculty reviewers to approved research</small>
                  </span>
                  <Button variant="outline" onClick={() => nav('/app/reviewer-pool')}>Manage</Button>
                </div>
                <div>
                  <ShieldCheck size={18} />
                  <span>
                    <b>Validation desk</b>
                    <small>Monitor manuscript checks and review completion</small>
                  </span>
                  <Button variant="outline" onClick={() => nav('/app/validation')}>Open</Button>
                </div>
              </div>
            </Panel>

            <Panel
              title="Global Audit Trail"
              action={
                <button className="text-button" onClick={() => nav('/app/audit')}>View All Logs</button>
              }

            >
              <AuditTable short items={IS_DEMO ? undefined : auditLogs} />
            </Panel>
          </div>
        </> : r === 'faculty' ? <>
          <div className="dash-grid faculty-hub-grid">
            <Panel title="Research Activity">
              <div className="faculty-project-list">
                {
                  visibleProjects.slice(0, 5).map(p => <button
                    key={p.id}
                    type="button"
                    className="faculty-project-row"
                    onClick={() => nav('/app/detail/' + p.id, { state: { from: '/app/dashboard' } })}
                  >
                    <span><small>{p.id}</small> <strong>{p.title}</strong></span>
                    {badge(p.status)}
                    <ChevronRight size={16} />
                  </button>)
                }

                {
                  !visibleProjects.length && <p className="empty-message">
                    No personal research projects yet. Open My Research to get started.
                  </p>
                }

              </div>
            </Panel>

            <Panel title="Review Assignments">
              <div className="faculty-project-list">
                {
                  facultyReviews.slice(0, 5).map(r => {
                    const assigned = projects.find(p => p.id === r.id);

                    return (
                      <button
                        type="button"
                        className="faculty-project-row"
                        key={r.id}
                        onClick={() => nav('/app/evaluation/' + r.id)}
                      >
                        <span>
                          <small>{r.id}</small>
                          <strong>{assigned?.title || 'Assigned research manuscript'}</strong>
                        </span>
                        {badge(r.status)}
                        <ChevronRight size={16} />
                      </button>
                    )
                  })
                }

                {
                  !facultyReviews.length && <p className="empty-message">No review assignments at this time.</p>
                }

              </div>
            </Panel>
          </div>
          <div className="dash-grid">
            <Panel title="Recent Academic Activity"><ActivityItems /></Panel>
            <Panel title="Academic To-Do" className="panel-dark"><TodoList /></Panel>
          </div>
        </> : <StudentOverview projects={visibleProjects} nav={nav} />
      }

    </>
  )
}
