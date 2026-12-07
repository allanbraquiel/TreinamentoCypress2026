# Plano de Testes — StockFlow (Controle de Estoque)

**Aplicação:** `stockflow_controle_estoque.html` (SPA de arquivo único, HTML + CSS + JS)
**Versão do documento:** 1.0 — 06/12/2026
**Responsável:** Analista de Testes Sênior
**Stack de automação:** Cypress 16.5.0 · Node 22 · JavaScript (CommonJS na config, ESM nos specs)

---

## 1. Objetivo e escopo

Validar os fluxos críticos de acesso e operação de estoque do StockFlow, com foco em:

- autenticação (cenários positivos e negativos);
- cadastro de produto (incluindo regras de unicidade e campos obrigatórios);
- consulta de estoque (busca, filtros, contagem e cálculo de status);
- validação de campos (constraints nativas e mensagens de negócio).

**Em escopo:** login, logout, sessão, cadastro de usuário, cadastro/edição/exclusão de produto, ajuste de quantidade, consulta e filtros, indicadores da visão geral.

**Fora de escopo nesta fase:** responsividade visual, compatibilidade cross-browser além de Electron/Chrome, performance, testes de carga, integração com backend real (não existe), acessibilidade completa (apenas observações).

---

## 2. Análise da aplicação

| Aspecto | Constatação |
| --- | --- |
| Arquitetura | SPA de arquivo único; toda a lógica em um `<script>` inline, sem build e sem backend. |
| Persistência | `localStorage`, chave única `stockflow_demo_v1`, contendo `users`, `products`, `currentUserId`, `nextUserId`, `nextProductId`. |
| Seed | 1 usuário (`admin@stockflow.com` / `123456`) e 4 produtos; aplicado apenas quando a chave não existe. |
| Navegação | Troca de telas por classe `hidden` (`#login-screen`, `#register-screen`, `#app-screen`) e de páginas por `data-page-view`. |
| Sessão | `currentUserId` persistido; sobrevive a reload até o logout. |
| Regra de status | `quantity === 0` → **Sem estoque**; `quantity <= minimum` → **Estoque baixo**; caso contrário → **Disponível**. |
| Unicidade | SKU comparado em maiúsculas e normalizado ao salvar; e-mail de usuário comparado em minúsculas. |
| Diálogos | `window.prompt` (ajuste de quantidade) e `window.confirm` (exclusão) nativos. |
| Seletores | Atributos `data-cy` já presentes nos elementos interativos — bom para automação. |

### 2.1 Massa de dados do seed

| Produto | SKU | Categoria | Qtd | Mínimo | Status esperado |
| --- | --- | --- | --- | --- | --- |
| Notebook corporativo | NOTE-001 | Informática | 12 | 5 | Disponível |
| Mouse sem fio | MOU-002 | Informática | 4 | 8 | Estoque baixo |
| Papel A4 | PAP-003 | Escritório | 0 | 10 | Sem estoque |
| Headset USB | HEAD-004 | Eletrônicos | 18 | 5 | Disponível |

Indicadores iniciais: **4 produtos**, **34 unidades**, **1 estoque baixo**, **1 sem estoque**, **2 alertas**.

---

## 3. Achados da análise (riscos e observações)

| # | Severidade | Achado | Evidência / impacto | Recomendação |
| --- | --- | --- | --- | --- |
| A1 | Média | Erro de SKU duplicado é exibido em `#product-feedback`, que usa a classe `.success` (verde, `rgb(21,128,61)`). | Confirmado em CT-PROD-03: mensagem de erro com aparência de sucesso. | Usar classe de erro dedicada e `role="alert"`. |
| A2 | Média | Mensagens de erro sem `role="alert"`/`aria-live`. | `#login-error`, `#register-error`, `#product-feedback`, `#profile-error` não são anunciadas por leitores de tela. | Adicionar `role="alert"` e `aria-live="polite"`. |
| A3 | Média | Sessão sem expiração. | `currentUserId` permanece no `localStorage` indefinidamente. | Definir TTL e renovação de sessão. |
| A4 | Média | Sem limite de tentativas de login. | Permite força bruta sem bloqueio temporário. | Rate limit / bloqueio progressivo. |
| A5 | Baixa | `minlength` sem validação em JS. | Chrome não aplica `minlength` a valores definidos programaticamente; só digitação real é bloqueada. | Validar comprimento no handler de submit. |
| A6 | Baixa | `prompt`/`confirm` nativos. | Bloqueiam a thread, não são estilizáveis e exigem stub nos testes. | Migrar para modal próprio. |
| A7 | Baixa | `stat-low` não inclui produtos sem estoque. | Indicadores podem ser lidos como somas independentes; confirmar regra de negócio. | Documentar ou somar `low + out`. |
| A8 | Baixa | Preço `0` é aceito (`min="0"`). | Item gratuito passa na validação. | Confirmar se é intencional. |
| A9 | Baixa | Múltiplas abas divergem. | `db` é carregado uma vez; não há listener de `storage`. | Sincronizar via evento `storage`. |
| A10 | Baixa | `quantity` aceita notação científica (`1e3`). | `Number('1e3')` = 1000, aceito por `step="1"`. | Restringir a inteiros positivos no handler. |
| A11 | Info | `esc()` aplicado em todos os renders dinâmicos. | Mitiga XSS nos campos livres. | Manter. |
| A12 | Info | Login usa mensagem genérica. | Não revela se o e-mail existe. | Manter. |
| A13 | Info | Telas não têm `data-cy` no container. | Specs usam `#login-screen` / `#app-screen`. | Padronizar `data-cy` nos containers. |

---

## 4. Estratégia de automação

### 4.1 Camadas

```
cypress/
├── e2e/                 # specs: intenção de negócio, sem detalhes de DOM
├── pages/               # Page Objects: seletores + ações por tela
├── fixtures/            # massa de dados (usuários, produtos)
└── support/commands.js  # comandos de fluxo reutilizáveis
```

- **Page Objects** (`LoginPage`, `ProdutoPage`, `EstoquePage`, `DashboardPage`, `CadastroUsuarioPage`): concentram seletores `data-cy` e ações. Specs não usam `cy.get` de elemento de tela, apenas asserções de negócio.
- **Comandos customizados** (`cy.resetApp`, `cy.login`, `cy.loginSemSucesso`, `cy.cadastrarProduto`, `cy.ajustarEstoque`, `cy.responderConfirmacao`, `cy.validarConstraintNativa`): encapsulam fluxos repetidos e detalhes de infraestrutura (stub de diálogos nativos, constraints do navegador).
- **Fixtures**: massa nomeada por cenário (`valido`, `senhaIncorreta`, `skuDuplicado`), evitando strings mágicas nos specs.

### 4.2 Isolamento e determinismo

- `cy.resetApp()` limpa o `localStorage` e recarrega — cada teste parte do seed.
- `cy.login()` usa `cy.session` para cachear a sessão. **Atenção:** sessão e dados de domínio compartilham a mesma chave, então o snapshot do `cy.session` também congela os produtos do seed — o que, na prática, reforça o isolamento entre testes do mesmo spec.
- Diálogos nativos são stubados (`cy.stub(win, 'prompt')` / `'confirm'`), com restauração entre chamadas do mesmo teste.
- Nenhum teste depende de ordem de execução ou de estado deixado por outro.

### 4.3 Convenções

- Nome do teste começa com o ID do cenário (`CT-LOG-01 | ...`), rastreável até este plano.
- Asserções sempre em resultados observáveis (texto, contagem, status), não em detalhes de implementação.
- Seletores exclusivamente `data-cy` (exceto containers de tela, que não possuem o atributo).
- Dados voláteis (toast, contagem) asseridos imediatamente após a ação.

### 4.4 Como executar

```bash
npm install
npm test                 # sobe servidor, roda tudo headless e derruba o servidor
npm run test:headed      # Chrome com interface
npm run cy:open          # Test Runner interativo (requer servidor: npm run serve)
```

O Cypress não suporta `file://`; a aplicação é servida por `scripts/serve.js` em `http://localhost:4173`.

---

## 5. Matriz de cenários

Legenda de prioridade: **P1** crítica · **P2** alta · **P3** média.
Status: **Auto** = automatizado · **Pend.** = a automatizar · **Manual** = verificação manual.

### 5.1 Login

| ID | Cenário | Tipo | Pri. | Status |
| --- | --- | --- | --- | --- |
| CT-LOG-01 | Autentica com credenciais válidas e abre a visão geral com indicadores corretos | Positivo | P1 | Auto |
| CT-LOG-02 | Rejeita senha incorreta e permanece no login | Negativo | P1 | Auto |
| CT-LOG-03 | Rejeita e-mail não cadastrado com a mesma mensagem genérica | Negativo | P1 | Auto |
| CT-LOG-06 | Normaliza e-mail com maiúsculas e autentica | Positivo | P2 | Auto |
| CT-LOG-07 | Logout encerra a sessão e reload não reabre o app | Positivo | P1 | Auto |
| CT-LOG-08 | Sessão persiste após reload | Positivo | P2 | Auto |

### 5.2 Cadastro de usuário

| ID | Cenário | Tipo | Pri. | Status |
| --- | --- | --- | --- | --- |
| CT-REG-01 | Cadastro válido retorna ao login com e-mail preenchido e toast | Positivo | P2 | Auto |
| CT-REG-02 | Rejeita confirmação de senha divergente | Negativo | P2 | Auto |
| CT-REG-03 | Rejeita e-mail já cadastrado | Negativo | P2 | Auto |
| CT-REG-05 | Novo usuário autentica e aparece no topo | Positivo | P2 | Auto |
| CT-REG-04 | Senha curta é bloqueada na digitação real | Negativo | P3 | Manual (A5) |

### 5.3 Cadastro de produto

| ID | Cenário | Tipo | Pri. | Status |
| --- | --- | --- | --- | --- |
| CT-PROD-01 | Cadastra produto completo, normaliza SKU e reflete em estoque e indicadores | Positivo | P1 | Auto |
| CT-PROD-02 | Cadastra com opcionais vazios e quantidade zero (status Sem estoque) | Positivo | P2 | Auto |
| CT-PROD-03 | Bloqueia SKU duplicado ignorando maiúsculas/minúsculas | Negativo | P1 | Auto |
| CT-PROD-10 | Cancelar não persiste o produto | Positivo | P2 | Auto |
| CT-PROD-11 | Edição carrega dados, salva e recalcula status | Positivo | P2 | Auto |
| CT-PROD-13 | Ajuste de quantidade via diálogo e rejeição de entrada inválida | Positivo/Negativo | P2 | Auto |
| CT-PROD-04 | Edição mantendo o próprio SKU é permitida | Negativo | P3 | Pend. |
| CT-PROD-12 | Exclusão com confirmação remove; cancelar mantém | Positivo/Negativo | P2 | Pend. |

### 5.4 Consulta de estoque

| ID | Cenário | Tipo | Pri. | Status |
| --- | --- | --- | --- | --- |
| CT-EST-01 | Lista o seed com contagem e preço formatado | Positivo | P1 | Auto |
| CT-EST-02 | Busca por nome parcial sem diferenciar maiúsculas | Positivo | P1 | Auto |
| CT-EST-03 | Busca por SKU | Positivo | P1 | Auto |
| CT-EST-04 | Estado vazio quando não há resultado | Negativo | P2 | Auto |
| CT-EST-05 | Filtro por categoria | Positivo | P2 | Auto |
| CT-EST-06 | Filtro por status (ok/low/out) | Positivo | P1 | Auto |
| CT-EST-07 | Combinação de busca + categoria + status | Positivo | P2 | Auto |
| CT-EST-08 | Limpar filtros restaura a listagem | Positivo | P2 | Auto |
| CT-EST-09 | Status nos limites: `qtd == mínimo` → baixo; `qtd > mínimo` → ok; `0` → sem estoque | Limite | P1 | Auto |

### 5.5 Validação de campos

| ID | Cenário | Tipo | Pri. | Status |
| --- | --- | --- | --- | --- |
| CT-VAL-01 | Login bloqueia envio com obrigatórios vazios | Negativo | P1 | Auto |
| CT-VAL-02 | Login bloqueia e-mail com formato inválido | Negativo | P1 | Auto |
| CT-VAL-03 | Produto bloqueia os seis obrigatórios vazios | Negativo | P1 | Auto |
| CT-VAL-04 | Produto bloqueia número negativo e passo decimal | Limite | P2 | Auto |
| CT-VAL-05 | Senha declara mínimo de 6 caracteres | Negativo | P3 | Auto (constraint) |
| CT-VAL-06 | Mensagens de erro de negócio visíveis e com cor de erro | Positivo | P2 | Auto |

**Cobertura atual: 31 cenários automatizados, 2 pendentes, 1 manual.**

---

## 6. Cenários pendentes e próximos passos

1. **CT-PROD-04** — edição mantendo o próprio SKU (garante que a checagem `p.id !== id` funciona).
2. **CT-PROD-12** — exclusão com `confirm` aceito e cancelado.
3. **CT-REG-04** — senha curta por digitação real (manual, ver A5).
4. **Exploratórios:** expiração de sessão (A3), força bruta (A4), múltiplas abas (A9), notação científica em quantidade (A10).
5. **Acessibilidade:** anunciar erros com `role="alert"` (A2) e validar com leitor de tela.

---

## 7. Critérios de entrada e saída

**Entrada:** aplicação servida em `http://localhost:4173`, dependências instaladas, seed íntegro.

**Saída:** 100% dos cenários P1 e P2 automatizados verdes; nenhuma falha intermitente em duas execuções consecutivas; achados A1–A5 registrados com o time de desenvolvimento.

---

## 8. Evidências de execução

```
cadastro-produto.cy.js    6 passing
cadastro-usuario.cy.js    4 passing
consulta-estoque.cy.js    9 passing
login.cy.js               6 passing
validacao-campos.cy.js    6 passing
                         31 passing — 0 failing
```
