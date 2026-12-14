// Section-by-section manuscript editor (/app/editor/:id)
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bold, BookOpen, Check, CheckCircle, ChevronRight, Clock, Italic, Lock, ShieldCheck, Underline } from 'lucide-react';
import AttachedFilesList from '../../components/research/AttachedFilesList.jsx';
import Button from '../../components/ui/Button.jsx';
import { secNames } from '../../constants/workflow.js';
import { isFinalRecord } from '../../utils/research.js';

// Section-by-section manuscript editor (/app/editor/:id) with completion progress meter, live preview toggle, and read-only lock for published records.
export default function Editor({ ctx }) {
  const nav = useNavigate(), id = useLocation().pathname.split('/').pop(), p = ctx.projects.find(x => String(x.id) === String(id));
  const [section, setSection] = useState('Methodology'), [preview, setPreview] = useState(false), [content, setContent] = useState(() => p?.sections || {}), [saved, setSaved] = useState('Not saved');

  useEffect(() => {
    setContent(p?.sections || {})
  }, [id, p]);

  if (!p) return <div>Manuscript not found.</div>;

  // Persists edited manuscript sections to the project record and updates the last-saved timestamp.
  function save() {
    if (isFinalRecord(p)) {
      ctx.setToast('Published manuscripts are read-only.');
      return;
    }

    ctx.patchProject(id, { sections: content });
    setSaved('Saved at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))
  };

  const readonly = isFinalRecord(p);
  const index = secNames.indexOf(section);
  const completion = Math.round(100 * secNames.filter(s => (content[s] || '').trim().length > 0).length / secNames.length);

  return (
    <div className="editor-layout">
      <aside className="editor-nav">
        <h3><BookOpen size={16} /> MANUSCRIPT</h3>
        <div className="editor-completion">
          <b>Completion <span>{completion}%</span></b>
          <div className="meter"><i style={{ width: completion + '%' }} /></div>
        </div>

        {
          secNames.map((s, i) => <button key={s} onClick={() => setSection(s)} className={s === section ? 'active' : ''}>
            <span>{s}</span>
            {
              content[s]?.trim() && <CheckCircle size={13} />
            }

          </button>)
        }

      </aside>
      <div className="editor-main">
        <div className="editor-toolbar">
          <div>
            <b>
              {section}
              {
                readonly && <span className="readonly-tag"><Lock size={12} /> Read only</span>
              }

            </b>
            <small>SECTION{index + 1} OF 11</small>
          </div>
          <div className="inline-actions">
            <button
              disabled={readonly}
              className="tiny-icon"
              title="Bold formatting requires rich text integration"
            >
              <Bold size={16} />
            </button>
            <button
              disabled={readonly}
              className="tiny-icon"
              title="Italic formatting requires rich text integration"
            >
              <Italic size={16} />
            </button>
            <button
              disabled={readonly}
              className="tiny-icon"
              title="Underline formatting requires rich text integration"
            >
              <Underline size={16} />
            </button>
            <Button variant="outline" onClick={() => setPreview(x => !x)}>
              {preview ? 'Edit' : 'Preview'}
            </Button>

            {
              !readonly && <Button onClick={save}>Save Draft</Button>
            }

          </div>
        </div>
        <div className="paper-area">
          <div className="paper">
            <h2>{index + 1}. {section}</h2>
            {
              preview ? <div className="paper-preview">
                {content[section] || 'No content entered for this section yet.'}
              </div> : <textarea
                readOnly={readonly}
                aria-label={readonly ? 'Published manuscript section (read-only)' : 'Manuscript section'}
                value={content[section] || ''}
                onChange={e => { if (!readonly) setContent(c => ({ ...c, [section]: e.target.value })) }}
                placeholder={`Start writing your ${section.toLowerCase()} here...`}
              />
            }
            {(section === 'References' || section === 'Supporting Docs') && (() => {
              const isRef = section === 'References';
              // Step 3 manuscript uploads appear only under References; Step 4 (and legacy uncategorized) uploads appear only under Supporting Docs.
              const sectionFiles = (p.files || []).filter(f =>
                isRef ? f?.category === 'manuscript' : f?.category !== 'manuscript'
              );
              return (
                <div style={{ marginTop: 18 }}>
                  <strong style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>
                    {isRef ? 'Manuscript File (Step 3)' : 'Supporting Documents (Step 4)'}
                  </strong>
                  <AttachedFilesList
                    files={sectionFiles}
                    emptyMessage={isRef ? 'No manuscript file uploaded in Step 3 yet.' : 'No supporting documents uploaded in Step 4 yet.'}
                  />
                </div>
              );
            })()}

          </div>
        </div>
        <div className="editor-footer">
          <span>
            {readonly ? 'Final published manuscript · view only' : saved}
          </span>
          <div className="inline-actions">
            <Button variant="outline" disabled={index === 0} onClick={() => setSection(secNames[index - 1])}>
              Previous Section
            </Button>

            {
              !readonly && <Button onClick={() => { save(); if (index < 10) setSection(secNames[index + 1]) }}>
                Save & Continue
                <ChevronRight size={16} />
              </Button>
            }

          </div>
        </div>
      </div>

      <aside className="editor-checklist">
        <h3>Manuscript Checklist</h3>
        {
          [['Research Title', !!p.title, 'Must be concise and descriptive.'], ['Abstract', !!p.abstract, 'Maximum of 300 words.'], ['Authors', (p.authors || []).length > 0, 'Lead and co-authors added.'], ['Methodology', !!content.Methodology?.trim(), 'Define hardware and software specs.'], ['References', !!content.References?.trim(), 'IEEE or APA format required.']].map(([name, ok, text]) => <div className="checklist-row" key={name}>
            <span className={ok ? 'ok' : 'pending'}>
              {
                ok ? <Check size={13} /> : <Clock size={13} />
              }

            </span>
            <div><b>{name}</b> <small>{text}</small></div>
          </div>)
        }

        <div className="editor-tip">
          <h4>Editor Tip</h4>
          <p>Ensure technical terms are clearly defined before moving through your manuscript sections.</p>
        </div>
        <div className="editor-validation-actions">
          <Button
            variant="outline"
            className="wide"
            onClick={() => nav('/app/validation?project=' + encodeURIComponent(id))}
          >
            <ShieldCheck size={15} />
            AI & Similarity Validator
          </Button>

          {
            !readonly && <Button
              variant="danger"
              className="wide"
              disabled={
                !['Manuscript Development', 'Manuscript Revision', 'Validation Pending'].includes(p.stage)
              }

              onClick={
                () => {
                  save();
                  ctx.patchProject(id, { status: 'Validation Pending', stage: 'Validation Pending' });
                  nav('/app/validation?project=' + encodeURIComponent(id))
                }
              }

            >
              {
                p.stage === 'Validation Pending' ? 'Open Validation Desk' : 'Submit Manuscript for Validation'
              }

            </Button>
          }

        </div>

        {
          readonly && <div className="readonly-notice">
            <Lock size={15} />
            The manuscript is finalized and can be viewed or exported, but not edited.
          </div>
        }

        <p className="editor-stage-note">
          {
            ['Manuscript Development', 'Manuscript Revision', 'Validation Pending'].includes(p.stage) ? 'Final validation follows authorship confirmation and journal manuscript preparation.' : 'The final validation step unlocks when the application is screened and authorship is confirmed. You can still save your draft.'
          }

        </p>
      </aside>
    </div>
  )
}
