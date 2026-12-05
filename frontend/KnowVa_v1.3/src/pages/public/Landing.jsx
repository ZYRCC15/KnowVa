// Public marketing & overview landing page (/website)
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, CheckCircle, ClipboardCheck, CloudUpload, Database, Edit3, FileCheck, Search, ShieldCheck, Users
}

from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Logo from '../../components/ui/Logo.jsx';

// Public marketing and overview landing page (/website) showcasing platform features, workflow steps, and portal entry points.
export default function Landing() {
  const go = useNavigate();

  return (
    <div className="public-page">
      <header className="public-header">
        <Logo dark />
        <nav>
          <Link to="/website">Home</Link>
          <Link to="/info/about">About</Link>
          <a href="#features">Features</a>
          <a href="#process">Research Process</a>
          <Link to="/info/contact">Contact</Link>
        </nav>
        <div className="header-actions">
          <Button onClick={() => go('/login')}>Sign In</Button>
        </div>
      </header>

      <section id="home" className="hero">
        <div className="hero-content">
          <div className="eyebrow">ACADEMIC EXCELLENCE REIMAGINED</div>
          <h1>Manage Research. <br /> <span>Simplify Publication.</span></h1>
          <p>
            KNOWVA centralizes research submissions, manuscripts, authorship, reviews, validation, and publication records into one academic information system.
          </p>
          <div className="buttons">
            <Button onClick={() => go('/portal')}>Explore Workspaces <ArrowRight size={16} /></Button>
          </div>
          <div className="hero-proof"><ShieldCheck size={16} /> Secure academic research workflows</div>
        </div>
        <div className="hero-visual">
          <div className="hero-floating dot-one" />
          <div className="hero-board">
            <div className="hero-board-top">
              <span>Research Overview</span>
              <span className="positive">● LIVE UPDATES</span>
            </div>
            <div className="hero-kpis">
              <div><small>Active Research</small> <b>24</b></div>
              <div><small>Under Review</small> <b>8</b></div>
              <div><small>Published</small> <b>46</b></div>
            </div>
            <div className="hero-bars">
              {
                [34, 55, 43, 72, 60, 81, 73, 91].map((v, i) => <i key={i} style={{ height: v + '%' }} />)
              }

            </div>
            <div className="mini-float">
              <span className="mini-circle"><FileCheck size={20} /></span>
              <div>
                <b>Latest Research Submission</b>
                <small>Successfully received · just now</small>
                <span className="faux-progress"><span /></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="process" className="lifecycle">
        <h2>The Research Lifecycle</h2>
        <p>
          From the initial draft to global publication, KNOWVA manages every critical step of your research journey.
        </p>
        <div className="lifecycle-row">
          {
            [['Submission', CloudUpload], ['Screening', Search], ['Assignment', Users], ['Review', ClipboardCheck], ['Revision', Edit3], ['Validation', ShieldCheck], ['Approval', CheckCircle], ['Publication', BookOpen]].map(([label, Icon], i) => <div key={label} className="lifecycle-step">
              <div className="life-icon"><Icon size={19} /></div>
              <b>{label}</b>
              <small>
                {
                  ['Upload documents', 'Quality check', 'Reviewer matching', 'Peer evaluation', 'Improve findings', 'Similarity check', 'Final sign-off', 'Repository record'][i]
                }

              </small>
            </div>)
          }

        </div>
      </section>

      <section id="features" className="features-section">
        <div className="feature-grid">
          {
            [[Users, 'Multi-Role Support', 'Dedicated student, faculty, and administrator workspaces with research and review responsibilities.'], [ShieldCheck, 'AI Validation', 'View content and similarity reports with appropriate human oversight.'], [Database, 'Centralized Repository', 'Search and organize research, authorship, submissions and publication records.']].map(([Icon, title, text]) => <div className="feature-box" key={title}>
              <div className="feature-icon"><Icon size={23} /></div>
              <div><h3>{title}</h3> <p>{text}</p></div>
            </div>)
          }

        </div>
      </section>

      <section className="cta-public" id="about">
        <h2>The Hub for Scholarly Collaboration</h2>
        <p>
          Learn about the research publication workflow, then continue to the Student, Faculty, or Admin workspace from the portal selection page.
        </p>
      </section>

      <footer className="public-footer" id="contact">
        <div className="public-footer-brand">
          <Link className="footer-brand-link" to="/website">
            <span className="footer-logo-mark">
              <img src="/knowva-logo.png" alt="KnowVa logo" />
            </span>
            <span className="footer-brand-copy">
              <strong>KNOWVA</strong>
              <small>Centralized Research Portal</small>
            </span>
          </Link>
          <p>
            Centralized Web-Based Research Publication Management Platform for the university research community.
          </p>
        </div>
        <div className="footer-links">
          <b>Platform</b>
          <Link to="/info/about">About KnowVa</Link>
          <Link to="/info/features">Features</Link>
          <Link to="/info/research-process">Research Process</Link>
          <Link to="/portal">Explore Portals</Link>
        </div>
        <div className="footer-links">
          <b>Resources & Support</b>
          <Link to="/info/submission-guide">Submission Guide</Link>
          <Link to="/info/help-center">Help Center</Link>
          <Link to="/info/contact">Contact</Link>
          <Link to="/info/privacy">Privacy & Data</Link>
          <Link to="/info/terms">Usage Information</Link>
        </div>
        <div className="copyright">
          © 2026 KNOWVA. University research platform demonstration.
          <Link to="/login">Sign In</Link>
        </div>
      </footer>
    </div>
  )
}
