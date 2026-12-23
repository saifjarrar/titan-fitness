# Angular page boundaries

Each commit must change exactly one file. Write a clear subject describing the action and its purpose. Commit related files separately, even for the same page. Use the table to choose a message scope.

Trace each route in `src/app/features/*/*.routes.ts` to its component. Commit TypeScript, HTML, CSS, service, model and test files separately.

| Route | Commit scope |
| --- | --- |
| `/dashboard` | `dashboard` |
| `/members` | `members-list` |
| `/members/:id` | `member-profile` |
| `/members/:id/freeze` | `freeze-membership` |
| `/plans` | `plans-list` |
| `/plans/new`, `/plans/:id`, `/plans/:id/edit` | `plan-details` |
| `/classes` | `class-schedule` |
| `/classes/:id/book` | `book-session` |

Apply the same rule to other routes. Keep modes of a single form together when they share the same component and purpose. Include Add Member with the directory and Edit Member with the profile. Treat the global New Check-in dialog as its own workflow.

Split edits to shared services, route files and global styles by page. Include a reusable prerequisite once with the first page that needs it. Keep other pages' specific changes in their own commits. For independent work such as agent documentation, name the actual scope. Never use a generic scope to bundle several pages.
