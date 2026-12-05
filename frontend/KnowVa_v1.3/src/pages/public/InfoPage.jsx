// Public informational pages (/info/guidelines, /info/faq, etc.)
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../../components/ui/Logo.jsx';
import { PUBLIC_INFORMATION } from '../../constants/publicInfo.js';

// Renders public informational guides and policies (/info/:topic) from PUBLIC_INFORMATION.
export default function InfoPage() {
  const { pathname } = useLocation(), topic = pathname.split('/').pop(), record = PUBLIC_INFORMATION[topic];

  return (
    <div className="public-info-page">
      <header className="public-info-top">
        <Logo dark />
        <nav><Link to="/portal">Workspaces</Link> <Link to="/login">Sign In</Link></nav>
      </header>

      <main className="public-info-main">
        {
          record ? <>
            <div className="info-eyebrow">KNOWVA RESEARCH PORTAL</div>
            <h1>{record.title}</h1>
            <p className="info-lead">{record.lead}</p>
            <div className="info-cards">
              {
                record.blocks.map(([heading, body]) => <section key={heading}><h2>{heading}</h2> <p>{body}</p></section>)
              }

            </div>
          </> : <>
            <h1>Page not found</h1>
            <p>Use the links above to return to KnowVa.</p>
          </>
        }

      </main>
    </div>
  )
}
