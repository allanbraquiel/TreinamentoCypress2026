# StockFlow — Automação de Testes E2E com Cypress

Projeto do **desafio final da capacitação interna de Automação de Testes com Cypress e JavaScript**.

Suíte de testes End-to-End para o **StockFlow**, aplicação web de controle de estoque que permite
gerenciar usuários, cadastrar produtos, consultar quantidades disponíveis e atualizar informações.

A aplicação sob teste é o arquivo `stockflow_controle_estoque.html` (SPA de arquivo único, sem backend,
com persistência em `localStorage`).

---

## Sumário

- [Stack](#stack)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Execução dos testes](#execução-dos-testes)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Suítes e cenários](#suítes-e-cenários)
- [Padrões e boas práticas aplicadas](#padrões-e-boas-práticas-aplicadas)
- [Requisitos do desafio](#requisitos-do-desafio)
- [Solução de problemas](#solução-de-problemas)
- [Plano de testes](#plano-de-testes)

---

## Stack

| Item | Versão validada |
| --- | --- |
| Cypress | 16.5.0 |
| Node.js | 22.15.0 (mínimo 18) |
| npm | 10.9.2 |
| Linguagem | JavaScript |

---

## Pré-requisitos

- Node.js 18 ou superior
- npm 9 ou superior
- Navegador Chromium/Chrome (opcional, para execução com `--browser chrome`)

---

## Instalação

```bash
git clone https://github.com/allanbraquiel/TreinamentoCypress2026.git
cd TreinamentoCypress2026
npm install
```

O `npm install` baixa o Cypress e o binário do navegador usado nos testes.

---

## Configuração

A configuração fica em `cypress.config.js`:

```js
module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4173',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1280,
    viewportHeight: 720,
    video: false,
    async setupNodeEvents(on, config) {
      await startServer(DEFAULT_PORT)
      return config
    },
  },
})
```

### Servidor da aplicação

O Cypress **não suporta o protocolo `file://`**. Por isso a aplicação é servida por
`scripts/serve.js`, um servidor HTTP mínimo sem dependências externas, na porta `4173`.
O `baseUrl` aponta para esse endereço e todos os `cy.visit('/')` usam caminho relativo.

**O servidor sobe automaticamente** junto com o Cypress (`setupNodeEvents`), tanto em
`npx cypress open` quanto em `npx cypress run`, e é encerrado quando o Cypress fecha.
Não é preciso iniciá-lo à mão. Se a porta já estiver em uso por um `npm run serve`, ele é reaproveitado.

Para subir apenas o servidor (por exemplo, para navegar na aplicação manualmente):

```bash
npm run serve
```

A aplicação fica disponível em <http://localhost:4173>.

---

## Execução dos testes

| Comando | O que faz |
| --- | --- |
| `npm test` | Executa todos os specs em modo headless |
| `npm run test:headed` | Mesmo fluxo, com o Chrome visível |
| `npm run cy:open` | Abre o Test Runner interativo (equivale a `npx cypress open`) |
| `npm run cy:run` | Equivale a `npx cypress run` |
| `npm run serve` | Sobe apenas o servidor estático em `http://localhost:4173` |

`npx cypress open` e `npx cypress run` também funcionam diretamente.

### Executar um spec específico

```bash
npm test -- --spec cypress/e2e/login.cy.js
```

### Escolher o navegador

```bash
npm test -- --browser chrome
```

### Modo interativo

```bash
npx cypress open
```

Escolha **E2E Testing**, selecione um navegador e clique no spec desejado.

---

## Estrutura do projeto

```
.
├── cypress/
│   ├── e2e/                        # specs organizados por área funcional
│   │   ├── login.cy.js
│   │   ├── cadastro-usuario.cy.js
│   │   ├── cadastro-produto.cy.js
│   │   ├── consulta-estoque.cy.js
│   │   └── validacao-campos.cy.js
│   ├── fixtures/                   # massas de dados de teste
│   │   ├── usuarios.json
│   │   └── produtos.json
│   ├── pages/                      # Page Objects
│   │   ├── LoginPage.js
│   │   ├── CadastroUsuarioPage.js
│   │   ├── ProdutoPage.js
│   │   ├── EstoquePage.js
│   │   └── DashboardPage.js
│   └── support/
│       ├── e2e.js                  # ponto de entrada dos specs
│       └── commands.js             # comandos customizados
├── docs/
│   └── plano-de-testes.md          # plano de testes completo
├── scripts/
│   ├── serve.js                    # servidor estático mínimo
│   └── run-e2e.js                  # executa o Cypress com ambiente limpo (scripts npm)
├── cypress.config.js
├── stockflow_controle_estoque.html # aplicação sob teste
└── package.json
```

---

## Suítes e cenários

**5 suítes · 31 casos de teste · 31 aprovados.**

| Suíte | Casos | Cobertura |
| --- | --- | --- |
| `login.cy.js` | 6 | Login válido, senha incorreta, e-mail inexistente, normalização de e-mail, logout, persistência de sessão |
| `cadastro-usuario.cy.js` | 4 | Cadastro válido, senha divergente, e-mail duplicado, login com novo usuário |
| `cadastro-produto.cy.js` | 6 | Cadastro completo, campos opcionais vazios, SKU duplicado, cancelamento, edição, ajuste de quantidade |
| `consulta-estoque.cy.js` | 9 | Listagem, busca por nome e SKU, estado vazio, filtros por categoria e status, filtros combinados, limpeza, limites de status |
| `validacao-campos.cy.js` | 6 | Campos obrigatórios, formato de e-mail, números inválidos, senha mínima, mensagens de erro |

Cada suíte contempla fluxo feliz e fluxo de exceção. Os IDs dos cenários (`CT-LOG-01`, `CT-PROD-03`, ...)
são rastreáveis na matriz do [plano de testes](docs/plano-de-testes.md).

---

## Padrões e boas práticas aplicadas

### Page Object

Cada tela tem um Page Object que concentra seletores e ações. Os specs expressam apenas regra de negócio:

```js
import LoginPage from '../pages/LoginPage'

LoginPage.autenticar('admin@stockflow.com', '123456')
cy.get('#app-screen').should('be.visible')
```

### Comandos customizados

Fluxos repetidos e detalhes de infraestrutura ficam em `cypress/support/commands.js`:

| Comando | Finalidade |
| --- | --- |
| `cy.resetApp()` | Limpa o `localStorage` e recarrega a aplicação |
| `cy.login(email, senha)` | Autentica via UI com cache de sessão (`cy.session`) |
| `cy.loginSemSucesso(email, senha)` | Executa login sem cache, para cenários negativos |
| `cy.cadastrarProduto(produto)` | Navega e submete o formulário de produto |
| `cy.ajustarEstoque(nome, quantidade)` | Stub de `window.prompt` e ajuste de quantidade |
| `cy.responderConfirmacao(aceitar)` | Stub de `window.confirm` para exclusão |
| `cy.validarConstraintNativa(seletor, msg)` | Valida mensagens nativas de constraint do navegador |

### Seletores estáveis

Todos os elementos interativos são selecionados por `data-cy`, já presentes na aplicação.
Nenhum seletor depende de texto, posição ou classes de estilo.

### Massas de dados em fixtures

```js
cy.fixture('usuarios').then(({ senhaIncorreta }) => {
  LoginPage.autenticar(senhaIncorreta.email, senhaIncorreta.senha)
})
```

### Isolamento e reexecução

- `cy.resetApp()` limpa o `localStorage` antes de cada cenário, garantindo o seed original.
- `cy.login()` usa `cy.session`, reaproveitando a sessão dentro do spec.
- Nenhum teste depende de ordem de execução ou de dados deixados por execuções anteriores.
- Diálogos nativos (`prompt`/`confirm`) são stubados e restaurados entre chamadas.

### Assertions

Todas as validações usam assertions do Cypress/Chai sobre resultados observáveis: texto, contagem,
status, valores de formulário e mensagens de erro.

---

## Requisitos do desafio

| Requisito | Situação |
| --- | --- |
| Mínimo de 3 suítes, cada uma com no mínimo 2 casos (feliz e exceção) | Atendido — 5 suítes, 31 casos |
| Cypress e JavaScript | Atendido |
| Seletores estáveis | Atendido — `data-cy` |
| Estrutura de pastas adequada | Atendido — `e2e`, `pages`, `fixtures`, `support` |
| Boas práticas e legibilidade | Atendido — Page Objects, comandos, fixtures, IDs de cenário |
| Massas de dados em fixtures | Atendido — `usuarios.json`, `produtos.json` |
| Assertions para validar resultados | Atendido |
| Evitar duplicação de código | Atendido — Page Objects e comandos customizados |
| Reexecução sem depender de dados anteriores | Atendido — `cy.resetApp()` e `cy.session` |
| Padrão Page Object | Atendido — 5 Page Objects |
| BaseURL | Atendido — `baseUrl` em `cypress.config.js` |
| Comandos personalizados (diferencial) | Atendido — 7 comandos |
| README com instalação, configuração e execução | Atendido — este documento |
| Repositório público no GitHub | Publicado pelo autor |

---

## Solução de problemas

### `bad option: --no-sandbox` ao iniciar o Cypress

O terminal exporta `ELECTRON_RUN_AS_NODE=1`, o que quebra o binário do Cypress. Todos os
scripts `npm` (`test`, `test:headed`, `cy:open`, `cy:run`) já removem a variável. Para rodar direto:

```bash
env -u ELECTRON_RUN_AS_NODE npx cypress open
```

### `Cannot Connect Base Url Warning`

O servidor da aplicação não respondeu em `http://localhost:4173`. Ele é iniciado pelo
`cypress.config.js`; se a porta estiver ocupada por **outro** programa, o Cypress tenta
reaproveitá-la e não encontra o StockFlow. Verifique quem está usando a porta e encerre o processo:

```bash
ss -ltnp | grep 4173
```

### Testes falhando por estado residual

Rode `npm test` novamente: cada cenário limpa o `localStorage` via `cy.resetApp()`.
Se o problema persistir, limpe os artefatos com `rm -rf cypress/screenshots cypress/videos`.

---

## Plano de testes

A análise da aplicação, os riscos identificados, a matriz completa de cenários e os critérios de
entrada e saída estão em [`docs/plano-de-testes.md`](docs/plano-de-testes.md).
