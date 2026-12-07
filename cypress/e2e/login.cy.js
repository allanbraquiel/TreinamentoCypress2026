import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'

describe('Login', () => {
  beforeEach(() => {
    cy.resetApp()
  })

  it('CT-LOG-01 | autentica com credenciais válidas e abre a visão geral', () => {
    cy.fixture('usuarios').then(({ valido }) => {
      LoginPage.autenticar(valido.email, valido.senha)
    })

    cy.get('#app-screen').should('be.visible')
    DashboardPage.tela.should('be.visible')
    DashboardPage.nomeUsuario.should('have.text', 'Administrador')
    DashboardPage.produtos.should('have.text', '4')
    DashboardPage.unidades.should('have.text', '34')
    DashboardPage.estoqueBaixo.should('have.text', '1')
    DashboardPage.semEstoque.should('have.text', '1')
    DashboardPage.alertas.should('have.length', 2)
  })

  it('CT-LOG-02 | rejeita senha incorreta e permanece no login', () => {
    cy.fixture('usuarios').then(({ senhaIncorreta }) => {
      LoginPage.autenticar(senhaIncorreta.email, senhaIncorreta.senha)
    })

    LoginPage.erro.should('have.text', 'E-mail ou senha inválidos.')
    LoginPage.tela.should('be.visible')
    cy.get('#app-screen').should('not.be.visible')
  })

  it('CT-LOG-03 | rejeita e-mail não cadastrado com a mesma mensagem genérica', () => {
    cy.fixture('usuarios').then(({ emailInexistente }) => {
      LoginPage.autenticar(emailInexistente.email, emailInexistente.senha)
    })

    LoginPage.erro.should('have.text', 'E-mail ou senha inválidos.')
    LoginPage.tela.should('be.visible')
  })

  it('CT-LOG-06 | normaliza e-mail com maiúsculas', () => {
    cy.fixture('usuarios').then(({ emailMaiusculo }) => {
      LoginPage.autenticar(emailMaiusculo.email, emailMaiusculo.senha)
    })

    cy.get('#app-screen').should('be.visible')
    DashboardPage.nomeUsuario.should('have.text', 'Administrador')
  })

  it('CT-LOG-07 | encerra a sessão e não reabre o app após reload', () => {
    cy.login()
    DashboardPage.sair.click()

    LoginPage.tela.should('be.visible')
    LoginPage.email.should('have.value', '')

    cy.reload()
    LoginPage.tela.should('be.visible')
    cy.get('#app-screen').should('not.be.visible')
  })

  it('CT-LOG-08 | mantém a sessão após recarregar a página', () => {
    cy.login()
    cy.reload()

    cy.get('#app-screen').should('be.visible')
    DashboardPage.nomeUsuario.should('have.text', 'Administrador')
  })
})
