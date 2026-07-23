const { defineConfig } = require('cypress');

module.exports = defineConfig({
  projectId: 'serverest-cypress-tests',

  retries: {
    runMode: 2,
    openMode: 0,
  },

  viewportWidth: 1280,
  viewportHeight: 720,

  defaultCommandTimeout: 15000,

  e2e: {
    baseUrl: 'https://front.serverest.dev',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
  },

  env: {
    apiUrl: 'https://serverest.dev',
    seedAdmin: {
      email: process.env.CYPRESS_SEED_ADMIN_EMAIL || 'fulano@qa.com',
      password: process.env.CYPRESS_SEED_ADMIN_PASSWORD || 'teste',
    },
  },
});
