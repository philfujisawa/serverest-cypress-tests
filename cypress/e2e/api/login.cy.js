describe('API - Login', () => {
  it('authenticates the seed administrator and returns a bearer token', () => {
    const { email, password } = Cypress.env('seedAdmin');

    cy.apiLogin({ email, password }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.message).to.eq('Login realizado com sucesso');
      expect(response.body.authorization).to.match(/^Bearer\s.+/);
    });
  });

  it('rejects an incorrect password', () => {
    const { email } = Cypress.env('seedAdmin');
    const wrongPassword = 'not-the-right-password';

    cy.apiLogin({ email, password: wrongPassword }).then((response) => {
      expect(response.status).to.eq(401);
      expect(response.body.message).to.eq('Email e/ou senha inválidos');
    });
  });
});
