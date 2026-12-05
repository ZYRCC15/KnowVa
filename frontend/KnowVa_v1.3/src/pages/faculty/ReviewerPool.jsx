// Certified peer-reviewer pool management (/app/reviewer-pool)
import React, { useEffect, useState } from 'react';
import { MoreVertical, Search, UserPlus } from 'lucide-react';
import { apiRequest } from '../../api/client.js';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { IS_DEMO } from '../../config/env.js';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { load } from '../../utils/storage.js';

// Certified peer-reviewer pool management (/app/reviewer-pool) showing reviewer specializations, active workload capacity bars, turnaround times, and certification modal.
export default function ReviewerPool({ ctx }) {
  const [q, setQ] = useState(''), [modal, setModal] = useState(false), [name, setName] = useState(''), [specialization, setSpecialization] = useState('AI, Embedded Systems');
  const [pool, setPool] = useState(() => IS_DEMO ? load('knowva.v2.pool', [{
    name: 'Dr. Ricardo Gomez',
    dept: 'CompEng Dept',
    specialty: 'AI, Embedded Sys',
    active: 2,
    max: 5,
    avg: '4.2 Days',
    score: '4.8/5.0'
  }, {
    name: 'Dr. Maria Santos',
    dept: 'IT Dept',
    specialty: 'Cybersecurity',
    active: 5,
    max: 5,
    avg: '6.8 Days',
    score: '4.5/5.0'
  }]) : []);

  useEffect(() => {
    if (IS_DEMO) {
      localStorage.setItem('knowva.v2.pool', JSON.stringify(pool))
    }
  }, [pool]);

  useEffect(() => {
    if (!IS_DEMO) apiRequest('/reviewers').then(x => setPool(x.items || x.reviewers || [])). catch (e => ctx.setToast('Reviewer list: ' + e.message))
  }, []);

  const filtered = pool.filter(x => [x.name, x.dept, x.specialty].join(' ').toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="page-intro">
        <h1>Reviewer Pool Management</h1>
        <HeaderActions>
          <div className="search-field">
            <Search size={16} />
            <input
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search by name, expertise, or department..."
            />
          </div>
          <Button onClick={() => setModal(true)}><UserPlus size={16} /> Certify New Reviewer</Button>
        </HeaderActions>
      </div>

      <Panel title="">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>REVIEWER</th>
                <th>SPECIALIZATION</th>
                <th>ACTIVE REVIEWS</th>
                <th>AVG. TIME</th>
                <th>QUALITY SCORE</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {
                filtered.map((r, i) => <tr key={r.name}>
                  <td>
                    <div className="name-cell">
                      <span className="avatar sm">{r.name.split(' ')[1]?.[0]}</span>
                      <div><strong>{r.name}</strong> <small>{r.dept}</small></div>
                    </div>
                  </td>
                  <td>{badge(r.specialty)}</td>
                  <td>
                    <b>{String(r.active).padStart(2, '0')} / {String(r.max).padStart(2, '0')}</b>
                    <div className="meter">
                      <i style={{ width: r.active / r.max * 100 + '%' }} />
                    </div>
                  </td>
                  <td>{r.avg}</td>
                  <td className="green-text"><b>{r.score}</b></td>
                  <td>{badge(r.active >= r.max ? 'AT CAPACITY' : 'AVAILABLE')}</td>
                  <td>
                    <button
                      className="tiny-icon"
                      onClick={
                        () => setPool(v => v.map(x => x.name === r.name ? { ...x, active: Math.max(0, x.active - 1) } : x))
                      }

                      title="Reduce demo active review count"
                    >
                      <MoreVertical size={17} />
                    </button>
                  </td>
                </tr>)
              }

            </tbody>
          </table>
        </div>
      </Panel>

      {
        modal && <Modal title="Certify New Reviewer" onClose={() => setModal(false)}>
          <label>Reviewer Name</label>
          <input value={name} onChange={e => setName(e.target.value)} />
          <label>Specialization</label>
          <input value={specialization} onChange={e => setSpecialization(e.target.value)} />
          <Button
            className="wide"
            onClick={
              () => {
                if (!name.trim()) return;
                setPool(v => [...v, {
                  name,
                  dept: 'Faculty',
                  specialty: specialization,
                  active: 0,
                  max: 5,
                  avg: '—',
                  score: '—'
                }]);
                ctx.notify('Reviewer certified', `${name} was added to the reviewer pool.`);
                setModal(false);
                setName('')
              }
            }

          >
            Certify Reviewer
          </Button>
        </Modal>
      }

    </>
  )
}
