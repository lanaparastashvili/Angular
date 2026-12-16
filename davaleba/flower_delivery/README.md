# FlowerShop

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.1.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
npm run build -- --configuration production
```

This writes the production site to `dist/flower-shop/browser/`.

## Deploying on Render

The repository-root `render.yaml` configures this project as a Render Static Site. It builds from `davaleba/flower_delivery`, publishes `dist/flower-shop/browser/`, and rewrites client-side routes to `index.html` so direct navigation and refreshes work.

To deploy through GitHub:

1. Push the project to the `main` branch of the connected GitHub repository.
2. In Render, choose **New → Blueprint** and connect the repository.
3. Select `main`, then apply the Blueprint. Render reads `render.yaml` from the repository root and creates the `flower-delivery` Static Site.
4. Wait for the first deploy to finish and open its `onrender.com` URL. Refresh routes such as `/shop/category/fresh`, `/sign-in`, and `/checkout` to confirm SPA routing.

If configuring a Static Site manually instead of using the Blueprint, use:

- **Root Directory:** `davaleba/flower_delivery`
- **Build Command:** `npm ci --include=dev && npx ng build flower-shop --configuration production`
- **Publish Directory:** `dist/flower-shop/browser`
- **Rewrite Rule:** `/*` → `/index.html`
- **Environment Variable:** `SKIP_INSTALL_DEPS=true` (prevents a second automatic dependency install)

Authentication and cart data are stored in the user's browser LocalStorage; they do not require deployment secrets or a backend. This is demo authentication, not production-grade account security: credentials are browser-local, so do not use real or reused passwords.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
