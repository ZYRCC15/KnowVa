// User manuscript cards list (/app/manuscripts)
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, FileText, Search } from 'lucide-react';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';
import { isFinalRecord, ownsResearch } from '../../utils/research.js';

// Searchable card grid (/app/manuscripts) for opening active manuscripts in the editor or viewing finalized manuscripts.
export default function Manuscripts({ ctx }) {
  const nav = useNavigate();
  const [query, setQuery] = useState('');

  const visible = ctx.projects.filter(p => ctx.session.role === 'admin' || ownsResearch(p, ctx.session));
  const manuscripts = visible.filter(p => [p.title, p.id, p.abstract, p.keywords].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Manuscripts</h1>
          <p>Develop, revise, and track your research manuscripts.</p>
        </div>
      </div>
      <HeaderActions>
        <div className="topbar-manuscript-tools">
          <div className="search-field">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search manuscripts"
              placeholder="Search manuscripts by title, project ID, or keyword"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
        </div>
      </HeaderActions>

      {
        manuscripts.length ? <div className="card-grid">
          {
            manuscripts.map(p => <div className="research-card" key={p.id}>
              <div className="research-card-top"><span>{p.id}</span> {badge(p.status)}</div>
              <h3>{p.title}</h3>
              <p>{p.abstract}</p>
              <div className="research-card-footer">
                <span><FileText size={15} /> {Object.keys(p.sections || {}).length} sections</span>
                <Button
                  variant={isFinalRecord(p) ? 'outline' : 'primary'}
                  onClick={() => nav('/app/editor/' + p.id)}
                >
                  {isFinalRecord(p) ? 'View Manuscript' : 'Open Editor'}
                  {
                    isFinalRecord(p) ? <Eye size={14} /> : <ArrowRight size={14} />
                  }

                </Button>
              </div>
            </div>)
          }

        </div> : <div className="manuscript-no-results">
          <FileText size={25} />
          <h3>No matching manuscripts</h3>
          <p>
            {
              query ? 'Try another title, project ID, or keyword.' : 'Your research manuscripts will appear here after submission.'
            }

          </p>

          {
            query && <Button variant="outline" onClick={() => setQuery('')}>Clear Search</Button>
          }

        </div>
      }

    </>
  );
}
