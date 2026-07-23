class LoginPage {
  visit() {
    cy.visit('/login');
  }

  typeEmail(email) {
    cy.get('[data-testid="email"]').type(email);
    return this;
  }

  typePassword(password) {
    cy.get('[data-testid="senha"]').type(password);
    return this;
  }

  submit() {
    cy.get('[data-testid="entrar"]').click();
    return this;
  }

  login(email, password) {
    this.typeEmail(email);
    this.typePassword(password);
    this.submit();
  }

  goToRegister() {
    cy.get('[data-testid="cadastrar"]').click();
  }

  getErrorAlert() {
    return cy.get('.alert-secondary');
  }
}

module.exports = new LoginPage();
