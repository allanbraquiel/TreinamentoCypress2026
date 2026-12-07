import LoginPage from '../pages/LoginPage'
import CadastroUsuarioPage from '../pages/CadastroUsuarioPage'
import DashboardPage from '../pages/DashboardPage'

describe('Cadastro de usuário', () => {
  beforeEach(() => {
    cy.resetApp()
    LoginPage.irParaCadastro.click()
    CadastroUsuarioPage.tela.should('be.visible')
  })

  it('CT-REG-01 | cadastra usuário válido e retorna ao login com e-mail preenchido', () => {
    CadastroUsuarioPage.preencher({
      nome: 'Maria Silva',
      email: 'maria@stockflow.com',
      perfil: 'Operador',
      senha: '123456',
      confirmarSenha: '123456',
    }).submeter()

    LoginPage.tela.should('be.visible')
    LoginPage.email.should('have.value', 'maria@stockflow.com')
    cy.get('[data-cy=toast]').should('have.text', 'Usuário cadastrado com sucesso!')
  })

  it('CT-REG-02 | rejeita confirmação de senha divergente', () => {
    CadastroUsuarioPage.preencher({
      nome: 'Maria Silva',
      email: 'maria@stockflow.com',
      senha: '123456',
      confirmarSenha: '654321',
    }).submeter()

    CadastroUsuarioPage.erro.should('have.text', 'As senhas não coincidem.')
    CadastroUsuarioPage.tela.should('be.visible')
  })

  it('CT-REG-03 | rejeita e-mail já cadastrado', () => {
    CadastroUsuarioPage.preencher({
      nome: 'Outro Admin',
      email: 'admin@stockflow.com',
      senha: '123456',
      confirmarSenha: '123456',
    }).submeter()

    CadastroUsuarioPage.erro.should('have.text', 'Já existe um usuário com este e-mail.')
  })

  it('CT-REG-05 | novo usuário consegue autenticar', () => {
    CadastroUsuarioPage.preencher({
      nome: 'João Souza',
      email: 'joao@stockflow.com',
      perfil: 'Administrador',
      senha: 'abcdef',
      confirmarSenha: 'abcdef',
    }).submeter()

    LoginPage.preencher('joao@stockflow.com', 'abcdef').entrar()

    cy.get('#app-screen').should('be.visible')
    DashboardPage.nomeUsuario.should('have.text', 'João Souza')
    cy.get('[data-cy=user-avatar]').should('have.text', 'J')
  })
})
