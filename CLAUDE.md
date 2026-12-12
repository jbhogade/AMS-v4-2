# AMS-v4-2 Project Guide

## Project
A step-by-step Django portal to manage assets, consumables, spare parts, equipment, and accessories.

## Stack
Python 3.10+, Django 5.2, Django templates, CSS and small browser-side JavaScript. The current dashboard uses illustrative in-memory data and Django's dummy database backend.

## Decisions
- Build the site completely in Django; no .NET API.
- Start with the report-only dashboard; add each page to the shared navigation when it is ready for review.
- No database connection or persistence in this milestone.
- Provide seven selectable glass-style themes.
- Consider SQL Server only in a later, separately reviewed phase.
- Build and confirm one page at a time.
- Record every code update in CHANGELOG.md with date, time, and summary.

## Status
Dashboard and Employees page created and ready for review. The whole AMS is not complete; remaining inventory pages, authentication, server-side persistence, SQL Server, and deployment are future work.

Update this file with scope and status after each project change.

- LAN preview: the current trusted development host 192.168.0.9 is allowed in ALLOWED_HOSTS.

- Employees is a separate Django app at /employees/; it has no database writes and is linked from the shared sidebar.



- Added the Employees sidebar link and increased employee record table font sizes for readability.


- Increased typography across Dashboard and Employees; table values wrap for readability.


## Employee master implementation (2026-12-08)
The Employees page now adapts directory, profile, assignment, reassignment, exit handover, reactivation, issue report, import/export, and lookup workflows from AMS-Test. It remains a Django template app with fictional records and browser localStorage only. It does not call a .NET API or a database. SheetJS is bundled locally for Excel import/export; CSV remains supported. The existing seven themes and appearance system remain unchanged. For prerequisites and run steps see SETUP.md. Review employee workflow code in employees/static/employees/js/employees.js, markup in employees/templates/employees/index.html, styles in employees/static/employees/css/employees.css, and demo records in employees/views.py.



## Employee Master decisions (2026-12-12)
The Django Employees page retains browser-only sample and localStorage data, existing employee assignment, holdings, and handover workflows, plus the Employee Master fields and compact form. Required fields are Employee ID (Legacy), Employee Name, Department, and Designation. New employees default to Active; Status appears for edits. Department, Designation, and Site/Location can be added inline with a unique 2–5 character alphanumeric short name. Templates/import/export support CSV and Excel formats (.xls, .xlsx; import also accepts .xlsm and .xlsb); template headings star required fields. The shared theme selector is beside the preview user badge. Employee ID and Employee Name plus the final Actions column stay pinned during horizontal scrolling. No database is connected; SQL Server remains a future decision.
