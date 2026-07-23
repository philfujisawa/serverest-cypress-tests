const { faker } = require('@faker-js/faker');
const homePage = require('../../support/pages/home.page');

describe('Product Search', () => {
  let existingProductName;

  before(() => {
    cy.request(`${Cypress.env('apiUrl')}/produtos`).then((response) => {
      [existingProductName] = response.body.produtos.map((product) => product.nome);
    });
  });

  beforeEach(() => {
    cy.loginBySeedAdmin('/home');
  });

  it('finds a product that exists in the catalog', () => {
    homePage.searchFor(existingProductName);

    homePage.getProductCards().should('contain.text', existingProductName);
  });

  it('shows an empty state for a term that matches no product', () => {
    const unlikelyTerm = `no-such-product-${faker.string.uuid()}`;

    homePage.searchFor(unlikelyTerm);

    homePage.getEmptySearchMessage().should('be.visible');
  });
});
