#!/usr/bin/env node
// Executa o Cypress removendo ELECTRON_RUN_AS_NODE do ambiente, que quebra o binário do Cypress.
// O servidor da aplicação é iniciado pelo próprio cypress.config.js.
// Uso: node scripts/run-e2e.js <run|open> [args do cypress]
const { spawn } = require('node:child_process')
const path = require('node:path')

const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE

const cypressBin = path.join(path.dirname(require.resolve('cypress')), 'bin', 'cypress')
const [modo = 'run', ...args] = process.argv.slice(2)

spawn(process.execPath, [cypressBin, modo, ...args], { stdio: 'inherit', env }).on('exit', (code) =>
  process.exit(code ?? 1),
)
