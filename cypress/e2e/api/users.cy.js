const { buildUser } = require('../../support/utils/data-factory');

describe('API - Users', () => {
  let createdUserId;

  afterEach(() => {
    if (createdUserId) {
      cy.apiDeleteUser(createdUserId);
      createdUserId = undefined;
    }
  });

  it('creates a user with valid, unique data', () => {
    // Arrange
    const user = buildUser();

    // Act
    cy.apiCreateUser(user).then((response) => {
      createdUserId = response.body._id;

      // Assert
      expect(response.status).to.eq(201);
      expect(response.body.message).to.eq('Cadastro realizado com sucesso');
      expect(response.body._id).to.be.a('string').and.not.be.empty;
    });
  });

  it('rejects creation when the email is already registered', () => {
    // Arrange
    const user = buildUser();

    // Act
    cy.apiCreateUser(user).then((firstResponse) => {
      createdUserId = firstResponse.body._id;

      cy.apiCreateUser(user).then((duplicateResponse) => {
        // Assert
        expect(duplicateResponse.status).to.eq(400);
        expect(duplicateResponse.body.message).to.eq('Este email já está sendo usado');
      });
    });
  });
});
