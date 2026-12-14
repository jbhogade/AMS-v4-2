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

## 2026-12-13 09:35 Asia/Kolkata — Employee downloads and scoped Asset Issue printing
- Added a **Download Report** button to Employee View. It downloads a self-contained HTML report with employee details, Own/Team category counts, and current browser-local asset entries.
- Changed **Asset Report (Asset Issue Form)** to ask whether to print Direct Assigned, Team Assigned, or Direct and Team Both Assigned.
- Added a new-tab A4 print form with assignment-specific asset sections, Mobile/SIM/Other empty states, notes, acknowledgements, and signature lines, following the supplied PDF examples.
- Kept the preview data browser-local and made the existing asset-entry form available as a preview-only option from the scope dialog.
- Updated setup/project notes and stylesheet/script cache version.

## 2026-12-13 10:45 Asia/Kolkata — Show only assigned employee report details
- Employee Profile and Download Report now hide assignment categories and lists with no records, showing a clear no-assignment message when both Own and Team are empty.
- Asset Issue printing now omits empty assignment sections and unassigned Mobile/SIM/Other categories; an empty selected scope displays one clear message.
- Kept the dedicated Remarks / Notes section and removed duplicate remarks beneath Accessories / items included; updated setup/project notes and browser cache version.

## 2026-12-13 11:00 Asia/Kolkata — Remove accessory preview field and review AMS-Test print design
- Removed the free-text Accessories / items included field from the Employee browser preview, profile, downloaded report, Asset Issue printout, and Exit Report asset details. Existing browser-stored accessory values remain untouched but are no longer displayed.
- Reviewed AMS-Test's Accessory Master and hard-copy Asset Issue and Asset Handover workflows; recorded the reference design in CLAUDE.md and SETUP.md for future Django pages.
- Accessories Master and printed Asset Handover form remain future work; no changes were made in AMS-Test.

## 2026-12-13 11:28 Asia/Kolkata — Use date-time Asset Issue Form number
- Changed the preview print form number to `AIF-DDMMYYYYHHMMSS`, using the local date and time when the form is generated.
- Documented that this is a generated-at timestamp because the browser preview does not store an assignment time; the future database workflow should use its saved assignment timestamp.
- Updated the Employee page static cache version.

## 2026-12-13 11:39 Asia/Kolkata — Preserve assignment and handover timestamps for later printing
- Preview asset entries now capture a hidden `assigned_at` value at save time; the Asset Issue Form number and Issue Date / Time use the latest assignment timestamp in the selected scope, while Print Date / Time shows the current print time.
- Exit confirmation now stores a hidden `handover_at` timestamp with the exit snapshot for future Asset Handover Form numbering and date display.
- Set date inputs from local time and documented the future Asset Master batch-timestamp and AHF requirements in CLAUDE.md and SETUP.md.
- Updated the Employee page static cache version.

## 2026-12-13 12:08 Asia/Kolkata — Recover legacy assignment times and refresh cached Employee script
- Diagnosed the live Employee page as still loading the older `formno1` script URL; reloading it picked up the newer timestamp-aware script.
- Legacy preview asset IDs use `AR-<epoch-milliseconds>`, so the print form now recovers their original assignment time when `assigned_at` is absent instead of showing midnight.
- Kept date-only fallback only for older records that have neither a saved timestamp nor a timestamp-bearing record ID; bumped the static cache version again.

## 2026-12-13 14:18 Asia/Kolkata — Disable Asset Issue Form when no assignments exist
- Employee Actions keeps Asset Report (Asset Issue Form) visible but disabled when the employee and their team have no recorded assignments.
- Availability checks all Own and Team assignment categories, and the click handler repeats the guard before opening the scope dialog.
- Added disabled-state styling and bumped Employee page CSS/JavaScript cache versions; documented the behavior in CLAUDE.md and SETUP.md.

## 2026-12-13 16:21 Asia/Kolkata — Add employee exit review and facility checklist
- Expanded the Exit action into an offboarding review showing employee identity and separate Direct/Team asset assignments.
- Made Exit Date and Reason of Exit required, and added unchecked Email Access, ERP/Tally Access, Mobile, and SIM Card facility revocation options.
- Saved selected facilities and separate Own/Team asset snapshots with the browser-local exit record; updated the Exit Report to show these details.
- Added responsive styling, refreshed static cache versions, and documented the current preview scope in CLAUDE.md and SETUP.md.

## 2026-12-13 16:34 Asia/Kolkata — Match the AMS-Test employee exit form
- Reworked the Exit dialog to follow AMS-Test's sections: employee details, required exit fields, direct holdings, team holdings, facilities, and remarks.
- Added per-asset Return (In Store) or transfer to another active employee, plus an optional new team Incharge/HOD for direct reports.
- Added separate unchecked Revoke and N/A facility controls, including Mobile and SIM Card; each facility shows Active, Disabled, or N/A state.
- Saved holding dispositions and facility states in the browser-local exit snapshot, excluded returned assets from current assignment counts, refreshed cached assets, and updated project notes.

## 2026-12-13 16:38 Asia/Kolkata — Add N/A recording for assignment categories
- Added unchecked N/A options for Direct and Team Assets, Mobile, and SIM Card categories, covering shared or manager-held items that are not assigned individually.
- Kept separate N/A and Revoke choices for each facility and stored both assignment-category and facility N/A values in the exit snapshot.
- Refreshed static cache versions and updated the setup/project notes.

## 2026-12-13 17:22 Asia/Kolkata — Widen Exit form and hide assignment N/A section
- Increased the Exit dialog width and adjusted facility rows to use the available width so Active, Disabled, and N/A states remain readable.
- Hid the separate Assignments marked N/A fieldset for now while keeping facility-level N/A controls visible.
- Bumped Employee CSS/JavaScript cache versions and updated CLAUDE.md and SETUP.md.

## 2026-12-13 17:35 Asia/Kolkata — Return Mobile and SIM Card at exit
- Changed the Mobile and SIM Card facility actions from Revoke to Return; their status now reads Returned and N/A remains available.
- Saved returned facilities separately from revoked access and included returned items in the Exit Report.
- Suggested a Mobile-policy checklist point for handset surrender, factory reset, and reimbursement review; left it out of the form pending user decision.
- Refreshed static cache versions and updated project/setup notes.

## 2026-12-13 18:02 Asia/Kolkata — Record Mobile factory-reset return
- Added an optional Mobile follow-up checkbox, shown after Mobile is marked Return, for factory reset completion and handset return after HR/Admin confirmation email.
- Saved the confirmation with the browser-local exit record and displayed it in the Exit Report; no reimbursement calculation was added.
- Refreshed Employee static cache versions and updated project/setup notes.

