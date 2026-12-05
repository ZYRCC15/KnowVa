// Search directory to link internal co-authors or send external email invitations
import React, { useState } from 'react';
import { Check, ChevronDown, Mail, Search, UserPlus, Users } from 'lucide-react';
import Avatar from '../ui/Avatar.jsx';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import { sameEmail } from '../../utils/research.js';

// Searches the university user directory to link existing co-authors or opens an invitation modal for external/unregistered collaborators.
export default function AuthorLookup({ ctx, projectId, currentAuthors = [], onLink, onInvite }) {
  const [q, setQ] = useState(''), [inviteOpen, setInviteOpen] = useState(false), [inviteName, setInviteName] = useState(''), [email, setEmail] = useState(''), [role, setRole] = useState('Co-Author'), [type, setType] = useState('Internal'), [error, setError] = useState(''), [busy, setBusy] = useState(false);

  const matches = q.trim().length >= 2 ? ctx.users.filter(u => u.active && [u.name, u.email, u.id].join(' ').toLowerCase().includes(q.trim().toLowerCase()) && !currentAuthors.some(a => sameEmail(a.email, u.email))).slice(0, 6) : [];
  const unmatched = q.trim().length >= 2 && matches.length === 0;

  // Links a matched internal university user directly to the research project as a co-author.
  async function linkUser(u) {
    setError('');
    try {
      const ok = await onLink?.({
        name: u.name,
        email: u.email,
        userId: u.id,
        role,
        type: 'Internal',
        linkStatus: 'Linked'
      });
      if (ok === false) throw new Error('Could not save the linked author.');
      setQ('');
      ctx.setToast('Registered author linked to research')
    } catch (e) {
      setError(e.message || 'Could not link this author.')
    }
  }

  // Validates and dispatches an email collaboration invitation (or queues it on an unsaved draft).
  async function sendInvite() {
    setError('');
    if (!inviteName.trim()) return setError('Enter the author name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid invitation email.');
    if (currentAuthors.some(a => sameEmail(a.email, email))) return setError('This email is already in the author list.');
    if (ctx.users.some(u => sameEmail(u.email, email))) {
      return setError('This account is registered. Search and link the existing user instead.')
    }

    setBusy(true);
    try {
      const payload = {
        name: inviteName.trim(),
        email: email.trim().toLowerCase(),
        role,
        type,
        linkStatus: 'Pending invitation'
      };

      if (projectId) {
        await ctx.inviteAuthor({ projectId, ...payload })
      } else {
        onInvite?.(payload);
        ctx.setToast('Invitation added to draft. It will be queued when the research is saved.')
      }

      setInviteOpen(false);
      setQ('');
      setEmail('');
      setInviteName('')
    } catch (e) {
      setError(e.message || 'Invitation request failed. No invitation was sent.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="author-lookup">
      <div className="author-lookup-title">
        <Users size={17} />
        <div>
          <strong>Find and link an author</strong>
          <small>Search authors by name, email, or ID.</small>
        </div>
      </div>
      <div className="author-search-bar">
        <Search size={16} />
        <input
          aria-label="Search registered authors"
          value={q}
          onChange={e => { setQ(e.target.value); setError('') }}
          placeholder="Search by name, email, or ID..."
        />
      </div>
      {
        matches.length > 0 && <div className="author-results">
          {
            matches.map(u => <div className="author-result" key={u.email}>
              <Avatar name={u.name} />
              <div>
                <b>{u.name}</b>
                <small>{u.email} · {u.department || u.role}</small>
              </div>
              <button className="btn outline" onClick={() => linkUser(u)} type="button">
                <Users size={14} />
                Link Author
              </button>
            </div>)
          }

        </div>
      }

      {
        error && !inviteOpen && <p className="form-error" role="alert">{error}</p>
      }

      {
        unmatched && <p className="author-not-found">No matching author found. You can send an invitation by email.</p>
      }

      <button
        type="button"
        className="invite-author-action"
        onClick={
          () => {
            setInviteName(q.includes('@') ? '' : q);
            setEmail(q.includes('@') ? q : '');
            setInviteOpen(true);
            setError('')
          }
        }

      >
        <UserPlus size={16} />
        Can't find the author? Invite by email
      </button>

      {
        inviteOpen && <Modal title="Invite an Author" onClose={() => setInviteOpen(false)}>
          <p className="modal-intro">
            {
              ctx.isDemo ? 'Demo: creates a pending invitation record. No real email is sent.' : projectId ? 'The backend will send the invitation email if its invitation service is configured.' : 'Save your research to queue the invitation email.'
            }

          </p>
          <label>Author full name *</label>
          <input value={inviteName} onChange={e => setInviteName(e.target.value)} placeholder="Full name" />
          <label>Email address *</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="author@university.edu.ph"
          />
          <label>Contribution role</label>
          <details className="invitation-role-picker">
            <summary><span>{role}</span> <ChevronDown size={16} /></summary>
            <div className="invitation-role-options">
              {
                ['Lead Author', 'Co-Author', 'Advisor', 'Hardware Lead', 'Frontend Dev', 'Corresponding Author'].map(v => <button
                  type="button"
                  key={v}
                  className={role === v ? 'chosen' : ''}
                  onClick={e => { setRole(v); e.currentTarget.closest('details').open = false }}
                >
                  {v}
                  {
                    role === v && <Check size={15} />
                  }

                </button>)
              }

            </div>
          </details>
          <label>Affiliation</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option>Internal</option>
            <option>External</option>
          </select>

          {
            error && <div className="form-error" role="alert">{error}</div>
          }

          <Button disabled={busy} className="wide" onClick={sendInvite}>
            <Mail size={15} />
            {busy ? 'Requesting…' : projectId ? 'Send Invitation' : 'Add Invitation to Draft'}
          </Button>
        </Modal>
      }

    </section>
  )
}
