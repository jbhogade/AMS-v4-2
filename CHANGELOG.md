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

## 2026-12-11 16:27:22 Asia/Kolkata — Employee Master field rebuild
- Rebuilt Employees as a focused Employee Master using the ten requested fields and field labels.
- Made Employee ID (Legacy), Employee Name, Department, Designation, and Status required; new records default to Active. Employee ID remains user-entered and editable; manager name and manager ID are independent optional fields.
- Replaced asset workflow metrics and dialogs with Employee Master counts, profile, add/edit form, and full-field directory view.
- Updated browser-local record migration, search, sorting, filters, and CSV/Excel import/export templates to use the new field structure.
- Simplified Django preview data to fictional employee records only. No database or SQL Server connection was added; existing portal themes and styling remain.
- Updated SETUP.md and CLAUDE.md to reflect the current Employee Master fields and run instructions.

## 2026-12-11 16:35:52 Asia/Kolkata — Employee form sections
- Grouped Add/Edit Employee inputs into Identity, Work Details, and Contact sections.
- Kept required markers on Employee ID (Legacy), Employee Name, Department, Designation, and Status; Contact and Email remain optional.
- Placed Status below the three sections and retained Active as its default for new records.
- Added section styling that uses the existing portal colors, panels, and theme variables.
- Updated SETUP.md and CLAUDE.md with the new form layout.

## 2026-12-11 16:51:43 Asia/Kolkata — Default new employee status
- Removed the Status selector from the Add Employee form.
- New employee records are assigned Active status in browser logic automatically.
- Kept Status available on Edit so an existing employee's status can still be maintained.
- Made Status optional in CSV/Excel imports; a blank or missing value defaults to Active.
- Updated SETUP.md and CLAUDE.md to describe the new Add/Edit and import behavior.

## 2026-12-11 16:53:54 Asia/Kolkata — Removed table column filter row
- Removed the secondary per-column filter row and its helper message beneath the Employee Master table headers.
- Retained the primary search, site filter, and status filter above the table.
- Removed the obsolete per-column filtering logic while preserving sorting and clear-filters behavior.


## 2026-12-12 10:20:59 Asia/Kolkata — Compact Employee form and inline lookups
- Reduced Add/Edit Employee modal width constraints, padding, section spacing, label gaps, and input height so more form content fits in one viewport.
- Added inline plus buttons beside Department and Designation to create/select lookup values without leaving the form.
- Saved quick-added lookup choices to browser localStorage and included values entered during employee save or import in the available lookup list.
- Kept the existing dark/glass theme variables and no-database preview behavior.
- Updated SETUP.md and CLAUDE.md with the compact layout and quick lookup usage.

## 2026-12-12 15:10 Asia/Kolkata — Site inline quick-add
- Added a plus button beside Site / Location, matching Department and Designation.
- Quick-added sites persist in browser-local preview storage and appear as suggestions for later entries.
- Replaced prompt-based lookup entry with compact inline Add / Cancel controls for browser compatibility.
- No database connection was added.

## 2026-12-12 10:33 Asia/Kolkata — Lookup short names
- Updated inline Department, Designation, and Site / Location quick-add editors to ask for a full name and a short name.
- Short names are required and validated as 2–5 alphanumeric characters, converted to uppercase, and kept unique within each lookup category.
- Quick-add names and short names remain browser-local preview data; no database connection was added.

## 2026-12-12 10:34 Asia/Kolkata — Wider Employee quick-add frame
- Increased the Employee Add/Edit dialog maximum width to 960px so the full-name and short-name lookup fields fit more comfortably.
- Kept the dialog responsive with viewport-based sizing on smaller screens.

## 2026-12-12 10:39 Asia/Kolkata — Employee form layout refinement
- Corrected nested label markup in the inline lookup editors, which was disrupting field alignment and label rendering.
- Rebalanced the Employee dialog to 880px maximum width and gave lookup editors a full-width row within their field.
- Added consistent required-label alignment and responsive sizing for narrower screens.

## 2026-12-12 10:42 Asia/Kolkata — Frozen Employee table columns
- Froze Employee ID (Legacy) and Employee Name on the left side of the Employee Master table.
- Froze the Actions column on the right side so row controls remain visible during horizontal scrolling.
- Added opaque theme-aware cell backgrounds and separator shadows to keep scrolling values legible beneath pinned columns.

## 2026-12-12 10:42 Asia/Kolkata — Frozen columns across record tables
- Applied pinned first and second columns to both Employee Master and Dashboard Inventory snapshot tables.
- Kept the final Actions column pinned on Employee Master, where row actions are present.
- The Dashboard snapshot has no Actions column, so only its first two identifying columns are pinned.

## 2026-12-12 10:55 Asia/Kolkata — Header theme and employee bulk actions
- Moved the seven-theme selector into the shared top header beside the sample user badge.
- Grouped Employee Template, Import, Export, and Add Employee controls together in the page heading.
- Added CSV, legacy Excel .xls, and modern Excel .xlsx templates and exports; Excel templates include a Read Me worksheet with field guidance.
- Enabled import of CSV, .xls, .xlsx, .xlsm, and .xlsb files through the locally bundled SheetJS library.
- Documented required Employee Master columns, optional columns, Active default behavior, and browser-only storage in the template guide.

## 2026-12-12 12:48 Asia/Kolkata — Required field markers in templates
- Marked Employee ID (Legacy), Employee Name, Department, and Designation with an asterisk in CSV, .xls, and .xlsx template headings.
- Added a guide note explaining that marked columns are required and should be completed first.
- Kept import heading matching compatible with the asterisk markers.

## 2026-12-12 14:47 Asia/Kolkata — Reporting manager selection and import resolution
- Replaced free-text reporting manager entry with an alphabetically sorted, searchable dropdown.
- Selecting a manager now fills both the manager name and Manager Id in the employee record.
- Changed bulk import to upsert the full batch first, then resolve manager references by ID and name, independent of row order.
- Kept unresolved manager references so later manager imports can complete the relationship in browser-local preview data.
- No database connection added.

- Added common legacy import heading aliases and ID fallback matching from legacy Reports To values; ambiguous manager names remain unresolved rather than linking to the wrong employee.


## 2026-12-12 14:55 Asia/Kolkata — Embedded manager dropdown search
- Removed the separate manager search control from the form layout.
- Added a single manager dropdown whose expanded menu contains the search box and alphabetized manager options.
- Preserved automatic manager name and ID filling, keyboard dismissal, and outside-click closing.

## 2026-12-12 15:28 Asia/Kolkata — Sort employee records by ID after updates
- After Add Employee saves or a bulk import completes, the table sorts by Employee ID in ascending order.
- The sort uses locale-aware numeric comparison so suffixed or numbered IDs stay in natural order.

## 2026-12-12 16:00 Asia/Kolkata — Default Employee ID sort
- Set Employee ID ascending as the default Employee Master directory sort on initial load and refresh.
- Kept reporting-manager dropdown choices independently sorted by employee name ascending.

## 2026-12-12 16:42 Asia/Kolkata — Employee row Actions dropdown and lifecycle forms
- Replaced separate View and Edit row controls with a single Actions dropdown.
- Added status-based Asset Record (Asset Issue Form), Exit, and Exit Report (Asset Handover Form) options.
- Added browser-local asset issue entries, an exit confirmation form, and a handover report backed by an exit-time asset snapshot.
- Inspected `jbhogade/AMS-Test` employee action menu logic and followed its Active employee issue-report and Exited employee handover-report gating.
- Updated SETUP.md and CLAUDE.md with the action lifecycle and localStorage-only boundaries; no database connection added.

## 2026-12-12 16:55 Asia/Kolkata — Employee table scrolling and Actions menu visibility
- Limited the Employee Master table viewport to five visible records, sized to rendered row heights, with an inner vertical scrollbar for the remaining records.
- Kept table headings sticky while scrolling.
- Moved the open Actions menu to the document layer to avoid clipping from the table's overflow and sticky-column stacking context; restored it to its row when closed.
- Updated setup notes and the static asset cache version.

## 2026-12-12 17:00 Asia/Kolkata — Compact Employee Actions dropdown
- Reduced the Actions dropdown width to 210px, tightened option padding and spacing, and reduced the shadow radius.
- Kept long menu labels readable by allowing them to wrap within the narrower menu.
- Bumped the employee stylesheet and script cache version.

## 2026-12-12 17:07 Asia/Kolkata — Employee Own and Team assignment counts
- Added Own and Team count-only columns after Email and before Status.
- Own counts browser-local Asset Record entries for the employee; Team aggregates entries for direct and nested reports linked by Manager Id or an unambiguous manager name.
- Empty counts display as 0. Mobile, SIM, and other assignment categories are reserved for future workflows.
- Kept these derived counts out of employee import/export columns and updated the project and setup notes.

## 2026-12-12 17:11 Asia/Kolkata — Rename Employee Asset Issue action
- Renamed the employee action to **Asset Report (Asset Issue Form)** and adjusted the dialog title and save button wording.
- Renamed the related dialog identifiers while preserving the existing `assetRecords` browser storage key and saved preview data.
- Updated current setup and project instructions; no database connection added.

## 2026-12-12 17:18 Asia/Kolkata — Employee Profile View assignment summary
- Reworked the View dialog to show the employee profile header, identity/work/contact details, and status.
- Added Own and Team category counts for Assets, Mobile, SIM Card, and Other; only asset issue records currently have preview data.
- Added own asset and team asset detail lists with available ID, category, issue date, accessories, notes, and team member name.
- Kept unavailable assignment categories at zero with a note that their workflows will be added later; updated setup/project notes and asset cache version.

