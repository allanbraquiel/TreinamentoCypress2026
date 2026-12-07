#!/usr/bin/env node
// Servidor estático mínimo (sem dependências) para servir a aplicação sob teste.
// Uso direto: node scripts/serve.js [porta]
// Também é iniciado automaticamente pelo cypress.config.js (cypress open / cypress run).
const http = require('node:http')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')
const DEFAULT_PORT = 4173

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
}

function handler(req, res) {
  const urlPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  const relative = urlPath === '/' ? 'stockflow_controle_estoque.html' : urlPath.slice(1)
  const filePath = path.join(ROOT, relative)

  // Impede path traversal para fora do projeto.
  if (!filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403).end('Forbidden')
    return
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found')
      return
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    res.end(data)
  })
}

/**
 * Sobe o servidor na porta informada.
 * Resolve com o servidor criado, ou com `null` se a porta já estiver em uso
 * (por exemplo, um `npm run serve` aberto em outro terminal), reaproveitando-o.
 */
function startServer(port = DEFAULT_PORT) {
  return new Promise((resolve, reject) => {
    const server = http.createServer(handler)
    server.once('error', (erro) => {
      if (erro.code === 'EADDRINUSE') resolve(null)
      else reject(erro)
    })
    server.listen(port, () => resolve(server))
  })
}

module.exports = { startServer, DEFAULT_PORT }

if (require.main === module) {
  const port = Number(process.argv[2] || process.env.PORT || DEFAULT_PORT)
  startServer(port).then((server) => {
    if (!server) {
      console.error(`Porta ${port} já está em uso. Encerre o processo ou use outra porta: node scripts/serve.js <porta>`)
      process.exit(1)
    }
    console.log(`StockFlow disponível em http://localhost:${port}`)
  })
}
