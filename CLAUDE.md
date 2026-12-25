# AMS-v4-2 Project Guide

## Project
A step-by-step Django portal to manage assets, consumables, spare parts, equipment, and accessories.

## Stack
Python 3.12, Django 5.2, Django templates, CSS, browser JavaScript, and Django ORM. SQL Server is supported through mssql-django and pyodbc. SQLite is the default for local testing.

## Decisions
- Build the site completely in Django; no .NET API.
- Start with the report-only dashboard; add each page to the shared navigation when it is ready for review.
- Persist portal records in Django tables. Start with empty inventory and preserve existing browser records for explicit migration.
- Provide seven selectable glass-style themes.
- SQL Server database name is AMS-v4-2. Configure the instance and credentials through environment variables.
- Build and confirm one page at a time.
- Record every code update in CHANGELOG.md with date, time, and summary.

## Status
Dashboard, Employees and Assets are available for local testing. Django sign-in and persistent tables are implemented. SQL Server connection requires a reachable configured instance and remains unverified here. The whole AMS is incomplete. Pages marked Under Process remain blocked. Server-side role authorization and production deployment remain future work.

Update this file with scope and status after each project change.

### Employee Exit Handover hardcopy (2026-12-15)
Reviewed AMS-Test `js/print-forms.js` and the supplied hardcopy reference. The Exited employee Actions menu opens the print page directly and invokes the browser print dialog. The form follows the reference sections: employee details, exit reason, date/form metadata and counts, direct assets returned with condition checkboxes, transferred assets, team holdings, clearance checklist, Remarks / Notes, Additional Remarks / Notes (IT/HR/Admin), terms, signatures and footer. In the clearance checklist, the saved **Revoke**, **Return**, and **N/A** values use larger, bold, colored badges for quick identification. Accessories / Items Included remains omitted per the existing project decision. The saved `handover_at` supplies the AHF number and Handover Date/Time; Print Date/Time is generated separately. The print CSS uses a margin-only `@page` rule (no fixed `size`) so Chrome's native Layout and Paper size controls remain available in the print dialog. Pop-ups must be allowed; the preview is not database-backed.

### Employee reactivation and Exit correction (2026-12-15)
The 2026-12-18 review added validation before Exit changes assignments and before Reactivate restores them. Reactivation stops if an item or reporting line changed after Exit. When a team member is selected as the new Incharge, their reporting line is moved to the exiting employee's manager and saved for restoration. Edit and Import preserve the Exited boundary so transitions use the lifecycle actions. Employee IDs linked to assignments or history remain fixed to preserve references. An Exited record without a snapshot can be returned to Active after a warning, preserving its current assignments and recording that earlier assignments could not be recovered.
Exited employee Actions now include **Reactivate Employee** with a confirmation step. Reactivation restores direct assignment records from the saved Exit snapshot (including Mobile/SIM or other categories recorded as asset rows), reinstates saved facility assignments as Active, and restores direct-report manager name/ID values from the pre-exit team reporting snapshot. Restored facility assignments appear in Employee View and its downloaded report. The employee returns to Active. Exit snapshots and reactivation events remain in browser storage; a later Exit archives the previous snapshot rather than discarding it. Team assets remain assigned to their team holders throughout an exit; restoring their saved reporting lines returns them under the employee's team. For older snapshots without reporting-line history, reactivation can best-effort restore changed links for team members identifiable from saved team asset rows, but cannot identify prior links for team members without saved asset rows.

### Employee row actions (2026-12-12)
Employee Master rows use one Actions dropdown containing View and Edit, plus status-based lifecycle options. Active employees can use Asset Report (Asset Issue Form) and Exit. After the Exit form is confirmed, status becomes Exited and the menu replaces Asset Report/Exit with Exit Report (Asset Handover Form). Asset entries and exit snapshots are saved in browser localStorage only; the report keeps an exit-time snapshot. These are browser-preview workflows and do not connect to an asset database. AMS-Test's employee row menu and Active/Exited report gating were used as behavior references. The site remains incomplete; the page is ready for review.

### Employee directory viewport (2026-12-12)
The Employee Master table sizes its inner vertical scroll area to display up to five records at a time, with sticky headings. Row Actions menus are temporarily placed at the document level while open so table scrolling and sticky columns do not clip their options.

The Employee Actions dropdown is compact (210px target width), with wrapped long labels, smaller option padding, and restrained shadow styling.

### Employee Own and Team counts (2026-12-12)
Added count-only Own and Team columns after Email. Own counts current browser-local asset issue records associated with the employee. Team counts those records for all uniquely linked direct and nested reports, using Manager Id first and an unambiguous manager name as fallback. Empty counts display as 0. Mobile, SIM, and other resource assignment stores are not implemented; extend the aggregation as those workflows are added. These are derived columns and are excluded from employee import/export fields.

The Employee action label is **Asset Report (Asset Issue Form)**. Existing browser-local asset issue entries remain stored with their current storage key to preserve preview data.

The Employee **View** action opens a profile dialog with employee details and only Own/Team assignment categories that contain records. Asset detail lists are shown only when entries exist; if neither direct nor team assignments exist, a clear no-assignment message is shown.

- LAN preview: the current trusted development host 192.168.0.9 is allowed in ALLOWED_HOSTS.

- Employees is a separate Django app at /employees/; it has no database writes and is linked from the shared sidebar.



- Added the Employees sidebar link and increased employee record table font sizes for readability.


- Increased typography across Dashboard and Employees; table values wrap for readability.




## Current Employee Master (2026-12-11)
Employee Master is a Django page with exactly these fields: Employee ID (Legacy), Employee Name, Department, Designation, Site/Location, Reports To Manager Name, Manager Id, Contact, Email, Status. Employee ID (Legacy), Employee Name, Department, and Designation are required on Add; new employees receive Active status automatically. Status can be changed on Edit. Employee ID is user-entered and editable. Reports To Manager Name uses an alphabetically sorted, searchable manager dropdown; selecting a manager fills Manager Id automatically. Both fields are optional.

The page supports browser-local add/edit, profile view, search, filtering, sorting, CSV/Excel import/export, templates, and import row feedback. Seed records are illustrative. No database or .NET API is used. The existing seven glass themes remain. Setup and field requirements are in SETUP.md. Employee page implementation is in the employees Django app.

### Employee form grouping (2026-12-11)
The Add/Edit Employee form groups fields into Identity, Work Details, and Contact. Status is hidden on Add and assigned Active automatically. It is available as an editable field when editing a saved employee.


The Employee Master directory retains top-level search and site/status filters. Per-column filter inputs beneath the table headings are removed.

### Employee form spacing and lookup shortcuts
The Employee dialog uses compact section and field spacing. Department and Designation have inline `+` buttons that add values to the browser-local preview lookups and select the new value in the open form. New values become available to subsequent employee entries in the same browser.

Site / Location now has the same inline quick-add behavior as Department and Designation; these lookup values remain browser-local.

Department, Designation, and Site quick-add forms collect a full name plus a required 2–5 character alphanumeric short name. Short names are uppercased and unique within each lookup category; both lookup lists and codes remain browser-local.

The Employee Add/Edit dialog width is up to 960px on desktop for the two-field lookup quick-add form, and scales to the viewport on small screens.

The Employee quick-add layout uses non-nested form labels and a contained full-width editor row beneath each field; dialog width is capped at 880px and responsive.

Employee Master table behavior: first two columns (Employee ID, Employee Name) are sticky on the left and Actions remains sticky on the right during horizontal scrolling.

All current record tables follow the pinned-column convention: first two columns remain fixed during horizontal scrolling, and the final Actions column remains fixed where present. This covers the Employee Master and Dashboard Inventory snapshot; the Dashboard snapshot has no Actions column.

### Employee bulk import/export
Theme selection is in the shared top-right header beside the preview user badge. Employee Template, Import, Export, and Add Employee actions are grouped in the Employee page heading. CSV, `.xls`, and `.xlsx` templates and exports are available; imports also accept `.xlsm` and `.xlsb` using the bundled SheetJS library. Excel templates place the Employee Master headers on the first sheet and a field guide on the second. Bulk data is browser-local only, not database-backed.

Employee CSV, .xls, and .xlsx templates add an asterisk to required field headings (Employee ID, Name, Department, Designation). The Excel Read Me explains the marker; import heading normalization strips the asterisk.

### Reporting manager imports and selection
Employee bulk imports upsert all employee rows before resolving manager references, so a manager may appear later in the source file than their direct reports. Manager ID is matched first, then manager name. An unresolved name/ID remains on the employee for resolution after a later manager import. In Add/Edit, manager choices are alphabetized and searchable; choosing one stores both the manager name and employee ID in browser-local preview data. No database connection is active yet.

Import heading aliases support common legacy employee ID, name, department, reporting manager name, and manager ID header variants. Manager ID references are resolved before names; ambiguous names remain unresolved until an ID is supplied.

Manager search is embedded inside the expanded manager dropdown above the alphabetical list, rather than rendered as a separate field.

After Add Employee saves or a bulk import completes, Employee Master resets its sort to Employee ID ascending.

Employee Master defaults to Employee ID ascending on initial page load and after refresh. Reporting-manager dropdown options are sorted independently by employee name ascending.

Employee View's **Download Report** creates a self-contained HTML report with employee details and only Own/Team assignment sections that have records. Empty assignment lists are omitted and replaced with a clear no-assignment message when both are empty.

## Future R&D notes: Accessories Master and hard-copy forms

AMS-Test reference: the Accessory Master stores an accessory name, Asset Type, and Site. Asset Issue printing uses selected accessories from current live assignments and omits the accessory section when none were selected. In this Django project, build the future master against the intended asset category/type taxonomy (examples: Laptop, Desktop, Printer, All-in-One Desktop) and have assignment forms reference that master instead of a free-text Accessories field. Validate the final category/type mapping while designing the master.

AMS-Test prints Asset Issue Forms from current assignments, supports Direct, Team, and Both scopes, and uses a shared landscape print engine with company header, form number/date, configurable terms, remarks, and signatures. Its Asset Handover Form uses the saved exit snapshot and records returned assets, assets given to another employee, team transfers/new incharge, exit details, clearance checklist, lifecycle notes, and Employee / Received By / Authorised By signatures. Preserve the distinction between live issue data and the exit-time handover snapshot when adding Django print pages. The current Django Employee Exit Report remains a browser dialog; no printed handover page or Accessories Master is implemented yet.

The Employee browser preview stores a hidden `assigned_at` timestamp when each preview assignment is saved. Asset Issue Form number and Issue Date / Time use the latest saved assignment timestamp in the selected scope, so reprinting later preserves the assignment time; Print Date / Time uses the actual print-form generation time. Older preview rows without `assigned_at` recover time from the legacy `AR-<epoch-milliseconds>` record ID when available, then fall back to the saved date-only `issue_date` at 00:00:00. For the future Asset Master, save an immutable hidden assignment timestamp at the assignment event; use one shared timestamp for every item in the same assignment batch. The future printed Asset Handover Form should similarly use the hidden `handover_at` timestamp captured with the exit/handover snapshot for its Form No and Issue/Handover Date / Time, while Print Date / Time reflects the actual print time. Keep the entered Exit Date distinct from the handover timestamp.

The Employee Actions menu keeps **Asset Report (Asset Issue Form)** visible but disabled when the employee has no assignment records in Own or Team categories. Availability uses the shared assignment category counts, so future Mobile, SIM Card, and Other assignment counts can enable it as those workflows are added. The click handler also checks availability before opening the scope dialog.

The Employee **Exit** action follows the AMS-Test offboarding layout. It shows employee identity, requires Exit Date and a predefined Reason of Exit, and lists direct asset holdings with Return (In Store) as the default or an optional transfer to another active employee. Team holdings are listed separately; selecting a new Incharge/HOD updates direct reports' manager references. Facilities (Email, ERP/Tally, VPN, building access, phone/extension, Mobile, SIM Card, shared drive/mail group) have separate unchecked Revoke and N/A choices with mutually exclusive state. The Direct/Team assignment-category N/A fieldset is retained in the template but hidden on request; facility-level N/A remains visible. The browser-local exit snapshot can store assignment N/A values, facility N/A/revoked values, holding dispositions, team holdings, selected Incharge, and the handover timestamp. This preview currently stores asset holdings only; Mobile/SIM facilities can be marked N/A when shared or held under another employee.

For Mobile and SIM Card facility rows, the action is **Return** and the exit snapshot stores them under `facilities_returned`; other access facilities use **Revoke** and `facilities_to_disable`. The VPN facility is labeled **VPN/Mobile & Laptop Internet Access**, and ERP/Tally is labeled **ERP/Remote & Tally Access**. The state badge reads Returned, Disabled, N/A, or Active. When Mobile is marked Return, an optional **Mobile Backup & Reset** checkbox records that backup and factory reset are complete and the handset was returned to the employee after HR/Admin confirmation email. This checkbox is saved in the exit snapshot and shown in the Exit Report; it does not calculate reimbursement.

After a successful Exit submission, the dialog closes and a browser message confirms the employee was marked Exited. If a required field is missing, the browser scrolls it into view to make validation feedback easier to see.
The Confirm Exit button explicitly validates the form, then calls `requestSubmit()` (with a submit-event fallback). The save handler reports a missing employee, catches runtime and storage errors, rolls back in-memory preview data on failure, and confirms successful saves.
The Employee script defines `$` for a single DOM match and `$$` for an array of DOM matches; keep both helpers available to page handlers.

### Print form branding
Asset Issue and Asset Handover print forms use YOUR COMPANY NAME HERE as a temporary heading without a tagline. Final branding is deferred.

### Asset Master preview
The Assets sidebar opens the Django Asset Master. It supports browser-local records, category/type/make lookups, purchase details, lifecycle history and Employee assignment integration. Serial Number is optional. SQL Server remains a future phase. Review this page before building the next master.

The initial Asset Master passed isolated browser tests for creation, lookup quick-add, assignment, return, and CSV import. Historical Asset IDs are protected from edits.

### Smart Asset IDs
New assets receive a permanent type/sequence base ID and a hidden AMS ID on save. An optional legacy ID replaces the display ID. Assigned non-legacy IDs display the site and department shortforms. Existing IDs are preserved. The shared helper is assets/static/assets/js/asset-ids.js.

Asset Model Number is an optional field separate from Model. It is included in the Asset form, details and spreadsheet exchange.

### Shared file menus
Use the shared portal dropdown menu for Template, Import and Export on future pages. Users select the file format directly from the button menu. The shared implementation is in dashboard/static/dashboard/js/portal-menus.js and dashboard/static/dashboard/css/portal-menus.css. Asset spreadsheet imports add or update by Asset ID and preserve assignment history.

Product Number is optional in Asset Master and is stored separately from Model Number and Serial Number.

### Field tooltips
Use the shared field tooltip system in dashboard/static/dashboard/js/field-tooltips.js and its CSS for new forms and selections. Add field-specific explanations to the shared maps or use data-tooltip for custom controls.


### Asset replacement and legacy IDs
Asset Assign and Replace support recording a replacement when the old asset was never recorded. A reason is required and a note is optional. Legacy company IDs stay unchanged; recognized site and department suffixes reserve the corresponding type sequence. The portal remains browser-local and database-free. Continue with Asset Distribution after user testing.


### Asset assignment details
Asset Assign and Edit assignment use a responsible Direct Employee, an optional actual user from Employee Master or an unlisted name, and an assignment date. Inline employee creation saves an Active preview record. Replacement preserves the actual holder. Employee profiles show actual-user details. Accessories remain planned for the separate Accessories Master. Continue with Asset Distribution after testing.


### Inventory roadmap preview
The portal now includes Asset Distribution, Lifecycle Report, Consumable, Spare Parts, Accessories, Mobile, SIM Card, System Administrator and User Access & Roles preview pages. Stock movements and mobile/SIM assignments share browser data with Employee Master. Roles and audit are browser-only demonstrations. SQL Server is disconnected pending workflow review. See docs/SQL_SERVER_PLAN.md. Dialogs use the shared responsive wider layout.

### Final workflow verification

Mobile replacement, storage status changes, site transfers and linked holder synchronization are implemented in the browser preview. Asset spreadsheet exchange includes accessory IDs. Device assignment details are exported for reference and edited through the assignment form. Django, Smart ID and isolated browser checks passed. SQL Server and secure server-side permissions remain pending workflow approval.

### Inventory Actions menus

Inventory master and administrator rows use the shared accessible portal Actions dropdown. Write actions remain subject to preview role checks. Browser workflow checks passed.

### Administrator tabs

System Administrator uses accessible Office-style tabs for each master. Arrow keys, Home and End switch tabs. The tab bar scrolls horizontally on smaller screens. Browser checks passed.

### Scope of reference projects

Keep the Dashboard as the original AMS-v4-2 report with illustrative data. Do not copy from AMS-Test unless the user explicitly requests a specific file, page or master. Limit reference-based changes to the requested scope.

The AMS-Test Dashboard design must never be used as a reference for AMS-v4-2. This applies even when the user requests data, forms, code, or other features from AMS-Test. Preserve the original AMS-v4-2 Dashboard design and use only the specific requested non-Dashboard scope.

### Handover print check marks

The Asset Handover Form renders saved facility selections with static check marks for printing and PDF export. Unselected clearance items remain blank.

### Email Login exit reminder

Selecting Revoke for Email Login adds an editable backup and HOD confirmation reminder to Exit Remarks. The saved remarks appear on the handover print.

### Existing email exit remarks

Opening Employee Master updates saved exit reports and prior snapshots with email revocation selected. The reminder is added once and existing remarks are preserved.

### Email handover wording pending review

The Employee Exit page displays the proposed email backup message for discussion. The wording and process remain undecided. Existing remarks are preserved.

The Email Login review note uses the user's supplied wording. The wording and process remain pending a later decision.

The email review note is visible on Employee Master and Employee Exit. Handover printouts show it for saved email revocations. Its wording remains pending review.

### Inventory page availability

Dashboard, Employees and Assets remain open. Pages below Assets show Under Process. Remove a page slug from operations/availability.py when the user requests it be opened.

The specified email backup sentence is removed from saved handover remarks when Employee Master opens. Other remarks are retained.

## Persistent database testing

The records app provides queryable tables for employees, assets, assignments, facilities, exit reports, stock masters, lookups and history. Full source payloads preserve additional workflow fields. Collection writes use revisions to detect concurrent changes. The Data setup page supports explicit browser import and removal of unchanged known sample records. Browser data is origin-specific. See SETUP.md for commands and limitations. The preview role selector does not enforce server permissions.

## User Master

Django authentication backs independent AMS-v4-2 accounts. Roles are Viewer, Standard User, Admin, Super Root and Supreme Root. Root roles manage accounts with rank guards. New or reset passwords require a change at sign-in. The create_ams_root command bootstraps the first account interactively. Role checks run on the server, with security events and local sign-in throttling. Site is metadata, and production deployment needs a shared throttle cache. The Dashboard design remains independent of AMS-Test.

## Recovery and backup

Root recovery uses an opt-in external Fernet-encrypted vault and explicit local recovery commands. SQL Server copy-only backups are available to root roles when configured. No automatic account resurrection or database restore is enabled. See SETUP.md for key custody, server permissions and recovery steps. SQL Server execution requires an available instance.

## Email handover note placement

The email review note appears only on the Asset Handover Form when email access was selected for revocation. It is absent from Employee Master and the Exit dialog.

## Temporary development access

Trusted client addresses can open the portal in DEBUG mode without login. The in-memory development identity has Admin-level business access and cannot manage root accounts or backups. Set AMS_DEV_OPEN=false to restore login. Production DEBUG=false always disables bypass.
