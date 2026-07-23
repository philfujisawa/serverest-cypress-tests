const { defineConfig } = require('cypress');

module.exports = defineConfig({
  projectId: 'serverest-cypress-tests',

  retries: {
    runMode: 2,
    openMode: 0,
  },

  viewportWidth: 1280,
  viewportHeight: 720,

  // The public ServeRest environment can respond slowly under load, so
  // assertions get more headroom than Cypress' 4s default before failing.
  defaultCommandTimeout: 15000,

  e2e: {
    baseUrl: 'https://front.serverest.dev',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
  },

  env: {
    apiUrl: 'https://serverest.dev',
    // Stable fixture account seeded by the ServeRest API itself (documented
    // at https://serverest.dev). Used only to arrange an authenticated
    // session for specs that are not testing the login flow — see the
    // `loginBySeedAdmin` comment in cypress/support/commands.js for why.
    // Override via CYPRESS_SEED_ADMIN_EMAIL / CYPRESS_SEED_ADMIN_PASSWORD.
    seedAdmin: {
      email: process.env.CYPRESS_SEED_ADMIN_EMAIL || 'fulano@qa.com',
      password: process.env.CYPRESS_SEED_ADMIN_PASSWORD || 'teste',
    },
  },
});
