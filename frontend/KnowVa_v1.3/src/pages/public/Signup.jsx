// Account registration page (/signup)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, CheckCircle2, GraduationCap, Info } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Button from '../../components/ui/Button.jsx';
import Logo from '../../components/ui/Logo.jsx';
import { IS_DEMO } from '../../config/env.js';

// Account registration page (/signup) for Student and Faculty accounts with PUP student number and email validation.
export default function Signup({ setSession, users, setUsers }) {
  let go = useNavigate();
  let [role, setRole] = useState('student'), [name, setName] = useState(''), [email, setEmail] = useState(''), [id, setId] = useState(''), [password, setPassword] = useState(''), [confirm, setConfirm] = useState(''), [err, setErr] = useState(''), [submitting, setSubmitting] = useState(false), [created, setCreated] = useState(false);

  // Validates registration fields and submits a new account request via POST /auth/register (or creates a local demo user).
  async function submit(e) {
    e.preventDefault();
    setErr('');
    if (role === 'student' && !/^\d{4}-\d{5}-[A-Z]{2}-\d$/i.test(id.trim())) return setErr('Use the complete PUP student number, e.g. 2025-01673-MN-0.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(email.trim())) return setErr('Please enter a valid email address.');
    if (password.length < 8) return setErr('Password must contain at least 8 characters.');
    if (password !== confirm) return setErr('Passwords do not match.');
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return setErr('This email is already registered in the demo.');
    if (!IS_DEMO) {
      setSubmitting(true);
      try {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, universityId: id, role, password }
        });
        setCreated(true);
        return
      } catch (e) {
        setErr('Registration failed: ' + e.message);
        return
      } finally {
        setSubmitting(false);
      }
    }

    setUsers(u => [...u, { name, email, id, department: 'Computer Engineering', role, active: true }]);
    setSession({ name, email, role, demo: true });
    go('/app/dashboard')
  };

  if (created) {
    return (
      <div className="auth-page signup-page">
        <div className="auth-heading">
          <Logo dark />
          <p>Research Publication Management Platform</p>
        </div>

        <div className="auth-panel" style={{ textAlign: 'center', padding: '32px 28px' }}>
          <CheckCircle2 size={44} color="#16a34a" style={{ margin: '0 auto 12px' }} />
          <h2>Account created</h2>
          <p style={{ marginBottom: 20 }}>
            Your account for <strong>{email}</strong> is ready. You can now sign in.
          </p>
          <Button type="button" className="wide" onClick={() => go('/login')}>
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page signup-page">
      <div className="auth-heading">
        <Logo dark />
        <p>Research Publication Management Platform</p>
      </div>

      <form className="auth-panel" onSubmit={submit}>
        <h2>Create an account</h2>
        <p>
          {
            IS_DEMO ? 'Register a demo Student or Faculty account. ' : 'Choose Student or Faculty to register an account. '
          }
          Administrator accounts are created by authorized staff.
        </p>
        <label>Register as</label>
        <div className="role-select">
          {
            [['student', 'Student', GraduationCap], ['faculty', 'Faculty', Building2]].map(([v, label, Icon]) => <button type="button" className={role === v ? 'selected' : ''} key={v} onClick={() => setRole(v)}>
              <Icon size={18} />
              {label}
            </button>)
          }

        </div>
        <label>Full Name *</label>
        <input required value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
        <label>{role === 'student' ? 'Student ID' : 'Faculty ID'} *</label>
        <input
          required
          value={id}
          onChange={e => setId(e.target.value)}
          placeholder={role === 'student' ? '2025-01673-MN-0' : 'Faculty ID'}
          pattern={role === 'student' ? '[0-9]{4}-[0-9]{5}-[A-Za-z]{2}-[0-9]' : undefined}
          title={role === 'student' ? 'Format: YYYY-12345-MN-0' : undefined}
        />
        <label>Email Address *</label>
        <input
          required
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="name@example.com"
        />
        <label>Password *</label>
        <input
          required
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Minimum 8 characters"
        />
        <label>Confirm Password *</label>
        <input
          required
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          placeholder="Confirm password"
        />
        {
          err && <div className="form-error">{err}</div>
        }

        <div className="signup-disclaimer">
          <Info size={14} />
          {
            IS_DEMO ? 'Demo registration stores your profile locally. Your password is not saved or authenticated.' : 'Your account will be created and ready for sign-in immediately.'
          }

        </div>
        <Button type="submit" className="wide" disabled={submitting}>
          {IS_DEMO ? 'Create Demo Account' : submitting ? 'Creating Account...' : 'Create Account'}
        </Button>
        <div className="auth-foot">
          Already registered?
          <button type="button" onClick={() => go('/login')}>Sign in</button>
        </div>
      </form>
    </div>
  )
}
