// Dashboard KPI metric card & status pill badge helpers
import React from 'react';

// Renders a KPI summary card with a title, primary numeric value, subtitle, and Lucide icon.
export const metric = (title, num, subtitle, Icon, color = 'blue') => <div className={'metric-card metric-' + color}>
  <div className="metric-top">
    <span>{title}</span>
    {
      Icon && <Icon size={16} />
    }

  </div>
  <div className="metric-number">{num}</div>
  {
    subtitle && <div className="metric-bottom">{subtitle}</div>
  }

</div>;
// Renders a color-coded status pill badge normalized from a status string.
export const badge = (text) => <span className={'status-badge status-' + String(text).toLowerCase().replace(/\s+/g, '-')}>{text}</span>;
