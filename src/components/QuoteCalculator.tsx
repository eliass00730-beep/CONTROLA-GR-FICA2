import { useMemo, useState } from 'react'
import { catalogProducts } from '../data/catalogo'
import { Calculator, Plus, Trash2, Ruler, PackageCheck, Info } from 'lucide-react'

type QuoteLine = { id:number; label:string; detail:string; total:number }
const money = (n:number) => n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})

export default function QuoteCalculator() {
  const [mode,setMode] = useState<'catalog'|'m2'|'custom'|'unit'>('catalog')
  const [productName,setProductName] = useState(catalogProducts[0]?.name ?? '')
  const product = catalogProducts.find(p=>p.name===productName)
  const [qty,setQty] = useState('1')
  const [variant,setVariant] = useState('')
  const [tierIndex,setTierIndex] = useState('')
  const [width,setWidth] = useState('')
  const [height,setHeight] = useState('')
  const [rate,setRate] = useState('')
  const [unitPrice,setUnitPrice] = useState('')
  const [description,setDescription] = useState('')
  const [lines,setLines] = useState<QuoteLine[]>([])
  const [notice,setNotice] = useState('')
  const quantity = Math.max(0,Number(qty)||0)
  const variants = useMemo(()=>Array.from(new Set((product?.tiers ?? []).map(t=>t.variant).filter(Boolean) as string[])),[product])
  const matchingTiers = (product?.tiers ?? []).filter(t=>!variant || !t.variant || t.variant===variant)
  const variantRequired = variants.length>0 && !variant
  const chosenTier = variantRequired || tierIndex==='' ? undefined : matchingTiers[Number(tierIndex)]
  const exactTier = variantRequired ? undefined : matchingTiers.find(t=>Number(t.quantity.replace(/[^0-9.]/g,''))===quantity && !t.quantity.includes('–') && !t.quantity.includes('-'))
  const catalogPrice = chosenTier ? (chosenTier.unitPrice!==undefined ? chosenTier.unitPrice*quantity : chosenTier.total) : exactTier?.total
  const area = (Math.max(0,Number(width)||0)/100)*(Math.max(0,Number(height)||0)/100)
  const customTotal = area*Math.max(0,Number(rate)||0)
  const calculated = mode==='m2' ? customTotal : mode==='custom' ? customTotal : mode==='unit' ? quantity*Math.max(0,Number(unitPrice)||0) : catalogPrice
  const needsTier = mode==='catalog' && !variantRequired && !exactTier && matchingTiers.some(t=>t.quantity.includes('–')||t.quantity.includes('-'))
  const addLine = () => {
    if(mode==='catalog' && (!product || variantRequired)) { setNotice('Selecione a variação antes de adicionar o item.'); return }
    if(calculated===undefined || calculated===null || !Number.isFinite(calculated) || calculated<=0) { setNotice('Informe uma quantidade e selecione uma faixa ou preço válido.'); return }
    const label = mode==='catalog' ? product!.name : mode==='m2' ? 'Serviço por metro quadrado' : mode==='custom' ? 'Medida personalizada' : (description.trim()||'Serviço por unidade')
    const detail = mode==='catalog' ? [quantity+' un.',variant,chosenTier?.quantity].filter(Boolean).join(' · ') : mode==='m2'||mode==='custom' ? width+' × '+height+' cm · '+area.toFixed(3)+' m²' : quantity+' unidade(s) · '+money(Number(unitPrice))
    setLines(old=>[...old,{id:Date.now(),label,detail,total:calculated}])
    setNotice('Item adicionado ao orçamento.')
  }
  const total = lines.reduce((sum,line)=>sum+line.total,0)
  return <div className="quote-workspace">
    <section className="panel quote-intro"><div><div className="eyebrow">CENTRAL DE ORÇAMENTOS</div><h2>Calcule seus serviços</h2><p>Use os preços cadastrados no catálogo ou informe uma medida e um valor personalizado.</p></div><div className="quote-icon"><Calculator size={23}/></div></section>
    <section className="panel quote-builder">
      <div className="quote-section-title"><span className="quote-step">01</span><div><h3>Como deseja calcular?</h3><p>Escolha o tipo de cálculo para este item.</p></div></div>
      <div className="quote-modes">
        <button className={mode==='catalog'?'selected':''} onClick={()=>{setMode('catalog');setNotice('')}}><PackageCheck size={17}/> Produto do catálogo</button>
        <button className={mode==='m2'?'selected':''} onClick={()=>{setMode('m2');setNotice('')}}><Ruler size={17}/> Metro quadrado (m²)</button>
        <button className={mode==='custom'?'selected':''} onClick={()=>{setMode('custom');setNotice('')}}><Ruler size={17}/> Medida personalizada</button>
        <button className={mode==='unit'?'selected':''} onClick={()=>{setMode('unit');setNotice('')}}><Calculator size={17}/> Por unidade</button>
      </div>
      {mode==='catalog' ? <div className="quote-fields">
        <label className="quote-field quote-wide"><span>Produto ou serviço</span><select value={productName} onChange={e=>{setProductName(e.target.value);setVariant('');setTierIndex('')}}>{catalogProducts.map(p=><option key={p.name} value={p.name}>{p.name} — {p.category}</option>)}</select></label>
        <label className="quote-field"><span>Quantidade</span><input type="number" min="1" step="1" value={qty} onChange={e=>{setQty(e.target.value);setTierIndex('')}}/></label>
        {variants.length>0 && <label className="quote-field"><span>Variação</span><select value={variant} onChange={e=>{setVariant(e.target.value);setTierIndex('')}}><option value="">Selecione (se aplicável)</option>{variants.map(v=><option key={v}>{v}</option>)}</select></label>}
        {needsTier && <label className="quote-field quote-wide"><span>Faixa de preço do catálogo</span><select value={tierIndex} onChange={e=>setTierIndex(e.target.value)}><option value="">Selecione a faixa correspondente</option>{matchingTiers.map((t,i)=><option value={i} key={i}>{t.variant ? t.variant+' · ' : ''}{t.quantity} — {money(t.total ?? 0)}{t.unitPrice!==undefined?' por unidade':''}</option>)}</select></label>}
        {variantRequired && <div className="quote-warning quote-wide"><Info size={15}/><span>Selecione uma variação para consultar o preço correto.</span></div>}
        {product?.size && <div className="quote-hint quote-wide"><Info size={15}/><span>Especificação do catálogo: {product.size}{product.specs?.length? ' · '+product.specs.join(' · '):''}</span></div>}
        {product?.review && <div className="quote-warning quote-wide"><Info size={15}/><span>Atenção: {product.review} Confira antes de fechar o orçamento.</span></div>}
      </div> : <div className="quote-fields">
        <label className="quote-field quote-wide"><span>Descrição do serviço</span><input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Ex.: impressão em lona, adesivo, placa..."/></label>
        {mode==='unit' ? <>
          <label className="quote-field"><span>Quantidade</span><input type="number" min="1" value={qty} onChange={e=>setQty(e.target.value)}/></label>
          <label className="quote-field"><span>Preço por unidade (R$)</span><input type="number" min="0" step="0.01" value={unitPrice} onChange={e=>setUnitPrice(e.target.value)} placeholder="0,00"/></label>
        </> : <>
          <label className="quote-field"><span>Largura (cm)</span><input type="number" min="0" step="0.1" value={width} onChange={e=>setWidth(e.target.value)} placeholder="Ex.: 100"/></label>
          <label className="quote-field"><span>Altura (cm)</span><input type="number" min="0" step="0.1" value={height} onChange={e=>setHeight(e.target.value)} placeholder="Ex.: 80"/></label>
          <label className="quote-field"><span>Preço por m² (R$)</span><input type="number" min="0" step="0.01" value={rate} onChange={e=>setRate(e.target.value)} placeholder="Informe seu preço"/></label>
          <div className="quote-hint quote-wide"><Info size={15}/><span>Área calculada em m²: largura × altura em centímetros ÷ 10.000. Informe o preço por m²; ele não é presumido pelo catálogo.</span></div>
        </>}
      </div>}
      <div className="quote-calc-footer"><div><span>Valor deste item</span><strong>{calculated!==undefined && calculated!==null && calculated>0 ? money(calculated) : '—'}</strong></div><button className="primary-button" onClick={addLine}><Plus size={16}/> Adicionar ao orçamento</button></div>
      {notice && <p className="quote-feedback">{notice}</p>}
      {mode==='catalog' && needsTier && !chosenTier && <p className="quote-feedback">Para esta quantidade, escolha manualmente a faixa do catálogo. Não aplicamos faixas ambíguas automaticamente.</p>}
      {mode==='catalog' && !needsTier && !exactTier && <p className="quote-feedback">Não há preço cadastrado para essa quantidade exata. Selecione outra quantidade disponível ou use um cálculo personalizado.</p>}
    </section>
    <section className="panel quote-lines"><div className="quote-section-title"><span className="quote-step">02</span><div><h3>Itens do orçamento</h3><p>{lines.length} item(ns) incluído(s)</p></div></div>
      {lines.length===0 ? <div className="quote-empty">Os itens calculados aparecerão aqui. Adicione o primeiro serviço acima.</div> : <div className="quote-line-list">{lines.map(line=><div className="quote-line" key={line.id}><div><b>{line.label}</b><small>{line.detail}</small></div><strong>{money(line.total)}</strong><button aria-label="Remover item" onClick={()=>setLines(old=>old.filter(x=>x.id!==line.id))}><Trash2 size={16}/></button></div>)}</div>}
      <div className="quote-grand-total"><span>Total estimado</span><strong>{money(total)}</strong></div>
      <p className="quote-disclaimer">Esta etapa calcula e organiza os itens nesta tela. Salvar orçamento, associar cliente e converter em pedido serão implementados na próxima etapa.</p>
    </section>
  </div>
}
