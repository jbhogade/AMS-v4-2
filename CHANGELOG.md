# Change Record

## 2026-12-25 14:27:56 Asia/Kolkata — Temporary development access

- Enabled direct portal access for trusted development client IPs in DEBUG mode.
- Kept root management, backup controls and Django admin protected.
- Added configuration, tests and instructions for restoring login.


## 2026-12-25 12:52:56 Asia/Kolkata — Email handover note placement

- Removed the email review note from Employee Master and the Exit dialog.
- Kept the supplied note on Asset Handover Form prints when Email Login or Email Access is marked Revoke.


## 2026-12-25 12:45:57 Asia/Kolkata — Protected recovery and SQL backup

- Added encrypted external root snapshots, missing/stale detection, and explicit recovery commands.
- Added root-only SQL Server copy-only backup page and attempt history.
- Added setup guidance, secret exclusions and recovery tests. SQL Server execution remains unverified without an instance.


## 2026-12-25 10:54:58 Asia/Kolkata — User Master and roles

- Added Django User Master, five server-enforced roles, account creation and editing, password reset and first-sign-in password changes.
- Added interactive create_ams_root, account security events and login throttling.
- Updated navigation, data authorization, setup instructions and tests. No AMS-Test credentials were copied.


## 2026-12-25 10:37:10 Asia/Kolkata — Persistent data and sample cleanup

- Removed built-in sample employees, assets, inventory and dashboard figures. Dashboard reports current database counts.
- Added Django records tables, migrations, authenticated data endpoints, revision checks and a browser storage adapter.
- Added SQL Server configuration for AMS-v4-2, database creation and connection-check commands. SQLite remains the default local test backend.
- Added Data setup for guarded browser import and removal of unchanged known samples. Other browser records are preserved.
- Updated SETUP.md and CLAUDE.md. Local SQLite migrations and automated tests passed. A default local SQL Server connection was unavailable.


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

## 2026-12-14 14:44 Asia/Kolkata — Expand Employee Exit facility checklist
- Renamed VPN Access to VPN/Mobile & Laptop Internet Access and ERP/Tally Access to ERP/Remote & Tally Access.
- Expanded the Mobile follow-up checkbox to confirm mobile backup, factory reset, and return of the handset after HR/Admin confirmation email.
- Updated the Exit Report wording, static cache versions, and project/setup notes.

## 2026-12-14 14:57 Asia/Kolkata — Add visible Employee Exit save feedback
- Added a confirmation message after an Exit report is saved and the employee is marked Exited; report failure due to a missing employee record is also called out.
- Scroll required Exit fields into view when browser validation blocks submission.
- Bumped Employee static cache versions and updated Employee setup and project notes.

## 2026-12-14 15:58 Asia/Kolkata — Make Exit submission explicit
- Changed Confirm Exit to run `reportValidity()` and `requestSubmit()` explicitly so required Exit Date and Reason validation precedes the save handler.
- Bumped Employee static cache versions and documented the submission flow.

## 2026-12-15 09:48 Asia/Kolkata — Diagnose silent Employee Exit submission failures
- Added a submit-event fallback for browsers that do not expose `requestSubmit()` and visible errors for missing employees or runtime failures in the Exit save handler.
- Consolidated success confirmation into the save handler, retained required-field scrolling, and bumped Employee static cache versions.
- Updated project and setup notes; no employee Exit record was submitted during diagnosis.

## 2026-12-15 09:53 Asia/Kolkata — Make Employee Exit saving report storage failures
- Updated browser-local save to return a success result and added rollback of employee, asset, and Exit preview state if storage rejects the Exit update.
- Added a clear local-storage error message, refreshed the Employee cache version, and updated setup/project notes.
- No employee Exit record was submitted during this change.

## 2026-12-15 09:56 Asia/Kolkata — Define the missing DOM list selector
- Added the missing `$$` helper, which returns an array from `document.querySelectorAll`; the Exit save loop uses it to process direct holdings.
- Bumped Employee static cache versions and documented the selector helpers.
- JavaScript syntax check passed.

## 2026-12-15 11:36 Asia/Kolkata — Add printable Employee Exit Handover Form
- Reviewed AMS-Test `js/print-forms.js` and its saved-snapshot Exit Handover structure, including separate direct/team holdings, facility clearance, remarks, and signature blocks.
- Added an Open print tab action to the Employee Exit Report. It opens an A4 landscape handover sheet with employee/exit details, direct item disposition, team items for reference, returned/revoked/N/A facilities, Mobile Backup & Reset status, remarks, form number, saved handover date/time, later print date/time, and signature lines.
- The hardcopy uses the browser-local Exit snapshot, not current live assignment data; team holdings are labeled as continuing with their holder. No database connection or record submission was made.
- Bumped Employee static cache versions and updated the setup/project guide. `node --check` passed.

## 2026-12-15 10:51 Asia/Kolkata — Open Exit Handover print page directly
- Changed the Exited employee Actions menu so Exit Report opens the printable handover page directly instead of showing the report inner dialog first.
- Added a visible Page layout selector to the print page with A4 and Letter paper in landscape or portrait orientation; it updates the print page rule before the user chooses Print Report.
- Kept the print page controls visible so the user can choose layout before opening the browser print dialog. Bumped Employee static cache versions and updated setup/project notes.

## 2026-12-15 11:12 Asia/Kolkata — Match Asset Handover hardcopy sample
- Compared the AMS-Test handover generator/shared print engine with the supplied PDF and print-dialog screenshot.
- Rebuilt the handover sheet sections to include employee identity/manager/new incharge, exit reason/date, form and print timestamps, returned assets with return-condition checkboxes, transferred items, team holdings, clearance checklist, notes, blank IT/HR/Admin remarks, handover terms, signatures, and footer. Kept Accessories / Items Included omitted per the earlier project decision.
- Changed Exit Report to open the print page and native browser print dialog directly. Removed fixed page size/orientation from its `@page` rule so Chrome's built-in Layout and Paper size options are available.
- Snapshot now preserves the manager name and ID for the handover form. Bumped Employee static cache versions; JavaScript and Django checks passed.

## 2026-12-15 11:43 Asia/Kolkata — Emphasize Exit checklist statuses
- Styled the selected Return, Revoke, N/A, and Mobile Backup & Reset completion statuses as larger, bold, color-coded badges beside their checklist items.
- Kept the checkbox items and status wording clear in print; bumped Employee static cache versions and updated setup/project notes.

## 2026-12-15 17:47 Asia/Kolkata — Add Employee reactivation and assignment restoration
- Added a confirmed Reactivate Employee action to Exited employee rows.
- Reactivation restores direct asset assignment rows and facility assignments from the Exit snapshot, restores direct-report manager links captured before Exit, and returns the employee to Active.
- Kept Exit snapshots and reactivation history in browser storage; subsequent Exit events archive the prior snapshot. Team asset rows remain with their holders and return to the employee's team when the reporting structure is restored.
- Added rollback and user feedback for local-storage failures, updated setup/project notes, and bumped Employee static cache versions.

## 2026-12-15 17:52 Asia/Kolkata — Show restored facilities in Employee View
- Added active facility/access assignment details to Employee View and its downloadable report so Reactivated Mobile, SIM, and access items can be reviewed.
- Preserved facility assignments through employee edits and bulk imports; bumped Employee static cache versions.

## 2026-12-15 17:54 Asia/Kolkata — Restore identifiable teams from older Exit snapshots
- Added a best-effort reactivation fallback for older Exit snapshots: team members found under the saved new incharge and present in the saved team assignment list are linked back to the reactivated manager.
- Documented that older snapshots cannot identify prior reporting links for team members without saved assignment rows.

## 2026-12-18 14:15 Asia/Kolkata — Review and complete Employee reactivation
- Validate every Exit transfer before changing assignments. Reactivation checks current asset holders and reporting lines before restoring saved records.
- Preserve reporting links when a team member becomes the new Incharge, including a nested team member. Block direct Edit/Import changes across the Exited status boundary and protect linked Employee IDs.
- Verified in-memory Exit and Reactivate scenarios covering returns, transfers, team promotion, facilities, missing recipients, and subsequent assignment changes. Updated setup and project notes and refreshed Employee static cache versions.
- Added a warning and status-only reactivation path for older Exited records without a snapshot, preserving their current assignments.

## 2026-12-19 10:37 Asia/Kolkata - Print company placeholder
- Replaced the company name in Asset Issue and Asset Handover print forms with YOUR COMPANY NAME HERE and removed the tagline.

## 2026-12-19 10:54 Asia/Kolkata - Asset Master preview
- Hid All Items in the sidebar and linked Assets to the new Django Asset Master.
- Added asset identity, category/type/make, purchase and current sites, purchase details, condition, status, and remarks. Serial Number is optional.
- Added browser-local lifecycle history, assignment and return integration with Employee records, transfer, replacement, maintenance, retirement, and scrap actions. Added spreadsheet template, import, and export.

## 2026-12-19 11:00 Asia/Kolkata - Asset Master verification
- Protected historical Asset IDs, improved compact sidebar navigation, and normalized spreadsheet dates.
- Verified Django tests and JavaScript syntax. An isolated Edge browser test passed asset creation, quick-add, assignment, return, and CSV import.

## 2026-12-19 12:00 Asia/Kolkata - Automatic Smart Asset IDs
- Replaced the Generate ID button with automatic type-based IDs on save. Added a hidden AMS ID and optional legacy override.
- Assigned non-legacy IDs include site and department shortforms in Asset Master and Employee reports. Existing IDs remain unchanged.
- Verified automatic IDs, legacy overrides, assignment/return, and Employee display in an isolated browser.

## 2026-12-19 12:50 Asia/Kolkata - Optional Model Number
- Added Model Number to the Asset form, details, table and spreadsheet exchange. Existing records may leave it blank.

## 2026-12-19 13:03 Asia/Kolkata - Spreadsheet dropdown menus
- Aligned Asset Template, Import and Export with AMS-Test and Employee workflows. Added required/optional template headings, an Excel guide sheet, row-level import results, and safe ID-based updates.
- Added direct format menus to Asset and Employee tools. Asset row Actions now opens a menu without an Actions option.
- Verified XLS, XLSX and CSV round trips, updates, assignment import, and both pages' menus in an isolated browser.

## 2026-12-19 16:00 Asia/Kolkata - Optional Product Number
- Added Product Number to Asset Add/Edit, details, table, and spreadsheet import/export/template fields. Existing records may leave it blank.

## 2026-12-20 14:25 Asia/Kolkata - Shared field tooltips
- Added contextual tooltips for form fields, selections, menu choices and actions across the portal, including Asset and Employee Master.
- Tooltips support hover, keyboard focus and touch. Shared styles follow the selected theme.


## 2026-12-22 12:33:24 Asia/Kolkata — Replacement without an old record and legacy IDs
- Added No Old Record to Asset Assign and Replace, with required reason and optional note. Records the event without creating an old asset.
- Preserved legacy IDs and reserved recognized type/number/site/department sequences when generating new IDs. Added PC, HO, SL, QC, PD and HR reference codes.


## 2026-12-22 13:07:17 Asia/Kolkata — Asset assignment details
- Added searchable Direct Employee and Subordinate / Actual User selection, unlisted actual-user names and inline employee creation.
- Added Edit assignment, assignment history snapshots, and preservation of actual holders on replacement. Updated Asset spreadsheet exchange and Employee profile details.


## 2026-12-22 13:31:38 Asia/Kolkata — Inventory roadmap and wider forms
- Added Asset Distribution and Lifecycle reports, Consumable and Spare Parts stock movements, Accessories, Mobile and SIM masters, System Administrator and preview roles/audit.
- Connected dashboard summaries and Employee Own/Team counts to browser preview records. Added catalog-based accessories to Asset assignment and widened portal dialogs and content.
- Added a SQL Server integration plan. Database connectivity and server-enforced authentication remain pending workflow review.

## 2026-12-22 13:43:56 Asia/Kolkata — Final workflow verification
- Added Mobile replacement with and without an old record, storage status actions and site transfer. Linked Mobile/SIM holders stay aligned.
- Included Asset accessory IDs in spreadsheet exchange and device assignment details in exports. Device assignment changes use the assignment forms.
- Verified Django checks, five Django tests, Smart Asset ID tests, and isolated browser workflows including stock, linked assignments, replacements, returns, roles and wide forms.

## 2026-12-22 14:46:12 Asia/Kolkata — Inventory Actions menus
- Replaced individual row action buttons in inventory masters and System Administrator with the shared Asset/Employee Actions dropdown.
- Verified menu selection, linked assignments and role checks in an isolated browser.

## 2026-12-22 15:51:33 Asia/Kolkata — System Administrator tabs
- Replaced the master selector with an Office-style tab bar for Departments, Designations, Sites, Asset Categories, Asset Types, Makes and Vendors.
- Added responsive horizontal scrolling, selected-tab styling and keyboard navigation. Verified tab switching and existing workflows in an isolated browser.

## 2026-12-22 17:42:00 Asia/Kolkata — Original Dashboard restored
- Restored the Dashboard report layout and illustrative data from the initial AMS-v4-2 GitHub revision.
- Kept the shared top-right theme selector and readable typography. Removed the browser-live Dashboard renderer.

## 2026-12-22 17:44:51 Asia/Kolkata — AMS-Test reference boundary
- Recorded the instruction in CLAUDE.md to exclude AMS-Test Dashboard design from future reference work.

## 2026-12-24 17:22:37 Asia/Kolkata — Handover facility check marks
- Render saved Revoke, Return, N/A and Mobile reset selections as printable check marks on the Asset Handover Form. Unselected clearance items remain blank.

## 2026-12-24 17:27:26 Asia/Kolkata — Email exit remarks
- Added an editable Email Login reminder to back up email for safety and security, obtain HOD confirmation, reset credentials and two-step authentication, and revoke access. The existing handover print includes the saved remarks.

## 2026-12-24 17:30:15 Asia/Kolkata — Existing email exit remarks
- Added the email backup reminder to saved exit reports and earlier snapshots with Email Login or Email Access selected for revocation. Existing remarks are preserved and duplicate reminders are avoided.

## 2026-12-24 17:36:48 Asia/Kolkata — Email handover note for review
- Displayed the proposed email backup message on Employee Exit for later review. Automatic insertion and updates to saved reports are paused. Existing remarks are preserved.

## 2026-12-24 17:38:47 Asia/Kolkata — Email review note wording
- Replaced the proposed Email Login note with the user's exact wording on the Employee Exit page. The wording remains pending review.

## 2026-12-24 17:44:27 Asia/Kolkata — Email note visibility
- Displayed the review note on the Employee Master page and included it in handover printouts when Email Login was selected for revocation. Existing remarks remain unchanged.

## 2026-12-25 09:48:16 Asia/Kolkata — Inventory pages under process
- Marked sidebar pages below Assets as Under Process and added a shared page for their direct URLs.

## 2026-12-25 09:49:49 Asia/Kolkata — Remove email handover remark
- Removed the specified email backup sentence from saved exit remarks and handover prints, including previous exit snapshots. Other remarks are retained.
