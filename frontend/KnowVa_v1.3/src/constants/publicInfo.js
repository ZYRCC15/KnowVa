// Content shown on public /info/:topic pages (Guidelines, FAQ, Privacy, etc.)
export const PUBLIC_INFORMATION = {
  about: {
    title: 'About KnowVa',
    lead: 'A centralized space for managing the university research publication journey.',
    blocks: [['What KnowVa does', 'KnowVa brings research submissions, authorship records, manuscript preparation, review decisions, and publication tracking into one workflow.'], ['Who uses the platform', 'Students prepare and submit research, Faculty manage their own work and review or mentor assigned studies, and Administrators oversee research records and workflow assignments.']]
  },
  features: {
    title: 'Platform Features',
    lead: 'Research management tools are organized by the work people need to complete.',
    blocks: [['Research submissions', 'Create research records with titles, abstracts, authors, research type, and supporting documents.'], ['Manuscripts and reviews', 'Work on manuscript sections, view revision decisions, and follow validation and review milestones.'], ['Administration', 'Review research applications, assign reviewers, manage accounts, and inspect publication records.']]
  },
  'research-process': {
    title: 'Research Publication Process',
    lead: 'KnowVa follows a staged research publication workflow.',
    blocks: [['1. Concept paper and screening', 'Submit the concept paper with required information. Administrators screen the submission and may return it for revision.'], ['2. Journal and manuscript', 'Prepare journal details, confirm authorship, and develop manuscript sections.'], ['3. Validation and peer review', 'The system displays document readiness. External AI detection and similarity checking require service integration before peer review and approval.'], ['4. Publication', 'Approved research can proceed to conference submission and publication records. Published records become read-only.']]
  },
  'submission-guide': {
    title: 'Research Submission Guide',
    lead: 'Prepare your research details before starting the submission wizard.',
    blocks: [['Before you begin', 'Have your research title, abstract, keywords, research type, category, and objectives ready.'], ['Add authors', 'Link existing directory accounts or request an invitation for a collaborator not yet found.'], ['Prepare documents', 'Select the concept paper, manuscript, and supporting documents. Demo uploads are browser-only file previews or metadata, not permanent server storage.'], ['Review before submitting', 'Review all sections and check the status tracker after submission.']]
  },
  'help-center': {
    title: 'Help Center',
    lead: 'Quick answers for the most common actions in KnowVa.',
    blocks: [['How do I access my workspace?', 'Select Student or Faculty on Sign In, then enter your institutional credentials. The backend must verify the selected account type against your registered account. Admin access is assigned by authorized staff. The demo also offers preview access.'], ['How do I see project progress?', 'Open My Research and select a project. Its workflow tracker shows the current stage and required action.'], ['Can I change a published manuscript?', 'No. Published manuscript records are view-only. Contact the authorized University Research Office about any formal correction process.'], ['Does the demo send invitations?', 'No. Demo invitations are simulated and do not send email. Production invitations require the backend email service.']]
  },
  contact: {
    title: 'Contact & Support',
    lead: 'Questions about research submissions or account permissions should go through your university research office.',
    blocks: [['University research support', 'For author corrections, completed publications, and review assignments, contact the authorized Research Office through your institution’s official communication channel.'], ['Technical issues', 'Describe the affected page, research ID if appropriate, and the steps needed to reproduce the issue. Do not include passwords or private credentials.'], ['Demo note', 'The current frontend demonstration does not connect to a staffed KnowVa support desk. Contact information will be published after institutional deployment.']]
  },
  privacy: {
    title: 'Privacy & Data Handling',
    lead: 'Current information about the frontend demonstration and the planned connected system.',
    blocks: [['Demo data', 'Demo research records and selected profile images are stored in the browser. Do not use real student records or confidential manuscripts in the demo.'], ['Connected system', 'The planned backend will authenticate credentials and manage access, persistence, and file storage. These protections must be tested before institutional use.'], ['Policy status', 'An official institutional privacy notice has not yet been provided. This page is informational and is not a substitute for an approved privacy policy.']]
  },
  terms: {
    title: 'Usage Information',
    lead: 'Guidelines for reviewing the frontend demonstration.',
    blocks: [['Prototype status', 'The demo shows navigation and interactive workflow previews. It is not an officially deployed publication system.'], ['Publishing restrictions', 'Published manuscripts are displayed as read-only. The backend must enforce this rule before production deployment.'], ['Institutional approval', 'An official user agreement and deployment guidelines should be supplied and approved by the responsible institution.']]
  }
};
