/**
 * Page Object do cadastro de usuário (tela "Criar usuário").
 */
class CadastroUsuarioPage {
  get tela() {
    return cy.get('#register-screen')
  }

  get nome() {
    return cy.get('[data-cy=register-name]')
  }

  get email() {
    return cy.get('[data-cy=register-email]')
  }

  get perfil() {
    return cy.get('[data-cy=register-role]')
  }

  get senha() {
    return cy.get('[data-cy=register-password]')
  }

  get confirmarSenha() {
    return cy.get('[data-cy=register-confirm]')
  }

  get submit() {
    return cy.get('[data-cy=register-submit]')
  }

  get erro() {
    return cy.get('[data-cy=register-error]')
  }

  get voltarLogin() {
    return cy.get('[data-cy=back-login]')
  }

  preencher(usuario = {}) {
    const campos = [
      ['nome', this.nome],
      ['email', this.email],
      ['senha', this.senha],
      ['confirmarSenha', this.confirmarSenha],
    ]

    campos.forEach(([chave, campo]) => {
      if (usuario[chave] !== undefined) campo.clear().type(usuario[chave])
    })

    if (usuario.perfil !== undefined) this.perfil.select(usuario.perfil)

    return this
  }

  submeter() {
    this.submit.click()
    return this
  }
}

export default new CadastroUsuarioPage()
