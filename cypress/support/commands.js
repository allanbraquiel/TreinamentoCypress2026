import LoginPage from '../pages/LoginPage'
import ProdutoPage from '../pages/ProdutoPage'
import EstoquePage from '../pages/EstoquePage'
import DashboardPage from '../pages/DashboardPage'

// Chave única de persistência da aplicação (localStorage).
export const DB_KEY = 'stockflow_demo_v1'

export const CREDENCIAIS = {
  email: 'admin@stockflow.com',
  senha: '123456',
}

/**
 * Estado limpo e determinístico: remove a persistência e recarrega a aplicação.
 * Sem isso, produtos/sessão de um teste vazam para o próximo.
 */
Cypress.Commands.add('resetApp', () => {
  cy.clearLocalStorage()
  cy.visit('/')
  LoginPage.tela.should('be.visible')
})

/**
 * Login via UI com cache de sessão.
 *
 * Observação de projeto: sessão e dados de domínio compartilham a mesma chave
 * de localStorage, então o snapshot do `cy.session` também congela os produtos
 * do seed — o que, na prática, garante isolamento entre testes do mesmo spec.
 */
Cypress.Commands.add('login', (email = CREDENCIAIS.email, senha = CREDENCIAIS.senha) => {
  cy.session(
    [email, senha],
    () => {
      cy.visit('/')
      LoginPage.autenticar(email, senha)
      cy.get('#app-screen').should('be.visible')
    },
    {
      validate: () => {
        cy.visit('/')
        cy.get('#app-screen').should('be.visible')
      },
    },
  )

  cy.visit('/')
  cy.get('#app-screen').should('be.visible')
})

/** Login sem sucesso, para cenários negativos (não usa cache de sessão). */
Cypress.Commands.add('loginSemSucesso', (email, senha) => {
  cy.visit('/')
  LoginPage.autenticar(email, senha)
})

/** Cadastro de produto pela UI, a partir do menu lateral. */
Cypress.Commands.add('cadastrarProduto', (produto) => {
  DashboardPage.irPara('new-product')
  ProdutoPage.tela.should('be.visible')
  ProdutoPage.preencher(produto).submeter()
})

/** Ajuste de quantidade via `window.prompt` (diálogo nativo). */
Cypress.Commands.add('ajustarEstoque', (nomeProduto, quantidade) => {
  cy.window().then((win) => {
    // Reaproveita o stub entre chamadas do mesmo teste (sinon não permite duplo wrap).
    if (win.prompt && win.prompt.restore) win.prompt.restore()
    cy.stub(win, 'prompt').returns(String(quantidade)).as('promptEstoque')
  })
  EstoquePage.ajustarQuantidade(nomeProduto)
})

/** Confirma ou cancela o `window.confirm` de exclusão. */
Cypress.Commands.add('responderConfirmacao', (aceitar = true) => {
  cy.window().then((win) => {
    cy.stub(win, 'confirm').returns(aceitar).as('confirmExclusao')
  })
})

/**
 * Valida a mensagem nativa de constraint do navegador.
 * Útil porque campos `required`/`min`/`step` bloqueiam o submit antes do JS da app.
 */
Cypress.Commands.add('validarConstraintNativa', (seletor, mensagemEsperada) => {
  cy.get(seletor).should(($el) => {
    expect($el[0].checkValidity(), 'campo inválido').to.be.false
    expect($el[0].validationMessage).to.contain(mensagemEsperada)
  })
})
