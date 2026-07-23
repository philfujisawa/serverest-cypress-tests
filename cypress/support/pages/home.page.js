class HomePage {
  visit(path = '/home') {
    cy.visit(path);
  }

  searchFor(term) {
    cy.get('[data-testid="pesquisar"]').clear().type(term);
    cy.get('[data-testid="botaoPesquisar"]').click();
  }

  getProductCards() {
    return cy.get('.card-title');
  }

  getEmptySearchMessage() {
    return cy.contains('Nenhum produto foi encontrado');
  }

  getLogoutButton() {
    return cy.get('[data-testid="logout"]');
  }
}

module.exports = new HomePage();
