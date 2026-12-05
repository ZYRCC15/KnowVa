// KnowVa brand logo link
import React from 'react';
import { Link } from 'react-router-dom';

// Renders the KnowVa brand mark linking to the public landing page (/website) or authenticated dashboard (/app/dashboard).
export default function Logo({ dark = false }) {
  return (
    <Link
      to={dark ? '/website' : '/app/dashboard'}
      className={'logo ' + (dark ? 'logo-dark' : '')}
      aria-label="KnowVa homepage"
    >
      <span className="brand-image"><img src="/knowva-logo.png" alt="" /></span>
      <b>KNOWVA</b>
    </Link>
  )
}
