// Research lifecycle stages & manuscript section order
import { isFinalRecord } from '../utils/research.js';

// Ordered 10-step research publication lifecycle stages used by the workflow progress tracker.
export const workflowStages = [['Submitted', 'Concept paper submitted'], ['Initial Screening', 'Initial screening'], ['Journal Record', 'Journal record creation'], ['Authorship Review', 'Authorship verification'], ['Manuscript Development', 'Journal manuscript development'], ['Validation Pending', 'AI & similarity validation'], ['Under Review', 'Peer review'], ['Conference Preparation', 'Conference preparation'], ['Submitted to Conference', 'Conference submission'], ['Published', 'Publication record']];

// Computes the current 0-based lifecycle stage index from a project’s status, stage, and resumeStage.
export const workflowIndex = (p) => {
  if (isFinalRecord(p)) return 9;
  if (p.status === 'Revision Required') return p.resumeStage === 'Initial Screening' ? 1 : 5;
  if (p.stage === 'Submitted to Conference') return 8;
  if (p.stage === 'Conference Preparation' || p.status === 'Approved') return 7;
  if (p.status === 'Under Review' || p.stage === 'Manuscript Review') return 6;
  if (p.stage === 'Validation Pending' || p.stage === 'Validation') return 5;
  if (p.stage === 'Manuscript Development') return 4;
  if (p.stage === 'Authorship Review') return 3;
  if (p.stage === 'Journal Record' || p.status === 'Application Approved') return 2;
  if (p.stage === 'Initial Screening' || p.stage === 'Screening' || p.status === 'Submitted') return 1;
  return 0
};

// Standard ordered section tabs available in the manuscript editor and peer-review reader.
export const secNames = ['Overview', 'Title', 'Abstract', 'Keywords', 'Introduction', 'Methodology', 'Results', 'Discussion', 'Conclusion', 'References', 'Supporting Docs'];
