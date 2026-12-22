# SQL Server integration plan

## Status
The portal currently uses browser-local preview data. No SQL Server connection, credentials, migration or production authentication has been configured. Review and approve the workflows before enabling persistence.

## Proposed entities
| Table | Purpose and key relationships |
| --- | --- |
| Sites, Departments, Designations | Unique short codes and names |
| AssetCategories, AssetTypes, Makes | Type belongs to category; make belongs to type |
| Employees | Company ID, department, site, manager foreign key and status |
| Assets | Stable internal key, unique company/legacy ID, generated ID, type, purchase and condition fields |
| Mobiles, SimCards | Stable IDs, unique SIM number, optional current mobile–SIM link |
| Assignments | Item reference, responsible employee, optional actual employee or unlisted name, issue/return dates and timestamps |
| AssignmentEvents | Immutable assignment changes, replacements, site transfers, reason and notes |
| StockItems, StockMovements | Consumables and spare parts, site, quantity and restock/usage ledger; optional asset link |
| Accessories, AssignmentAccessories | Category/type compatibility and issue-time accessory snapshots |
| ExitReports, ExitSnapshots | Exit decisions, facility actions, assignment and reporting-line snapshots for reactivation |
| Users, Roles, RolePermissions, AuditEvents | Server-enforced authorization and append-only audit trail |

## Integration sequence
1. Review IDs, field sizes, uniqueness and retention with the team.
2. Configure an approved SQL Server instance using environment variables and a supported ODBC driver. Keep secrets outside Git.
3. Add Django models and migrations, transaction boundaries and concurrency checks. Enforce one active assignment per item and one active mobile link per SIM.
4. Implement authenticated Django views and server-side validation and permissions. Replace browser writes with CSRF-protected requests.
5. Export and validate preview data before a controlled import. Preserve stable IDs, assignment timestamps and historical snapshots.
6. Test backup and restore, concurrent updates, authorization, audit integrity and rollback on a non-production database.

The preview role selector and audit log are demonstrations. They are editable in browser storage and must not be used as production security controls.
