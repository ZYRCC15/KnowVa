// Student dashboard overview widgets (KPI cards, active draft resume card, recent activity)
import React, { useState } from 'react';
import { ArrowRight, CheckCircle, ChevronRight, Clock, FileText, FolderOpen, PenLine, Plus } from 'lucide-react';
import ResearchTable from '../../components/research/ResearchTable.jsx';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { isFinalRecord } from '../../utils/research.js';

// Student dashboard overview featuring status shortcut KPIs, a resume-latest-project banner, recent projects table, activity feed, and action checklist.
export default function StudentOverview({ projects, nav }) {
  const active = projects.filter(p => !['Published', 'Rejected'].includes(p.status));
  const latest = [...projects].sort((a, b) => {
    const d = v => Date.parse(v.date) || Date.parse(v.createdAt) || 0;
    return d(b) - d(a)
  });
  const resume = latest.find(p => ['Draft', 'Revision Required', 'Manuscript Development', 'Submitted'].includes(p.status) || ['Draft', 'Manuscript Revision', 'Manuscript Development'].includes(p.stage)) || active[0] || latest[0];
  const pulse = [{
    label: 'Active Research',
    value: active.length,
    Icon: FolderOpen,
    status: 'All Research'
  }, {
    label: 'Drafts',
    value: projects.filter(p => p.status === 'Draft').length,
    Icon: FileText,
    status: 'Drafts'
  }, {
    label: 'Under Review',
    value: projects.filter(p => p.status === 'Under Review').length,
    Icon: Clock,
    status: 'Under Review'
  }, {
    label: 'Published',
    value: projects.filter(p => isFinalRecord(p)).length,
    Icon: CheckCircle,
    status: 'Published'
  }];

  return (
    <div className="student-dashboard">
      <div className="student-metrics" aria-label="Research status shortcuts">
        <span className="student-metrics-heading">Research at a glance</span>
        <div className="student-metrics-items">
          {
            pulse.map(({ label, value, Icon, status }) => <button
              type="button"
              key={label}
              className="student-metric"
              onClick={() => nav('/app/research?status=' + encodeURIComponent(status))}
              aria-label={'View ' + label + ' (' + value + ')'}
            >
              <Icon size={15} aria-hidden="true" />
              <strong>{value}</strong>
              <span>{label}</span>
              <ChevronRight size={13} className="student-metric-arrow" aria-hidden="true" />
            </button>)
          }

        </div>
      </div>
      <div className="dashboard-subgrid student-content-grid">
        <Panel
          title="Recent Research"
          action={
            <button className="text-button" onClick={() => nav('/app/research')}>
              View All Research
              <ArrowRight size={13} />
            </button>
          }

        >
          <ResearchTable
            projects={latest.slice(0, 4)}
            onOpen={p => nav('/app/detail/' + p.id, { state: { from: '/app/dashboard' } })}
            compact
          />
          {
            !latest.length && <div className="student-dashboard-empty">
              <p>Your research projects will appear here once you save a draft or submit a concept paper.</p>
              <Button onClick={() => nav('/app/new')}><Plus size={14} /> Start a Research Project</Button>
            </div>
          }

        </Panel>
        <div className="student-progress-column">
          <Panel title="Recent Progress">
            {
              resume && <button
                type="button"
                className="resume-research"
                onClick={() => nav('/app/detail/' + resume.id, { state: { from: '/app/dashboard' } })}
              >
                <span className="resume-icon"><PenLine size={18} /></span>
                <span className="resume-content">
                  <small>PICK UP WHERE YOU LEFT OFF</small>
                  <strong>{resume.title}</strong>
                  <span className="resume-meta">{resume.stage || 'Research'} · {resume.id}</span>
                </span>
                <ArrowRight size={16} />
              </button>
            }

            <div className="research-progress-list">
              {
                latest.slice(0, 4).map(p => <button
                  key={p.id}
                  onClick={() => nav('/app/detail/' + p.id, { state: { from: '/app/dashboard' } })}
                >
                  <span><b>{p.title}</b> <small>{p.id}</small></span>
                  {badge(p.status)}
                  <ChevronRight size={15} />
                </button>)
              }

              {
                !latest.length && <p className="student-dashboard-muted">
                  No progress updates yet. Create a project to begin tracking research milestones.
                </p>
              }

            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

// Renders recent submission, review, and validation milestone updates for the student dashboard.
export function ActivityItems() {
  return (
    <div className="activity-list">
      <div>
        <span className="activity-bullet blue" />
        <div>
          <b>Revision Submitted</b>
          <p>Updated methodology for research submission.</p>
          <small>TODAY, 10:45 AM</small>
        </div>
      </div>
      <div>
        <span className="activity-bullet green" />
        <div>
          <b>Review Completed</b>
          <p>Final peer review was submitted for a manuscript.</p>
          <small>YESTERDAY, 03:20 PM</small>
        </div>
      </div>
    </div>
  )
}

// Displays recommended next-step checklist items for active student drafts.
export function TodoList() {
  const items = ['Respond to Reviewer #2 comments for AI-IoT paper', 'Review student thesis: Secure PH E-Voting', 'Upload final manuscript for Blockchain Research'];
  const [done, setDone] = useState([]);

  return (
    <div className="todo-list">
      {
        items.map((v, i) => <label key={v} className={done.includes(i) ? 'finished' : ''}>
          <input
            type="checkbox"
            checked={done.includes(i)}
            onChange={e => setDone(d => e.target.checked ? [...d, i] : d.filter(x => x !== i))}
          />
          {v}
        </label>)
      }

      <Button
        className="wide"
        onClick={() => window.alert('Calendar integration needs a connected calendar service.')}
      >
        Sync with Calendar
      </Button>
    </div>
  )
}
