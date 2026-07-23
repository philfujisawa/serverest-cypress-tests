const { buildProduct } = require('../../support/utils/data-factory');

describe('API - Products', () => {
  let adminToken;
  let createdProductId;

  before(() => {
    const { email, password } = Cypress.env('seedAdmin');
    cy.apiLogin({ email, password }).then((response) => {
      adminToken = response.body.authorization;
    });
  });

  afterEach(() => {
    if (createdProductId) {
      cy.apiDeleteProduct(createdProductId, adminToken);
      createdProductId = undefined;
    }
  });

  it('creates a product when authenticated as an administrator', () => {
    // Arrange
    const product = buildProduct();

    // Act
    cy.apiCreateProduct(product, adminToken).then((response) => {
      createdProductId = response.body._id;

      // Assert
      expect(response.status).to.eq(201);
      expect(response.body.message).to.eq('Cadastro realizado com sucesso');
      expect(response.body._id).to.be.a('string').and.not.be.empty;
    });
  });

  it('rejects product creation without an authorization token', () => {
    // Arrange
    const product = buildProduct();

    // Act
    cy.apiCreateProduct(product, null).then((response) => {
      // Assert
      expect(response.status).to.eq(401);
      expect(response.body.message).to.eq(
        'Token de acesso ausente, inválido, expirado ou usuário do token não existe mais',
      );
    });
  });
});
