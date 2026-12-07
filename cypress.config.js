const { defineConfig } = require('cypress')
const { startServer, DEFAULT_PORT } = require('./scripts/serve')

module.exports = defineConfig({
  e2e: {
    // Aplicação sob teste servida por scripts/serve.js, iniciado automaticamente abaixo.
    baseUrl: `http://localhost:${DEFAULT_PORT}`,
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    async setupNodeEvents(on, config) {
      // Sobe o servidor junto com o Cypress, para `npx cypress open` e `npx cypress run`
      // funcionarem sem passos extras. Se a porta já estiver ocupada, reaproveita.
      await startServer(DEFAULT_PORT)
      return config
    },
  },
})
