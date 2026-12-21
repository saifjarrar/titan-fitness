# Titan Fitness — Angular Frontend

Frontend-only Titan Fitness Staff Portal built with Angular 20 standalone components.

## Data

There is **no backend** in this project. All starter data is stored as JSON files in `src/assets/data/`:

- `members.json`
- `classes.json`
- `trainers.json`
- `plans.json`
- `checkins.json`

Feature services load the JSON data into Signals and handle filtering, paging, create, and update operations in browser memory.

> Changes made while the app is running are temporary and reset when the page is refreshed. The JSON files are the initial data source.

## Run

```bash
npm install
npm start
```

Then open `http://localhost:4200`.

## Main Angular concepts used

- Standalone components
- Signals: `signal`, `computed`, `effect`
- Lazy-loaded feature routes and standalone components
- Route parameters and query/filter state
- `@if` / `@for`
- Property and event binding
- `input()` / `output()`
- Injectable feature services + RxJS `of()` / `subscribe()` for the frontend mock data flow
- Custom directives and pipes
- Reusable shared components
- Angular Material `MatDialog`

No Node API, REST backend, database server, or HTTP interceptor is required.

## Feature-first architecture

Every business area is self-contained under `src/app/features/<feature>/`. The root component hosts the router. The main layout owns navigation, global search and the shared shell.

```text
src/app/
  core/
    layouts/
      main-layout/
    models/
      api-list.model.ts
  features/
    dashboard/
      components/
        new-checkin-dialog/
        dashboard/
          dashboard.ts
          dashboard.html
          dashboard.css
      models/
        check-in.model.ts
      services/
        checkin.service.ts
      dashboard.routes.ts
    members/
      components/
        members/
        add-member-dialog/
        filter-dialog/
        edit-member-dialog/
        member-profile/
        freeze-membership/
      models/
        member.model.ts
      services/
        member.service.ts
      members.routes.ts
    classes/
      components/
        classes/
        class-details/
        book-session/
        book-session-member/
      models/
        fitness-class.model.ts
      services/
        class.service.ts
      classes.routes.ts
    trainers/
      components/
        trainers/
        trainer-details/
      models/
        trainer.model.ts
      services/
        trainer.service.ts
      trainers.routes.ts
    plans/
      components/
        plans/
        plan-details/
      models/
        plan.model.ts
      services/
        plan.service.ts
      plans.routes.ts
  shared/
    components/
    utils/
    directives/
    pipes/
    services/
  app.ts
  app.html
  app.css
  app.routes.ts
```

### Component convention

Each component lives in its own folder and keeps its TypeScript, template, and styles together:

- `<component>/<component>.ts` — component state, inputs/outputs, and behavior.
- `<component>/<component>.html` — Angular template.
- `<component>/<component>.css` — component-scoped styles.

### Routing and lazy loading

The root `app.routes.ts` mounts the features under `MainLayoutComponent` and lazy-loads each feature's route file with `loadChildren`. The feature route file lazy-loads its standalone screens with `loadComponent`, so screens are loaded only when their route is visited.

### Shared vs. feature-owned code

- `features/<feature>/services` and `features/<feature>/models` contain domain-specific logic and contracts.
- `core/models` contains generic application-wide contracts such as `ApiList<T>`.
- `shared` contains reusable UI, directives, pipes, and cross-feature utilities.
- `src/styles.css` remains the home for global design tokens and application-wide layout rules.

The New Check-in dialog loads on demand. The member booking view is available at `/classes/book-session-member`.

Feature data remains frontend-only and in-memory until a backend/persistence layer is introduced.
