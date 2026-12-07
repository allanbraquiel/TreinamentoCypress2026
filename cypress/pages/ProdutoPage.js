/**
 * Page Object do cadastro/edição de produto.
 * `preencher` aceita objeto parcial para permitir cenários de validação de campo.
 */
class ProdutoPage {
  get tela() {
    return cy.get('#page-product-form')
  }

  get titulo() {
    return cy.get('[data-cy=product-form-title]')
  }

  get feedback() {
    return cy.get('[data-cy=product-feedback]')
  }

  get nome() {
    return cy.get('[data-cy=product-name]')
  }

  get sku() {
    return cy.get('[data-cy=product-sku]')
  }

  get categoria() {
    return cy.get('[data-cy=product-category]')
  }

  get fornecedor() {
    return cy.get('[data-cy=product-supplier]')
  }

  get quantidade() {
    return cy.get('[data-cy=product-quantity]')
  }

  get minimo() {
    return cy.get('[data-cy=product-minimum]')
  }

  get preco() {
    return cy.get('[data-cy=product-price]')
  }

  get localizacao() {
    return cy.get('[data-cy=product-location]')
  }

  get salvar() {
    return cy.get('[data-cy=product-save]')
  }

  get cancelar() {
    return cy.get('[data-cy=product-cancel]')
  }

  preencher(produto = {}) {
    const campos = [
      ['nome', this.nome],
      ['sku', this.sku],
      ['fornecedor', this.fornecedor],
      ['quantidade', this.quantidade],
      ['minimo', this.minimo],
      ['preco', this.preco],
      ['localizacao', this.localizacao],
    ]

    campos.forEach(([chave, campo]) => {
      if (produto[chave] !== undefined) campo.clear().type(String(produto[chave]))
    })

    if (produto.categoria !== undefined) this.categoria.select(produto.categoria)

    return this
  }

  submeter() {
    this.salvar.click()
    return this
  }
}

export default new ProdutoPage()
