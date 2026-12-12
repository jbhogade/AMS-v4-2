# Change Record

## 2026-12-08 13:20:13 Asia/Kolkata
- Created the Django project package and dashboard app.
- Added report-only dashboard with sample metrics, inventory, category overview, and activity.
- Added glass panels, responsive layout, and seven selectable themes.
- Configured Django dummy database backend; no models, migrations, SQL Server, or .NET API.
- Added SETUP.md and CLAUDE.md for requirements, run steps, decisions, and project status.
- Corrected the dashboard date label to Tuesday, 08 December 2026; finalized this entry at 13:20:13 Asia/Kolkata.



## 2026-12-08 15:21:52 Asia/Kolkata — LAN preview host
- Added 192.168.0.9 to Django ALLOWED_HOSTS to resolve DisallowedHost when opening the portal over the LAN.
- Expanded SETUP.md with the network-bound runserver command, address guidance, and trusted-LAN limitation.
- Updated CLAUDE.md with the LAN preview decision.

## 2026-12-08 16:18:03 Asia/Kolkata — Employees page
- Inspected public jbhogade/AMS-Test structure and the Employee Master field/workflow patterns.
- Added a separate Django Employees app with sample directory records, summary cards, search, site/status filters, profile view, add/edit, and CSV export.
- Kept all employee records database-free; browser edits use local storage only.
- Extracted the shared portal shell and updated the dashboard to use it.
- Documented the Employees preview URL and current project status.


## 2026-12-08 16:24:28 Asia/Kolkata — Employees navigation and readability
- Added Employees to the shared portal sidebar with current-page highlighting.
- Increased employee table headings, values, status tags, and controls for readability while retaining horizontal scroll at smaller widths.
- Updated setup and project notes.


## 2026-12-08 16:29:10 Asia/Kolkata — Portal typography
- Increased body, navigation, dashboard card, chart, and table text sizes.
- Increased Employees form, controls, profile, and record text sizes.
- Enabled wrapping for long table values while preserving narrow-screen scrolling.
- Updated setup and project status notes.

## 2026-12-08 16:45:26 Asia/Kolkata — Employees workflow expansion
- Reviewed Employee Master behavior in public jbhogade/AMS-Test and ported Django-side page workflows without its appearance or themes.
- Expanded browser-only employee directory, manager maintenance, filters and sorting, profile/holdings, assignment and reassignment, asset/accessory exit handover, facilities checklist, reactivation, and printable reports.
- Added CSV and Excel import/export templates, row validation results, department/designation lookup growth, and bundled SheetJS static support.
- Added fictional employee and asset preview records. Employee and inventory changes remain in browser localStorage; no database or API calls were introduced.
- Updated SETUP.md and CLAUDE.md with employee workflow coverage and run guidance. Existing portal themes and readable styling are retained.


## 2026-12-12 13:25 Asia/Kolkata — Employee Master GitHub update
- Moved the seven-theme selector to the shared top bar and grouped Template, Import, Export, and Add Employee actions in the Employees heading.
- Updated the Employee Master form fields and sections, with Active as the add default and edit-only status selection.
- Added inline Department, Designation, and Site quick-add forms with 2–5 character short-name validation.
- Added CSV, .xls, and .xlsx templates and exports; Excel templates include field guidance and all templates mark required headings with an asterisk.
- Expanded import support to .csv, .xls, .xlsx, .xlsm, and .xlsb, while retaining assignment and handover workflows.
- Pinned Employee ID, Employee Name, and Actions during horizontal table scrolling; pinned identifying columns on the Dashboard snapshot.
- No database connection added.
