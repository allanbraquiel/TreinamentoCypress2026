import LoginPage from '../pages/LoginPage'
import ProdutoPage from '../pages/ProdutoPage'
import CadastroUsuarioPage from '../pages/CadastroUsuarioPage'
import DashboardPage from '../pages/DashboardPage'

describe('Validação de campos', () => {
  it('CT-VAL-01 | login bloqueia envio com campos obrigatórios vazios', () => {
    cy.resetApp()
    LoginPage.entrar()

    cy.validarConstraintNativa('[data-cy=login-email]', 'Preencha este campo.')
    cy.validarConstraintNativa('[data-cy=login-password]', 'Preencha este campo.')
    LoginPage.erro.should('have.text', '')
    LoginPage.tela.should('be.visible')
  })

  it('CT-VAL-02 | login bloqueia e-mail com formato inválido', () => {
    cy.resetApp()
    LoginPage.preencher('nao-e-email', '123456').entrar()

    cy.validarConstraintNativa('[data-cy=login-email]', '@')
    LoginPage.tela.should('be.visible')
  })

  it('CT-VAL-03 | cadastro de produto bloqueia campos obrigatórios vazios', () => {
    cy.login()
    DashboardPage.irPara('new-product')
    ProdutoPage.submeter()

    const obrigatorios = [
      '[data-cy=product-name]',
      '[data-cy=product-sku]',
      '[data-cy=product-category]',
      '[data-cy=product-quantity]',
      '[data-cy=product-minimum]',
      '[data-cy=product-price]',
    ]

    obrigatorios.forEach((seletor) => {
      cy.get(seletor).should(($el) => {
        expect($el[0].checkValidity(), `${seletor} deveria ser inválido`).to.be.false
        expect($el[0].validationMessage, `${seletor} sem mensagem`).to.not.be.empty
      })
    })

    ProdutoPage.tela.should('be.visible')
  })

  it('CT-VAL-04 | cadastro de produto bloqueia números fora do intervalo e do passo', () => {
    cy.login()
    DashboardPage.irPara('new-product')

    ProdutoPage.preencher({ quantidade: -1 })
    cy.validarConstraintNativa('[data-cy=product-quantity]', 'maior ou igual a 0')

    ProdutoPage.preencher({ quantidade: 1.5 })
    cy.validarConstraintNativa('[data-cy=product-quantity]', 'valor válido')

    ProdutoPage.preencher({ preco: -0.01 })
    cy.validarConstraintNativa('[data-cy=product-price]', 'maior ou igual a 0')
  })

  it('CT-VAL-05 | cadastro de usuário declara senha mínima de 6 caracteres', () => {
    cy.resetApp()
    LoginPage.irParaCadastro.click()

    // `minlength` não é aplicado pelo Chrome a valores definidos programaticamente
    // (caso do cy.type), então validamos a constraint declarada. A rejeição de
    // senha curta digitada por um usuário real é verificada em teste manual.
    CadastroUsuarioPage.senha.should('have.attr', 'minlength', '6')
    CadastroUsuarioPage.confirmarSenha.should('have.attr', 'minlength', '6')
    CadastroUsuarioPage.tela.should('be.visible')
  })

  it('CT-VAL-06 | mensagens de erro de negócio ficam visíveis ao usuário', () => {
    cy.resetApp()
    LoginPage.autenticar('admin@stockflow.com', 'errada')

    LoginPage.erro.should('be.visible').and('not.be.empty')
    LoginPage.erro.should('have.css', 'color', 'rgb(185, 28, 28)')
  })
})
