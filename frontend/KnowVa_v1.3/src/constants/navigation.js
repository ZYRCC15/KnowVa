// Sidebar navigation links per user role & role normalization helpers
import {
  Activity, BarChart3, BookOpen, ClipboardCheck, Database, FileCheck, FileText, FolderOpen, GraduationCap, History, LayoutDashboard, Settings, ShieldCheck, Users
}

from 'lucide-react';
// Role-specific sidebar navigation menu definitions ([label, routeKey, Icon]) for student, faculty, and admin workspaces.
export const NAV = {
  student: [['Dashboard', 'dashboard', LayoutDashboard], ['My Research', 'research', FolderOpen], ['Manuscripts', 'manuscripts', FileText], ['Authors', 'authors', Users], ['Reviews', 'reviews', ClipboardCheck], ['Publications', 'publications', BookOpen]],
  faculty: [['Faculty Hub', 'dashboard', LayoutDashboard], ['My Research', 'research', FolderOpen], ['Assigned Reviews', 'assigned', ClipboardCheck], ['Student Research', 'student-research', GraduationCap], ['My Co-Authors', 'authors', Users], ['Student Mentorship', 'mentorship', GraduationCap], ['Manuscripts', 'manuscripts', FileText], ['Publications', 'publications', BookOpen]],
  admin: [['Admin Dashboard', 'dashboard', LayoutDashboard], ['Central Database', 'database', Database], ['User Accounts', 'users', Users], ['Initial Screening', 'screening', ClipboardCheck], ['Reviewer Management', 'reviewer-pool', ShieldCheck], ['Validation Desk', 'validation', FileCheck], ['Research Records', 'research', FolderOpen], ['Audit Trail', 'audit', History], ['Reports & Analytics', 'analytics', BarChart3], ['Database Health', 'health', Activity], ['System Settings', 'settings', Settings]]
};

// Short human-readable display labels for canonical account roles.
export const ROLE_LABELS = { student: 'Student', faculty: 'Faculty', admin: 'Admin' };
// Maps legacy or workflow role titles (e.g., Researcher, Reviewer, Coordinator) to canonical roles (student, faculty, admin).
export const normalizeRole = (role) => ({
  Researcher: 'student',
  Student: 'student',
  Faculty: 'faculty',
  Reviewer: 'faculty',
  Coordinator: 'faculty',
  Administrator: 'admin',
  reviewer: 'faculty',
  coordinator: 'faculty'
}

[role] || role);
// Formats canonical role keys into full academic titles for profile and sidebar display.
export const prettyRole = r => ({ student: 'Student Researcher', faculty: 'Faculty', admin: 'System Administrator' })[r] || r;
