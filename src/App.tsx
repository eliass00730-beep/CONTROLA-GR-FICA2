import { useMemo, useState } from 'react'
import { catalogProducts, catalogReviewNotes } from './data/catalogo'
import QuoteCalculator from './components/QuoteCalculator'
import ClientsManager from './components/ClientsManager'
import { OrdersManager, ProductsManager, FinanceManager, PosManager, SettingsManager, WhatsAppManager } from './components/OperationalModules'
import {
  LayoutDashboard, Calculator, ClipboardList, Package, Users,
  Wallet, ShoppingCart, MessageCircle, Settings, Search,
  Bell, Plus, ArrowUpRight, Clock3, CheckCircle2, Printer,
  Menu, X, ChevronRight, FileText, Boxes
} from 'lucide-react'

type Section = 'Visão geral' | 'Orçamentos' | 'Pedidos' | 'Produtos e materiais' | 'Clientes' | 'Financeiro' | 'PDV' | 'WhatsApp' | 'Configurações'

const navigation: { label: Section; icon: typeof LayoutDashboard; group: string }[] = [
  { label: 'Visão geral', icon: LayoutDashboard, group: 'PRINCIPAL' },
  { label: 'Orçamentos', icon: Calculator, group: 'VENDAS' },
  { label: 'Pedidos', icon: ClipboardList, group: 'VENDAS' },
  { label: 'PDV', icon: ShoppingCart, group: 'VENDAS' },
  { label: 'Clientes', icon: Users, group: 'CADASTROS' },
  { label: 'Produtos e materiais', icon: Package, group: 'CADASTROS' },
  { label: 'Financeiro', icon: Wallet, group: 'GESTÃO' },
  { label: 'WhatsApp', icon: MessageCircle, group: 'GESTÃO' },
  { label: 'Configurações', icon: Settings, group: 'SISTEMA' },
]

const descriptions: Record<Section, string> = {
  'Visão geral': 'Acompanhe os principais indicadores da sua gráfica.',
  'Orçamentos': 'Crie e acompanhe orçamentos para seus clientes.',
  'Pedidos': 'Acompanhe cada trabalho, da aprovação à entrega.',
  'Produtos e materiais': 'Cadastre serviços, materiais, medidas e preços.',
  'Clientes': 'Organize os dados e o histórico dos seus clientes.',
  'Financeiro': 'Controle entradas, saídas e resultados da gráfica.',
  'PDV': 'Registre vendas e recebimentos no balcão.',
  'WhatsApp': 'Central de atendimento e comunicação com clientes.',
  'Configurações': 'Personalize o sistema e as regras da sua gráfica.',
}

function App() {
  const [active, setActive] = useState<Section>('Visão geral')
  const [mobileOpen, setMobileOpen] = useState(false)

  const pageTitle = active === 'Visão geral' ? 'Visão geral' : active

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-scrim" aria-label="Fechar menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Printer size={21} /></div>
          <div><strong>Controla<span>Gráfica</span></strong><small>GESTÃO INTELIGENTE</small></div>
          <button className="close-menu" onClick={() => setMobileOpen(false)} aria-label="Fechar"><X size={19} /></button>
        </div>
        <div className="shop-switch"><div className="shop-avatar">G</div><div><b>Minha Gráfica</b><small>Unidade principal</small></div><ChevronRight size={16} /></div>
        <nav className="navigation">
          {['PRINCIPAL', 'VENDAS', 'CADASTROS', 'GESTÃO', 'SISTEMA'].map(group => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {navigation.filter(item => item.group === group).map(item => {
                const Icon = item.icon
                return <button key={item.label} className={`nav-item ${active === item.label ? 'active' : ''}`} onClick={() => { setActive(item.label); setMobileOpen(false) }}>
                  <Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{item.label === 'WhatsApp' && <i className="nav-dot" />}
                </button>
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><FileText size={18} /></div><b>Precisa de ajuda?</b><span>Consulte orientações para usar o sistema.</span><button onClick={() => setActive('Configurações')}>Acessar ajuda <ArrowUpRight size={14} /></button></div><div className="user-profile"><div className="user-avatar">E</div><div><b>Administrador</b><small>Gestor da gráfica</small></div><Settings size={17} /></div></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu size={21} /></button>
          <div className="breadcrumb">Minha Gráfica <ChevronRight size={14} /> <b>{pageTitle}</b></div>
          <div className="top-actions"><button className="search-button"><Search size={17} /><span>Buscar...</span><kbd>⌘ K</kbd></button><button className="icon-button" aria-label="Notificações"><Bell size={19} /><i /></button><div className="top-avatar">E</div></div>
        </header>

        <div className="content">
          <div className="welcome-row"><div><div className="eyebrow">PAINEL DE CONTROLE</div><h1>{active === 'Visão geral' ? 'Bom dia! 👋' : pageTitle}</h1><p>{descriptions[active]}</p></div><button className="primary-button" onClick={() => setActive('Orçamentos')}><Plus size={17} /> Novo orçamento</button></div>

          {active === 'Visão geral' ? <>
            <div className="stats-grid">
              <article className="stat-card"><div className="stat-top"><span>Orçamentos do mês</span><div className="stat-icon purple"><Calculator size={19} /></div></div><strong>—</strong><small>Os dados aparecerão após os primeiros registros</small></article>
              <article className="stat-card"><div className="stat-top"><span>Pedidos em produção</span><div className="stat-icon blue"><Printer size={19} /></div></div><strong>—</strong><small>Acompanhe os serviços em andamento</small></article>
              <article className="stat-card"><div className="stat-top"><span>Vendas do mês</span><div className="stat-icon green"><Wallet size={19} /></div></div><strong>R$ —</strong><small>Valores serão calculados pelos lançamentos</small></article>
              <article className="stat-card"><div className="stat-top"><span>Clientes cadastrados</span><div className="stat-icon orange"><Users size={19} /></div></div><strong>—</strong><small>Cadastre seus clientes para começar</small></article>
            </div>
            <div className="dashboard-grid">
              <section className="panel orders-panel"><div className="panel-heading"><div><h2>Pedidos recentes</h2><p>Visualize os últimos trabalhos da gráfica</p></div><button className="text-button" onClick={() => setActive('Pedidos')}>Ver todos <ArrowUpRight size={15} /></button></div><div className="empty-state"><div className="empty-icon"><ClipboardList size={25} /></div><b>Nenhum pedido por enquanto</b><span>Quando você cadastrar pedidos, eles aparecerão aqui.</span><button className="outline-button" onClick={() => setActive('Orçamentos')}><Plus size={15} /> Criar primeiro orçamento</button></div></section>
              <section className="panel quick-panel"><div className="panel-heading"><div><h2>Acesso rápido</h2><p>Atalhos para tarefas frequentes</p></div></div><div className="quick-list">
                <button onClick={() => setActive('Orçamentos')}><div className="quick-icon purple"><Calculator size={18} /></div><span><b>Novo orçamento</b><small>Calcule o preço de um serviço</small></span><ChevronRight size={17} /></button>
                <button onClick={() => setActive('Pedidos')}><div className="quick-icon blue"><ClipboardList size={18} /></div><span><b>Registrar pedido</b><small>Acompanhe um novo trabalho</small></span><ChevronRight size={17} /></button>
                <button onClick={() => setActive('Produtos e materiais')}><div className="quick-icon orange"><Boxes size={18} /></div><span><b>Cadastrar material</b><small>Adicione produtos e insumos</small></span><ChevronRight size={17} /></button>
                <button onClick={() => setActive('Clientes')}><div className="quick-icon green"><Users size={18} /></div><span><b>Novo cliente</b><small>Cadastre um cliente</small></span><ChevronRight size={17} /></button>
              </div></section>
            </div>
            <section className="panel workflow-panel"><div className="panel-heading"><div><h2>Fluxo de produção</h2><p>Etapas para acompanhar cada pedido</p></div></div><div className="workflow">
              <div><span className="workflow-number">01</span><b>Recebido</b><small>Novo pedido</small></div><ChevronRight />
              <div><span className="workflow-number">02</span><b>Orçamento</b><small>Aguardando aprovação</small></div><ChevronRight />
              <div><span className="workflow-number">03</span><b>Em produção</b><small>Em execução</small></div><ChevronRight />
              <div><span className="workflow-number">04</span><b>Pronto</b><small>Aguardando retirada</small></div><ChevronRight />
              <div><span className="workflow-number">05</span><b>Entregue</b><small>Pedido concluído</small></div>
            </div></section>
            <div className="notice"><Clock3 size={17} /><span><b>Configuração inicial:</b> catálogo recebido: os produtos e preços identificados estão organizados na área de Produtos e materiais.</span></div>
          </> : active === 'Orçamentos' ? <QuoteCalculator /> : active === 'Produtos e materiais' ? <CatalogView /> : active === 'Clientes' ? <ClientsManager /> : active === 'Pedidos' ? <OrdersManager /> : active === 'Produtos e materiais' ? <ProductsManager /> : active === 'Financeiro' ? <FinanceManager /> : active === 'PDV' ? <PosManager /> : active === 'WhatsApp' ? <WhatsAppManager /> : active === 'Configurações' ? <SettingsManager /> : <section className="panel module-placeholder"><div className="module-symbol"><ActiveIcon section={active} /></div><h2>{active}</h2><p>{descriptions[active]}</p><div className="module-note"><CheckCircle2 size={18} /><span>Área criada na estrutura inicial. As funções deste módulo serão implementadas nas próximas etapas.</span></div></section>}
          <footer>© 2026 Controla Gráfica <span>•</span> Sistema de gestão para gráfica</footer>
        </div>
      </main>
    </div>
  )
}


function CatalogView() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const categories = useMemo(() => ['Todas', ...Array.from(new Set(catalogProducts.map(p => p.category)))], [])
  const filtered = catalogProducts.filter(p => (category === 'Todas' || p.category === category) && (p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())))
  const money = (value: number | null) => value === null ? 'A confirmar' : value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  return <div className="catalog-view">
    <section className="panel catalog-intro"><div><div className="eyebrow">CATÁLOGO IMPORTADO</div><h2>Produtos e serviços da gráfica</h2><p>{catalogProducts.length} produtos identificados no PDF. Consulte os valores e as observações de conferência.</p></div><div className="catalog-count"><strong>{catalogProducts.length}</strong><span>itens cadastrados</span></div></section>
    <section className="panel catalog-list"><div className="catalog-toolbar"><div className="catalog-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar produto ou serviço..." /></div><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filtrar categoria">{categories.map(x => <option key={x}>{x}</option>)}</select></div>
    <div className="catalog-table-wrap"><table className="catalog-table"><thead><tr><th>Produto / serviço</th><th>Tipo de cálculo</th><th>Especificação</th><th>Preço / faixa</th><th>Origem</th></tr></thead><tbody>
    {filtered.map(p => <tr key={p.name}><td><b>{p.name}</b><small>{p.category}</small>{p.review && <em>Revisar informação</em>}</td><td>{p.calculation === 'quantity' ? 'Por quantidade' : p.calculation === 'meter' ? 'Por metro' : p.calculation === 'sheet' ? 'Por folha' : 'Por serviço'}</td><td>{p.size || '—'}{p.specs?.map(x => <small key={x}>{x}</small>)}</td><td><div className="catalog-prices">{p.tiers.slice(0,3).map((t,i) => <span key={i}>{t.variant ? t.variant + ' · ' : ''}{t.quantity}: <b>{money(t.total)}</b></span>)}{p.tiers.length > 3 && <small>+ {p.tiers.length - 3} faixas</small>}</div></td><td>p. {p.page}</td></tr>)}
    {filtered.length===0 && <tr><td colSpan={5} className="catalog-empty">Nenhum item encontrado.</td></tr>}</tbody></table></div></section>
    <section className="panel catalog-warnings"><h3><FileText size={17}/> Pontos para conferir no catálogo</h3><ul>{catalogReviewNotes.map((note,i)=><li key={i}>{note}</li>)}</ul></section>
  </div>
}

function ActiveIcon({ section }: { section: Section }) {
  const item = navigation.find(n => n.label === section)
  const Icon = item?.icon ?? LayoutDashboard
  return <Icon size={27} />
}

export default App