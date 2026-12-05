// Sign-in page (/login) supporting both real backend auth and demo role switcher
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle, ChevronDown, Eye, EyeOff, GraduationCap, Lock, Mail, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Button from '../../components/ui/Button.jsx';
import Logo from '../../components/ui/Logo.jsx';
import { IS_DEMO } from '../../config/env.js';
import { ROLE_LABELS, normalizeRole } from '../../constants/navigation.js';
import { DEMO_PROFILES } from '../../data/demoSeed.js';
import { load } from '../../utils/storage.js';

// Institutional sign-in page (/login) supporting university email/password authentication and one-click demo role previews.
export default function Login({ setSession }) {
  const go = useNavigate();
  const params = new URLSearchParams(useLocation().search);
  const initialDemo = normalizeRole(params.get('demo') || params.get('role') || 'student');
  const [demoRole, setDemoRole] = useState(ROLE_LABELS[initialDemo] ? initialDemo : 'student');
  const [demoExpanded, setDemoExpanded] = useState(params.has('demo') || params.has('role'));
  const [email, setEmail] = useState('');
  const [loginRole, setLoginRole] = useState('student');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Starts an unauthenticated frontend demo session for Student, Faculty, or Admin exploration.
  function openDemo(role) {
    if (!IS_DEMO) return;
    const profile = DEMO_PROFILES[role];
    if (!profile) return;

    // This mode never validates a password and is explicitly labelled as a demo.
    setSession({
      ...profile,
      role,
      demo: true,
      avatarUrl: load('knowva.v3.avatars', {})[profile.email] || null
    });
    go('/app/dashboard');
  }

  // Validates PUP institutional email format and authenticates credentials against POST /auth/login.
  async function signIn(e) {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@iskolarngbayan\.pup\.edu\.ph$/i.test(email)) {
      setError('Please use your @iskolarngbayan.pup.edu.ph institutional email.');
      return;
    }

    if (!password) {
      setError('Enter your password to continue.');
      return;
    }

    setSigningIn(true);
    try {
      // BACKEND CONTRACT: POST /api/auth/login -> {user:{id,name,email,role}}.
      // requestedRole is a sign-in account-type choice, NEVER a permission grant.
      // The backend must verify credentials and the stored role, reject mismatched Student/Faculty choices,
      // and issue a secure HttpOnly session cookie only for a verified account. Admin roles are staff-assigned.
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password, requestedRole: loginRole }
      });
      if (!data.user || !['student', 'faculty', 'admin'].includes(data.user.role)) throw new Error('Account role is missing or unsupported. Contact the system administrator.');
      if (data.user.role !== 'admin' && data.user.role !== loginRole) throw new Error('The account type does not match your registered Student or Faculty account.');
      setSession({
        id: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        avatarUrl: data.user.avatarUrl || null,
        demo: false
      });
      go('/app/dashboard');
    } catch (err) {
      setError(err.message === 'SERVER_UNAVAILABLE' || err.message?.startsWith('Cannot reach the KnowVa backend') || err instanceof TypeError ? (IS_DEMO ? 'Secure university sign-in is not connected yet. Use Explore KnowVa Demo below.' : 'KnowVa authentication is unavailable. Please contact the system administrator.') : err.message);
    } finally {
      setSigningIn(false);
    }
  }

  return (
    <div className="auth-page auth-page-login">
      <div className="auth-heading">
        <Logo dark />
        <p>Research Publication Management Platform</p>
      </div>

      <form className="auth-panel" onSubmit={signIn}>
        <h2>Sign In</h2>
        <p>Access your academic account</p>
        <label>Account Type</label>
        <div
          className="role-select login-role-select"
          role="group"
          aria-label="Choose Student or Faculty account type"
        >
          {
            [['student', 'Student', GraduationCap], ['faculty', 'Faculty', Building2]].map(([value, label, Icon]) => <button
              key={value}
              type="button"
              className={loginRole === value ? 'selected' : ''}
              aria-pressed={loginRole === value}
              onClick={() => setLoginRole(value)}
            >
              <Icon size={17} />
              {label}
            </button>)
          }

        </div>
        <label htmlFor="login-email">Institutional Email</label>
        <div className="input-icon">
          <Mail size={16} />
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="name@iskolarngbayan.pup.edu.ph"
          />
        </div>
        <label htmlFor="login-password">Password</label>
        <div className="input-icon">
          <Lock size={16} />
          <input
            id="login-password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? 'Hide password' : 'Show password'}
          >
            {
              show ? <Eye size={16} /> : <EyeOff size={16} />
            }

          </button>
        </div>
        <div className="forgot-password-row">
          <button
            type="button"
            onClick={
              () => setError('Password recovery will be available after university authentication is connected.')
            }

          >
            Forgot password?
          </button>
        </div>
        <label className="check-label">
          <input type="checkbox" defaultChecked />
          Remember me on this device
        </label>

        {
          error && <div className="form-error" role="alert">{error}</div>
        }

        <Button className="wide" type="submit" disabled={signingIn}>
          {signingIn ? "Signing in…" : "Sign In"}
        </Button>
        <div className="auth-foot">
          Don't have an account?
          <button type="button" onClick={() => go('/signup')}>Create an account</button>
        </div>
      </form>

      {
        IS_DEMO && <section className="demo-login" aria-label="Frontend demo portal access">
          <button
            type="button"
            className="demo-login-toggle"
            aria-expanded={demoExpanded}
            onClick={() => setDemoExpanded(v => !v)}
          >
            <span>
              <span className="demo-sparkle"><Eye size={17} /></span>
              <span>
                <strong>Explore KnowVa Demo</strong>
                <small>No database connected yet · Preview all three dashboards</small>
              </span>
            </span>
            <ChevronDown size={17} className={demoExpanded ? 'turned' : ''} />
          </button>

          {
            demoExpanded && <div className="demo-login-body">
              <div className="demo-login-explain">
                Choose a demo workspace. This is separate from the normal login and will be removed when real authentication is integrated.
              </div>
              <div className="demo-role-grid">
                {
                  [['student', 'Student', GraduationCap], ['faculty', 'Faculty', Building2], ['admin', 'Admin', ShieldCheck]].map(([role, label, Icon]) => <button
                    type="button"
                    className={'demo-role-card ' + (demoRole === role ? 'selected' : '')}
                    onClick={() => setDemoRole(role)}
                    key={role}
                  >
                    <span className="demo-role-icon"><Icon size={21} /></span>
                    <strong>{label}</strong>
                    {
                      demoRole === role && <CheckCircle size={15} className="selected-check" />
                    }

                  </button>)
                }

              </div>
              <Button className="wide" onClick={() => openDemo(demoRole)}>
                Launch
                {ROLE_LABELS[demoRole]}
                Demo
                <ArrowRight size={16} />
              </Button>
            </div>
          }

        </section>
      }

      <div className="secure-small">
        <Lock size={13} />
        {
          IS_DEMO ? 'FRONTEND DEMO · NO REAL AUTHENTICATION' : 'SECURED ACCESS · UNIVERSITY ACCOUNTS ONLY'
        }

      </div>
    </div>
  )
}
