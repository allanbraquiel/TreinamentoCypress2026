import ProdutoPage from '../pages/ProdutoPage'
import EstoquePage from '../pages/EstoquePage'
import DashboardPage from '../pages/DashboardPage'

describe('Cadastro de produto', () => {
  beforeEach(() => {
    cy.login()
  })

  it('CT-PROD-01 | cadastra produto completo e reflete no estoque e nos indicadores', () => {
    cy.fixture('produtos').then(({ valido }) => {
      cy.cadastrarProduto(valido)

      cy.get('[data-cy=toast]').should('be.visible').and('have.text', 'Produto cadastrado com sucesso!')
      EstoquePage.tela.should('be.visible')
      EstoquePage.linha(valido.nome).should('contain.text', valido.sku)
      EstoquePage.linha(valido.nome).should('contain.text', 'Disponível')
      EstoquePage.contagem.should('have.text', 'Exibindo 5 de 5 produto(s).')

      DashboardPage.irPara('dashboard')
      DashboardPage.produtos.should('have.text', '5')
      DashboardPage.unidades.should('have.text', '44')
    })
  })

  it('CT-PROD-02 | cadastra com campos opcionais vazios e quantidade zero', () => {
    cy.fixture('produtos').then(({ minimos }) => {
      cy.cadastrarProduto(minimos)

      EstoquePage.linha(minimos.nome).should('contain.text', 'Sem estoque')
      EstoquePage.contagem.should('have.text', 'Exibindo 5 de 5 produto(s).')
    })
  })

  it('CT-PROD-03 | bloqueia SKU duplicado ignorando maiúsculas/minúsculas', () => {
    cy.fixture('produtos').then(({ skuDuplicado }) => {
      cy.cadastrarProduto(skuDuplicado)

      ProdutoPage.feedback.should('have.text', 'Já existe um produto cadastrado com este SKU.')
      ProdutoPage.tela.should('be.visible')

      DashboardPage.irPara('inventory')
      EstoquePage.contagem.should('have.text', 'Exibindo 4 de 4 produto(s).')
    })
  })

  it('CT-PROD-10 | cancela o cadastro sem persistir o produto', () => {
    DashboardPage.irPara('new-product')
    ProdutoPage.preencher({ nome: 'Produto descartado', sku: 'DESC-001' })
    ProdutoPage.cancelar.click()

    EstoquePage.tela.should('be.visible')
    EstoquePage.contagem.should('have.text', 'Exibindo 4 de 4 produto(s).')
    cy.contains('[data-cy=product-row]', 'Produto descartado').should('not.exist')
  })

  it('CT-PROD-11 | edita produto existente e atualiza status', () => {
    DashboardPage.irPara('inventory')
    EstoquePage.editar('Mouse sem fio')

    ProdutoPage.titulo.should('have.text', 'Editar produto')
    ProdutoPage.nome.should('have.value', 'Mouse sem fio')
    ProdutoPage.sku.should('have.value', 'MOU-002')

    ProdutoPage.preencher({ quantidade: 20 }).submeter()

    EstoquePage.linha('Mouse sem fio').should('contain.text', '20')
    EstoquePage.linha('Mouse sem fio').should('contain.text', 'Disponível')
    cy.get('[data-cy=toast]').should('have.text', 'Produto atualizado com sucesso!')
  })

  it('CT-PROD-13 | ajusta quantidade pelo diálogo e valida entrada inválida', () => {
    DashboardPage.irPara('inventory')

    cy.ajustarEstoque('Papel A4', 15)
    EstoquePage.linha('Papel A4').should('contain.text', '15')
    EstoquePage.linha('Papel A4').should('contain.text', 'Disponível')
    cy.get('[data-cy=toast]').should('have.text', 'Estoque atualizado!')

    cy.ajustarEstoque('Papel A4', 'abc')
    cy.get('[data-cy=toast]').should('have.text', 'Informe uma quantidade inteira igual ou maior que zero.')
    EstoquePage.linha('Papel A4').should('contain.text', '15')
  })
})
