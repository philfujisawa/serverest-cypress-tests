const apiUrl = () => Cypress.env('apiUrl');

// Retries transient 503s from the public API; not a real assertion failure.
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

// Logs in through the API and injects the session into localStorage instead
// of driving the login UI, since freshly created users can't reliably log in
// right after creation on this public multi-instance environment.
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
