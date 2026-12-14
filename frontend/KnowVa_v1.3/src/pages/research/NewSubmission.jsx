// 5-step Concept Paper & Research Submission Wizard (/app/new)
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Check, CloudUpload, Edit3, FileText, Info, PenLine, Plus, Save, Send, ShieldCheck, Trash2, Upload, X
}

from 'lucide-react';
import AuthorLookup from '../../components/research/AuthorLookup.jsx';
import ValidationReadiness from '../../components/research/ValidationReadiness.jsx';
import Button from '../../components/ui/Button.jsx';
import InfoField from '../../components/ui/InfoField.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { HeaderActions } from '../../context/HeaderActionsContext.jsx';

// Five-step Concept Paper & Research Submission Wizard (/app/new) covering metadata, authors/adviser, manuscript upload/drafting, supporting files, and final review.
export default function NewSubmission({ ctx }) {
  const nav = useNavigate();
  const [d, setD] = [ctx.flowDraft, ctx.setFlowDraft];
  const [step, setStep] = useState(0), [errors, setErrors] = useState(''), [tempName, setTempName] = useState(''), [tempRole, setTempRole] = useState('Co-Author'), [editingAuthor, setEditingAuthor] = useState(-1), [saving, setSaving] = useState(false);

  const steps = ['Information', 'Authors', 'Manuscript', 'Documents', 'Review'];
  const [showValidator, setShowValidator] = useState(false), [manuscriptMode, setManuscriptMode] = useState('upload'), [manuscriptError, setManuscriptError] = useState(''), [localPreview, setLocalPreview] = useState(null);

  useEffect(() => () => { if (localPreview) URL.revokeObjectURL(localPreview) }, [localPreview]);

  // Validates PDF/DOCX file type and 20 MB size limit, creates a local PDF preview URL, and stores manuscript file metadata on the draft.
  const handleManuscriptFile = (file) => {
    if (!file) return;
    const ext = file.name.toLowerCase().split('.').pop();
    if (!['pdf', 'docx'].includes(ext)) {
      setManuscriptError('Only PDF and DOCX manuscripts are supported.');
      return
    }

    if (file.size > 20 * 1024 * 1024) {
      setManuscriptError('Please choose a file of 20 MB or smaller.');
      return
    }

    setManuscriptError('');
    setLocalPreview(ext === 'pdf' ? URL.createObjectURL(file) : null);
    upd('manuscriptFile', {
      name: file.name,
      size: file.size,
      type: ext,
      selectedAt: new Date().toISOString(),
      file
    })
  };

  // Updates a single field on the shared submission draft object.
  const upd = (field, v) => setD(x => ({ ...x, [field]: v }));

  // Validates required fields and attachments (when submitting) and creates the project as a Draft or Submitted record.
  const finish = async submit => {
    if (submit && (!d.title.trim() || !d.abstract.trim() || !d.type || !d.category || !d.department || !d.keywords.trim() || !d.objectives.trim() || (d.type === 'Other' && !d.customType?.trim()) || (d.category === 'Other' && !d.customCategory?.trim()))) {
      setStep(0);
      setErrors('Complete the title, abstract, type, category, department, keywords and objectives before submission.');
      return
    }

    if (submit && !(d.files || []).length) {
      setStep(3);
      setErrors('Upload your concept paper or supporting document before submitting.');
      return
    }

    try {
      setSaving(true);
      await ctx.createProject({
        ...d,
        type: d.type === 'Other' ? d.customType : d.type,
        category: d.category === 'Other' ? d.customCategory : d.category
      }, submit);
      nav('/app/research')
    } catch (e) {
      setErrors('Could not save the research: ' + e.message)
    } finally {
      setSaving(false)
    }
  };

  return (
    <>
      <div className="wizard-top">
        <h1>
          <button className="tiny-icon" onClick={() => nav('/app/research')}><ArrowLeft size={17} /></button>
          Create New Research Project
        </h1>
        <HeaderActions>
          <div className="inline-actions">
            <Button variant="outline" disabled={saving} onClick={() => finish(false)}>Save Draft</Button>
            <Button disabled={saving} onClick={() => finish(true)}>
              Submit Review
              <ArrowRight size={15} />
            </Button>
          </div>
        </HeaderActions>
      </div>
      <div className="wizard-steps">
        {
          steps.map((s, i) => <button
            key={s}
            onClick={() => { setStep(i); setErrors('') }}
            className={step === i ? 'current' : step > i ? 'complete' : ''}
          >
            <span>
              {
                step > i ? <Check size={14} /> : i + 1
              }

            </span>
            <small>{s.toUpperCase()}</small>
          </button>)
        }

      </div>
      <div className="wizard-card">
        <h2>
          {
            ['Research Information', 'Research Authors', 'Manuscript Development', 'Supporting Documents', 'Review & Submit'][step]
          }

        </h2>
        <p className="subhead">
          {
            ['Provide the primary details and metadata for your concept-paper submission.', 'Add internal researchers and external contributors.', 'Draft an initial manuscript outline. Final journal development happens after screening and authorship confirmation.', 'Attach research and concept paper documents.', 'Review the concept paper before routing it to initial screening.'][step]
          }

        </p>

        {
          step === 2 && <div className="validator-entry">
            <div className="validator-entry-icon"><ShieldCheck size={24} /></div>
            <div>
              <strong>AI & Similarity Validator</strong>
              <p>
                Check whether your draft is ready for later validation. Actual AI detection and source matching require the research validation service.
              </p>
            </div>
            <Button variant="outline" onClick={() => setShowValidator(true)}>
              Open Validator
              <ArrowRight size={16} />
            </Button>
          </div>
        }

        {
          errors && <div className="form-error">{errors}</div>
        }

        {
          // Step 1: Basic research metadata form (title, abstract with word count, type, category, department, keywords, objectives).
          step === 0 ? <div className="wizard-fields">
            <label>Research Title *</label>
            <input
              value={d.title}
              onChange={e => upd('title', e.target.value)}
              placeholder="Enter the full title of your research"
            />
            <label>Abstract *</label>
            <textarea
              rows={6}
              value={d.abstract}
              onChange={e => upd('abstract', e.target.value)}
              placeholder="A concise summary of the research project..."
            />
            <small className="word-counter">
              {d.abstract.trim() ? d.abstract.trim().split(/\s+/).length : 0}
              / 300 words
            </small>
            <div className="two-fields">
              <div>
                <label>Research Type *</label>
                <select value={d.type} onChange={e => upd('type', e.target.value)}>
                  <option value="">Select Type</option>
                  {
                    ['Applied Research', 'Basic Research', 'Experimental Research', 'Developmental Research', 'Descriptive Research'].sort().map(x => <option key={x}>{x}</option>)
                  }

                  <option value="Other">Other (Please specify)</option>
                </select>

                {
                  d.type === 'Other' && <input
                    className="custom-field"
                    aria-label="Specify research type"
                    placeholder="Please specify the research type"
                    value={d.customType || ''}
                    onChange={e => upd('customType', e.target.value)}
                  />
                }

              </div>
              <div>
                <label>Research Category *</label>
                <select value={d.category} onChange={e => upd('category', e.target.value)}>
                  <option value="" disabled>Select Category</option>
                  {
                    ['Engineering & Technology', 'Information Technology', 'Health Sciences', 'Agriculture', 'Social Sciences', 'Business & Technology', 'Cybersecurity'].sort((a, b) => a.localeCompare(b)).map(x => <option key={x}>{x}</option>)
                  }

                  <option value="Other">Other (Please specify)</option>
                </select>

                {
                  d.category === 'Other' && <input
                    className="custom-field"
                    aria-label="Specify research category"
                    placeholder="Please specify the research category"
                    value={d.customCategory || ''}
                    onChange={e => upd('customCategory', e.target.value)}
                  />
                }

              </div>
            </div>
            <div className="two-fields">
              <div>
                <label>Department *</label>
                <select value={d.department} onChange={e => upd('department', e.target.value)}>
                  {
                    ['Computer Engineering', 'Information Technology', 'Electrical Engineering', 'Health Sciences', 'Other'].map(x => <option>{x}</option>)
                  }

                </select>
              </div>
              <div>
                <label>Keywords *</label>
                <input
                  placeholder="e.g. AI, IoT, Energy Management"
                  value={d.keywords}
                  onChange={e => upd('keywords', e.target.value)}
                />
                <small>Separate with commas</small>
              </div>
            </div>
            <label>Objectives *</label>
            <textarea
              rows={4}
              value={d.objectives}
              onChange={e => upd('objectives', e.target.value)}
              placeholder="List the primary and secondary objectives of your research..."
            />
          // Step 2: Co-author lookup/invitation and optional faculty adviser assignment.
          </div> : step === 1 ? <>
            <div className="author-list">
              {
                (d.authors || []).map((a, i) => <div className="author-row" key={i}>
                  <span className="avatar sm">{a.name[0]}</span>
                  <div><b>{a.name}</b> <small>{a.role} • {a.type}</small></div>
                  <div className="author-actions">
                    <button
                      className="tiny-icon"
                      aria-label={'Edit author ' + a.name}
                      title="Edit author"
                      onClick={() => { setEditingAuthor(i); setTempName(a.name); setTempRole(a.role); setStep(1) }}
                    >
                      <Edit3 size={15} />
                    </button>
                    <button
                      className="tiny-icon"
                      aria-label={'Remove author ' + a.name}
                      title="Remove author"
                      onClick={
                        () => {
                          upd('authors', d.authors.filter((_, j) => i !== j));
                          if (editingAuthor === i) {
                            setEditingAuthor(-1);
                            setTempName('')
                          }
                        }
                      }

                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>)
              }

            </div>

            {
              ctx.session.role === 'student' && <div className="advisor-selector">
                <label htmlFor="faculty-adviser-select">Faculty adviser (optional)</label>
                <select
                  id="faculty-adviser-select"
                  value={d.advisorEmail || ''}
                  onChange={e => upd('advisorEmail', e.target.value)}
                >
                  <option value="">Select a faculty adviser</option>
                  {
                    ctx.users.filter(u => u.role === 'faculty' && u.active).map(u => <option key={u.email} value={u.email}>{u.name} · {u.department}</option>)
                  }

                </select>
                <small>
                  Research will appear in this faculty member's Student Research workspace once assigned.
                </small>
              </div>
            }

            <AuthorLookup
              ctx={ctx}
              currentAuthors={d.authors || []}
              onLink={author => upd('authors', [...(d.authors || []), author])}
              onInvite={author => upd('authors', [...(d.authors || []), author])}
            />
            <div className="two-fields">
              <div>
                <label>Author Name</label>
                <input
                  value={tempName}
                  onChange={e => setTempName(e.target.value)}
                  placeholder="Full author name"
                />
              </div>
              <div>
                <label>Contribution Role</label>
                <select value={tempRole} onChange={e => setTempRole(e.target.value)}>
                  {
                    ['Lead Author', 'Co-Author', 'Advisor', 'Hardware Lead', 'Frontend Dev', 'Corresponding Author'].map(x => <option>{x}</option>)
                  }

                </select>
              </div>
            </div>
            <div className="inline-actions">
              <Button onClick={
                  () => {
                    if (!tempName.trim()) return;
                    if (editingAuthor >= 0) {
                      upd('authors', (d.authors || []).map((a, i) => i === editingAuthor ? { ...a, name: tempName, role: tempRole } : a))
                    } else {
                      upd('authors', [...(d.authors || []), { name: tempName, role: tempRole, type: 'Internal' }])
                    }

                    setTempName('');
                    setEditingAuthor(-1)
                  }

                }>
                {
                  editingAuthor >= 0 ? <Save size={16} /> : <Plus size={16} />
                }

                {editingAuthor >= 0 ? 'Save Author' : 'Add Author'}
              </Button>
              {
                editingAuthor >= 0 && <Button variant="outline" onClick={() => { setEditingAuthor(-1); setTempName('') }}>
                  Cancel Edit
                </Button>
              }

            </div>
          // Step 3: Manuscript upload (PDF/DOCX) or section-by-section online drafting, plus readiness validator modal.
          </> : step === 2 ? <div className="wizard-fields">
            <div className="manuscript-method-heading">
              <div>
                <b>Choose how to provide your manuscript</b>
                <p>Upload your finished manuscript, or write sections directly in KnowVa.</p>
              </div>
              <div className="segmented">
                <button
                  type="button"
                  className={manuscriptMode === 'upload' ? 'active' : ''}
                  onClick={() => setManuscriptMode('upload')}
                >
                  <Upload size={14} />
                  Upload PDF/DOCX
                </button>
                <button
                  type="button"
                  className={manuscriptMode === 'manual' ? 'active' : ''}
                  onClick={() => setManuscriptMode('manual')}
                >
                  <PenLine size={14} />
                  Write Online
                </button>
              </div>
            </div>

            {
              manuscriptMode === 'upload' ? <>
                <div
                  className="upload-zone manuscript-drop"
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => { e.preventDefault(); handleManuscriptFile(e.dataTransfer.files?.[0]) }}
                >
                  <CloudUpload size={34} />
                  <h3>Upload Manuscript File</h3>
                  <p>Drag and drop a PDF or DOCX, up to 20 MB</p>
                  <label className="btn primary file-picker">
                    Choose PDF/DOCX
                    <input
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={e => { handleManuscriptFile(e.target.files?.[0]); e.target.value = '' }}
                    />
                  </label>
                </div>

                {
                  manuscriptError && <div className="form-error" role="alert">{manuscriptError}</div>
                }

                {
                  d.manuscriptFile && <div className="manuscript-selected">
                    <FileText size={21} />
                    <div>
                      <b>{d.manuscriptFile.name}</b>
                      <small>
                        {Math.round(d.manuscriptFile.size / 1024)}
                        KB •
                        {d.manuscriptFile.type.toUpperCase()}
                        • Demo selection only
                      </small>
                    </div>

                    {
                      localPreview && <a href={localPreview} target="_blank" rel="noreferrer">Preview PDF</a>
                    }

                    <button
                      type="button"
                      className="tiny-icon"
                      aria-label="Remove manuscript"
                      onClick={() => { upd('manuscriptFile', null); setLocalPreview(null) }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                }

                <div className="notice-inline">
                  <Info size={16} />
                  Your file name and size are saved in this frontend demo. The file's contents are not uploaded or preserved after refresh until the backend is connected.
                </div>
              </> : <>
                {
                  ['Overview', 'Introduction', 'Methodology', 'Results', 'Discussion', 'Conclusion', 'References'].map(s => <div key={s}>
                    <label>{s}</label>
                    <textarea
                      rows={3}
                      value={d.sections?.[s] || ''}
                      onChange={e => upd('sections', { ...d.sections, [s]: e.target.value })}
                      placeholder={`Draft your ${s.toLowerCase()}...`}
                    />
                  </div>)
                }

              </>
            }

          // Step 4: Supporting research documents drag-and-drop attachment list.
          </div> : step === 3 ? <>
            <div
              className="upload-zone"
              onDragOver={e => e.preventDefault()}
              onDrop={
                e => {
                  e.preventDefault();
                  upd('files', [...(d.files || []), ...Array.from(e.dataTransfer.files).map(f => ({ name: f.name, size: f.size, file: f }))])
                }
              }

            >
              <CloudUpload size={34} />
              <h3>Drag and drop your research files here</h3>
              <p>PDF, DOCX, XLSX and other supporting documents</p>
              <label className="btn primary file-picker">
                Browse Files
                <input
                  type="file"
                  multiple
                  accept=".pdf,.docx,.xlsx,.doc,.xls,.txt"
                  onChange={
                    e => {
                      upd('files', [...(d.files || []), ...Array.from(e.target.files || []).map(f => ({ name: f.name, size: f.size, file: f }))]);
                      e.target.value = ''
                    }
                  }

                />
              </label>
            </div>
            <div className="document-list">
              {
                (d.files || []).map((f, i) => <div key={i} className="document-item">
                  <FileText size={20} />
                  <b>{f.name}</b>
                  <span>{Math.round((f.size || 0) / 1024)} KB</span>
                  <button onClick={() => upd('files', d.files.filter((_, j) => i !== j))}>
                    <X size={15} />
                  </button>
                </div>)
              }

            </div>
            <p className="notice-inline">
              <Info size={16} />
              This frontend stores document names and sizes only. Uploading, extracting, and saving file contents requires the backend.
            </p>
          {/* Step 5: Read-only summary review of all entered metadata, authors, and files prior to submission. */}
          </> : <div className="review-summary">
            <InfoField label="RESEARCH TITLE" value={d.title} />
            <InfoField label="ABSTRACT" value={d.abstract} />
            <InfoField label="RESEARCH TYPE" value={d.type === 'Other' ? d.customType : d.type} />
            <InfoField label="CATEGORY" value={d.category === 'Other' ? d.customCategory : d.category} />
            <InfoField label="DEPARTMENT" value={d.department} />
            <InfoField label="KEYWORDS" value={d.keywords} />
            <InfoField
              label="AUTHORS"
              value={
                (d.authors || []).map(a => a.name + (a.linkStatus === 'Pending invitation' ? ' (invitation pending)' : '')).join(', ')
              }

            />
            <InfoField
              label="MANUSCRIPT FILE"
              value={d.manuscriptFile?.name || 'Manual editing / not uploaded yet'}
            />
            <InfoField label="DOCUMENTS" value={(d.files || []).map(f => f.name).join(', ')} />
            <div className="notice-inline">
              <Info size={16} />
              Submitting will create a demo record in Initial Screening.
            </div>
          </div>
        }

        {
          showValidator && <Modal title="AI & Similarity Validator" onClose={() => setShowValidator(false)}>
            <ValidationReadiness project={d} draftMode />
            <Button className="wide" onClick={() => setShowValidator(false)}>Back to Manuscript</Button>
          </Modal>
        }

        <div className="wizard-actions">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Previous</Button>
          {
            step < 4 ? <Button onClick={
                () => {
                  if (step === 0 && (!d.title.trim() || !d.abstract.trim())) {
                    setErrors('Research title and abstract are required.');
                    return
                  }

                  setErrors('');
                  setStep(s => s + 1)
                }

              }>
              Save & Continue
              <ArrowRight size={15} />
            </Button> : <Button disabled={saving} onClick={() => finish(true)}>Submit Research <Send size={15} /></Button>
          }

        </div>
      </div>
    </>
  )
}
