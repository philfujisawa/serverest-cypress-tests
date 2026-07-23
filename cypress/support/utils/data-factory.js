const { faker } = require('@faker-js/faker');

/**
 * Builds a random, non-colliding user payload for the ServeRest API.
 * A run-unique suffix guarantees the email never clashes with data
 * left behind by a previous (possibly interrupted) test run.
 */
function buildUser(overrides = {}) {
  const uniqueSuffix = `${Date.now()}.${faker.string.alphanumeric(6).toLowerCase()}`;

  return {
    nome: faker.person.fullName(),
    email: `qa.${uniqueSuffix}@serverest-tests.com`,
    password: faker.internet.password({ length: 10 }),
    administrador: 'false',
    ...overrides,
  };
}

function buildProduct(overrides = {}) {
  return {
    nome: `${faker.commerce.productName()} ${faker.string.alphanumeric(6)}`,
    preco: faker.number.int({ min: 10, max: 5000 }),
    descricao: faker.commerce.productDescription(),
    quantidade: faker.number.int({ min: 1, max: 100 }),
    ...overrides,
  };
}

module.exports = { buildUser, buildProduct };
