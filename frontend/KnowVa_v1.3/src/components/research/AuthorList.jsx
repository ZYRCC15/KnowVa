// Displays project co-authors with optional edit/delete buttons
import React from 'react';
import { Edit3, Trash2 } from 'lucide-react';

// Renders a list of project contributors with their affiliation type, role badge, invitation status, and optional edit/delete buttons.
export default function AuthorList({ authors, onEdit, onDelete }) {
  return (
    <div className="author-list">
      {
        authors.length ? authors.map((a, i) => <div className="author-row" key={i}>
          <span className="avatar sm">{a.name?.charAt(0) || 'A'}</span>
          <div>
            <b>{a.name}</b>
            <small>
              {a.type || 'Internal'}
              •
              {a.role || 'Co-author'}
              {a.linkStatus ? ' · ' + a.linkStatus : ''}
            </small>
          </div>

          {
            onEdit && <button
              className="tiny-icon"
              aria-label={'Edit author ' + a.name}
              title="Edit author"
              onClick={() => onEdit(a)}
            >
              <Edit3 size={15} />
            </button>
          }

          {
            onDelete && <button
              className="tiny-icon"
              aria-label={'Delete author ' + a.name}
              title="Delete author"
              onClick={() => onDelete(a)}
            >
              <Trash2 size={15} />
            </button>
          }

          <span className="author-role">{a.role?.toUpperCase()}</span>
        </div>) : <p className="muted">No authors yet.</p>
      }

    </div>
  )
}
