# ServeRest Cypress Test Suite

Automated end-to-end (UI) and API test suite for the [ServeRest](https://serverest.dev) demo
application, built with [Cypress](https://www.cypress.io/) and JavaScript.

| | |
| --- | --- |
| **Frontend under test** | https://front.serverest.dev/ |
| **API under test** | https://serverest.dev/ ([Swagger docs](https://serverest.dev/)) |
| **Framework** | Cypress 15 |
| **Language** | JavaScript (Node.js) |
| **Design patterns** | Page Object Model, Arrange-Act-Assert |

## Table of contents

- [Test scenarios](#test-scenarios)
- [Project structure](#project-structure)
- [Design decisions & known environment constraints](#design-decisions--known-environment-constraints)
- [Requirements](#requirements)
- [Setup](#setup)
- [Running the tests](#running-the-tests)
- [Linting](#linting)
- [CI](#ci)

## Test scenarios

Every scenario below follows the **Arrange-Act-Assert** structure and covers one positive and
one negative case per feature, as required by the assignment.

### Frontend (E2E) — `cypress/e2e/frontend`

| Spec file | Scenario | Type | Key assertion |
| --- | --- | --- | --- |
| `user-registration.cy.js` | Register a new user with valid, unique data | Positive | Success alert reads *"Cadastro realizado com sucesso"* |
| `user-registration.cy.js` | Register with an email that is already in use | Negative | Error alert reads *"Este email já está sendo usado"* |
| `login.cy.js` | Log the seed administrator into the dashboard | Positive | Redirects to `/admin/home` and shows the logout button |
| `login.cy.js` | Log in with invalid credentials | Negative | Error alert reads *"Email e/ou senha inválidos"*, stays on `/login` |
| `product-search.cy.js` | Search for a product that exists in the catalog | Positive | Matching product card is rendered |
| `product-search.cy.js` | Search for a term that matches no product | Negative | Empty-state message *"Nenhum produto foi encontrado"* is shown |

### API — `cypress/e2e/api`

| Spec file | Endpoint | Scenario | Type | Expected result |
| --- | --- | --- | --- | --- |
| `users.cy.js` | `POST /usuarios` | Create a user with valid, unique data | Positive | `201` + success message + generated `_id` |
| `users.cy.js` | `POST /usuarios` | Create a user with a duplicate email | Negative | `400` + *"Este email já está sendo usado"* |
| `login.cy.js` | `POST /login` | Authenticate with valid credentials | Positive | `200` + bearer `authorization` token |
| `login.cy.js` | `POST /login` | Authenticate with an incorrect password | Negative | `401` + *"Email e/ou senha inválidos"* |
| `products.cy.js` | `POST /produtos` | Create a product as an authenticated administrator | Positive | `201` + success message + generated `_id` |
| `products.cy.js` | `POST /produtos` | Create a product with no authorization token | Negative | `401` + *"Token de acesso ausente, inválido, expirado ou usuário do token não existe mais"* |

## Project structure

```text
serverest-cypress-tests/
├── .github/workflows/
│   └── cypress.yml            CI: runs the frontend and API suites on push/PR
├── cypress/
│   ├── e2e/
│   │   ├── api/                API scenarios (cy.request only, no browser needed)
│   │   │   ├── users.cy.js
│   │   │   ├── login.cy.js
│   │   │   └── products.cy.js
│   │   └── frontend/            UI scenarios, driven through Page Objects
│   │       ├── user-registration.cy.js
│   │       ├── login.cy.js
│   │       └── product-search.cy.js
│   └── support/
│       ├── commands.js          Reusable API commands + the seed-admin auth helper
│       ├── e2e.js                Support file entry point
│       ├── pages/                One Page Object class per screen under test
│       │   ├── login.page.js
│       │   ├── register.page.js
│       │   └── home.page.js
│       └── utils/
│           └── data-factory.js  Faker-based builders for users and products
├── cypress.config.js
├── eslint.config.js
├── .prettierrc.json
└── package.json
```

- **Page Object Model** — every screen under test exposes its locators and actions as methods on
  a single class (e.g. `loginPage.login(email, password)`), so a spec reads like a user story and
  a markup change only requires touching one file.
- **No hardcoded test data** — users and products are generated at runtime with
  [`@faker-js/faker`](cypress/support/utils/data-factory.js), each with a unique, timestamp-based
  email, so re-running the suite never collides with data from a previous run.

## Design decisions & known environment constraints

ServeRest is a public, shared demo API, which introduces a couple of quirks the suite is
designed around:

- **Fresh users can't reliably log in right after being created.** The API runs multiple
  stateless instances without shared state, so a user created a second ago can fail to
  authenticate depending on which instance answers the next request. UI scenarios that merely
  need an authenticated session (e.g. product search) don't chain "register → log in" through the
  UI; they authenticate through the API with a stable seed account and inject the resulting
  session into `localStorage`, exactly as the app does after a real login
  (`loginBySeedAdmin` in `cypress/support/commands.js`). This keeps each spec focused on the
  feature it actually tests instead of also depending on the login flow's reliability.
- **Cross-channel setup can hit a different instance than the action under test.** For the same
  reason, the "duplicate email" registration test does not arrange its precondition via
  `cy.request` and then act via the UI — it registers the same user twice through the UI itself,
  so both requests go through the same channel.
- **The seed account is a public fixture, not a secret.** `fulano@qa.com` / `teste` is the
  account ServeRest itself documents and seeds on every instance. It's used only to arrange an
  authenticated session and is overridable via the `CYPRESS_SEED_ADMIN_EMAIL` /
  `CYPRESS_SEED_ADMIN_PASSWORD` environment variables.
- **Transient `503` responses.** Under load, the public API occasionally answers a request with
  `503`. The API commands in `cypress/support/commands.js` retry that specific status a couple of
  times with a short delay before giving up, so a momentary hiccup doesn't fail a test whose
  actual behavior under test is unrelated to server load.
- **Generous timeouts and retries.** `defaultCommandTimeout` is raised to 15s because the public
  environment can take longer than Cypress' 4s default to respond, and `retries.runMode` is set
  to `2` to absorb any remaining flakiness of a public, rate-limited demo environment in CI
  (retries are disabled in interactive `open` mode, where a failure should be investigated
  immediately).

## Requirements

- Node.js 18+
- npm
- Google Chrome (only needed to run the suite in headed mode; headless runs use Cypress' bundled
  Electron browser)

## Setup

```bash
npm install
```

## Running the tests

| Command | Runs | Browser |
| --- | --- | --- |
| `npm test` | The full suite (frontend + API) | Headless (Electron) |
| `npm run test:e2e` | Only the 3 frontend E2E scenarios | Headless (Electron) |
| `npm run test:e2e:headed` | Only the 3 frontend E2E scenarios, with the browser window visible | Headed (Chrome) |
| `npm run test:api` | Only the 3 API scenarios | N/A (no browser) |
| `npm run cypress:open` | Opens the interactive Cypress Test Runner | Your choice |

```bash
npm test
npm run test:e2e
npm run test:e2e:headed
npm run test:api
npm run cypress:open
```

## Linting

```bash
npm run lint
```

## CI

[`.github/workflows/cypress.yml`](.github/workflows/cypress.yml) runs the frontend and API suites
in parallel on every push and pull request against `main`, uploading screenshots as artifacts on
failure.
