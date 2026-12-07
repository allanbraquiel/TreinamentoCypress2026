import EstoquePage from '../pages/EstoquePage'
import DashboardPage from '../pages/DashboardPage'

describe('Consulta de estoque', () => {
  beforeEach(() => {
    cy.login()
    DashboardPage.irPara('inventory')
  })

  it('CT-EST-01 | lista todos os produtos do seed com contagem', () => {
    EstoquePage.linhas.should('have.length', 4)
    EstoquePage.contagem.should('have.text', 'Exibindo 4 de 4 produto(s).')
    EstoquePage.linha('Notebook corporativo').should('contain.text', '3.599,90')
  })

  it('CT-EST-02 | busca por nome parcial sem diferenciar maiúsculas', () => {
    EstoquePage.buscar('MOUSE')

    EstoquePage.linhas.should('have.length', 1)
    EstoquePage.linha('Mouse sem fio').should('be.visible')
    EstoquePage.contagem.should('have.text', 'Exibindo 1 de 4 produto(s).')
  })

  it('CT-EST-03 | busca por SKU', () => {
    EstoquePage.buscar('PAP-003')

    EstoquePage.linhas.should('have.length', 1)
    EstoquePage.linha('Papel A4').should('be.visible')
  })

  it('CT-EST-04 | exibe estado vazio quando não há resultado', () => {
    EstoquePage.buscar('produto-inexistente')

    EstoquePage.linhas.should('have.length', 0)
    EstoquePage.vazio.should('be.visible').and('have.text', 'Nenhum produto encontrado.')
    EstoquePage.contagem.should('have.text', 'Exibindo 0 de 4 produto(s).')
  })

  it('CT-EST-05 | filtra por categoria', () => {
    EstoquePage.filtrarCategoria('Eletrônicos')

    EstoquePage.linhas.should('have.length', 1)
    EstoquePage.linha('Headset USB').should('be.visible')
  })

  it('CT-EST-06 | filtra por status', () => {
    EstoquePage.filtrarStatus('low')
    EstoquePage.linhas.should('have.length', 1)
    EstoquePage.linha('Mouse sem fio').should('contain.text', 'Estoque baixo')

    EstoquePage.filtrarStatus('out')
    EstoquePage.linhas.should('have.length', 1)
    EstoquePage.linha('Papel A4').should('contain.text', 'Sem estoque')

    EstoquePage.filtrarStatus('ok')
    EstoquePage.linhas.should('have.length', 2)
  })

  it('CT-EST-07 | combina busca, categoria e status', () => {
    EstoquePage.buscar('o').filtrarCategoria('Informática').filtrarStatus('ok')

    EstoquePage.linhas.should('have.length', 1)
    EstoquePage.linha('Notebook corporativo').should('be.visible')
    EstoquePage.contagem.should('have.text', 'Exibindo 1 de 4 produto(s).')
  })

  it('CT-EST-08 | limpa filtros e restaura a listagem completa', () => {
    EstoquePage.buscar('mouse').filtrarStatus('low')
    EstoquePage.linhas.should('have.length', 1)

    EstoquePage.limpar()

    EstoquePage.busca.should('have.value', '')
    EstoquePage.status.should('have.value', '')
    EstoquePage.linhas.should('have.length', 4)
  })

  it('CT-EST-09 | calcula status nos limites de quantidade', () => {
    // mínimo do Mouse sem fio = 8
    cy.ajustarEstoque('Mouse sem fio', 8)
    EstoquePage.linha('Mouse sem fio').should('contain.text', 'Estoque baixo')

    cy.ajustarEstoque('Mouse sem fio', 9)
    EstoquePage.linha('Mouse sem fio').should('contain.text', 'Disponível')

    cy.ajustarEstoque('Mouse sem fio', 0)
    EstoquePage.linha('Mouse sem fio').should('contain.text', 'Sem estoque')
  })
})
