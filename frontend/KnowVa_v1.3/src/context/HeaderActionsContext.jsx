// React Portal context that lets any page inject action buttons into the top bar
import React from 'react';
import { createPortal } from 'react-dom';

// React context storing the DOM container element inside the top utility bar where pages portal their action buttons.
export const HeaderActionsContext = React.createContext(null);

// Portals page-specific toolbar buttons (e.g., Search, Export, New Research) into the global topbar slot.
export function HeaderActions({ children }) {
  const target = React.useContext(HeaderActionsContext);
  return target ? createPortal(<div className="header-actions-inner">{children}</div>, target) : null;
}
