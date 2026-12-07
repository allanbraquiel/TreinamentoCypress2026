/**
 * Page Object da consulta de estoque (listagem, filtros e ações de linha).
 */
class EstoquePage {
  get tela() {
    return cy.get('#page-inventory')
  }

  get busca() {
    return cy.get('[data-cy=inventory-search]')
  }

  get categoria() {
    return cy.get('[data-cy=inventory-category]')
  }

  get status() {
    return cy.get('[data-cy=inventory-status]')
  }

  get limparFiltros() {
    return cy.get('[data-cy=clear-filters]')
  }

  get linhas() {
    return cy.get('[data-cy=product-row]')
  }

  get contagem() {
    return cy.get('[data-cy=inventory-count]')
  }

  get vazio() {
    return cy.get('[data-cy=inventory-empty]')
  }

  linha(nome) {
    return cy.contains('[data-cy=product-row]', nome)
  }

  buscar(termo) {
    this.busca.clear().type(termo)
    return this
  }

  filtrarCategoria(categoria) {
    this.categoria.select(categoria)
    return this
  }

  filtrarStatus(status) {
    this.status.select(status)
    return this
  }

  limpar() {
    this.limparFiltros.click()
    return this
  }

  editar(nome) {
    this.linha(nome).find('[data-cy=edit-product]').click()
    return this
  }

  ajustarQuantidade(nome) {
    this.linha(nome).find('[data-cy=adjust-stock]').click()
    return this
  }

  excluir(nome) {
    this.linha(nome).find('[data-cy=delete-product]').click()
    return this
  }
}

export default new EstoquePage()
