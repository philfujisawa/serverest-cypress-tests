const registerPage = require('../../support/pages/register.page');
const { buildUser } = require('../../support/utils/data-factory');

describe('User Registration', () => {
  beforeEach(() => {
    registerPage.visit();
  });

  it('registers a new user with valid, unique data', () => {
    const user = buildUser();

    registerPage.register(user);

    registerPage.getSuccessAlert().should('contain.text', 'Cadastro realizado com sucesso');
  });

  it('rejects registration when the email is already in use', () => {
    const user = buildUser();
    registerPage.register(user);
    registerPage.getSuccessAlert().should('contain.text', 'Cadastro realizado com sucesso');

    registerPage.visit();
    registerPage.register(user);

    registerPage.getErrorAlert().should('contain.text', 'Este email já está sendo usado');
  });
});
