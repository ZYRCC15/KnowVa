// Accessible modal dialog (closes on Escape key or backdrop click)
import React, { useEffect } from 'react';
import { X } from 'lucide-react';

// Accessible modal dialog overlay that closes on Escape key press or backdrop click.
export default function Modal({ title, children, onClose }) {
  useEffect(() => {
    function fn(e) { if (e.key === 'Escape') onClose() } document.addEventListener('keydown', fn);

    return () => document.removeEventListener('keydown', fn)
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal-card" onMouseDown={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="tiny-icon" onClick={onClose}><X size={20} /></button>
        </div>
        <div className="modal-content">{children}</div>
      </div>
    </div>
  )
}
