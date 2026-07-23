const loginPage = require('../../support/pages/login.page');

describe('Login', () => {
  beforeEach(() => {
    loginPage.visit();
  });

  it('logs the seed administrator into their dashboard', () => {
    const { email, password } = Cypress.env('seedAdmin');

    loginPage.login(email, password);

    cy.location('pathname').should('eq', '/admin/home');
    cy.get('[data-testid="logout"]').should('be.visible');
  });

  it('shows an error message for invalid credentials', () => {
    const invalidEmail = 'not-a-real-user@serverest-tests.com';
    const invalidPassword = 'wrong-password';

    loginPage.login(invalidEmail, invalidPassword);

    loginPage.getErrorAlert().should('contain.text', 'Email e/ou senha inválidos');
    cy.location('pathname').should('eq', '/login');
  });
});
