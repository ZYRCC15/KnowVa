// Top-level application state, backend/demo data sync, and public vs. /app/* routing
import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { CheckCircle, X } from 'lucide-react';
import { apiRequest } from './api/client.js';
import Shell from './components/layout/Shell.jsx';
import { IS_DEMO } from './config/env.js';
import { normalizeRole } from './constants/navigation.js';
import { accounts, initialReviews, samples, seedNotices, studentSample } from './data/demoSeed.js';
import InfoPage from './pages/public/InfoPage.jsx';
import InvitationAcceptance from './pages/public/InvitationAcceptance.jsx';
import Landing from './pages/public/Landing.jsx';
import Login from './pages/public/Login.jsx';
import Portal from './pages/public/Portal.jsx';
import Signup from './pages/public/Signup.jsx';
import { dateToday, defaultDraft, isFinalRecord } from './utils/research.js';
import { load } from './utils/storage.js';

// Root application component managing global session, project, user, review, notification, and demo/backend synchronization state.
export default function App() {
  const currentPath = useLocation().pathname;

  // Scrolls the window and main workspace container back to the top whenever the route changes.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.querySelector('.page-area')?.scrollTo(0, 0)
  }, [currentPath]);

  const [session, setSession] = useState(() => IS_DEMO ? load('knowva.v2.session', null) : null);
  const [projects, setProjects] = useState(() => IS_DEMO ? (() => {
    const existing = load('knowva.v2.projects', [...samples, studentSample]);
    return existing.some(x => x.id === studentSample.id) ? existing : [...existing, studentSample]
  })() : []);
  const [users, setUsers] = useState(() => IS_DEMO ? load('knowva.v2.users', accounts).map(x => ({ ...x, role: normalizeRole(x.role) })) : []);
  const [notices, setNotices] = useState(() => IS_DEMO ? load('knowva.v2.notices', seedNotices) : []);
  const [reviews, setReviews] = useState(() => IS_DEMO ? load('knowva.v2.reviews', initialReviews) : []);
  const [invitations, setInvitations] = useState(() => IS_DEMO ? load('knowva.v3.invitations', []) : []);
  const [demoAvatars, setDemoAvatars] = useState(() => IS_DEMO ? load('knowva.v3.avatars', {}) : {});
  const [settings, setSettings] = useState(() => IS_DEMO ? load('knowva.v2.settings', {
    platform: 'KNOWVA Centralized Research Portal',
    contact: 'support@knowva.edu.ph',
    strict: true,
    threshold: 15,
    maxLoad: 5,
    maintenance: false
  }) : {});
  const [toast, setToast] = useState('');
  const [backendError, setBackendError] = useState('');
  const [authLoading, setAuthLoading] = useState(!IS_DEMO);
  const [flowDraft, setFlowDraft] = useState(() => IS_DEMO ? load('knowva.v2.draft', defaultDraft()) : defaultDraft());

  useEffect(() => {
    if (!IS_DEMO) return;
    for (let [k, v] of Object.entries({
      'knowva.v2.projects': projects,
      'knowva.v2.users': users,
      'knowva.v2.notices': notices,
      'knowva.v2.reviews': reviews,
      'knowva.v2.settings': settings,
      'knowva.v2.draft': flowDraft,
      'knowva.v2.session': session,
      'knowva.v3.invitations': invitations,
      'knowva.v3.avatars': demoAvatars
    })) {
      localStorage.setItem(k, JSON.stringify(v))
    }
  }, [projects, users, notices, reviews, settings, flowDraft, session, invitations, demoAvatars]);

  // Restores the active authenticated user session and keeps all browser tabs synced to one active account.
  useEffect(() => {
    if (IS_DEMO) return;
    let live = true;
    const syncSession = () => {
      apiRequest('/auth/me')
        .then(data => { if (live) setSession(data.user || null); })
        .catch(() => { if (live) setSession(null); })
        .finally(() => { if (live) setAuthLoading(false); });
    };
    syncSession();

    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('knowva-auth') : null;
    if (channel) {
      channel.onmessage = () => syncSession();
    }
    const onStorage = (e) => {
      if (e.key === 'knowva.auth.sync') syncSession();
    };
    window.addEventListener('focus', syncSession);
    window.addEventListener('storage', onStorage);

    return () => {
      live = false;
      window.removeEventListener('focus', syncSession);
      window.removeEventListener('storage', onStorage);
      if (channel) channel.close();
    };
  }, []);

  // Loads all workspace datasets (projects, users/directory, reviews, notifications, invitations, settings) once a user signs in.
  useEffect(() => {
    if (IS_DEMO || !session?.id) return;
    let live = true;

    // Fetches initial projects, user directory, reviews, notifications, invitations, and admin settings from the backend API.
    async function refresh() {
      const endpoints = [['/projects', setProjects], [session.role === 'admin' ? '/users' : '/directory', setUsers], ['/reviews', setReviews], ['/notifications', setNotices], ['/invitations', setInvitations]];
      const results = await Promise.allSettled(endpoints.map(async ([path, setter]) => {
        const data = await apiRequest(path);
        if (live) setter(Array.isArray(data) ? data : (data.items || data.projects || data.users || data.reviews || data.notifications || data.invitations || []))
      }));
      if (live && session.role === 'admin') apiRequest('/settings').then(v => { if (live) setSettings(v.settings || v) }). catch (() => { if (live) setBackendError('Admin settings could not be loaded.') });
      if (live && results.some(r => r.status === 'rejected')) setBackendError('Some KnowVa data could not be loaded. Check backend connectivity and permissions.');
    }

    refresh();

    // Re-syncs projects and reviews when the browser tab regains focus so newly shared papers or reviewer feedback appear without a full reload.
    const onFocus = () => {
      apiRequest('/projects')
        .then(data => {
          if (live) setProjects(Array.isArray(data) ? data : (data.items || data.projects || []));
        })
        .catch(() => {});
      apiRequest('/reviews')
        .then(data => {
          if (live) setReviews(Array.isArray(data) ? data : (data.items || data.reviews || []));
        })
        .catch(() => {});
    };
    window.addEventListener('focus', onFocus);

    return () => {
      live = false;
      window.removeEventListener('focus', onFocus);
    }
  }, [session?.id]);

  // Automatically dismisses the active toast notification after 3.5 seconds.
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 3500);

      return () => clearTimeout(t)
    }
  }, [toast]);

  // Displays a temporary toast banner and logs a new system notification in demo mode.
  const notify = (title, detail) => {
    if (IS_DEMO) setNotices(n => [{
      id: Date.now(),
      title,
      text: detail,
      time: 'Just now',
      type: 'system',
      read: false
    }, ...n]);
    setToast(title)
  };

  // Updates a research project (guarding finalized/published records as read-only) via PATCH /projects/:id or local demo state with history logging.
  const patchProject = async (id, patch) => {
    if (isFinalRecord(projects.find(item => item.id === id))) {
      setToast('Published research is read-only. Finalized records cannot be changed.');
      return false;
    }

    if (!IS_DEMO) {
      try {
        const data = await apiRequest('/projects/' + encodeURIComponent(id), { method: 'PATCH', body: patch });
        const updated = data.project || data;
        setProjects(v => v.map(x => String(x.id) === String(id) ? {
          ...x,
          ...updated,
          files: updated.files?.length ? updated.files : x.files,
          authors: updated.authors?.length ? updated.authors : x.authors
        } : x));
        notify('Research updated', 'Saved on the server.');
        return true
      } catch (e) {
        setToast('Update failed: ' + e.message);
        return false
      }
    }

    setProjects(p => p.map(x => x.id === id ? {
      ...x,
      ...patch,
      history: [...(x.history || []), {
        time: new Date().toLocaleString('en-PH'),
        event: patch.stage || patch.status || 'Research updated',
        actor: session?.name || 'Demo'
      }]
    } : x));
    notify('Research updated', id + ' was updated in the demo.');
    return true
  };

  // Creates and dispatches a co-author invitation via the backend API or queues a simulated pending invitation in demo mode.
  const inviteAuthor = async ({ projectId, name, email, role, type }) => {
    const invitation = {
      id: 'INV-' + Date.now(),
      projectId,
      name,
      email: email.trim().toLowerCase(),
      role,
      type,
      status: 'Pending',
      createdAt: new Date().toISOString()
    };

    if (!IS_DEMO) {
      const response = await apiRequest('/projects/' + encodeURIComponent(projectId) + '/invitations', {
        method: 'POST',
        body: { name, email: invitation.email, role, type }
      });
      setInvitations(x => [response.invitation || response, ...x]);
      notify('Invitation request accepted', 'The backend will handle email delivery.');
      return response
    }

    setInvitations(x => [invitation, ...x]);
    const pr = projects.find(p => p.id === projectId);
    if (pr) setProjects(v => v.map(p => p.id === projectId ? {
      ...p,
      authors: [...(p.authors || []), {
        name,
        email: invitation.email,
        role,
        type,
        linkStatus: 'Pending invitation',
        invitationId: invitation.id
      }]
    } : p));
    notify('Demo invitation queued', 'No real email was sent.');
    return invitation;
  };

  // Submits a new research project or saves a draft (and queues any pending co-author invitations), resetting the wizard draft state.
  const createProject = async (draft, submit) => {
    if (!IS_DEMO) {
      const result = await apiRequest('/projects', {
        method: 'POST',
        body: { ...draft, submit }
      });
      const p = result.project || result;
      const filesToUpload = [
        ...(draft.manuscriptFile?.file ? [{ file: draft.manuscriptFile.file, name: draft.manuscriptFile.name, category: 'manuscript' }] : []),
        ...(draft.files || []).filter(f => f?.file).map(f => ({ file: f.file, name: f.name, category: 'supporting' }))
      ];
      const pendingInvites = (draft.authors || []).filter(a => a.linkStatus === 'Pending invitation');

      const [uploadResults, inviteResults] = await Promise.all([
        Promise.allSettled(filesToUpload.map(async item => {
          const fd = new FormData();
          fd.append('file', item.file);
          fd.append('category', item.category);
          const up = await apiRequest('/projects/' + encodeURIComponent(p.id) + '/manuscripts', {
            method: 'POST',
            formData: fd
          });
          return up?.manuscript?.fileUrl ? {
            id: up.manuscript.id,
            name: item.name,
            url: up.manuscript.fileUrl,
            category: up.manuscript.category || item.category,
            version: up.manuscript.version,
            uploadedAt: up.manuscript.uploadedAt
          } : null;
        })),
        Promise.allSettled(pendingInvites.map(a =>
          inviteAuthor({ projectId: p.id, name: a.name, email: a.email, role: a.role, type: a.type })
        ))
      ]);

      const uploadedFiles = uploadResults
        .filter(r => r.status === 'fulfilled' && r.value)
        .map(r => r.value);
      if (uploadedFiles.length) p.files = uploadedFiles;
      if (!p.email && session?.email) p.email = session.email;
      if (!p.lead && session?.name) {
        p.lead = session.name;
        p.leadResearcherName = session.name;
      }
      if (!p.department && session?.department) p.department = session.department;
      if (!(p.authors || []).length && session?.email) {
        p.authors = [{
          id: session.id,
          name: session.name || session.email,
          email: session.email,
          role: 'Lead Author',
          type: 'Internal',
          linkStatus: 'Linked'
        }];
      }
      setProjects(x => [p, ...x]);
      const failed = inviteResults.filter(r => r.status === 'rejected').length;

      setFlowDraft(defaultDraft());
      notify(failed ? 'Research saved; check invitations' : submit ? 'Research submitted' : 'Draft saved', failed ? failed + ' invitation(s) could not be queued; retry from Co-Authors Management.' : 'Saved on the server.');
      return p.id
    }

    const id = 'RES-2026-' + String(Math.max(100, ...projects.map(p => Number(p.id.split('-')[2]) || 0)) + 1).padStart(4, '0');
    const p = {
      ...draft,
      id,
      lead: session?.name || 'New Researcher',
      ownerEmail: session?.email || '',
      status: submit ? 'Submitted' : 'Draft',
      stage: submit ? 'Initial Screening' : 'Draft',
      date: dateToday(),
      history: [{
        time: new Date().toLocaleString('en-PH'),
        event: submit ? 'Concept paper submitted' : 'Draft created',
        actor: session?.name || 'Researcher'
      }],
      reviewer: '',
      authors: (draft.authors || []).length ? draft.authors : [{
        name: session?.name || 'New Researcher',
        email: session?.email,
        role: 'Lead Author',
        type: 'Internal'
      }]
    };

    setProjects(v => [p, ...v]);
    const pending = (draft.authors || []).filter(a => a.linkStatus === 'Pending invitation' && a.email);
    if (pending.length) {
      setInvitations(x => [...pending.map(a => ({
        id: 'INV-' + Date.now() + '-' + a.email,
        projectId: id,
        name: a.name,
        email: a.email,
        role: a.role,
        type: a.type,
        status: 'Pending',
        createdAt: new Date().toISOString()
      })), ...x]);
      notify('Demo invitations queued', 'No email was sent; ' + pending.length + ' invitation(s) shown as pending.')
    } else notify(submit ? 'Research submitted' : 'Draft saved', id + ' was saved locally.');
    setFlowDraft(defaultDraft());
    return id;
  };

  // Validates image type/size (JPG/PNG/WebP <= 2 MB) and uploads the user avatar to the server or center-crops it to a 256x256 JPEG data URL in demo mode.
  const updateAvatar = async (file) => {
    if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Please choose a JPG, PNG, or WebP image.');
    if (file.size > 2 * 1024 * 1024) throw new Error('Profile photo must be 2 MB or smaller.');
    if (!IS_DEMO) {
      const body = new FormData();
      body.append('avatar', file);
      const data = await apiRequest('/users/me/avatar', { method: 'PUT', formData: body });
      if (!data.avatarUrl) throw new Error('Server did not return an avatar URL.');
      setSession(s => ({ ...s, avatarUrl: data.avatarUrl }));
      notify('Profile photo updated', 'Saved on the server.');
      return
    }

    const avatarUrl = await new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const im = new Image();
      im.onload = () => {
        try {
          const c = document.createElement('canvas');
          c.width = 256;
          c.height = 256;
          const g = c.getContext('2d');
          const side = Math.min(im.width, im.height);
          g.drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, 256, 256);
          URL.revokeObjectURL(url);
          resolve(c.toDataURL('image/jpeg', .77))
        } catch (e) {
          URL.revokeObjectURL(url);
          reject(e)
        }
      };

      im.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Image could not be opened.'))
      };

      im.src = url
    });
    setSession(s => ({ ...s, avatarUrl }));
    setDemoAvatars(v => ({ ...v, [session?.email]: avatarUrl }));
    notify('Profile photo updated', 'Saved in this browser demo.');
  };

  // Deletes the user’s profile photo from the backend or clears it from local demo storage.
  const removeAvatar = async () => {
    if (!IS_DEMO) await apiRequest('/users/me/avatar', { method: 'DELETE' });
    setSession(s => ({ ...s, avatarUrl: null }));
    if (IS_DEMO) setDemoAvatars(v => ({ ...v, [session?.email]: null }));
    notify('Profile photo removed', 'Profile updated.')
  };

  // Ends the active user session via POST /auth/logout, clears local session state, and notifies other open tabs.
  const logout = async () => {
    if (!IS_DEMO) {
      try {
        await apiRequest('/auth/logout', { method: 'POST' })
      } catch {}
    }

    setSession(null);
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel('knowva-auth');
        ch.postMessage({ type: 'AUTH_CHANGED' });
        ch.close();
      }
      localStorage.setItem('knowva.auth.sync', String(Date.now()));
    } catch {}
  };

  const ctx = {
    session,
    projects,
    setProjects,
    users,
    setUsers,
    notices,
    setNotices,
    reviews,
    setReviews,
    settings,
    setSettings,
    invitations,
    setInvitations,
    flowDraft,
    setFlowDraft,
    notify,
    patchProject,
    createProject,
    inviteAuthor,
    updateAvatar,
    removeAvatar,
    logout,
    setSession,
    setToast,
    isDemo: IS_DEMO
  };

  if (authLoading) return (
    <div className="auth-page">
      <div className="auth-panel"><p>Checking your KnowVa session…</p></div>
    </div>
  );

  return (
    <>
      {/* Top-level public and authenticated route definitions (redirects / to /portal and protects /app/* behind an active session). */}
      <Routes>
        <Route path="/" element={<Navigate to={session ? "/app/dashboard" : "/portal"} replace />} />
        <Route path="/website" element={<Landing />} />
        <Route path="/info/:topic" element={<InfoPage />} />
        <Route path="/portal" element={session ? <Navigate to="/app/dashboard" replace /> : <Portal />} />
        <Route path="/login" element={session ? <Navigate to="/app/dashboard" replace /> : <Login setSession={setSession} />} />
        <Route path="/signup" element={session ? <Navigate to="/app/dashboard" replace /> : <Signup setSession={setSession} users={users} setUsers={setUsers} />} />
        <Route path="/invitations/accept/:token" element={<InvitationAcceptance />} />
        <Route path="/app/*" element={session ? <Shell ctx={ctx} /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={session ? "/app/dashboard" : "/login"} replace />} />
      </Routes>

      {
        // Dismissible alert banner shown when one or more backend API requests fail.
        backendError && <div className="backend-alert" role="alert">
          {backendError}
          <button type="button" onClick={() => setBackendError('')}>Dismiss</button>
        </div>
      }

      {
        // Floating toast notification banner for immediate user feedback.
        toast && <div className="toast">
          <CheckCircle size={17} />
          {toast}
          <button onClick={() => setToast('')}><X size={15} /></button>
        </div>
      }

    </>
  )
}
