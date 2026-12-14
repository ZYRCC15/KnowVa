// User notifications center (/app/notifications)
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import Button from '../../components/ui/Button.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// Notification Center (/app/notifications) with search, All/Unread/System filters, and bulk mark-as-read functionality.
export default function Notifications({ ctx }) {
  const [q, setQ] = useState(''), [tab, setTab] = useState('ALL');

  // Revalidate notifications on mount and window focus (no background polling timer)
  useEffect(() => {
    if (ctx.isDemo) return;
    const sync = () => {
      apiRequest('/notifications')
        .then(data => { if (data?.notifications) ctx.setNotices(data.notifications); })
        .catch(() => {});
    };
    sync();
    window.addEventListener('focus', sync);
    return () => window.removeEventListener('focus', sync);
  }, [ctx.isDemo]);

  const items = ctx.notices.filter(n => (tab === 'ALL' || tab === 'UNREAD' && !n.read || tab === 'SYSTEM' && n.type === 'system') && [n.title, n.text].join(' ').toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="page-intro">
        <h1>Notification Center</h1>
        <HeaderActions>
          <div className="search-field">
            <Search size={16} />
            <input placeholder="Search notifications..." value={q} onChange={e => setQ(e.target.value)} />
          </div>
          <div className="inline-actions">
            <button
              className="text-button"
              onClick={
                async () => {
                  if (!ctx.isDemo) {
                    try {
                      await apiRequest('/notifications/read-all', { method: 'POST' });
                      ctx.setNotices(v => v.map(x => ({ ...x, read: true })))
                    } catch (e) {
                      ctx.setToast('Could not update notifications: ' + e.message)
                    }

                    return
                  }

                  ctx.setNotices(v => v.map(x => ({ ...x, read: true })))
                }
              }

            >
              Mark all as read
            </button>
            <Button
              variant="outline"
              onClick={
                () => ctx.notify('Notification settings', 'Your notification preferences can be configured when email integration is connected.')
              }

            >
              Settings
            </Button>
          </div>
        </HeaderActions>
      </div>
      <div className="filter-box">
        <div className="segmented">
          {
            ['ALL', 'UNREAD', 'SYSTEM'].map(t => <button className={tab === t ? 'active' : ''} onClick={() => setTab(t)} key={t}>{t}</button>)
          }

        </div>
      </div>
      <div className="notifications-group">
        <h4>NOTIFICATIONS</h4>
        {
          items.length ? items.map(n => <div key={n.id} className={'notification-card ' + (!n.read ? 'unread' : '')}>
            <div className={'notification-icon ' + n.type}><Bell size={18} /></div>
            <div className="notice-content">
              <div className="notice-title"><b>{n.title}</b> <small>{n.time}</small></div>
              <p>{n.text}</p>
              <button
                className="text-button"
                onClick={
                  () => (async () => {
                    if (!ctx.isDemo) {
                      try {
                        await apiRequest('/notifications/' + encodeURIComponent(n.id), {
                          method: 'PATCH',
                          body: { read: !n.read }
                        })
                      } catch (e) {
                        ctx.setToast('Notification update failed: ' + e.message);
                        return
                      }
                    }

                    ctx.setNotices(v => v.map(x => x.id === n.id ? { ...x, read: !x.read } : x))
                  })()
                }

              >
                {n.read ? 'Mark as unread' : 'Mark as read'}
              </button>

              {
                n.type === 'review' && <Link to="/app/research">VIEW FEEDBACK</Link>
              }

            </div>
          </div>) : <div className="empty-state">No notifications to show.</div>
        }

      </div>
    </>
  )
}
