// Sample datasets used when VITE_KNOWVA_MODE=demo (ignored when connected to a real backend)
// Reviewer and coordinator are WORKFLOW RESPONSIBILITIES, not additional account roles.
// Only the backend may issue trustworthy roles and capabilities in production.
export const DEMO_PROFILES = {
  student: { name: 'Alex Reyes', email: 'alex.reyes@iskolarngbayan.pup.edu.ph' },
  faculty: { name: 'Dr. Elena Reyes', email: 'elena.reyes@iskolarngbayan.pup.edu.ph' },
  admin: { name: 'System Administrator', email: 'admin@iskolarngbayan.pup.edu.ph' }
};

// Seed research projects spanning Under Review, Revision Required, Published, Submitted, and Validation Pending stages.
export const samples = [{
  id: 'RES-2026-0042',
  title: 'AI-Enabled Smart IoT System for Energy Management in Homes and Offices',
  lead: 'Elena Reyes',
  department: 'Computer Engineering',
  type: 'Applied Research',
  category: 'Engineering & Technology',
  keywords: 'AI, IoT, Energy Management',
  abstract: 'This research presents an AI-enabled smart IoT system designed to optimize energy consumption in residential and office environments through real-time sensor data and intelligent occupancy patterns.',
  objectives: 'Develop a smart IoT-based energy monitoring system and evaluate energy efficiency.',
  status: 'Under Review',
  stage: 'Manuscript Review',
  reviewer: 'Ricardo Gomez',
  date: 'Oct 12, 2026',
  files: [{ name: 'AI-IoT-concept-paper-demo.pdf', size: 201160 }],
  authors: [{ name: 'Elena Reyes', role: 'Lead Author', type: 'Internal' }, { name: 'Marco Silverio', role: 'Hardware Lead', type: 'Internal' }, { name: 'James Bennett', role: 'Advisor', type: 'External' }],
  sections: {
    Overview: 'This project proposes a centralized research-driven approach to intelligent energy usage.',
    Abstract: 'The efficiency of energy consumption remains a critical challenge. This study introduces an AI-enabled Smart IoT System integrating occupancy sensing technologies and machine learning models.',
    Introduction: 'As global energy demand continues to escalate, intelligent building management becomes increasingly important.',
    Methodology: 'The study employs a mixed-methods approach to evaluate the efficacy of the proposed AI-enabled IoT system. Hardware includes ESP32 controllers and environmental sensors.',
    Results: 'Preliminary tests suggest improved energy monitoring and more responsive automation.'
  }

}, {
  id: 'RES-2026-0038',
  title: 'Web-Based Laboratory Resource Reservation System',
  lead: 'Elena Reyes',
  department: 'Computer Engineering',
  type: 'Developmental Research',
  category: 'Information Technology',
  keywords: 'Laboratory, Reservation, Web System',
  abstract: 'A centralized laboratory resource reservation platform for managing facilities and equipment requests.',
  objectives: 'Develop and evaluate a laboratory reservation platform.',
  status: 'Revision Required',
  stage: 'Revision',
  reviewer: 'Maria Santos',
  date: 'Sep 28, 2026',
  authors: [{ name: 'Elena Reyes', role: 'Lead Author', type: 'Internal' }, { name: 'Maria Santos', role: 'Frontend Dev', type: 'Internal' }],
  sections: {
    Abstract: 'This research introduces a centralized laboratory resource reservation platform.',
    Methodology: 'The system was developed using a modern web architecture.'
  }

}, {
  id: 'RES-2026-0025',
  title: 'Comparative Analysis of Philippine E-Commerce Trends',
  lead: 'Elena Reyes',
  department: 'Information Technology',
  type: 'Descriptive Research',
  category: 'Business & Technology',
  keywords: 'E-Commerce, Data, Philippines',
  abstract: 'A comparative study of e-commerce adoption patterns in the Philippines.',
  objectives: 'Analyze recent e-commerce trends.',
  status: 'Published',
  stage: 'Published',
  reviewer: 'Juan Dela Cruz',
  date: 'Aug 15, 2026',
  authors: [{ name: 'Elena Reyes', role: 'Lead Author', type: 'Internal' }],
  sections: { Abstract: 'A comparative analysis of Philippine e-commerce adoption.' }
}, {
  id: 'RES-2026-0012',
  title: 'Renewable Energy Solutions for University Campuses',
  lead: 'Maria Santos',
  department: 'Electrical Engineering',
  type: 'Applied Research',
  category: 'Engineering & Technology',
  keywords: 'Solar, Wind, Renewable Energy',
  abstract: 'An analysis of renewable energy options for university buildings.',
  objectives: 'Evaluate power generation alternatives.',
  status: 'Approved',
  stage: 'Approval',
  reviewer: 'Sarah Lim',
  date: 'Oct 18, 2026',
  authors: [{ name: 'Maria Santos', role: 'Lead Author', type: 'Internal' }],
  sections: {}
}, {
  id: 'RES-2026-0052',
  title: 'Deep Learning Applications in Philippine Agriculture',
  lead: 'Juan Dela Cruz',
  department: 'Information Technology',
  type: 'Experimental Research',
  category: 'Agriculture',
  keywords: 'AI, Deep Learning, Agriculture',
  abstract: 'Exploring machine learning for agricultural applications.',
  objectives: 'Train and test a neural network.',
  status: 'Submitted',
  stage: 'Initial Screening',
  reviewer: '',
  date: 'Nov 05, 2026',
  authors: [{ name: 'Juan Dela Cruz', role: 'Lead Author', type: 'Internal' }],
  sections: {}
}, {
  id: 'RES-2026-0098',
  title: 'Blockchain Security for Finance',
  lead: 'Maria J.',
  department: 'Information Technology',
  type: 'Applied Research',
  category: 'Cybersecurity',
  keywords: 'Blockchain, Finance, Security',
  abstract: 'Blockchain security methods for finance systems.',
  objectives: 'Assess security requirements.',
  status: 'Screening',
  stage: 'Screening',
  reviewer: '',
  date: 'Nov 07, 2026',
  authors: [{ name: 'Maria J.', role: 'Lead Author', type: 'Internal' }],
  sections: {}
}];
// Seed student-authored research project linked to a faculty adviser for student and mentorship views.
export const studentSample = {
  id: 'RES-2026-0106',
  title: 'Low-Cost Smart Agriculture Sensor and Monitoring System',
  lead: 'Alex Reyes',
  ownerEmail: 'alex.reyes@iskolarngbayan.pup.edu.ph',
  advisorEmail: 'elena.reyes@iskolarngbayan.pup.edu.ph',
  department: 'Computer Engineering',
  type: 'Applied Research',
  category: 'Engineering & Technology',
  keywords: 'IoT, Agriculture, Sensors',
  abstract: 'A student-led research proposal for affordable agricultural monitoring.',
  objectives: 'Design and evaluate an affordable environmental monitoring prototype.',
  status: 'Submitted',
  stage: 'Initial Screening',
  reviewer: '',
  date: 'Nov 09, 2026',
  files: [{ name: 'smart-agriculture-concept-paper-demo.pdf', size: 131072 }],
  authors: [{
    name: 'Alex Reyes',
    email: 'alex.reyes@iskolarngbayan.pup.edu.ph',
    role: 'Lead Author',
    type: 'Internal',
    linkStatus: 'Linked'
  }],
  sections: {
    Introduction: 'This research explores low-cost sensor networks for agricultural monitoring.'
  }
};

// Seed university user directory accounts across student, faculty, and admin roles.
export const accounts = [{
  name: 'Alex Reyes',
  email: 'alex.reyes@iskolarngbayan.pup.edu.ph',
  id: '2026-STUD-0102',
  department: 'Computer Engineering',
  role: 'student',
  active: true
}, {
  name: 'Elena Reyes',
  email: 'elena.reyes@iskolarngbayan.pup.edu.ph',
  id: 'ID-2024-8842',
  department: 'Computer Engineering',
  role: 'faculty',
  active: true,
  capabilities: ['review']
}, {
  name: 'Samuel Abad',
  email: 'samuel.abad@iskolarngbayan.pup.edu.ph',
  id: 'ID-2023-4512',
  department: 'Academic Affairs',
  role: 'faculty',
  active: true,
  capabilities: ['coordination']
}, {
  name: 'Sarah Lim',
  email: 'sarah.lim@iskolarngbayan.pup.edu.ph',
  id: 'ID-2022-3321',
  department: 'Science & Arts',
  role: 'faculty',
  active: false,
  capabilities: ['review']
}, {
  name: 'Ricardo Gomez',
  email: 'ricardo.gomez@iskolarngbayan.pup.edu.ph',
  id: 'ID-2024-0051',
  department: 'Computer Engineering',
  role: 'faculty',
  active: true,
  capabilities: ['review']
}, {
  name: 'Maria Santos',
  email: 'maria.santos@iskolarngbayan.pup.edu.ph',
  id: 'ID-2024-0005',
  department: 'Information Technology',
  role: 'faculty',
  active: true,
  capabilities: ['review']
}, {
  name: 'System Administrator',
  email: 'admin@iskolarngbayan.pup.edu.ph',
  id: 'ADMIN-0001',
  department: 'University Research Office',
  role: 'admin',
  active: true
}];
// Initial system and workflow notifications shown in the notification bell and Notification Center.
export const seedNotices = [{
  id: 1,
  title: 'Revision Required',
  text: 'The peer reviewer for RES-2026-0038 has requested major revisions. Please review the feedback.',
  time: '09:45 AM',
  type: 'review',
  read: false
}, {
  id: 2,
  title: 'Validation Completed',
  text: 'AI content and similarity check for RES-2026-0042 has been completed. Example score: 9%.',
  time: '08:20 AM',
  type: 'validation',
  read: false
}, {
  id: 3,
  title: 'Reviewer Assigned',
  text: 'Dr. Ricardo Gomez has been assigned as a peer reviewer for your research submission.',
  time: 'Nov 07',
  type: 'assigned',
  read: false
}, {
  id: 4,
  title: 'Research Submitted',
  text: 'Research project RES-2026-0045 was submitted for initial screening.',
  time: 'Nov 05',
  type: 'submitted',
  read: true
}, {
  id: 5,
  title: 'Research Published',
  text: 'Your research RES-2026-0025 is now recorded as published.',
  time: 'Oct 24',
  type: 'published',
  read: true
}];
// Seed faculty peer-review assignments with deadlines and rubric status.
export const initialReviews = [{
  reviewerEmail: 'elena.reyes@iskolarngbayan.pup.edu.ph',
  id: 'RES-2026-0042',
  deadline: 'Oct 29, 2026',
  assigned: 'Oct 15, 2026',
  status: 'Overdue',
  lead: 'Elena Reyes'
}, {
  id: 'RES-2026-0045',
  deadline: 'Nov 15, 2026',
  assigned: 'Nov 01, 2026',
  status: 'In Progress',
  lead: 'Elena Reyes'
}, {
  id: 'RES-2026-0052',
  deadline: 'Nov 19, 2026',
  assigned: 'Nov 05, 2026',
  status: 'New Assignment',
  lead: 'Juan Dela Cruz'
}];
// Sample monthly submission trend series for the dashboard and analytics line chart.
export const initialLine = [{ name: 'Jan', value: 11 }, { name: 'Feb', value: 19 }, { name: 'Mar', value: 17 }, { name: 'Apr', value: 25 }, { name: 'May', value: 33 }, { name: 'Jun', value: 42 }, { name: 'Jul', value: 35 }, { name: 'Aug', value: 48 }, { name: 'Sep', value: 44 }, { name: 'Oct', value: 57 }];
// Sample security and system audit log entries for the admin audit trail.
export const auditSeed = [{
  time: '2026-11-08 10:45:12',
  severity: 'CRITICAL',
  source: 'AUTH_SERVER',
  action: 'Failed login attempt: USR-4412 (3rd failure)',
  ip: '192.168.1.105',
  status: 'BLOCKED'
}, {
  time: '2026-11-08 10:42:05',
  severity: 'INFO',
  source: 'RESEARCH_API',
  action: 'New manuscript V2 uploaded (RES-2026-0042)',
  ip: '10.0.0.42',
  status: 'SUCCESS'
}, {
  time: '2026-11-08 10:38:44',
  severity: 'WARNING',
  source: 'DATABASE',
  action: 'High memory usage detected (85.4%)',
  ip: 'localhost',
  status: 'MONITORING'
}];
