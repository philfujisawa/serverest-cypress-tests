const loginPage = require('../../support/pages/login.page');

describe('Login', () => {
  beforeEach(() => {
    loginPage.visit();
  });

  it('logs the seed administrator into their dashboard', () => {
    // Arrange
    const { email, password } = Cypress.env('seedAdmin');

    // Act
    loginPage.login(email, password);

    // Assert
    cy.location('pathname').should('eq', '/admin/home');
    cy.get('[data-testid="logout"]').should('be.visible');
  });

  it('shows an error message for invalid credentials', () => {
    // Arrange
    const invalidEmail = 'not-a-real-user@serverest-tests.com';
    const invalidPassword = 'wrong-password';

    // Act
    loginPage.login(invalidEmail, invalidPassword);

    // Assert
    loginPage.getErrorAlert().should('contain.text', 'Email e/ou senha inválidos');
    cy.location('pathname').should('eq', '/login');
  });
});
