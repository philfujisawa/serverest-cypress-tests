# ServeRest Cypress Test Suite

Automated end-to-end (UI) and API test suite for the [ServeRest](https://serverest.dev) demo
application, built with [Cypress](https://www.cypress.io/) and JavaScript.

- Frontend under test: https://front.serverest.dev/
- API under test: https://serverest.dev/ ([Swagger docs](https://serverest.dev/))

## Scenarios

### Frontend (E2E) — `cypress/e2e/frontend`

| Spec | Scenario | Type |
| --- | --- | --- |
| `user-registration.cy.js` | Register a new user with valid, unique data | Positive |
| `user-registration.cy.js` | Reject registration when the email is already in use | Negative |
| `login.cy.js` | Log the seed administrator into the dashboard | Positive |
| `login.cy.js` | Show an error for invalid credentials | Negative |
| `product-search.cy.js` | Find a product that exists in the catalog | Positive |
| `product-search.cy.js` | Show an empty state for a term that matches no product | Negative |

### API — `cypress/e2e/api`

| Spec | Endpoint | Scenario | Type |
| --- | --- | --- | --- |
| `users.cy.js` | `POST /usuarios` | Create a user with valid, unique data | Positive |
| `users.cy.js` | `POST /usuarios` | Reject a duplicate email | Negative |
| `login.cy.js` | `POST /login` | Authenticate and receive a bearer token | Positive |
| `login.cy.js` | `POST /login` | Reject an incorrect password | Negative |
| `products.cy.js` | `POST /produtos` | Create a product as an authenticated administrator | Positive |
| `products.cy.js` | `POST /produtos` | Reject creation without an authorization token | Negative |

## Project structure

```
cypress/
├── e2e/
│   ├── api/                 # API scenarios (cy.request only)
│   └── frontend/            # UI scenarios (Page Object based)
├── support/
│   ├── commands.js          # Reusable API commands + auth helper
│   ├── e2e.js                # Support file entry point
│   ├── pages/                # Page Objects (one class per screen)
│   └── utils/
│       └── data-factory.js  # Faker-based builders for test data
cypress.config.js
```

- **Page Object Model**: every screen under test (`login.page.js`, `register.page.js`,
  `home.page.js`) exposes actions and locators as methods, so specs read like user stories and
  a UI change only requires touching one file.
- **AAA pattern**: every test body is structured and commented as **Arrange / Act / Assert** for
  readability.
- **No hardcoded test data**: users and products are generated at runtime with
  [`@faker-js/faker`](cypress/support/utils/data-factory.js), each with a unique, timestamp-based
  email so re-running the suite never collides with data from a previous run.

## Design decisions & known environment constraints

ServeRest is a public, shared demo API, which introduces a couple of quirks the suite is
designed around:

- **Fresh users can't reliably log in right after being created.** The API is backed by multiple
  stateless instances without shared state, so a user created a second ago can fail to
  authenticate depending on which instance answers the login request. For this reason, UI
  scenarios that merely need an authenticated session (e.g. product search) don't chain
  "register → log in" through the UI; they authenticate through the API using a stable seed
  account and inject the resulting session into `localStorage`, exactly as the app does after a
  real login (see `loginBySeedAdmin` in `cypress/support/commands.js`). This keeps each spec
  focused on the feature it actually tests instead of also depending on the login flow's
  reliability.
- **The seed account is a public fixture, not a secret.** `fulano@qa.com` / `teste` is the
  account ServeRest itself documents and seeds on every instance. It's used only to arrange an
  authenticated session and is overridable via `CYPRESS_SEED_ADMIN_EMAIL` /
  `CYPRESS_SEED_ADMIN_PASSWORD` env vars.
- **Transient `503` responses.** Under load, the public API occasionally answers a request with
  `503`. The API commands in `cypress/support/commands.js` retry that specific status a couple of
  times with a short delay before giving up, so a momentary hiccup doesn't fail a test whose
  actual behavior under test is unrelated to server load.
- **Generous timeouts.** `defaultCommandTimeout` is raised to 15s in `cypress.config.js` because
  the public environment can take longer than Cypress' 4s default to respond.
- **Test retries.** `retries.runMode` is set to `2` to absorb any remaining flakiness of a public,
  rate-limited demo environment in CI, without masking real regressions (retries are disabled in
  interactive `open` mode, where a failure should be investigated immediately).

## Requirements

- Node.js 18+
- npm

## Setup

```bash
npm install
```

## Running the tests

```bash
# Everything, headless
npm test

# Only the frontend E2E suite
npm run test:e2e

# Only the API suite
npm run test:api

# Interactive Cypress runner
npm run cypress:open
```

## Linting

```bash
npm run lint
```

## CI

`.github/workflows/cypress.yml` runs the frontend and API suites in parallel on every push and
pull request against `main`, uploading screenshots as artifacts on failure.
