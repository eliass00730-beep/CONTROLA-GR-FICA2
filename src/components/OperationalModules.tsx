import { useEffect, useState } from 'react'
import { catalogProducts } from '../data/catalogo'
import { Plus, Search, Trash2, ClipboardList, Package, Wallet, ShoppingCart, MessageCircle, ExternalLink, CheckCircle2 } from 'lucide-react'

type Client = { id:string; name:string; phone:string; email:string; document:string; notes:string; createdAt:string }
type Product = { id:string; name:string; category:string; price:number; unit:string; stock:number; createdAt:string }
type ProductRow = { id?:string; name:string; category:string; price:number|null; unit:string; stock?:number; origin:string }
type Order = { id:string; number:number; clientId:string; clientName:string; description:string; quantity:number; total:number; dueDate:string; status:string; notes:string; createdAt:string }
type Entry = { id:string; kind:'Entrada'|'Saída'; description:string; category:string; amount:number; date:string; source?:string }
const keys = { clients:'controla-grafica:clients:v1', products:'controla-grafica:products:v1', orders:'controla-grafica:orders:v1', finance:'controla-grafica:finance:v1', settings:'controla-grafica:settings:v1' }
const read = <T,>(key:string, fallback:T):T => { try { const v=localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback } catch { return fallback } }
const write = (key:string, value:unknown) => localStorage.setItem(key, JSON.stringify(value))
const money = (n:number) => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const today = () => new Date().toISOString().slice(0,10)
const id = () => crypto.randomUUID()
const statuses = ['Recebido','Aguardando aprovação','Aprovado','Em produção','Pronto','Entregue','Cancelado']

export function OrdersManager() {
  const [orders,setOrders] = useState<Order[]>(()=>read(keys.orders,[]))
  const [clients] = useState<Client[]>(()=>read(keys.clients,[]))
  const [search,setSearch] = useState('')
  const [status,setStatus] = useState('Todos')
  const [show,setShow] = useState(false)
  const [clientId,setClientId] = useState('')
  const [description,setDescription] = useState('')
  const [quantity,setQuantity] = useState('1')
  const [total,setTotal] = useState('')
  const [dueDate,setDueDate] = useState('')
  const [notes,setNotes] = useState('')
  const [feedback,setFeedback] = useState('')
  useEffect(()=>write(keys.orders,orders),[orders])
  const filtered = orders.filter(o=>(status==='Todos'||o.status===status)&&[o.clientName,o.description,String(o.number)].some(v=>v.toLowerCase().includes(search.toLowerCase())))
  function save() {
    const amount=Number(total), qty=Math.max(1,Number(quantity)||1)
    if(!description.trim()||!Number.isFinite(amount)||amount<=0){setFeedback('Informe a descrição e um valor maior que zero.');return}
    const client=clients.find(c=>c.id===clientId)
    const next=(orders.reduce((m,o)=>Math.max(m,o.number),0)+1)
    setOrders([{id:id(),number:next,clientId,clientName:client?.name||'Cliente não vinculado',description:description.trim(),quantity:qty,total:amount,dueDate,status:'Recebido',notes,createdAt:new Date().toISOString()},...orders])
    setShow(false);setDescription('');setQuantity('1');setTotal('');setDueDate('');setNotes('');setClientId('');setFeedback('')
  }
  return <div className="ops-workspace">
    <section className="panel ops-intro"><div><div className="eyebrow">PRODUÇÃO E ATENDIMENTO</div><h2>Controle de pedidos</h2><p>Registre cada trabalho e acompanhe o andamento até a entrega.</p></div><div className="ops-counter"><ClipboardList/><b>{orders.length}</b><small>pedidos registrados</small></div></section>
    <section className="panel ops-list">
      <div className="ops-toolbar"><div className="catalog-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar pedido, cliente ou descrição..."/></div><select value={status} onChange={e=>setStatus(e.target.value)}><option>Todos</option>{statuses.map(s=><option key={s}>{s}</option>)}</select><button className="primary-button" onClick={()=>setShow(true)}><Plus size={16}/> Novo pedido</button></div>
      {filtered.length===0?<div className="ops-empty"><ClipboardList size={27}/><b>Nenhum pedido encontrado</b><span>Cadastre o primeiro trabalho para acompanhar a produção.</span></div>:<div className="ops-table-wrap"><table className="ops-table"><thead><tr><th>Pedido</th><th>Cliente</th><th>Trabalho</th><th>Prazo</th><th>Valor</th><th>Status</th><th>Ações</th></tr></thead><tbody>{filtered.map(o=><tr key={o.id}><td><b>#{String(o.number).padStart(4,'0')}</b><small>{new Date(o.createdAt).toLocaleDateString('pt-BR')}</small></td><td>{o.clientName}</td><td><b>{o.description}</b><small>{o.quantity} unidade(s){o.notes?' · '+o.notes:''}</small></td><td>{o.dueDate?new Date(o.dueDate+'T12:00:00').toLocaleDateString('pt-BR'):'—'}</td><td><b>{money(o.total)}</b></td><td><select className="status-select" value={o.status} onChange={e=>setOrders(old=>old.map(x=>x.id===o.id?{...x,status:e.target.value}:x))}>{statuses.map(s=><option key={s}>{s}</option>)}</select></td><td><button className="icon-action" title="Excluir pedido" onClick={()=>{if(confirm('Excluir este pedido?'))setOrders(old=>old.filter(x=>x.id!==o.id))}}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div>}
    </section>
    {show&&<div className="client-modal-backdrop"><section className="client-modal" role="dialog" aria-modal="true"><div className="client-modal-head"><div><div className="eyebrow">NOVO REGISTRO</div><h2>Cadastrar pedido</h2></div><button className="client-close" onClick={()=>setShow(false)}>×</button></div><div className="client-form-grid">
      <label className="client-form-field client-form-wide"><span>Cliente</span><select value={clientId} onChange={e=>setClientId(e.target.value)}><option value="">Cliente não vinculado</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      <label className="client-form-field client-form-wide"><span>Descrição do trabalho *</span><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Ex.: 500 cartões de visita"/></label>
      <label className="client-form-field"><span>Quantidade</span><input type="number" min="1" value={quantity} onChange={e=>setQuantity(e.target.value)}/></label>
      <label className="client-form-field"><span>Valor total (R$) *</span><input type="number" min="0.01" step="0.01" value={total} onChange={e=>setTotal(e.target.value)} placeholder="0,00"/></label>
      <label className="client-form-field"><span>Prazo de entrega</span><input type="date" min={today()} value={dueDate} onChange={e=>setDueDate(e.target.value)}/></label>
      <label className="client-form-field client-form-wide"><span>Observações</span><textarea rows={2} value={notes} onChange={e=>setNotes(e.target.value)}/></label>
    </div>{feedback&&<p className="client-feedback">{feedback}</p>}<div className="client-modal-actions"><button className="outline-button" onClick={()=>setShow(false)}>Cancelar</button><button className="primary-button" onClick={save}>Salvar pedido</button></div></section></div>}
  </div>
}

export function ProductsManager() {
  const [custom,setCustom]=useState<Product[]>(()=>read(keys.products,[]))
  const [search,setSearch]=useState('')
  const [show,setShow]=useState(false)
  const [name,setName]=useState('');const [category,setCategory]=useState('Serviços');const [price,setPrice]=useState('');const [unit,setUnit]=useState('unidade');const [stock,setStock]=useState('0')
  useEffect(()=>write(keys.products,custom),[custom])
  const base:ProductRow[]=catalogProducts.map(p=>({name:p.name,category:p.category,price:p.tiers.find(t=>t.total!==null)?.unitPrice??p.tiers.find(t=>t.total!==null)?.total??null,unit:p.calculation==='meter'?'metro':p.calculation==='sheet'?'folha':'unidade',origin:'Catálogo'}))
  const rows:ProductRow[]=[...custom.map(p=>({...p,origin:'Cadastro próprio'})),...base]
  const filtered=rows.filter(p=>(p.name+' '+p.category).toLowerCase().includes(search.toLowerCase()))
  function save(){if(!name.trim()||Number(price)<=0)return;setCustom(old=>[{id:id(),name:name.trim(),category,price:Number(price),unit,stock:Math.max(0,Number(stock)||0),createdAt:new Date().toISOString()},...old]);setShow(false);setName('');setPrice('');setStock('0')}
  return <div className="ops-workspace"><section className="panel ops-intro"><div><div className="eyebrow">CADASTRO DE ITENS</div><h2>Produtos, serviços e materiais</h2><p>Consulte o catálogo importado e cadastre seus próprios itens com preços e estoque.</p></div><div className="ops-counter"><Package/><b>{rows.length}</b><small>itens disponíveis</small></div></section>
    <section className="panel ops-list"><div className="ops-toolbar"><div className="catalog-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Buscar produto ou serviço..."/></div><button className="primary-button" onClick={()=>setShow(true)}><Plus size={16}/> Novo item</button></div><div className="ops-table-wrap"><table className="ops-table"><thead><tr><th>Produto / serviço</th><th>Categoria</th><th>Preço cadastrado</th><th>Unidade</th><th>Estoque</th><th>Origem</th></tr></thead><tbody>{filtered.map((p,i)=><tr key={p.id??p.name+i}><td><b>{p.name}</b></td><td>{p.category}</td><td>{p.price===null?'A confirmar':money(p.price)}</td><td>{p.unit}</td><td>{p.stock??'—'}</td><td>{p.origin}</td></tr>)}</tbody></table></div></section>
    {show&&<div className="client-modal-backdrop"><section className="client-modal" role="dialog" aria-modal="true"><div className="client-modal-head"><div><div className="eyebrow">NOVO ITEM</div><h2>Cadastrar produto ou serviço</h2></div><button className="client-close" onClick={()=>setShow(false)}>×</button></div><div className="client-form-grid"><label className="client-form-field client-form-wide"><span>Nome *</span><input value={name} onChange={e=>setName(e.target.value)}/></label><label className="client-form-field"><span>Categoria</span><input value={category} onChange={e=>setCategory(e.target.value)}/></label><label className="client-form-field"><span>Preço unitário (R$) *</span><input type="number" min="0.01" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></label><label className="client-form-field"><span>Unidade</span><select value={unit} onChange={e=>setUnit(e.target.value)}><option>unidade</option><option>metro</option><option>m²</option><option>folha</option><option>serviço</option></select></label><label className="client-form-field"><span>Estoque inicial</span><input type="number" min="0" value={stock} onChange={e=>setStock(e.target.value)}/></label></div><div className="client-modal-actions"><button className="outline-button" onClick={()=>setShow(false)}>Cancelar</button><button className="primary-button" onClick={save}>Salvar item</button></div></section></div>}
  </div>
}

export function FinanceManager() {
  const [entries,setEntries]=useState<Entry[]>(()=>read(keys.finance,[]))
  const [kind,setKind]=useState<'Entrada'|'Saída'>('Entrada');const [description,setDescription]=useState('');const [category,setCategory]=useState('Serviços');const [amount,setAmount]=useState('');const [date,setDate]=useState(today());const [filter,setFilter]=useState('Todos')
  useEffect(()=>write(keys.finance,entries),[entries])
  const filtered=entries.filter(e=>filter==='Todos'||e.kind===filter)
  const income=entries.filter(e=>e.kind==='Entrada').reduce((s,e)=>s+e.amount,0), expenses=entries.filter(e=>e.kind==='Saída').reduce((s,e)=>s+e.amount,0)
  function save(){if(!description.trim()||Number(amount)<=0)return;setEntries(old=>[{id:id(),kind,description:description.trim(),category,amount:Number(amount),date},...old]);setDescription('');setAmount('')}
  return <div className="ops-workspace"><div className="ops-metrics"><article className="stat-card"><span>Entradas registradas</span><strong>{money(income)}</strong></article><article className="stat-card"><span>Saídas registradas</span><strong>{money(expenses)}</strong></article><article className="stat-card"><span>Saldo registrado</span><strong>{money(income-expenses)}</strong></article></div>
    <section className="panel"><div className="panel-heading"><div><h2>Novo lançamento</h2><p>Registre recebimentos e despesas da gráfica.</p></div><Wallet color="#28694f"/></div><div className="ops-entry-form"><label className="client-form-field"><span>Tipo</span><select value={kind} onChange={e=>setKind(e.target.value as 'Entrada'|'Saída')}><option>Entrada</option><option>Saída</option></select></label><label className="client-form-field"><span>Descrição</span><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Ex.: pagamento do pedido"/></label><label className="client-form-field"><span>Categoria</span><input value={category} onChange={e=>setCategory(e.target.value)}/></label><label className="client-form-field"><span>Valor (R$)</span><input type="number" min="0.01" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)}/></label><label className="client-form-field"><span>Data</span><input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><button className="primary-button" onClick={save}><Plus size={16}/> Lançar</button></div></section>
    <section className="panel ops-list"><div className="ops-toolbar"><div><h2>Movimentações</h2><p>Histórico de entradas e saídas cadastradas.</p></div><select value={filter} onChange={e=>setFilter(e.target.value)}><option>Todos</option><option>Entrada</option><option>Saída</option></select></div>{filtered.length===0?<div className="ops-empty">Nenhum lançamento registrado.</div>:<div className="ops-table-wrap"><table className="ops-table"><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Tipo</th><th>Valor</th><th></th></tr></thead><tbody>{filtered.map(e=><tr key={e.id}><td>{new Date(e.date+'T12:00:00').toLocaleDateString('pt-BR')}</td><td>{e.description}</td><td>{e.category}</td><td>{e.kind}</td><td><b>{money(e.amount)}</b></td><td><button className="icon-action" onClick={()=>setEntries(old=>old.filter(x=>x.id!==e.id))}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div>}</section>
  </div>
}

export function PosManager() {
  const [clients]=useState<Client[]>(()=>read(keys.clients,[]));const [clientId,setClientId]=useState('');const [description,setDescription]=useState('');const [qty,setQty]=useState('1');const [price,setPrice]=useState('');const [payment,setPayment]=useState('Pix');const [message,setMessage]=useState('')
  const total=(Math.max(0,Number(qty)||0)*Math.max(0,Number(price)||0))
  function finish(){if(!description.trim()||total<=0){setMessage('Informe o produto/serviço e um valor válido.');return}const client=clients.find(c=>c.id===clientId);const entries=read<Entry[]>(keys.finance,[]);entries.unshift({id:id(),kind:'Entrada',description:'Venda PDV: '+description+(client?' — '+client.name:''),category:'Venda balcão · '+payment,amount:total,date:today(),source:'PDV'});write(keys.finance,entries);setMessage('Venda registrada e entrada lançada no Financeiro.');setDescription('');setQty('1');setPrice('')}
  return <div className="ops-workspace"><section className="panel ops-intro"><div><div className="eyebrow">VENDA NO BALCÃO</div><h2>Ponto de venda</h2><p>Registre uma venda simples e lance automaticamente a entrada no Financeiro.</p></div><div className="ops-counter"><ShoppingCart/><b>{money(total)}</b><small>total da venda</small></div></section><section className="panel"><div className="client-form-grid"><label className="client-form-field client-form-wide"><span>Produto ou serviço</span><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Descrição da venda"/></label><label className="client-form-field"><span>Cliente (opcional)</span><select value={clientId} onChange={e=>setClientId(e.target.value)}><option value="">Venda sem cliente</option>{clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label className="client-form-field"><span>Quantidade</span><input type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)}/></label><label className="client-form-field"><span>Preço unitário (R$)</span><input type="number" min="0.01" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></label><label className="client-form-field"><span>Forma de pagamento</span><select value={payment} onChange={e=>setPayment(e.target.value)}><option>Pix</option><option>Dinheiro</option><option>Cartão de débito</option><option>Cartão de crédito</option><option>Outro</option></select></label></div><div className="ops-sale-footer"><strong>Total: {money(total)}</strong><button className="primary-button" onClick={finish}><CheckCircle2 size={16}/> Registrar venda</button></div>{message&&<p className="client-feedback">{message}</p>}</section></div>
}

type ShopSettings={name:string;phone:string;address:string;whatsapp:string;currency:string}
export function SettingsManager(){
  const [settings,setSettings]=useState<ShopSettings>(()=>read(keys.settings,{name:'Minha Gráfica',phone:'',address:'',whatsapp:'',currency:'BRL'}))
  const [saved,setSaved]=useState(false)
  function save(){write(keys.settings,settings);setSaved(true)}
  return <div className="ops-workspace"><section className="panel"><div className="eyebrow">DADOS DA EMPRESA</div><h2 className="ops-heading">Configurações da gráfica</h2><p className="ops-subtitle">Informações ficam salvas neste computador e podem ser ajustadas quando necessário.</p><div className="client-form-grid"><label className="client-form-field"><span>Nome da gráfica</span><input value={settings.name} onChange={e=>setSettings(s=>({...s,name:e.target.value}))}/></label><label className="client-form-field"><span>Telefone</span><input value={settings.phone} onChange={e=>setSettings(s=>({...s,phone:e.target.value}))}/></label><label className="client-form-field client-form-wide"><span>Endereço</span><input value={settings.address} onChange={e=>setSettings(s=>({...s,address:e.target.value}))}/></label><label className="client-form-field"><span>WhatsApp com DDD</span><input value={settings.whatsapp} onChange={e=>setSettings(s=>({...s,whatsapp:e.target.value.replace(/\D/g,'')}))} placeholder="Ex.: 5598999999999"/></label></div><div className="ops-sale-footer"><span className="client-feedback">{saved?'Configurações salvas.':''}</span><button className="primary-button" onClick={save}>Salvar configurações</button></div></section><section className="panel"><h2 className="ops-heading">Armazenamento</h2><p className="ops-subtitle">Os cadastros desta versão são guardados localmente no perfil do Windows que utiliza o programa. Faça cópias de segurança dos dados importantes.</p></section></div>
}

export function WhatsAppManager(){
  const [phone,setPhone]=useState(()=>read<ShopSettings>(keys.settings,{name:'',phone:'',address:'',whatsapp:'',currency:'BRL'}).whatsapp)
  const [message,setMessage]=useState('Olá! Gostaria de falar sobre seu pedido na nossa gráfica.')
  const link=phone? 'https://wa.me/'+phone+'?text='+encodeURIComponent(message):''
  return <div className="ops-workspace"><section className="panel"><div className="eyebrow">ATENDIMENTO</div><h2 className="ops-heading">Abrir conversa no WhatsApp</h2><p className="ops-subtitle">Informe o número com código do país e DDD. O sistema abrirá o WhatsApp Web ou aplicativo com a mensagem preenchida; você precisará revisar e enviar.</p><div className="client-form-grid"><label className="client-form-field"><span>Número (ex.: 5598999999999)</span><input value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,''))}/></label><label className="client-form-field client-form-wide"><span>Mensagem</span><textarea rows={4} value={message} onChange={e=>setMessage(e.target.value)}/></label></div><div className="ops-sale-footer"><button className="primary-button" disabled={!phone} onClick={()=>window.open(link,'_blank','noopener,noreferrer')}><MessageCircle size={16}/> Abrir WhatsApp <ExternalLink size={14}/></button></div></section><section className="panel"><p className="ops-subtitle">Esta é uma abertura manual de conversa. Envio automático, leitura de mensagens e integração oficial com WhatsApp Business ainda não estão configurados.</p></section></div>
}
