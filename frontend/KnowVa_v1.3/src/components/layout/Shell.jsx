// Authenticated workspace layout: sidebar navigation, top bar, notifications bell, & /app/* routes
import React, { useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bell, ChevronRight, Eye, LogOut, Menu, ShieldAlert } from 'lucide-react';
import Avatar from '../ui/Avatar.jsx';
import Button from '../ui/Button.jsx';
import Logo from '../ui/Logo.jsx';
import { IS_DEMO } from '../../config/env.js';
import { NAV, prettyRole } from '../../constants/navigation.js';
import { HeaderActionsContext } from '../../context/HeaderActionsContext.jsx';
import Notifications from '../../pages/account/Notifications.jsx';
import Profile from '../../pages/account/Profile.jsx';
import Analytics from '../../pages/admin/Analytics.jsx';
import Audit from '../../pages/admin/Audit.jsx';
import Health from '../../pages/admin/Health.jsx';
import SettingsPage from '../../pages/admin/SettingsPage.jsx';
import UsersPage from '../../pages/admin/UsersPage.jsx';
import Dashboard from '../../pages/dashboard/Dashboard.jsx';
import Evaluation from '../../pages/faculty/Evaluation.jsx';
import Mentorship from '../../pages/faculty/Mentorship.jsx';
import ReviewerPool from '../../pages/faculty/ReviewerPool.jsx';
import Reviews from '../../pages/faculty/Reviews.jsx';
import Screening from '../../pages/faculty/Screening.jsx';
import StudentResearch from '../../pages/faculty/StudentResearch.jsx';
import Validation from '../../pages/faculty/Validation.jsx';
import Authors from '../../pages/research/Authors.jsx';
import Detail from '../../pages/research/Detail.jsx';
import Editor from '../../pages/research/Editor.jsx';
import Manuscripts from '../../pages/research/Manuscripts.jsx';
import NewSubmission from '../../pages/research/NewSubmission.jsx';
import Publications from '../../pages/research/Publications.jsx';
import Research from '../../pages/research/Research.jsx';

// Authenticated workspace shell rendering role-based sidebar navigation, mobile drawer, top utility bar, notifications bell popover, and protected /app/* sub-routes.
export default function Shell({ ctx }) {
  const { session, setSession, notices } = ctx;
  const nav = useNavigate(), loc = useLocation();
  const [mobile, setMobile] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [actionHost, setActionHost] = useState(null);

  const route = loc.pathname.replace('/app/', '').split('/')[0] || 'dashboard';
  let links = NAV[session.role] || NAV.student;
  const item = links.find(x => x[1] === route);
  const unreadCount = notices.filter(n => !n.read).length;
  const workspaceTitles = {
    dashboard: session.role === 'admin' ? 'System Administration Dashboard' : session.role === 'faculty' ? 'Faculty Research Workspace' : 'Dashboard',
    detail: 'Research Details',
    new: 'Create New Research Project',
    editor: 'Manuscript Editor',
    evaluation: 'Review Evaluation',
    authors: 'Co-Authors Management',
    validation: session.role === 'admin' ? 'Validation Desk' : 'Manuscript Validation',
    notifications: 'Notification Center',
    profile: 'My Profile',
    reviewer_pool: 'Reviewer Pool Management',
    'reviewer-pool': 'Reviewer Pool Management',
    analytics: 'University Research Analytics',
    health: 'Database Health',
    settings: 'System Settings',
    users: 'User Management',
    audit: 'Global Audit Trail',
    research: session.role === 'admin' ? 'Research Records' : 'My Research',
    database: 'Centralized Research Database',
    mentorship: 'Student Mentorship Hub',
    'student-research': 'Student Research',
    screening: 'Initial Screening',
    assigned: 'Assigned Reviews',
    completed: 'Completed Reviews',
    publications: 'Publications',
    manuscripts: 'Manuscripts',
    reviews: 'Reviews'
  };

  const headerTitle = workspaceTitles[route] || item?.[0] || 'KnowVa';
  const workspaceSubtitles = {
    dashboard: session.role === 'admin' ? 'Manage user accounts, research screening, reviewer access, and university records.' : session.role === 'faculty' ? 'Manage research, mentoring, and assigned peer reviews in one workspace.' : "Here is what’s happening with your research projects today.",
    research: session.role === 'admin' ? 'Search and manage university research records.' : 'Track your submissions, revisions, and research progress.',
    database: 'Search and manage university research records.',
    manuscripts: 'Develop, revise, and track your research manuscripts.',
    authors: '',
    reviews: 'Evaluate manuscripts and manage peer-review feedback.',
    assigned: 'Evaluate manuscripts assigned to your faculty account.',
    completed: 'Browse completed manuscript evaluations.',
    publications: 'Approved manuscripts and university publication records.',
    validation: 'Prepare manuscripts for validation and similarity screening.',
    screening: 'Verify research submissions and check application completeness.',
    'student-research': 'Supervise student projects separately from your own research and assigned reviews.',
    mentorship: 'Supervise student research and respond to submissions.',
    audit: 'Review system activity and recorded security events.',
    health: 'Review system connectivity and service availability.',
    settings: 'Manage platform configuration and workflow constraints.',
    users: 'Manage student, faculty, and administrator accounts.',
    'reviewer-pool': 'Review available faculty reviewers and their assignments.',
    analytics: 'Monitor university research activity and publication outcomes.',
    detail: 'Review research information and publication progress.',
    editor: 'Write, edit, and validate manuscript sections.',
    new: 'Complete the five-step research submission process.',
    notifications: 'Review your account and research updates.',
    profile: 'Review and update your academic profile.'
  };

  const headerSubtitle = workspaceSubtitles[route] || '';
  const showBack = ['detail', 'new', 'editor', 'evaluation', 'validation', 'authors'].includes(route) && !(session.role === 'admin' && route === 'validation');
  const backTarget = loc.state?. from || (route === 'evaluation' ? '/app/assigned' : route === 'editor' ? '/app/manuscripts' : route === 'authors' ? '/app/research' : '/app/research');
  const adminOnly = ['database', 'users', 'reviewer-pool', 'screening', 'audit', 'analytics', 'health', 'settings'];
  const facultyOnly = ['assigned', 'completed', 'evaluation', 'mentorship', 'student-research'];
  const permitted = (!adminOnly.includes(route) || session.role === 'admin') && (!facultyOnly.includes(route) || session.role === 'faculty');

  return (
    <div className="shell">
      {/* Role-specific sidebar navigation menu, user profile shortcut, sign-out button, and demo role switcher. */}
      <aside className={'sidebar ' + (mobile ? 'sidebar-open' : '')}>
        <div className="sidebar-logo"><Logo /></div>
        <div className="side-section-label">
          {
            session.role === 'admin' ? 'SYSTEM ADMINISTRATION' : session.role === 'faculty' ? 'FACULTY WORKSPACE' : 'STUDENT WORKSPACE'
          }

        </div>

        <nav>
          {
            links.map(([label, key, Icon], i) => <button
              key={key}
              className={'side-item ' + (route === key ? 'active' : '')}
              onClick={() => { nav('/app/' + key); setMobile(false) }}
            >
              <Icon size={17} />
              <span>{label}</span>
              {
                key === 'notifications' && notices.filter(n => !n.read).length > 0 && <em>{notices.filter(n => !n.read).length}</em>
              }

            </button>)
          }

        </nav>
        <div className="sidebar-bottom">
          <button
            type="button"
            className="side-profile side-profile-link"
            title="View or edit profile"
            aria-label="View or edit your profile"
            onClick={() => { nav('/app/profile'); setMobile(false) }}
          >
            <Avatar name={session.name} src={session.avatarUrl} />
            <div><b>{session.name}</b> <span>{prettyRole(session.role)}</span></div>
            <ChevronRight className="profile-link-chevron" size={15} />
          </button>
          <button className="logout" onClick={() => { ctx.logout(); nav('/portal') }}>
            <LogOut size={16} />
            Sign out
          </button>

          {
            IS_DEMO && session.demo && <button
              className="switch-demo-link"
              onClick={() => { setSession(null); nav('/login?demo=' + session.role) }}
            >
              <Eye size={15} />
              Switch demo account
            </button>
          }

        </div>
      </aside>

      {
        mobile && <div className="mobile-scrim" onClick={() => setMobile(false)} />
      }

      <div className="main-wrap">
        {/* Top utility bar housing the mobile menu toggle, back button, page title/subtitle, portal action slot, and notification bell popover. */}
        <header className="topbar topbar-utility" aria-label="Workspace utilities">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-button"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={20} />
            </button>

            {
              showBack && route !== 'authors' && <button
                type="button"
                className="topbar-back"
                aria-label="Return to previous page"
                onClick={() => nav(backTarget)}
              >
                <ArrowLeft size={18} />
              </button>
            }

            {
              !(session.role === 'admin' && route === 'validation') && <div className="workspace-heading">
                <div className="workspace-title-group">
                  <h1 className="workspace-title">{headerTitle}</h1>
                </div>

                {
                  headerSubtitle && <p className="workspace-subtitle">{headerSubtitle}</p>
                }

              </div>
            }

          </div>
          <div className="topbar-right">
            <div className="topbar-action-slot" ref={setActionHost} aria-label="Page actions" />
            <div className="bell-menu-anchor">
              <button
                type="button"
                className="icon-button bell-button"
                title="Open notifications"
                aria-label="Open notifications"
                aria-expanded={bellOpen}
                onClick={() => setBellOpen(v => !v)}
              >
                <Bell size={18} />
                {
                  unreadCount > 0 && <i />
                }

              </button>

              {
                bellOpen && <div className="bell-popover">
                  <div className="bell-popover-heading">
                    <strong>Notifications</strong>
                    <span>{unreadCount} unread</span>
                  </div>

                  {
                    notices.slice(0, 4).map(n => <button
                      key={n.id}
                      className={'bell-popover-item ' + (!n.read ? 'unread' : '')}
                      onClick={() => { setBellOpen(false); nav('/app/notifications') }}
                    >
                      <b>{n.title}</b>
                      <small>{n.text}</small>
                    </button>)
                  }

                  <button
                    className="bell-popover-all"
                    onClick={() => { setBellOpen(false); nav('/app/notifications') }}
                  >
                    Open Notification Center
                    <ArrowRight size={15} />
                  </button>
                </div>
              }

            </div>
          </div>
        </header>

        {/* Enforces role-based route access control and renders all authenticated /app/* workspace views. */}
        <main className="page-area">
          {
            !permitted ? <div className="access-denied">
              <ShieldAlert size={28} />
              <h2>Workspace unavailable</h2>
              <p>
                This page belongs to a different KnowVa role. Use the demo account switcher to explore another workspace.
              </p>
              <Button onClick={() => nav('/app/dashboard')}>Back to Dashboard</Button>
            </div> : <HeaderActionsContext.Provider value={actionHost}>
              <Routes>
                <Route path="dashboard" element={<Dashboard ctx={ctx} />} />
                <Route path="research" element={<Research ctx={ctx} />} />
                <Route path="detail/:id" element={<Detail ctx={ctx} />} />
                <Route path="new" element={<NewSubmission ctx={ctx} />} />
                <Route path="manuscripts" element={<Manuscripts ctx={ctx} />} />
                <Route path="editor/:id" element={<Editor ctx={ctx} />} />
                <Route path="authors" element={<Authors ctx={ctx} />} />
                <Route path="reviews" element={<Reviews ctx={ctx} />} />
                <Route path="assigned" element={<Reviews ctx={ctx} />} />
                <Route path="completed" element={<Reviews ctx={ctx} completed />} />
                <Route path="evaluation/:id" element={<Evaluation ctx={ctx} />} />
                <Route path="mentorship" element={<Mentorship ctx={ctx} />} />
                <Route path="student-research" element={<StudentResearch ctx={ctx} />} />
                <Route path="screening" element={<Screening ctx={ctx} />} />
                <Route path="reviewer-pool" element={<ReviewerPool ctx={ctx} />} />
                <Route path="validation" element={<Validation ctx={ctx} />} />
                <Route path="publications" element={<Publications ctx={ctx} />} />
                <Route path="notifications" element={<Notifications ctx={ctx} />} />
                <Route path="profile" element={<Profile ctx={ctx} />} />
                <Route path="database" element={<Research ctx={ctx} admin />} />
                <Route path="users" element={<UsersPage ctx={ctx} />} />
                <Route path="audit" element={<Audit ctx={ctx} />} />
                <Route path="analytics" element={<Analytics ctx={ctx} />} />
                <Route path="health" element={<Health ctx={ctx} />} />
                <Route path="settings" element={<SettingsPage ctx={ctx} />} />
                <Route path="*" element={<Navigate to="dashboard" />} />
              </Routes>
            </HeaderActionsContext.Provider>
          }

        </main>
      </div>
    </div>
  )
}
