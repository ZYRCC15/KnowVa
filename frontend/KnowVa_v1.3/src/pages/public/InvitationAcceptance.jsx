// Co-author invitation acceptance page (/invitations/accept/:token)
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/client.js';
import Button from '../../components/ui/Button.jsx';
import Logo from '../../components/ui/Logo.jsx';
import { IS_DEMO } from '../../config/env.js';

// Validates a co-author invitation token from the URL and lets an invited user accept collaboration.
export default function InvitationAcceptance() {
  const token = useLocation().pathname.split('/').pop();
  const nav = useNavigate();
  const [status, setStatus] = useState(IS_DEMO ? 'demo' : 'loading'), [details, setDetails] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);

  useEffect(() => {
    if (IS_DEMO) return;
    apiRequest('/invitations/validate?token=' + encodeURIComponent(token)).then(data => {
      setDetails(data.invitation || data);
      setStatus('ready')
    }). catch (e => {
      setError(e.message);
      setStatus('invalid')
    })
  }, [token]);

  // Submits POST /invitations/accept to confirm co-author participation on the project.
  async function accept() {
    setBusy(true);
    setError('');
    try {
      await apiRequest('/invitations/accept', {
        method: 'POST',
        body: { token }
      });
      setStatus('accepted')
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-heading"><Logo dark /> <p>Research Collaboration Invitation</p></div>
      <div className="auth-panel invitation-accept">
        <h2>KnowVa Author Invitation</h2>
        {
          status === 'demo' ? <p>Demo invitations are simulated inside Co-Authors Management. No real emails are delivered.</p> : status === 'loading' ? <p>Checking your invitation…</p> : status === 'invalid' ? <p role="alert">{error || 'This invitation is invalid or has expired.'}</p> : status === 'accepted' ? <p>
            Invitation accepted. The research contributor link will appear in your account after the backend updates it.
          </p> : <>
            <p>
              You have been invited to collaborate on
              <strong>{details?.projectTitle || details?.projectId}</strong>
              as
              {details?.role || 'an author'}
              .
            </p>
            <p>Please sign in to the invited institutional account before accepting.</p>
            <Button className="wide" disabled={busy} onClick={accept}>
              {busy ? 'Accepting…' : 'Accept Invitation'}
            </Button>

            {
              error && <div className="form-error" role="alert">{error}</div>
            }

          </>
        }

        <Button className="wide" variant="outline" onClick={() => nav('/login')}>Go to Sign In</Button>
      </div>
    </div>
  )
}
