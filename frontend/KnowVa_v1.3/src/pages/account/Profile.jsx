// User profile, avatar upload, and security settings (/app/profile)
import React, { useState } from 'react';
import { Camera, Edit3, Save } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import InfoField from '../../components/ui/InfoField.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { prettyRole } from '../../constants/navigation.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { isFinalRecord, ownsResearch, sameEmail } from '../../utils/research.js';

// User profile page (/app/profile) supporting avatar upload/removal, editable personal info, research/publication counts, and security settings.
export default function Profile({ ctx }) {
  const s = ctx.session;
  const [tab, setTab] = useState('Personal Information'), [edit, setEdit] = useState(false), [name, setName] = useState(s.name), [email, setEmail] = useState(s.email), [department, setDepartment] = useState('Computer Engineering'), [photoError, setPhotoError] = useState(''), [uploading, setUploading] = useState(false), [password, setPassword] = useState('');

  // Handles profile image selection and delegates validation/upload to ctx.updateAvatar.
  async function handlePhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError('');
    setUploading(true);
    try {
      await ctx.updateAvatar(file)
    } catch (err) {
      setPhotoError(err.message || 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  // Saves updated profile fields (name, email, department) to PATCH /users/me or the local demo session.
  async function apply() {
    if (!ctx.isDemo) {
      try {
        const result = await apiRequest('/users/me', {
          method: 'PATCH',
          body: { name, email, department }
        });
        ctx.setSession(old => ({ ...old, ...(result.user || result) }))
      } catch (e) {
        ctx.setToast('Profile save failed: ' + e.message);
        return
      }

    } else ctx.setSession({ ...s, name, email });
    ctx.setToast('Profile updated');
    setEdit(false)
  }

  return (
    <>
      <div className="page-intro">
        <h1>My Profile</h1>
        <HeaderActions>
          <Button onClick={() => edit ? apply() : setEdit(true)}>
            {
              edit ? <Save size={16} /> : <Edit3 size={16} />
            }

            {edit ? 'Save Profile' : 'Edit Profile'}
          </Button>
        </HeaderActions>
      </div>
      <div className="profile-width">
        <div className="profile-hero">
          <div className="profile-photo-editor">
            <Avatar name={s.name} src={s.avatarUrl} className="profile-avatar" />
            <label className="profile-upload-btn" title="Upload profile picture">
              <Camera size={15} />
              {uploading ? 'Uploading…' : 'Change Photo'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                onChange={handlePhoto}
              />
            </label>

            {
              s.avatarUrl && <button
                type="button"
                className="photo-remove"
                onClick={
                  async () => {
                    try {
                      await ctx.removeAvatar()
                    } catch (e) {
                      setPhotoError(e.message)
                    }
                  }
                }

              >
                Remove
              </button>
            }

          </div>
          <div>
            <h2>{s.name}</h2>
            <p>{prettyRole(s.role).toUpperCase()} • UNIVERSITY RESEARCH COMMUNITY</p>
            <div className="profile-chips">
              <span>
                UNIVERSITY ID
                <b>
                  {ctx.users.find(u => sameEmail(u.email, s.email))?.id || 'Pending verification'}
                </b>
              </span>
              <span>DEPARTMENT <b>{department}</b></span>
            </div>
            <small className="photo-hint">
              JPG, PNG, or WebP · Max 2 MB ·
              {ctx.isDemo ? 'Stored in this browser only' : 'Saved securely by the backend'}
            </small>

            {
              photoError && <div className="profile-photo-error" role="alert">{photoError}</div>
            }

          </div>
        </div>
        <div className="profile-grid">
          <div className="profile-tabs">
            {
              ['Personal Information', 'Research Information', 'Academic Credentials', 'Security & Privacy'].map(x => <button className={tab === x ? 'selected' : ''} onClick={() => setTab(x)} key={x}>{x}</button>)
            }

          </div>
          <div>
            <Panel title={tab}>
              {
                tab === 'Personal Information' ? <div className="info-grid">
                  {
                    edit ? <>
                      <div>
                        <label>FULL NAME</label>
                        <input value={name} onChange={e => setName(e.target.value)} />
                      </div>
                      <div>
                        <label>EMAIL ADDRESS</label>
                        <input value={email} onChange={e => setEmail(e.target.value)} />
                      </div>
                      <div>
                        <label>DEPARTMENT</label>
                        <input value={department} onChange={e => setDepartment(e.target.value)} />
                      </div>
                    </> : <>
                      <InfoField label="FULL NAME" value={s.name} />
                      <InfoField label="EMAIL ADDRESS" value={s.email} />
                      <InfoField
                        label="UNIVERSITY ID"
                        value={ctx.users.find(u => sameEmail(u.email, s.email))?.id || 'Not assigned'}
                      />
                      <InfoField label="POSITION" value={prettyRole(s.role)} />
                      <InfoField label="FACULTY / COLLEGE" value="College of Engineering" />
                      <InfoField
                        label="JOIN DATE"
                        value={
                          ctx.users.find(u => sameEmail(u.email, s.email))?.createdAt || 'See official directory'
                        }

                      />
                    </>
                  }

                </div> : tab === 'Research Information' ? <div className="info-grid">
                  <InfoField
                    label="MY RESEARCH"
                    value={ctx.projects.filter(p => ownsResearch(p, s)).length + ' projects'}
                  />
                  <InfoField
                    label="PUBLICATIONS"
                    value={
                      ctx.projects.filter(p => ownsResearch(p, s) && isFinalRecord(p)).length + ' published'
                    }

                  />
                </div> : tab === 'Academic Credentials' ? <div className="info-grid">
                  <InfoField label="DEPARTMENT" value={department} />
                  <InfoField label="INSTITUTION" value="Polytechnic University of the Philippines" />
                </div> : <>
                  <p>Account password changes require server-side authentication.</p>
                  <label>New Password (backend integration required)</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
                  <Button
                    variant="outline"
                    onClick={
                      () => {
                        setPassword('');
                        ctx.setToast('Password changes require a connected backend')
                      }
                    }

                  >
                    Change Password
                  </Button>
                </>
              }

            </Panel>

            {
              tab === 'Security & Privacy' && <Panel title="Account Security">
                <div className="security-row">
                  <div>
                    <b>Password</b>
                    <small>Managed by institutional authentication</small>
                  </div>
                  <button className="text-button" onClick={() => setTab('Security & Privacy')}>
                    Change Password
                  </button>
                </div>
                <div className="security-row">
                  <div>
                    <b>Two-Factor Authentication</b>
                    <small>Requires university authenticator integration</small>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => ctx.setToast('Two-factor authentication requires backend integration')}
                  >
                    Manage
                  </button>
                </div>
              </Panel>
            }

          </div>
        </div>
      </div>
    </>
  )
}
