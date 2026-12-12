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


## Employees page preview
With Django running, open http://127.0.0.1:8000/employees/. This page follows employee directory fields and workflow patterns from the public jbhogade/AMS-Test reference. Sample records are in employees/views.py. Search, site/status filters, profile view, add/edit, and CSV export run in the browser. Additions and edits are stored only in this browser local storage; they are never sent to Django or a database. Clear this site's local browser storage to restore the original sample records.

The page is in the separate employees Django app. Dashboard and Employees share dashboard/templates/dashboard/base.html. Employees is linked from the shared dashboard sidebar.


### Employees navigation and readability
The shared sidebar now includes an Employees link. The employee directory uses larger table text and keeps horizontal scrolling on narrow screens.

Typography was enlarged across the Dashboard and Employees page. Long table values wrap; the Employees table remains horizontally scrollable on narrow viewports.


## Employees preview workflows
Open http://127.0.0.1:8000/employees/ after starting Django. This page follows the Employee Master flows in the public jbhogade/AMS-Test reference while using the current AMS-v4-2 Django layout and themes.

The browser-only Employees preview includes employee add/edit and manager links, department/designation lookups, sortable and filterable directory, profile and holdings view, asset assignment/reassignment, exit checklist with asset/accessory dispositions and facility access checklist, saved exit handover and reactivation, printable assignment/issue/profile/exit reports, CSV/Excel import and export, import template downloads, and row-level import feedback. Demo employees and holdings are supplied by employees/views.py. All edits, assignments, exit snapshots, and imports are stored in this browser's localStorage. They are not sent to Django and no database is connected. Clear the site's browser storage to restore the original illustrative records.

Excel support uses the bundled SheetJS browser library in employees/static/employees/vendor. CSV import/export and templates remain available if Excel support is unavailable. Import columns are empId, name, dept, designation, site, reportsTo, managerId, contact, email, status. Required fields are empId, name, dept, designation. Unknown departments and designations are added to the preview lookup lists. Manager resolution is attempted after employee rows are imported.

The dashboard theme selector and all seven glass themes are unchanged. Employee styles are scoped to employees/static/employees/css/employees.css and the page markup is in employees/templates/employees/index.html. Browser workflow logic is in employees/static/employees/js/employees.js.

For a shared preview, run `python manage.py runserver 0.0.0.0:8014` on the development computer and open `http://<development-computer-ip>:8014/employees/` from a trusted LAN device. Keep Django's development server off public networks.



## Employee Master update
The Employee Master form is grouped into Identity, Work Details, and Contact. Employee ID (Legacy), Employee Name, Department, and Designation are required. New employees default to Active; status is editable when updating an existing employee. Department, Designation, and Site/Location have inline quick-add controls that collect the full name and a unique 2–5 character alphanumeric short name.

Use the controls next to Add Employee for template, import, and export. CSV, .xls, and .xlsx templates mark required headings with an asterisk; Excel templates include a Read Me worksheet. Imports accept .csv, .xls, .xlsx, .xlsm, and .xlsb. Exports include all employee records currently saved in this browser. Employee ID and Employee Name remain pinned on the left of the directory table, and row actions remain pinned on the right while scrolling. The seven-theme selector is in the shared top-right header. No database connection has been added.
