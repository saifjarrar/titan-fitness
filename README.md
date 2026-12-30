# Titan Fitness — Angular Frontend

**[Open the interactive demo](https://titan-fitness-vtbu.onrender.com/?demo=1)** · No account required. Try a check-in, browse members or reserve a class. Changes stay in this browser tab and reset on refresh. Use fictional details only.

The [staff portal](https://titan-fitness-vtbu.onrender.com/) requires a verified manager account. Choose **Exit demo** to return to it.

## Run locally

1. Configure SQL Server, manager email and SMTP using the API setup guide.
2. Start the API with its http launch profile on localhost port 5298.
3. Run npm ci, then npm start and open http://localhost:4200.

Angular proxies /api to the local API. Serve both applications under one HTTPS origin in production. The API reads and writes gym records. The portal loads collections after login and filters them in memory. Reload to see changes made by another manager.

For first access, use **Forgot password?** with the configured initial manager email. For later accounts use **Manager access** to invite another manager. Invited staff can enter a code from the login screen. A code expires after ten minutes.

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

The API persists gym records in SQL Server.
