import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, Users, Phone, Mail } from 'lucide-react'

type Client = { id: string; name: string; phone: string; email: string; document: string; notes: string; createdAt: string }
const STORAGE_KEY = 'controla-grafica:clients:v1'
const emptyForm = { name: '', phone: '', email: '', document: '', notes: '' }

function loadClients(): Client[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) as Client[] : []
  } catch { return [] }
}

export default function ClientsManager() {
  const [clients, setClients] = useState<Client[]>(loadClients)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(clients)) }, [clients])

  const filtered = useMemo(() => clients.filter(c =>
    [c.name, c.phone, c.email, c.document].some(v => v.toLowerCase().includes(search.toLowerCase()))
  ), [clients, search])

  function openNew() { setForm(emptyForm); setEditingId(null); setFeedback(''); setShowForm(true) }
  function openEdit(client: Client) {
    setForm({ name: client.name, phone: client.phone, email: client.email, document: client.document, notes: client.notes })
    setEditingId(client.id); setFeedback(''); setShowForm(true)
  }
  function saveClient() {
    if (!form.name.trim()) { setFeedback('Informe o nome do cliente.'); return }
    if (editingId) {
      setClients(old => old.map(c => c.id === editingId ? { ...c, ...form, name: form.name.trim() } : c))
      setFeedback('Cadastro atualizado.')
    } else {
      setClients(old => [{ ...form, name: form.name.trim(), id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...old])
      setFeedback('Cliente cadastrado com sucesso.')
    }
    setShowForm(false); setForm(emptyForm); setEditingId(null)
  }
  function removeClient(client: Client) {
    if (window.confirm('Excluir o cadastro de ' + client.name + '?')) setClients(old => old.filter(c => c.id !== client.id))
  }

  return <div className="clients-workspace">
    <section className="panel clients-intro">
      <div><div className="eyebrow">CADASTROS</div><h2>Seus clientes</h2><p>Cadastre e mantenha os contatos organizados para usar nos próximos orçamentos e pedidos.</p></div>
      <div className="clients-total"><Users size={20}/><strong>{clients.length}</strong><span>clientes cadastrados</span></div>
    </section>
    <section className="panel clients-list-panel">
      <div className="clients-toolbar">
        <div className="catalog-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome, telefone, e-mail ou documento..."/></div>
        <button className="primary-button" onClick={openNew}><Plus size={16}/> Novo cliente</button>
      </div>
      {filtered.length === 0 ? <div className="clients-empty"><div className="empty-icon"><Users size={24}/></div><b>{clients.length ? 'Nenhum cliente encontrado' : 'Sua lista de clientes está vazia'}</b><span>{clients.length ? 'Tente alterar o termo da busca.' : 'Cadastre seu primeiro cliente para começar a organizar os atendimentos.'}</span>{!clients.length && <button className="outline-button" onClick={openNew}><Plus size={15}/> Cadastrar primeiro cliente</button>}</div> :
        <div className="clients-table-wrap"><table className="clients-table"><thead><tr><th>Cliente</th><th>Telefone</th><th>E-mail</th><th>Documento</th><th>Ações</th></tr></thead><tbody>
          {filtered.map(client => <tr key={client.id}><td><b>{client.name}</b>{client.notes && <small>{client.notes}</small>}</td><td>{client.phone || '—'}</td><td>{client.email || '—'}</td><td>{client.document || '—'}</td><td><div className="client-actions"><button aria-label="Editar cliente" title="Editar" onClick={() => openEdit(client)}><Pencil size={16}/></button><button aria-label="Excluir cliente" title="Excluir" onClick={() => removeClient(client)}><Trash2 size={16}/></button></div></td></tr>)}
        </tbody></table></div>}
    </section>
    {showForm && <div className="client-modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false) }}>
      <section className="client-modal" role="dialog" aria-modal="true" aria-labelledby="client-form-title">
        <div className="client-modal-head"><div><div className="eyebrow">CADASTRO DE CLIENTE</div><h2 id="client-form-title">{editingId ? 'Editar cliente' : 'Novo cliente'}</h2></div><button className="client-close" onClick={() => setShowForm(false)} aria-label="Fechar"><X size={19}/></button></div>
        <div className="client-form-grid">
          <label className="client-form-field client-form-wide"><span>Nome completo / Razão social *</span><input autoFocus value={form.name} onChange={e => setForm(f => ({...f, name:e.target.value}))} placeholder="Nome do cliente"/></label>
          <label className="client-form-field"><span>Telefone / WhatsApp</span><input value={form.phone} onChange={e => setForm(f => ({...f, phone:e.target.value}))} placeholder="(00) 00000-0000"/></label>
          <label className="client-form-field"><span>CPF / CNPJ</span><input value={form.document} onChange={e => setForm(f => ({...f, document:e.target.value}))} placeholder="Documento (opcional)"/></label>
          <label className="client-form-field client-form-wide"><span>E-mail</span><input type="email" value={form.email} onChange={e => setForm(f => ({...f, email:e.target.value}))} placeholder="cliente@email.com"/></label>
          <label className="client-form-field client-form-wide"><span>Observações</span><textarea value={form.notes} onChange={e => setForm(f => ({...f, notes:e.target.value}))} rows={3} placeholder="Endereço, preferências ou outras informações"/></label>
        </div>
        {feedback && <p className="client-feedback">{feedback}</p>}
        <div className="client-modal-actions"><button className="outline-button" onClick={() => setShowForm(false)}>Cancelar</button><button className="primary-button" onClick={saveClient}>{editingId ? 'Salvar alterações' : 'Salvar cliente'}</button></div>
      </section>
    </div>}
  </div>
}
