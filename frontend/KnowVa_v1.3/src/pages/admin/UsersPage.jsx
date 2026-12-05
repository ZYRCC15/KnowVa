// Admin user directory & role management (/app/users)
import React, { useState } from 'react';
import { Edit3, Plus, Search } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { ROLE_LABELS } from '../../constants/navigation.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// Admin user directory (/app/users) supporting search, role/status filters, creating/editing user accounts, and toggling active status.
export default function UsersPage({ ctx }) {
  const [q, setQ] = useState(''), [role, setRole] = useState('All Roles'), [status, setStatus] = useState('All Status'), [modal, setModal] = useState(null), [form, setForm] = useState({
    name: '',
    email: '',
    id: '',
    department: 'Computer Engineering',
    role: 'student',
    active: true
  });
  let rows = ctx.users.filter(u => [u.name, u.id, u.email].join(' ').toLowerCase().includes(q.toLowerCase()) && (role === 'All Roles' || u.role === role) && (status === 'All Status' || (status === 'Active') === u.active));

  // Validates institutional email and creates or updates a user record via POST/PATCH /users or local demo state.
  async function save() {
    if (!form.name.trim() || !form.email.trim()) return;
    if (!/^[^\s@]+@iskolarngbayan\.pup\.edu\.ph$/i.test(form.email)) {
      ctx.setToast('Use a valid PUP institutional email for user records.');
      return;
    }

    if (!ctx.isDemo) {
      try {
        const url = modal === 'new' ? '/users' : '/users/' + encodeURIComponent(modal);
        const result = await apiRequest(url, { method: modal === 'new' ? 'POST' : 'PATCH', body: form });
        const record = result.user || result;
        ctx.setUsers(v => modal === 'new' ? [...v, record] : v.map(x => x.email === modal ? record : x));
        ctx.setToast('User record saved to database');
        setModal(null)
      } catch (e) {
        ctx.setToast('User save failed: ' + e.message)
      }

      return
    }

    ctx.setUsers(v => modal === 'new' ? [...v, { ...form }] : v.map(x => x.email === modal ? { ...form } : x));
    ctx.notify('User record saved', form.name + ' was saved to demo user directory.');
    setModal(null)
  }

  return (
    <>
      <div className="page-intro">
        <h1>User Management</h1>
        <HeaderActions>
          <div className="search-field">
            <Search size={16} />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search by name, ID, or email..."
            />
          </div>
          <Button onClick={
              () => {
                setForm({
                  name: '',
                  email: '',
                  id: '',
                  department: 'Computer Engineering',
                  role: 'student',
                  active: true
                });
                setModal('new')
              }

            }>
            <Plus size={15} />
            Create User
          </Button>
        </HeaderActions>
      </div>
      <div className="filter-box">
        <select value={role} onChange={e => setRole(e.target.value)}>
          {
            [['All Roles', 'All Roles'], ['student', 'Student'], ['faculty', 'Faculty'], ['admin', 'Admin']].map(([v, label]) => <option value={v} key={v}>{label}</option>)
          }

        </select>
        <select value={status} onChange={e => setStatus(e.target.value)}>
          {
            ['All Status', 'Active', 'Inactive'].map(x => <option>{x}</option>)
          }

        </select>
      </div>

      <Panel title="">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>USER DETAILS</th>
                <th>UNIVERSITY ID</th>
                <th>DEPARTMENT</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {
                rows.map(u => <tr key={u.email}>
                  <td>
                    <div className="name-cell">
                      <span className="avatar sm">{u.name[0]}</span>
                      <div><strong>{u.name}</strong> <small>{u.email}</small></div>
                    </div>
                  </td>
                  <td>{u.id}</td>
                  <td>{u.department}</td>
                  <td>{badge(ROLE_LABELS[u.role] || u.role)}</td>
                  <td>{badge(u.active ? 'ACTIVE' : 'INACTIVE')}</td>
                  <td>
                    <div className="inline-actions">
                      <button className="tiny-icon" onClick={() => { setForm({ ...u }); setModal(u.email) }}>
                        <Edit3 size={15} />
                      </button>
                      <button
                        className="text-button"
                        onClick={
                          () => ctx.setUsers(v => v.map(x => x.email === u.email ? { ...x, active: !x.active } : x))
                        }

                      >
                        {u.active ? 'Deactivate' : 'Reactivate'}
                      </button>
                    </div>
                  </td>
                </tr>)
              }

            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>
            Showing
            {rows.length}
            of
            {ctx.users.length}
            users
          </span>
        </div>
      </Panel>

      {
        modal && <Modal title={modal === 'new' ? 'Create User' : 'Edit User'} onClose={() => setModal(null)}>
          {
            [['Full name', 'name'], ['PUP Email', 'email'], ['University ID', 'id'], ['Department', 'department']].map(([label, k]) => <React.Fragment key={k}>
              <label>{label}</label>
              <input value={form[k]} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} />
            </React.Fragment>)
          }

          <label>Role</label>
          <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
            {
              [['student', 'Student'], ['faculty', 'Faculty'], ['admin', 'Admin']].map(([v, label]) => <option value={v} key={v}>{label}</option>)
            }

          </select>
          <Button className="wide" onClick={save}>Save User</Button>
        </Modal>
      }

    </>
  )
}
