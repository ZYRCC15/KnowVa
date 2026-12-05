// Admin platform configuration settings (/app/settings)
import React, { useState } from 'react';
import { Info, Save } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// Platform configuration interface (/app/settings) for managing general settings, role permissions, email templates, security thresholds, API integrations, and backups.
export default function SettingsPage({ ctx }) {
  let [tab, setTab] = useState('General Settings'), [draft, setDraft] = useState(ctx.settings);
  const tabs = ['General Settings', 'Role Permissions', 'Email Templates', 'Security & Privacy', 'Integrations (API)', 'Backup & Restore'];

  return (
    <>
      <div className="page-intro">
        <h1>System Settings</h1>
        <HeaderActions>
          <div className="inline-actions">
            <Button variant="outline" onClick={() => setDraft(ctx.settings)}>Discard</Button>
            <Button onClick={
                async () => {
                  if (!ctx.isDemo) {
                    try {
                      const x = await apiRequest('/settings', { method: 'PATCH', body: draft });
                      ctx.setSettings(x.settings || x);
                      ctx.setToast('Settings saved to server')
                    } catch (e) {
                      ctx.setToast('Settings save failed: ' + e.message)
                    }

                    return
                  }

                  ctx.setSettings(draft);
                  ctx.notify('Settings saved', 'Updated demo system configuration was saved locally.')
                }

              }>
              <Save size={15} />
              Save Changes
            </Button>
          </div>
        </HeaderActions>
      </div>
      <div className="settings-layout">
        <aside className="settings-tabs">
          {
            tabs.map(x => <button className={tab === x ? 'selected' : ''} onClick={() => setTab(x)} key={x}>{x}</button>)
          }

        </aside>
        <div>
          <Panel title={tab === 'General Settings' ? 'General Information' : tab}>
            {
              tab === 'General Settings' ? <div className="settings-form">
                <label>PLATFORM NAME</label>
                <input
                  value={draft.platform}
                  onChange={e => setDraft(d => ({ ...d, platform: e.target.value }))}
                />
                <label>PLATFORM LOGO</label>
                <div className="logo-setting">
                  <span className="settings-brand-image">
                    <img src="/knowva-logo.png" alt="KnowVa icon" />
                  </span>
                  <Button
                    variant="outline"
                    onClick={
                      () => ctx.setToast('The official KnowVa logo is installed. Uploading custom logos requires backend storage.')
                    }

                  >
                    Change Logo
                  </Button>
                  <button className="text-button" onClick={() => ctx.setToast('Default KnowVa logo retained')}>
                    Remove
                  </button>
                </div>
                <label>CONTACT EMAIL (SYSTEM SUPPORT)</label>
                <input
                  value={draft.contact}
                  onChange={e => setDraft(d => ({ ...d, contact: e.target.value }))}
                />
              </div> : <div className="notice-inline">
                <Info size={17} />
                {tab}
                controls require connected backend services to be applied beyond this browser demo.
              </div>
            }

          </Panel>

          {
            tab === 'General Settings' && <>
              <Panel title="Workflow Constraints">
                <div className="setting-row">
                  <div>
                    <b>Strict Manuscript Order</b>
                    <small>
                      Enforce Concept Submission → Screening → Journal → Authorship → Validation → Review.
                    </small>
                  </div>
                  <input
                    type="checkbox"
                    className="switch"
                    checked={draft.strict}
                    onChange={e => setDraft(d => ({ ...d, strict: e.target.checked }))}
                  />
                </div>
                <div className="setting-row">
                  <div>
                    <b>AI Similarity Threshold</b>
                    <small>Flag submissions with similarity above configured threshold.</small>
                  </div>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={draft.threshold}
                    onChange={e => setDraft(d => ({ ...d, threshold: +e.target.value }))}
                  />
                  %
                </div>
                <div className="setting-row">
                  <div>
                    <b>Max Reviewer Load</b>
                    <small>Limit active assignments per faculty member.</small>
                  </div>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={draft.maxLoad}
                    onChange={e => setDraft(d => ({ ...d, maxLoad: +e.target.value }))}
                  />
                </div>
              </Panel>
              <div className="danger-panel">
                <h3>Danger Zone</h3>
                <p>Changes to real production data require server-side authorization.</p>
                <Button
                  className="wide"
                  variant="outline"
                  onClick={() => ctx.notify('Demo logs cleared', 'No actual server logs were affected.')}
                >
                  Clear Temporary Audit Logs
                </Button>
                <Button
                  className="wide"
                  variant="danger"
                  onClick={() => setDraft(d => ({ ...d, maintenance: !d.maintenance }))}
                >
                  {draft.maintenance ? 'Disable Demo Maintenance Mode' : 'Force Demo Maintenance Mode'}
                </Button>
              </div>
            </>
          }

        </div>
      </div>
    </>
  )
}
