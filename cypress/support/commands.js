const apiUrl = () => Cypress.env('apiUrl');

// ---------------------------------------------------------------------------
// The public ServeRest environment occasionally answers with a transient
// 503 when it is under load. That is an infrastructure hiccup, not the
// behaviour under test, so requests get a couple of short-lived retries
// here instead of every spec having to guard against it individually.
// ---------------------------------------------------------------------------
const TRANSIENT_STATUS_CODE = 503;
const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

function requestWithRetry(options, attempt = 1) {
  return cy.request({ ...options, failOnStatusCode: false }).then((response) => {
    if (response.status === TRANSIENT_STATUS_CODE && attempt < MAX_ATTEMPTS) {
      cy.wait(RETRY_DELAY_MS);
      return requestWithRetry(options, attempt + 1);
    }
    return response;
  });
}

// ---------------------------------------------------------------------------
// Low-level API commands. Shared by the API spec files and by E2E specs that
// need to arrange/tear down data through the API instead of the UI.
// ---------------------------------------------------------------------------

Cypress.Commands.add('apiCreateUser', (user) => requestWithRetry({
  method: 'POST',
  url: `${apiUrl()}/usuarios`,
  body: user,
}));

Cypress.Commands.add('apiDeleteUser', (userId) => requestWithRetry({
  method: 'DELETE',
  url: `${apiUrl()}/usuarios/${userId}`,
}));

Cypress.Commands.add('apiLogin', (credentials) => requestWithRetry({
  method: 'POST',
  url: `${apiUrl()}/login`,
  body: credentials,
}));

Cypress.Commands.add('apiCreateProduct', (product, token) => requestWithRetry({
  method: 'POST',
  url: `${apiUrl()}/produtos`,
  headers: token ? { Authorization: token } : {},
  body: product,
}));

Cypress.Commands.add('apiDeleteProduct', (productId, token) => requestWithRetry({
  method: 'DELETE',
  url: `${apiUrl()}/produtos/${productId}`,
  headers: { Authorization: token },
}));

// ---------------------------------------------------------------------------
// E2E auth helper.
//
// The public ServeRest API is backed by multiple stateless instances: a user
// created a moment ago can briefly (or, in practice, indefinitely for the
// remainder of the run) fail to authenticate depending on which instance
// answers the login request. Logging in through the UI with a just-created
// user is therefore not a reliable way to arrange state for specs that are
// not themselves testing the login flow.
//
// To keep specs deterministic, UI scenarios that merely need an authenticated
// session (e.g. the product search spec) authenticate through the API using
// the suite's stable seed account and inject the resulting session into
// localStorage before the app boots, exactly as the app itself would after a
// successful login.
// ---------------------------------------------------------------------------
Cypress.Commands.add('loginBySeedAdmin', (path = '/admin/home') => {
  const { email, password } = Cypress.env('seedAdmin');

  return cy.apiLogin({ email, password }).then((response) => {
    expect(response.status, 'seed admin login status').to.eq(200);

    cy.visit(path, {
      onBeforeLoad(win) {
        win.localStorage.setItem('serverest/userEmail', email);
        win.localStorage.setItem('serverest/userToken', response.body.authorization);
      },
    });

    return cy.wrap(response.body.authorization);
  });
});
