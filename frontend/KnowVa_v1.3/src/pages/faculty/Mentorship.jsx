// Faculty mentorship & consultation scheduling (/app/mentorship)
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle, ChevronRight, Edit3, GraduationCap, MessageSquare, Search } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import { badge, metric } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { isFinalRecord, isStudentResearchForFaculty } from '../../utils/research.js';

// Faculty mentorship hub (/app/mentorship) tracking supervised student advisees, revision statuses, activity logs, and consultation meetings.
export default function Mentorship({ ctx }) {
  const nav = useNavigate(), [search, setSearch] = useState(''), [meeting, setMeeting] = useState(false), [title, setTitle] = useState(''), [scheduledAt, setScheduledAt] = useState(''), [events, setEvents] = useState([]);

  useEffect(() => {
    if (ctx.isDemo) return;
    apiRequest('/mentorship/meetings')
      .then(data => setEvents(data.meetings || []))
      .catch(() => {});
  }, [ctx.isDemo]);
  const supervised = ctx.projects.filter(p => isStudentResearchForFaculty(p, ctx.session));
  const students = supervised.filter(p => [p.lead, p.title, p.id].join(' ').toLowerCase().includes(search.toLowerCase()));
  const revision = supervised.filter(p => p.status === 'Revision Required');
  const defense = supervised.filter(p => p.status === 'Approved' || isFinalRecord(p));
  const recent = supervised.flatMap(p => (p.history || []).map(h => ({ ...h, title: p.title, projectId: p.id }))).slice(-5).reverse();

  // Schedules a mentorship consultation meeting via POST /mentorship/meetings or adds it to the local demo session.
  async function schedule() {
    if (!title.trim() || !scheduledAt) return ctx.setToast('Enter an event title and date/time.');
    if (!ctx.isDemo) {
      try {
        const res = await apiRequest('/mentorship/meetings', {
          method: 'POST',
          body: { title, scheduledAt }
        });
        setEvents(v => [res.meeting || res, ...v]);
        ctx.setToast('Mentorship meeting scheduled')
      } catch (e) {
        ctx.setToast('Scheduling failed: ' + e.message);
        return
      }

    } else {
      setEvents(v => [{ title, scheduledAt, id: Date.now() }, ...v]);
      ctx.setToast('Demo meeting added; no email or calendar invite sent')
    }

    setTitle('');
    setScheduledAt('');
    setMeeting(false)
  }

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Student Mentorship Hub</h1>
          <p>Supervise student research assigned to your faculty account and respond to submissions.</p>
        </div>
        <HeaderActions>
          <div className="search-field">
            <Search size={16} />
            <input
              placeholder="Search students or thesis titles..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={() => setMeeting(true)}><Calendar size={16} /> Schedule Meeting</Button>
        </HeaderActions>
      </div>
      <div className="stats-grid four">
        {metric('Supervised Projects', supervised.length, 'Assigned to you', GraduationCap)}
        {
          metric('Pending Feedback', revision.length, 'Revision response needed', MessageSquare)
        }

        {
          metric('Approved / Defense Ready', defense.length, 'Approved or published', CheckCircle, 'green')
        }

        {
          metric('Active Submissions', supervised.filter(p => !['Rejected', 'Published'].includes(p.status)).length, 'Current advisees', Edit3, 'amber')
        }

      </div>
      <div className="filter-box">
        <Button variant="outline" onClick={() => nav('/app/student-research')}>
          View Student Research
          <ChevronRight size={14} />
        </Button>
      </div>

      <Panel title="Current Student Advisees">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>STUDENT</th>
                <th>RESEARCH TITLE</th>
                <th>WORKFLOW STAGE</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {
                students.length ? students.map(p => <tr key={p.id}>
                  <td><strong>{p.lead}</strong> <small>{p.id}</small></td>
                  <td><strong>{p.title}</strong> <small>{p.department}</small></td>
                  <td>{p.stage}</td>
                  <td>{badge(p.status)}</td>
                  <td>
                    <Button variant="outline" onClick={() => nav('/app/detail/' + p.id)}>View Research</Button>
                  </td>
                </tr>) : <tr>
                  <td className="empty-state" colSpan={5}>No assigned student research matches your search.</td>
                </tr>
              }

            </tbody>
          </table>
        </div>
      </Panel>
      <div className="dash-grid">
        <Panel title="Advisee Activity Log">
          <div className="activity-list">
            {
              recent.length ? recent.map((h, i) => <div key={i}>
                <span className="activity-bullet blue" />
                <div><b>{h.event}</b> <p>{h.title}</p> <small>{h.time}</small></div>
              </div>) : <p className="empty-message">
                Activity will appear after students begin submitting revisions and documents.
              </p>
            }

          </div>
        </Panel>

        <Panel title="Upcoming Mentorship Events">
          {
            events.length ? events.map(e => <div className="mentor-event" key={e.id}>
              <Calendar size={18} />
              <div>
                <strong>{e.title}</strong>
                <small>{new Date(e.scheduledAt).toLocaleString()}</small>
              </div>
            </div>) : <p className="empty-message">No mentorship meetings scheduled yet.</p>
          }

        </Panel>
      </div>

      {
        meeting && <Modal title="Schedule Mentorship Meeting" onClose={() => setMeeting(false)}>
          <label>Meeting title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Proposal consultation" />
          <label>Date and time</label>
          <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} />
          <p className="modal-intro">
            {
              ctx.isDemo ? 'Demo meetings appear only in this session. They do not send calendar invites.' : 'The backend will manage saved meetings. Calendar invitations require configured integration.'
            }

          </p>
          <Button className="wide" onClick={schedule}>Schedule Meeting</Button>
        </Modal>
      }

    </>
  )
}
