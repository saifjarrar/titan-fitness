# Titan Fitness — Angular Frontend

Frontend-only Titan Fitness Staff Portal built with Angular 20 standalone components.

## Data

There is **no backend** in this project.
All starter data is stored as JSON files in:

`src/assets/data/`

- `members.json`
- `classes.json`
- `trainers.json`
- `plans.json`
- `checkins.json`

Angular services load the JSON data into Signals and handle filtering, paging, create and update operations in browser memory.

> Changes made while the app is running are temporary and reset when the page is refreshed. The JSON files are the initial data source.

## Run

```bash
npm install
npm start
```

Then open:

`http://localhost:4200`

## Main Angular concepts used

- Standalone components
- Signals: `signal`, `computed`, `effect`
- Lazy-loaded routes
- Route parameters and query/filter state
- `@if` / `@for`
- Property and event binding
- `input()` / `output()`
- Injectable services + RxJS `of()` / `subscribe()` for the frontend mock data flow
- Custom directives
- Built-in and custom pipes
- Reusable components
- Angular Material `MatDialog`

No Node API, REST backend, database server, or HTTP interceptor is required.
## Frontend architecture

The application follows a feature-first Angular structure. Each feature owns its routes, screens, and domain services; cross-feature UI building blocks live in shared.

```text
src/app/
  core/                 # app-wide infrastructure and singleton services
  features/
    dashboard/          # dashboard and check-in workflows
    members/             # member directory, profile, freeze workflow
    classes/             # schedule, class details, booking workflows
    trainers/            # trainer directory and profiles
    plans/               # membership plans and details
  shared/
    components/          # reusable dialogs, badges, pagination
    directives/
    pipes/
    services/
  models/                # shared domain contracts
  app.ts                 # root shell component
  app.html               # root shell template
  app.css                # root shell styles
```

### Component file convention

Components use separate files rather than inline templates:

- `<component>.ts` — component state, inputs/outputs, and behavior.
- `<component>.html` — Angular template.
- `<component>.css` — component-scoped styles.

Global design tokens and application-wide layout rules remain in `src/styles.css`. Feature services and JSON seed data remain frontend-only; runtime changes are still in-memory unless persisted by a backend.

### Refactor workflow

Work is being performed on `refactor/feature-based-structure`. The original history is preserved on `backup/pre-feature-refactor-2026-11-30`.