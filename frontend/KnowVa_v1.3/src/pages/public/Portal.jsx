// Portal gateway page (/portal) letting users choose Student, Faculty, or Admin sign-in
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, GraduationCap, ShieldCheck } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Logo from '../../components/ui/Logo.jsx';
import { IS_DEMO } from '../../config/env.js';

// Workspace gateway (/portal) allowing Student, Faculty, and Admin users to enter their dedicated portal.
export default function Portal() {
  const go = useNavigate();
  const cards = [['student', 'STUDENT PORTAL', 'Submit concept papers, follow research milestones, and access the university repository.', GraduationCap], ['faculty', 'FACULTY PORTAL', 'Manage research, mentor students, conduct peer reviews, and collaborate on manuscripts.', Building2], ['admin', 'ADMIN PORTAL', 'Manage registered users, screening, reviewer assignments, and system configuration.', ShieldCheck]];

  return (
    <div className="portal-page">
      <header className="portal-header"><Logo dark /></header>
      <div className="portal-center">
        <h1>Choose Your KnowVa Workspace</h1>
        <p>
          Explore dedicated spaces for students, faculty, and administrators to manage research from submission to publication.
        </p>
        <div className="portal-cards">
          {
            cards.map(([role, title, desc, Icon]) => <div key={role} className={'portal-card ' + (role === 'admin' ? 'portal-admin' : '')}>
              <div className="portal-ico"><Icon size={34} /></div>
              <h2>{title}</h2>
              <p>{desc}</p>
              {
                IS_DEMO && <Button
                  onClick={() => go('/login?demo=' + role)}
                  variant={role === 'admin' ? 'light' : 'outline'}
                >
                  {role === 'admin' ? 'Access System' : 'Access Portal'}
                  <ArrowRight size={15} />
                </Button>
              }

            </div>)
          }

        </div>

        {
          !IS_DEMO && <div className="portal-single-signin">
            <Button onClick={() => go('/login')}>Sign In to Your Account <ArrowRight size={16} /></Button>
          </div>
        }

        <p className="portal-security">POWERED BY KNOWVA</p>
        <small>Centralized Research Publication Management Platform</small>
      </div>
    </div>
  )
}
