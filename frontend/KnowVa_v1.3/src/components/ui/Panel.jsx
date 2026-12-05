// Standard card container with optional title and header action
import React from 'react';

// Standard surface card container with a section heading and optional top-right action slot.
export default function Panel({ title, children, action, className = '' }) {
  return (
    <div className={'panel ' + className}>
      <div className="panel-header"><h3>{title}</h3> {action}</div>
      <div className="panel-content">{children}</div>
    </div>
  )
}
