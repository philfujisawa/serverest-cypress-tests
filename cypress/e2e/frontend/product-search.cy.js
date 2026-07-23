const { faker } = require('@faker-js/faker');
const homePage = require('../../support/pages/home.page');

describe('Product Search', () => {
  let existingProductName;

  before(() => {
    // Arrange (suite-level): read a real product from the live catalog so
    // the positive case never depends on a hardcoded product name.
    cy.request(`${Cypress.env('apiUrl')}/produtos`).then((response) => {
      [existingProductName] = response.body.produtos.map((product) => product.nome);
    });
  });

  beforeEach(() => {
    cy.loginBySeedAdmin('/home');
  });

  it('finds a product that exists in the catalog', () => {
    // Act
    homePage.searchFor(existingProductName);

    // Assert
    homePage.getProductCards().should('contain.text', existingProductName);
  });

  it('shows an empty state for a term that matches no product', () => {
    // Arrange
    const unlikelyTerm = `no-such-product-${faker.string.uuid()}`;

    // Act
    homePage.searchFor(unlikelyTerm);

    // Assert
    homePage.getEmptySearchMessage().should('be.visible');
  });
});
