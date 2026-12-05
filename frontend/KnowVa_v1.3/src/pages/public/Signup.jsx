// Account registration page (/signup)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, GraduationCap, Info } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Button from '../../components/ui/Button.jsx';
import Logo from '../../components/ui/Logo.jsx';
import { IS_DEMO } from '../../config/env.js';

// Account registration page (/signup) for Student and Faculty accounts with PUP student number and institutional email validation.
export default function Signup({ setSession, users, setUsers }) {
  let go = useNavigate();
  let [role, setRole] = useState('student'), [name, setName] = useState(''), [email, setEmail] = useState(''), [id, setId] = useState(''), [password, setPassword] = useState(''), [confirm, setConfirm] = useState(''), [err, setErr] = useState('');

  // Validates registration fields and submits a new account request via POST /auth/register (or creates a local demo user).
  async function submit(e) {
    e.preventDefault();
    if (role === 'student' && !/^\d{4}-\d{5}-[A-Z]{2}-\d$/i.test(id.trim())) return setErr('Use the complete PUP student number, e.g. 2025-01673-MN-0.');
    if (!/^[^\s@]+@iskolarngbayan\.pup\.edu\.ph$/i.test(email)) return setErr('Only @iskolarngbayan.pup.edu.ph email addresses are accepted.');
    if (password.length < 8) return setErr('Password must contain at least 8 characters.');
    if (password !== confirm) return setErr('Passwords do not match.');
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) return setErr('This email is already registered in the demo.');
    if (!IS_DEMO) {
      try {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, universityId: id, role, password }
        });
        setErr('Registration submitted. Check your institutional email for a verification link, then sign in.');
        return
      } catch (e) {
        setErr('Registration failed: ' + e.message);
        return
      }
    }

    setUsers(u => [...u, { name, email, id, department: 'Computer Engineering', role, active: true }]);
    setSession({ name, email, role, demo: true });
    go('/app/dashboard')
  };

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
            IS_DEMO ? 'Register a demo Student or Faculty account.' : 'Choose Student or Faculty to request a registered account.'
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
        <label>PUP Webmail *</label>
        <input
          required
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="name@iskolarngbayan.pup.edu.ph"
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
            IS_DEMO ? 'Demo registration stores your profile locally. Your password is not saved or authenticated.' : 'Registration will be reviewed by the backend. A verification email is required before sign-in.'
          }

        </div>
        <Button type="submit" className="wide">
          {IS_DEMO ? 'Create Demo Account' : 'Request Registration'}
        </Button>
        <div className="auth-foot">
          Already registered?
          <button type="button" onClick={() => go('/login')}>Sign in</button>
        </div>
      </form>
    </div>
  )
}
