class RegisterPage {
  visit() {
    cy.visit('/cadastrarusuarios');
  }

  typeName(name) {
    cy.get('[data-testid="nome"]').type(name);
    return this;
  }

  typeEmail(email) {
    cy.get('[data-testid="email"]').type(email);
    return this;
  }

  typePassword(password) {
    cy.get('[data-testid="password"]').type(password);
    return this;
  }

  checkAdministrator() {
    cy.get('[data-testid="checkbox"]').check();
    return this;
  }

  submit() {
    cy.get('[data-testid="cadastrar"]').click();
  }

  register({ nome, email, password, administrador }) {
    this.typeName(nome);
    this.typeEmail(email);
    this.typePassword(password);
    if (administrador === 'true') this.checkAdministrator();
    this.submit();
  }

  getSuccessAlert() {
    return cy.get('.alert-primary');
  }

  getErrorAlert() {
    return cy.get('.alert-secondary');
  }
}

module.exports = new RegisterPage();
