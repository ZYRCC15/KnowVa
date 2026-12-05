# KnowVa v1.9 QA Handoff

## Scope

Remove oversized statistic/summary KPI cards from all Admin pages **except Reports & Analytics**, without deleting functional content.

| Case | Role and route | Expected result |
|---|---|---|
| V19-01 | Admin > Dashboard | No four large KPI cards; charts and audit trail visible |
| V19-02 | Admin > User Management | No Total Users / Students / Faculty / Admins cards; data table and actions visible |
| V19-03 | Admin > Database Health | No Local Records / Active Users / API Connectivity cards; system connectivity information visible |
| V19-04 | Admin > Reports & Analytics | KPI metric values and all analytics charts retained |
| V19-05 | Admin > All other modules | Search, filters, tables, settings, screening and reviewer actions still usable; no unnecessary KPI cards |
| V19-06 | Student / Faculty | Dashboards and workflows unchanged |
| V19-07 | Published / Completed research | Manuscript editing remains restricted |
| V19-08 | DEMO vs FINAL | Demo contains browser-only sample records; Final uses server-connected authentication/data requests |

## Run

```powershell
npm install
npm run qa:v19
npm run build
npm run dev
```

Source-level checks are not proof of browser-level acceptance. Retest both desktop and narrower screen widths, then sign off.
