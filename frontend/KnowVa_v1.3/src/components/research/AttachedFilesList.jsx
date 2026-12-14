// Reusable list of uploaded manuscript and supporting files with external open links
import React from 'react';
import { FileText } from 'lucide-react';

// Renders attached project files for manuscript editor and faculty review sections.
export default function AttachedFilesList({ files = [], emptyMessage = 'No files uploaded yet.' }) {
  if (!files.length) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return (
    <div style={{ marginTop: 12, display: 'grid', gap: 8 }}>
      {files.map((f, i) => (
        <div className="document-item" key={i}>
          <FileText size={18} />
          <b>{typeof f === 'string' ? f : f.name}</b>
          {f?.url ? (
            <a href={f.url} target="_blank" rel="noreferrer" className="text-button">
              Open File
            </a>
          ) : (
            <span>Saved metadata only</span>
          )}
        </div>
      ))}
    </div>
  );
}
