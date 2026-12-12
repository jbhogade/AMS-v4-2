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
Each Employee Master row has a single **Actions** dropdown. **View** and **Edit** remain available for each row. Active employees also show **Asset Report (Asset Issue Form)** and **Exit**; the Asset Report form accepts asset name, tag, category, issue date, accessories, and notes. Confirming the Exit form changes the employee status to Exited and captures the then-current asset entries in an exit snapshot. For Exited employees, the menu shows **Exit Report (Asset Handover Form)** in place of Asset Report and Exit. The report displays employee, exit, handover, and asset snapshot details.

The Employee Master table displays up to five rows in its viewport at once. Use the table's inner vertical scrollbar to review more records; the table headings stay visible while scrolling. Action menus open outside the table scroll area so the choices remain visible.

Two count-only columns follow Email: **Own** counts asset entries entered directly for the employee, and **Team** counts asset entries entered for their reporting employees and nested teams. Both display `0` when empty. These counts currently cover the browser-local Asset Report preview only; extend the aggregation when Mobile, SIM, and other assignment workflows are implemented. They are derived display values, not employee master fields, and are not part of the employee import template.

The Employee row **View** action opens an Employee Profile with identity, department, site, designation, manager, and contact details. Its Own and Team summaries show counts for Assets, Mobile, SIM Card, and Other. The current browser preview has asset issue entries only; those counts also show in asset detail lists, while Mobile, SIM Card, and Other remain zero until their assignment workflows are added.

Asset entries and exit snapshots are browser-local preview data stored with Employee Master data in localStorage. No asset master, database, SQL Server, or server-side persistence is connected. If a record was changed to Exited directly using Edit, there may be no exit snapshot to display; use the Exit action to capture a complete report.

