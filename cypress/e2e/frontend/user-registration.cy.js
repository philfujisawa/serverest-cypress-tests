const registerPage = require('../../support/pages/register.page');
const { buildUser } = require('../../support/utils/data-factory');

describe('User Registration', () => {
  beforeEach(() => {
    registerPage.visit();
  });

  it('registers a new user with valid, unique data', () => {
    // Arrange
    const user = buildUser();

    // Act
    registerPage.register(user);

    // Assert
    registerPage.getSuccessAlert().should('contain.text', 'Cadastro realizado com sucesso');
  });

  it('rejects registration when the email is already in use', () => {
    // Arrange
    const user = buildUser();
    cy.apiCreateUser(user);

    // Act
    registerPage.register(user);

    // Assert
    registerPage.getErrorAlert().should('contain.text', 'Este email já está sendo usado');
  });
});
