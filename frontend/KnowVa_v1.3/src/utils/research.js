// Shared helper functions for research ownership, review assignment, and readiness checks
export const sameEmail = (a, b) => Boolean(a && b) && String(a).toLowerCase() === String(b).toLowerCase();
// Returns true when a project is Published or Completed, locking it as read-only across the UI.
export const isFinalRecord = (p) => ['published', 'completed'].includes(String(p?.status || '').trim().toLowerCase()) || ['published', 'completed', 'publication recorded'].includes(String(p?.stage || '').trim().toLowerCase()) || ['published', 'completed'].includes(String(p?.publicationStatus || p?.publication_status || '').trim().toLowerCase());
// Checks whether the current user owns or is a linked author/co-author on a research project.
export const ownsResearch = (p, s) => Boolean(p && s) && (
  sameEmail(p.ownerEmail, s.email) ||
  (!p.ownerEmail && String(p.lead || '').toLowerCase() === String(s.name || '').replace(/^Dr\.\s*/, '').toLowerCase()) ||
  (p.authors || []).some(a => sameEmail(a.email, s.email) || (s.id != null && a.id != null && String(a.id) === String(s.id)))
);
// Checks whether a project is supervised by the signed-in faculty adviser (excluding their own research).
export const isStudentResearchForFaculty = (p, s) => Boolean(p && s) && (sameEmail(p.advisorEmail, s.email) || ((p.advisors || []).some(a => sameEmail(a.email, s.email)))) && !ownsResearch(p, s);
// Filters peer-review assignments belonging to the currently signed-in faculty reviewer.
export const assignedReviewsFor = (reviews, s) => reviews.filter(r => s?.role === 'faculty' && (sameEmail(r.reviewerEmail, s.email) || (!r.reviewerEmail && s?.demo)));
// Returns a blank research submission object used to initialize or reset the 5-step submission wizard.
export const defaultDraft = () => ({
  title: '',
  abstract: '',
  type: '',
  category: '',
  department: 'Computer Engineering',
  keywords: '',
  objectives: '',
  authors: [],
  files: [],
  sections: {},
  advisorEmail: ''
});
// Formats the current date in "Mon DD, YYYY" format for new demo records.
export const dateToday = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// Evaluates client-side completeness criteria (title, abstract, keywords, authors, manuscript sections, and supporting files) for validation preflight.
export function getReadiness(p) {
  let sections = p.sections || {};
  let check = [{
    label: 'Research title',
    detail: 'A descriptive research title is present.',
    ok: !!p.title?.trim()
  }, {
    label: 'Abstract',
    detail: 'A written abstract is provided.',
    ok: !!p.abstract?.trim()
  }, {
    label: 'Research keywords',
    detail: 'Keywords help catalog and index the submission.',
    ok: !!p.keywords?.trim()
  }, {
    label: 'Research authors',
    detail: 'At least one contributor is identified.',
    ok: (p.authors || []).length > 0
  }, {
    label: 'Manuscript content',
    detail: 'At least an introduction or methodology is written.',
    ok: !!(sections.Introduction?.trim() || sections.Methodology?.trim())
  }, {
    label: 'Supporting documents',
    detail: 'Concept paper or supporting file metadata is attached.',
    ok: (p.files || []).length > 0
  }];
  return {
    checks: check,
    ready: check.every(x => x.ok),
    completed: check.filter(x => x.ok).length,
    total: check.length
  };
}
