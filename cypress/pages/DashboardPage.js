/**
 * Page Object da visão geral (indicadores e alertas).
 */
class DashboardPage {
  get tela() {
    return cy.get('#page-dashboard')
  }

  get produtos() {
    return cy.get('[data-cy=stat-products]')
  }

  get unidades() {
    return cy.get('[data-cy=stat-units]')
  }

  get estoqueBaixo() {
    return cy.get('[data-cy=stat-low]')
  }

  get semEstoque() {
    return cy.get('[data-cy=stat-out]')
  }

  get alertas() {
    return cy.get('[data-cy=alert-row]')
  }

  get nomeUsuario() {
    return cy.get('[data-cy=top-user-name]')
  }

  get sair() {
    return cy.get('[data-cy=logout-button]')
  }

  irPara(page) {
    cy.get(`[data-cy=nav-${page}]`).click()
    return this
  }
}

export default new DashboardPage()
