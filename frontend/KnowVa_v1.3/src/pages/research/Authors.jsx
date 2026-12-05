// Project co-author & contributor management page (/app/authors/:id)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Plus, Search } from 'lucide-react';
import AuthorList from '../../components/research/AuthorList.jsx';
import AuthorLookup from '../../components/research/AuthorLookup.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { isFinalRecord, ownsResearch } from '../../utils/research.js';

// Co-authors management page (/app/authors) for searching, linking, inviting, editing, and removing contributors across user projects.
export default function Authors({ ctx }) {
  const nav = useNavigate();
  const [search, setSearch] = useState(''), [tab, setTab] = useState('ALL AUTHORS'), [modal, setModal] = useState(null), [name, setName] = useState(''), [role, setRole] = useState('Co-Author'), [type, setType] = useState('External'), [editingAuthor, setEditingAuthor] = useState(null);

  const filtered = ctx.projects.filter(p => (ctx.session.role === 'admin' || ownsResearch(p, ctx.session)) && [p.title, p.id, ...(p.authors || []).map(a => a.name)].join(' ').toLowerCase().includes(search.toLowerCase()));

  // Adds a new manual contributor or updates an existing co-author’s name, role, and affiliation type on the project.
  async function save() {
    if (!name.trim() || !modal) return;
    const p = ctx.projects.find(x => x.id === modal);
    if (!p) return;
    const next = editingAuthor ? (p.authors || []).map(a => a === editingAuthor ? { ...a, name, role, type } : a) : [...(p.authors || []), { name, role, type }];
    const ok = await ctx.patchProject(modal, { authors: next });
    if (ok !== false) {
      setModal(null);
      setName('');
      setEditingAuthor(null)
    }
  }

  return (
    <>
      <HeaderActions>
        <div className="search-field">
          <Search size={16} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, affiliation, or project..."
          />
        </div>
      </HeaderActions>
      <div className="filter-box author-tab-filter">
        <div className="segmented" role="group" aria-label="Author type">
          {
            ['ALL AUTHORS', 'INTERNAL', 'EXTERNAL'].map(t => <button
              type="button"
              aria-pressed={tab === t}
              className={tab === t ? 'active' : ''}
              onClick={() => setTab(t)}
              key={t}
            >
              {t}
            </button>)
          }

        </div>
      </div>
      <div className={"author-cards " + (filtered.length === 1 ? "author-cards-single" : "")}>
        {
          filtered.map(p => <Panel
            key={p.id}
            title={
              <>
                <small className="subid">PROJECT ID:{p.id}</small>
                <div className="author-project-title">{p.title}</div>
              </>
            }

          >
            <div className="author-heading">
              <span>
                PROJECT AUTHORS (
                {
                  (p.authors || []).filter(a => tab === 'ALL AUTHORS' || a.type?.toUpperCase() === tab).length
                }
                )
              </span>
              <span>CONTRIBUTION ROLE</span>
            </div>
            <AuthorList
              authors={(p.authors || []).filter(a => tab === 'ALL AUTHORS' || a.type?.toUpperCase() === tab)}
              onEdit={
                isFinalRecord(p) ? undefined : a => {
                  setModal(p.id);
                  setEditingAuthor(a);
                  setName(a.name);
                  setRole(a.role);
                  setType(a.type || 'Internal')
                }
              }

              onDelete={
                isFinalRecord(p) ? undefined : a => ctx.patchProject(p.id, { authors: (p.authors || []).filter(x => x !== a) })
              }

            />
            {
              isFinalRecord(p) ? <p className="readonly-notice">
                <Lock size={15} />
                Published research authorship is finalized and cannot be edited here.
              </p> : <>
                <AuthorLookup
                  ctx={ctx}
                  projectId={p.id}
                  currentAuthors={p.authors || []}
                  onLink={a => ctx.patchProject(p.id, { authors: [...(p.authors || []), a] })}
                />
                <button
                  className="add-author"
                  onClick={
                    () => {
                      setModal(p.id);
                      setEditingAuthor(null);
                      setName('');
                      setRole('Co-Author');
                      setType('Internal')
                    }
                  }

                >
                  <Plus size={14} />
                  Add Author Manually
                </button>
              </>
            }

          </Panel>)
        }

      </div>

      {
        modal && <Modal
          title={editingAuthor ? 'Edit Research Author' : 'Add Research Author'}
          onClose={() => { setModal(null); setEditingAuthor(null) }}
        >
          <label>Full name</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Author full name" />
          <label>Contribution role</label>
          <select value={role} onChange={e => setRole(e.target.value)}>
            {
              ['Lead Author', 'Co-Author', 'Advisor', 'Hardware Lead', 'Frontend Dev', 'Corresponding Author'].map(x => <option key={x}>{x}</option>)
            }

          </select>
          <label>Affiliation type</label>
          <select value={type} onChange={e => setType(e.target.value)}>
            <option>Internal</option>
            <option>External</option>
          </select>
          <Button className="wide" onClick={save}>{editingAuthor ? 'Save Changes' : 'Add Author'}</Button>
        </Modal>
      }

    </>
  )
}
