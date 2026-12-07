/**
 * Page Object da tela de login.
 * Encapsula seletores e ações; os specs não conhecem detalhes de DOM.
 */
class LoginPage {
  get tela() {
    return cy.get('#login-screen')
  }

  get email() {
    return cy.get('[data-cy=login-email]')
  }

  get senha() {
    return cy.get('[data-cy=login-password]')
  }

  get submit() {
    return cy.get('[data-cy=login-submit]')
  }

  get erro() {
    return cy.get('[data-cy=login-error]')
  }

  get irParaCadastro() {
    return cy.get('[data-cy=go-register]')
  }

  visit() {
    cy.visit('/')
    return this
  }

  preencher(email, senha) {
    if (email !== undefined) this.email.clear().type(email)
    if (senha !== undefined) this.senha.clear().type(senha)
    return this
  }

  entrar() {
    this.submit.click()
    return this
  }

  autenticar(email, senha) {
    return this.preencher(email, senha).entrar()
  }
}

export default new LoginPage()
