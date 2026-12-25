# Historical preview guide

This describes the earlier browser-only milestone. Use SETUP.md for current database instructions.

# AMS-v4-2 Setup and Requirements

## Scope
This first milestone is a Django dashboard using illustrative in-memory data. No database is connected and sample edits are not saved.

## Requirements
- Windows 10/11
- Python 3.10 or newer available as the py launcher
- VS Code recommended
- Internet only for installing Django or loading optional Google Fonts

## Run locally
In PowerShell, change directory to this project folder and run:
    py -3 --version
    py -3 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    python -m pip install --upgrade pip
    python -m pip install -r requirements.txt
    python manage.py runserver

Open http://127.0.0.1:8000/. Stop with Ctrl+C. If py is unavailable, use python instead of py -3.

For another device on your trusted local network, allow its host IP in ALLOWED_HOSTS in config/settings.py, then start Django listening on the network interface: python manage.py runserver 0.0.0.0:8014. Open http://192.168.0.9:8014/ when the development PC currently has IP 192.168.0.9. The IP may change; check ipconfig and update ALLOWED_HOSTS and the browser address. Keep this development server on a trusted LAN only; do not expose it to the public internet.

If PowerShell blocks activation, run this for the current window and retry:
    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
    .\.venv\Scripts\Activate.ps1
Alternatively, call .venv\Scripts\python.exe directly.

## Employee Exit Handover Form
For an employee marked Exited, choose **Exit Report (Asset Handover Form)** from Actions to open the print page and browser print dialog directly. The form uses the saved Exit snapshot and follows the sample sections: employee details, exit reason, date/form metadata and counts, direct assets returned with condition checkboxes, separately listed transferred items, subordinate/team holdings, clearance checklist, Remarks / Notes, Additional Remarks / Notes (IT/HR/Admin), terms, and signature blocks. In the clearance checklist, selected **Revoke**, **Return**, and **N/A** values are highlighted in larger bold text. Accessories / Items Included is omitted per the current project decision. The saved handover timestamp supplies the AHF number and Handover Date/Time; Print Date/Time is generated separately. In Chrome's print dialog, use its native **Layout** (Portrait/Landscape) and **Paper size** settings. The print CSS intentionally does not lock paper size or orientation. Allow pop-ups. This is browser-local preview data, not a database-backed form.

Exited employees also have a **Reactivate Employee** action. Confirming it restores direct assignment rows from the saved Exit snapshot, makes recorded facility assignments Active again, restores saved direct-report manager links (so their team assignments return under the employee), and changes the employee status to Active. Restored facilities/access are visible in Employee View and its downloaded report. Reactivation events and earlier Exit snapshots are retained in browser-local storage. Older Exit snapshots without reporting-line history can best-effort restore links for current direct reports identifiable from saved team asset rows; team members without assignment rows cannot be identified from those older snapshots. Mobile/SIM and other resources are restored when stored as assignment records or saved facility assignments; this preview does not connect to a database.

Reactivation stops and identifies a conflict if an assignment or reporting line has changed since Exit. Review the current holder or reporting line before proceeding. Use **Exit** and **Reactivate Employee** in Actions to cross the Exited status. Edit and Import preserve linked Employee IDs and lifecycle history.

For an older Exited record with no snapshot, Reactivate asks for confirmation before changing the status to Active. Existing assignments remain in place. Earlier assignments and reporting lines cannot be recovered automatically without a snapshot.

## Dashboard
Select Obsidian, Slate, Midnight, Emerald, Amethyst, Copper, or Arctic from the Theme menu. The selection is remembered in the browser. Dashboard metrics and activity are sample values only. Sidebar items are presentation elements, not active page links.

## Code map
- dashboard/views.py — sample dashboard data
- dashboard/templates/dashboard/index.html — dashboard markup
- dashboard/static/dashboard/css/dashboard.css — layouts and seven themes
- dashboard/static/dashboard/js/dashboard.js — theme preference behavior
- config/settings.py and config/urls.py — Django settings and routes
- CLAUDE.md — project scope, stack, decisions, and status
- CHANGELOG.md — dated changes

## SQL Server later
The current settings use django.db.backends.dummy and must not be migrated. When persistence is approved later, select a compatible SQL Server and Microsoft ODBC Driver, add the supported mssql-django package, configure secrets through environment settings, create models, then connect and migrate against a development database. None of those database steps are part of this milestone.

## Troubleshooting
- py is not recognized: install Python and enable PATH/launcher, then reopen PowerShell.
- Port 8000 is busy: use python manage.py runserver 8001 and open http://127.0.0.1:8001/.
- Django module missing: activate .venv and install requirements.
- CSS not loaded: refresh; Django serves app static files locally while DEBUG is enabled.
- Keep DEBUG on local development only and replace SECRET_KEY before public deployment.

The Dashboard and Employees page are in this increment. Employees is linked from the shared sidebar. Continue adding other pages one at a time after each page is reviewed.



## Employee Master fields and workflow
Open http://127.0.0.1:8000/employees/ after starting Django. The master contains these fields in order: Employee ID (Legacy), Employee Name, Department, Designation, Site/Location, Reports To Manager Name, Manager Id, Contact, Email, Status. Employee ID (Legacy), Employee Name, Department, and Designation are required in the entry form. New employees are automatically assigned Active status; Status can be changed while editing an existing record. The legacy ID is entered by the user and can be updated while editing a record. Reports To Manager Name uses an alphabetically sorted, searchable manager dropdown, and selecting a manager fills Manager Id automatically. Both are optional.

Add/edit, profile display, search, field filters, site/status filters, sorting, CSV/Excel import and export, import templates, and row-level import feedback are included. The preview records are fictional, supplied by employees/views.py, and edits/imports are saved only in browser localStorage. No Django database or SQL Server connection is used. Clear this site's browser storage to return to the seed records.

CSV/Excel templates follow the field labels above. For imports, Employee ID (Legacy), Employee Name, Department, and Designation columns are required. If a Status column is supplied but blank or omitted, imported records default to Active. Excel support uses the local SheetJS file at employees/static/employees/vendor/xlsx.full.min.js; CSV templates and exports are also available.

The seven shared glass themes remain available. Employee markup, browser logic, and styling live in employees/templates/employees/index.html, employees/static/employees/js/employees.js, and employees/static/employees/css/employees.css. Run from VS Code's project terminal with `python manage.py runserver`, then open `/employees/`.

## Employee Master form grouping
The entry form separates fields into three numbered sections: Identity (Employee ID (Legacy), Employee Name), Work Details (Department, Designation, Site/Location, Reports To Manager Name, Manager Id), and Contact (Contact, Email). Status is hidden when adding a new employee and defaults to Active automatically. It is shown as an editable field when editing an existing employee.


The Employee Master uses the primary search, site, and status controls above the table. Per-column search inputs and their helper row below the table headings have been removed.

## Employee form layout and quick lookup entry
The Add/Edit Employee dialog uses tighter padding and spacing to fit common desktop screens with less scrolling. Department and Designation each have a `+` button beside the field. Use it to enter a new lookup value without leaving the employee form; the value is added to this browser's preview lookup list and selected in the field. These lookup values are local preview data only and are not saved in a database.

Site / Location also has an inline plus control. Quick-added sites are browser-local preview suggestions, as are Department and Designation quick-add entries.

Lookup quick-add forms collect a full name and a required Short Name (2–5 alphanumeric characters). Short Names are uppercase and unique within Department, Designation, or Site; lookup data remains browser-local.

The Employee Add/Edit dialog has a wider desktop frame (up to 960px) to accommodate full-name and short-name quick-add controls; it remains viewport-responsive on smaller screens.

Employee lookup editors open beneath their field in a contained row; the employee dialog uses a balanced 880px maximum width and responsive narrow-screen layout.

The Employee Master table keeps Employee ID (Legacy), Employee Name, and Actions pinned while its inner data columns scroll horizontally.

Pinned-column behavior is applied across all current record tables: Employee ID and Employee Name stay on the left, Employee Actions stay on the right, and Dashboard Inventory Item and Type stay on the left. The Dashboard snapshot has no Actions column.

## Employee bulk data actions
Use the controls beside Add Employee. The Template control downloads CSV, .xls, or .xlsx headers; Excel templates include a Read Me sheet that explains the required columns and status default. Import accepts `.csv`, `.xls`, `.xlsx`, `.xlsm`, and `.xlsb`; Excel files use their first worksheet and should retain the template headings. Export downloads all Employee Master rows currently in this browser as `.csv`, `.xls`, `.xlsx`, `.xlsm`, or `.xlsb`. All imported and exported records remain browser-local because the portal has no database connection.

Employee CSV and Excel templates mark required columns with an asterisk (*): Employee ID (Legacy), Employee Name, Department, and Designation. The Excel Read Me sheet explains the marker; punctuation is ignored by import heading matching.

## Reporting manager selection and imports
The Add/Edit form provides a searchable manager dropdown sorted by employee name. Choosing a manager fills both Reports To Manager Name and Manager Id. During bulk import, employee rows are all saved first, then manager references are matched against the full directory by Manager Id first and manager name second. This supports managers appearing later than their direct reports in the file. Unresolved manager values remain on the record so they can be matched after a later manager import. These relationships are browser-local until a database is connected.

Bulk import also accepts common legacy column headings such as Employee ID, Full Name, Department/Dept, Manager Name/Reports To, and Manager ID aliases. If a legacy Reports To value contains an employee ID, it is used as an ID reference before falling back to an unambiguous manager name.

The manager search appears inside the opened reporting-manager dropdown above the alphabetical list; there is no separate search field outside the menu.

After an employee is added or a bulk import completes, the Employee Master table is sorted by Employee ID in ascending order.

Employee ID ascending is also the default Employee Master table order after a page refresh. The reporting-manager dropdown remains separately sorted by employee name ascending.

## Employee row Actions dropdown
Each Employee Master row has a single **Actions** dropdown. **View** and **Edit** remain available for each row. Active employees also show **Asset Report (Asset Issue Form)** and **Exit**. The preview Asset Report form captures asset name, tag, category, issue date, and notes. Accessories are not captured in this preview while the planned Accessories Master is pending. Confirming Exit changes employee status to Exited and saves a browser-local asset snapshot. For Exited employees, the menu shows **Exit Report (Asset Handover Form)** in place of Asset Report and Exit; selecting it opens the print page directly, where Chrome's native print settings include Layout and Paper size.

The Employee Master table displays up to five rows in its viewport at once. Use the table's inner vertical scrollbar to review more records; the table headings stay visible while scrolling. Action menus open outside the table scroll area so the choices remain visible.

Two count-only columns follow Email: **Own** counts asset entries entered directly for the employee, and **Team** counts asset entries entered for their reporting employees and nested teams. Both display `0` when empty. These counts currently cover the browser-local Asset Report preview only; extend the aggregation when Mobile, SIM, and other assignment workflows are implemented. They are derived display values, not employee master fields, and are not part of the employee import template.

The Employee row **View** action opens an Employee Profile with identity, department, site, designation, manager, and contact details. Its Own and Team summaries show only assignment categories with records. If neither the employee nor the team has assignments, the profile displays a clear no-assignment message.

Asset entries and exit snapshots are browser-local preview data stored with Employee Master data in localStorage. No asset master, database, SQL Server, or server-side persistence is connected. If a record was changed to Exited directly using Edit, there may be no exit snapshot to display; use the Exit action to capture a complete report.

## Employee downloads and Asset Issue Form printing
The **Download Report** button creates a self-contained HTML report with employee details and only the Own/Team assignment sections that contain records. If there are no assignments, the report says so clearly. Open the downloaded file in a browser and use its print function to save or print it.

The Employee Actions menu option **Asset Report (Asset Issue Form)** opens a scope selector: Direct Assigned, Team Assigned, or Direct and Team Both Assigned. The printable A4 form opens in a new tab and shows only asset sections with matching records; empty scopes display a clear no-assignment message. Empty Mobile, SIM Card, and Other sections are omitted. Recorded notes appear in the Remarks / Notes section. Accessories / items included are currently removed from the employee preview and printout pending the planned Accessories Master. An **Add preview asset** control can add browser-local test entries. Pop-ups must be allowed for the local portal.

### Future print and accessory design reference

AMS-Test has an Accessory Master with Accessory Name, Asset Type, and Site; the Asset Issue Form prints only selected accessory checklist items. The future Django Accessories Master should link choices to the intended category/type (Laptop, Desktop, Printer, All-in-One Desktop, etc.) and replace the preview's free-text accessory entry. AMS-Test Asset Issue printing uses live assignments with Direct/Team/Both scopes; Asset Handover printing uses an exit-time snapshot with returned/given assets, team transfers, clearance items, lifecycle notes, and signatures. Its forms use a shared landscape print engine, company header, terms, remarks, and form metadata. This is a future design reference; the Django Employee page currently has no printed Handover form.

The Employee browser preview saves a hidden `assigned_at` timestamp when a preview asset assignment is recorded. Asset Issue Form No and Issue Date / Time use the latest assignment timestamp in the selected scope and remain stable when reprinted later. Print Date / Time shows when the print form is generated. Older preview rows without `assigned_at` recover the timestamp from their legacy `AR-<epoch-milliseconds>` record ID when available; only rows without that ID format fall back to their date-only Issue Date at 00:00:00. In the future Asset Master, write a hidden assignment timestamp when assigning an asset to an employee or team; items in one assignment batch should share that event timestamp. For Asset Handover, capture a hidden `handover_at` value with the exit snapshot, use it for the Handover Form No and Handover Date / Time, and show the later Print Date / Time separately. The entered Exit Date and the handover timestamp are separate values.

The Employee Actions menu keeps **Asset Report (Asset Issue Form)** visible but disabled when the employee has no assignment records in Own or Team categories. It is enabled when at least one assignment category contains records. Current preview data is browser-local; future Mobile, SIM Card, and Other categories use the same assignment-count gate.

The **Exit** action follows the AMS-Test offboarding layout. It shows employee details, requires Exit Date and a predefined Reason of Exit, and lists direct holdings with Return (In Store) selected by default or an optional transfer to another active employee. Team holdings are listed separately; an optional new Incharge/HOD updates direct reports' manager references. Facility rows (Email, ERP/Tally, VPN, building access, phone/extension, Mobile, SIM Card, shared drive/mail group) each have unchecked Revoke and N/A choices; selecting one clears the other. The separate Direct/Team assignment-category N/A fieldset is hidden for now; facility-level N/A remains available, including Mobile and SIM Card. The browser-local exit snapshot keeps dispositions, revoked/N/A facilities, team holdings, new Incharge, and handover timestamp. The current preview holds asset data only.

In the Exit facility checklist, Mobile and SIM Card use **Return** instead of Revoke; selecting Return and N/A are mutually exclusive. The facility labels include **VPN/Mobile & Laptop Internet Access** and **ERP/Remote & Tally Access**. When Mobile is marked Return, an optional **Mobile Backup & Reset** checkbox appears to confirm that mobile backup and factory reset are complete and the handset was returned to the employee after HR/Admin confirmation email. That confirmation is stored with the browser-local exit record and displayed in the Exit Report; no reimbursement is calculated. Other facilities retain the Revoke action.

After a successful Exit submission, the dialog closes and a confirmation message identifies the employee marked Exited. If a required value is missing, its field is scrolled into view so the browser validation message is easier to see.
Confirm Exit runs explicit form validation before submitting the Exit snapshot. The preview reports missing employee records, runtime errors, and local-storage failures; it restores preview data if saving fails and confirms successful saves.
The Employee JavaScript uses `$` and `$$` DOM selector helpers; the latter returns an array for loops over matching elements.

### Print form branding
Both Asset Issue and Asset Handover print forms currently display YOUR COMPANY NAME HERE. The heading is in employees/static/employees/js/employees.js.

### Asset Master preview
Open http://127.0.0.1:8000/assets/ or select Assets in the sidebar. Add an asset by selecting its type. The Asset ID is generated automatically on save; enter a Legacy Asset ID only to keep an existing identifier. Use the plus buttons to add missing lookups. Serial Number, model, invoice, cost, warranty, vendor and remarks are optional. Actions support assignment, return, transfer, replacement and lifecycle changes. Template, Import and Export work locally with spreadsheet files.

Records and assignment history are stored in this browser's local storage. They are not shared across devices and can be lost if browser data is cleared. Refresh other open Employee or Asset tabs after changes. No SQL Server connection is configured.

Asset imports add new records and reject duplicate IDs. Use YYYY-MM-DD or DD/MM/YYYY for text dates. Assigned status is managed through the assignment workflow.

Smart IDs use a type shortform and five-digit sequence, for example LT00001. The hidden AMS ID uses AMS-<type>-<ddmmyy>-<hhmmss>-<six-digit sequence>. On assignment, site and department shortforms are appended to the displayed ID. Legacy IDs remain unchanged. Run node assets/test_asset_ids.cjs for the ID helper tests.

Model Number is optional and can be entered in Add/Edit Asset or imported using the Model Number column.

### Spreadsheet menus
Select Template, Import or Export, then choose a format from the menu. Asset and Employee templates support .xlsx, .xls and .csv. Import and Export also support .xlsm and .xlsb. Asset Excel templates include a Read Me sheet; asterisks mark required columns and other template columns are labeled Optional. Existing Asset IDs update records during import. Leave IDs blank to generate new ones. Use Employee IDs for assignment columns. Existing holders must be changed through Return and Assign.

Product Number is optional and supported in Asset forms and spreadsheet exchange.

### Field tooltips
Hover over a field or menu choice, or move to it with the keyboard, to see guidance. Touching a field also shows its hint. Custom controls can provide a data-tooltip attribute.


### Legacy IDs and replacement without an old record
Enter the complete company ID in Legacy Asset ID, for example LT25HOHR or PC101SLPD. It remains unchanged when assigned or transferred. New IDs continue to be generated automatically. Recognized legacy codes reserve their type sequence. In Asset Assign or Replace, choose No Old Record and select a reason; a note is optional. The event appears in the asset's lifecycle history. Changes remain in the current browser.


### Asset assignment details
In Asset Master, choose Actions → Assign or Edit assignment. Open a person dropdown to search by name or ID. The plus button adds an Active employee inline. Select Other to enter an unlisted actual user. Direct Employee and assignment date are required. An actual user must differ from the responsible employee. Spreadsheet exports include Direct Employee ID, Actual User ID, Unlisted Actual User Name and Assignment Date. Data remains in this browser.


### Inventory roadmap preview
Use the sidebar to open the new inventory and report pages. Stock masters support restock and usage; spare usage can reference an asset. Assign mobiles and SIM cards from their Actions controls and select linked devices where applicable. System Administrator maintains lookup values. The top-right Preview role selector demonstrates permissions and the User Access & Roles page shows the audit log. This is browser-local and does not provide secure authentication. Export records before clearing browser storage. SQL Server remains disconnected; see docs/SQL_SERVER_PLAN.md. Dialogs now use up to 96% of the viewport width on smaller screens and wider layouts on desktop.

### Device and accessory notes

Use device Actions to assign, return, replace or change storage status. Exported device assignment columns are informational and must be changed using the assignment form. Asset spreadsheet Accessory IDs are separated by a vertical bar, for example ACC-00001|ACC-00003, and must match the asset category and type.

### Dashboard report

The Dashboard displays the original illustrative sample report. Its figures do not update from browser-local records. Other masters retain their own preview data.
