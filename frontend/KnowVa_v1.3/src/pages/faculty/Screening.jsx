// Initial concept-paper screening queue (/app/screening)
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { badge } from '../../components/ui/BadgesAndMetrics.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';

// Initial concept-paper screening queue (/app/screening) where coordinators approve submissions to Journal Record or return them for revision.
export default function Screening({ ctx }) {
  let nav = useNavigate(), items = ctx.projects.filter(p => ['Submitted', 'Screening'].includes(p.status) || p.stage === 'Initial Screening');

  return (
    <>
      <div className="page-intro">
        <div>
          <h1>Initial Screening</h1>
          <p>Verify research submissions and check application completeness.</p>
        </div>
      </div>

      <Panel title="Pending Screening Queue">
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>PROJECT</th>
                <th>RESEARCHER</th>
                <th>STAGE</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {
                items.map(p => <tr key={p.id}>
                  <td>
                    <a onClick={() => nav('/app/detail/' + p.id)}>{p.id}</a>
                    <strong>{p.title}</strong>
                  </td>
                  <td>{p.lead}</td>
                  <td>{p.stage}</td>
                  <td>{badge(p.status)}</td>
                  <td>
                    <div className="inline-actions">
                      <Button
                        variant="outline"
                        onClick={
                          () => ctx.patchProject(p.id, {
                            status: 'Revision Required',
                            stage: 'Concept Paper Revision',
                            resumeStage: 'Initial Screening'
                          })
                        }

                      >
                        Return
                      </Button>
                      <Button onClick={
                          () => ctx.patchProject(p.id, { status: 'Application Approved', stage: 'Journal Record' })
                        }>
                        Approve
                      </Button>
                    </div>
                  </td>
                </tr>)
              }

            </tbody>
          </table>
        </div>

        {
          !items.length && <div className="empty-state">No submissions awaiting screening.</div>
        }

      </Panel>
    </>
  )
}
