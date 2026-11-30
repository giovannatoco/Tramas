import { useState } from 'react';
import { Camera, CalendarDays, Handshake, MapPin, Megaphone, Rocket, ShieldCheck } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CATEGORIES, REGIONS, USER_LOCATION, formatPrice } from '../data/mock';
import { SELLER_ID, getArtisan, useApp } from '../store/AppContext';
import { useLocalSetting } from '../store/useLocalSetting';
import type { Region } from '../types';
import { ScreenHeading, SprigFooter, mobileField, outlinePill } from '../components/MobileBits';
import { imageAsset } from '../data/assets';
import { ProductImage } from '../components/ProductImage';

export function ProducerTerms() {
  const [accepted, setAccepted] = useLocalSetting('tramas-producer-terms', false);
  const [details, setDetails] = useState(false);
  return (
    <div className="space-y-3">
      <ScreenHeading title="Antes de começar" back="/vender" />
      <div className="warm-card grid justify-items-center gap-2 p-6 text-center"><Handshake size={54} className="text-terracota" /><p className="font-display text-xl font-bold">Feito por pessoas, para pessoas</p><p className="text-sm">Conheça as boas práticas da sua vitrine.</p></div>
      <ul className="warm-card space-y-3 p-4 text-sm">{['Combine encomendas e vendas pelo Tramas.', 'Não compartilhe WhatsApp, Pix ou outros dados sensíveis com desconhecidos.', 'O pagamento protegido desta versão é uma demonstração; nenhum valor será cobrado.'].map(rule => <li key={rule} className="flex items-start gap-2"><ShieldCheck size={18} className="shrink-0 text-oliva" />{rule}</li>)}</ul>
      <button type="button" aria-expanded={details} onClick={() => setDetails(!details)} className="block w-full text-center text-sm font-bold underline">Ler os termos da demonstração</button>
      {details && <p className="warm-card p-3 text-sm">As ações de compra, venda, divulgação e proteção financeira são simuladas. Não insira dados reais de pagamento. Você pode sair e voltar ao painel a qualquer momento.</p>}
      <label className="flex gap-2 rounded-xl bg-bege p-3 text-sm font-bold"><input type="checkbox" checked={accepted} onChange={e => setAccepted(e.target.checked)} className="accent-terracota" /> Li e concordo com os termos da demonstração</label>
      {accepted ? <Link to="/vender/boas-vindas/historia" className="cta-tramas">Aceitar e continuar</Link> : <button type="button" disabled className="cta-tramas opacity-45">Aceitar e continuar</button>}
      <SprigFooter />
    </div>
  );
}

export function BrandStory() {
  const { getBrandTheme, saveBrandTheme } = useApp();
  const theme = getBrandTheme(SELLER_ID);
  const [draft, setDraft] = useLocalSetting('tramas-brand-onboarding', { name: getArtisan(SELLER_ID)?.brand ?? '', story: theme.description ?? '', region: '' as Region | '', techniques: theme.techniques ?? [] });
  const [step, setStep] = useState(2);
  const [image, setImage] = useState('');
  const navigate = useNavigate();
  return (
    <div className="space-y-3">
      <ScreenHeading title={step === 2 ? 'Conte a história da sua marca' : step === 3 ? 'Prepare sua vitrine' : 'Revise sua história'} back="/vender/boas-vindas" />
      <p className="text-center text-xs font-bold">Passo {step} de 4</p>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">{[1, 2, 3, 4].map(i => <span key={i} className={`h-1.5 rounded-full ${i <= step ? 'bg-terracota' : 'bg-areia'}`} />)}</div>
      <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (step < 4) { setStep(step + 1); return; } saveBrandTheme(SELLER_ID, { ...theme, description: draft.story.trim(), techniques: draft.techniques, ...(image ? { cover: image } : {}) }); navigate('/perfil-marca'); }}>
        {step === 2 ? (
          <>
            <label className="warm-card block border-dashed p-4 text-center text-sm font-bold"><Camera size={22} className="mx-auto" />Foto sua ou do ateliê (opcional)<input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={e => { const file = e.target.files?.[0]; if (!file || file.size > 1_000_000) { setImage(''); return; } const reader = new FileReader(); reader.onload = () => setImage(String(reader.result)); reader.readAsDataURL(file); }} /><small>Até 1 MB</small></label>
            <label className="block text-sm font-bold">Nome da marca<input required value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} className={mobileField} /></label>
            <label className="block text-sm font-bold">Sua história<textarea required rows={3} maxLength={750} value={draft.story} onChange={e => setDraft({ ...draft, story: e.target.value })} className={mobileField} placeholder="Conte sobre sua marca, inspirações e trabalho artesanal…" /></label>
            <label className="block text-sm font-bold">Região de origem<select required value={draft.region} onChange={e => setDraft({ ...draft, region: e.target.value as Region })} className={mobileField}><option value="">Selecione sua região</option>{REGIONS.map(r => <option key={r}>{r}</option>)}</select></label>
            <fieldset><legend className="mb-1 text-sm font-bold">Técnicas principais</legend><div className="flex flex-wrap gap-1.5">{CATEGORIES.map(c => <button key={c.id} type="button" aria-pressed={draft.techniques.includes(c.name)} onClick={() => setDraft({ ...draft, techniques: draft.techniques.includes(c.name) ? draft.techniques.filter(t => t !== c.name) : [...draft.techniques, c.name] })} className={`rounded-full px-3 py-1 text-xs font-bold ${draft.techniques.includes(c.name) ? 'bg-terracota text-creme' : 'bg-bege'}`}>{c.name}</button>)}</div></fieldset>
          </>
        ) : <div className="warm-card space-y-2 p-4"><p className="font-display text-xl font-bold">{draft.name}</p><p className="text-sm">{draft.region} · {draft.techniques.join(', ')}</p><p>{draft.story}</p>{image && <img src={image} alt="Prévia da capa" className="h-28 w-full rounded-xl object-cover" />}<button type="button" onClick={() => setStep(step - 1)} className={outlinePill}>Revisar etapa anterior</button></div>}
        <button className="cta-tramas" type="submit">{step === 4 ? 'Salvar e abrir minha vitrine' : 'Continuar'}</button>
      </form>
      <SprigFooter />
    </div>
  );
}

export function PromoteProduct() {
  const { products } = useApp();
  const [query] = useSearchParams();
  const catalog = products.filter(p => p.artisanId === SELLER_ID && p.active !== false);
  const [productId, setProductId] = useState(query.get('peca') ?? catalog[0]?.id ?? '');
  const [daily, setDaily] = useState(20);
  const [days, setDays] = useState(7);
  const [saved, setSaved] = useLocalSetting<{ product: string; daily: number; days: number } | null>('tramas-promotion', null);
  const product = catalog.find(p => p.id === productId);
  return (
    <div className="space-y-3">
      <ScreenHeading title="Impulsionar peça" back="/vender" />
      {catalog.length === 0 ? <div className="warm-card p-4"><p className="mb-2">Publique uma peça antes de impulsionar.</p><Link to="/vender/produtos/novo" className="cta-tramas">Cadastrar peça</Link></div> : (
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (product) setSaved({ product: product.id, daily, days }); }}>
          {product && <article aria-label="Prévia no feed" className="warm-card overflow-hidden"><header className="flex justify-between gap-2 p-3 text-xs"><strong>{getArtisan(SELLER_ID)?.brand}</strong><span>Prévia · Patrocinado</span></header><ProductImage product={product} alt={product.name} className="h-43 w-full object-cover" /><div className="space-y-2 p-3"><p className="text-sm font-bold">{product.name} · {formatPrice(product.price)}</p>{product.story && <p className="text-xs">{product.story}</p>}<Link to={`/produtos/${product.id}`} className={outlinePill}>Ver peça</Link></div></article>}
          <label className="block text-sm font-bold">Peça<select className={mobileField} value={productId} required onChange={e => setProductId(e.target.value)}>{!product && <option value={productId}>Selecione uma peça</option>}{catalog.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}</select></label>
          <label className="warm-card block p-3 text-sm font-bold">Orçamento diário · {formatPrice(daily)}<input type="range" min={5} max={50} value={daily} onChange={e => setDaily(Number(e.target.value))} className="mt-2 block w-full accent-terracota" /></label>
          <fieldset><legend className="mb-1 text-sm font-bold">Duração</legend><div className="grid grid-cols-3 gap-2">{[3, 7, 15].map(n => <button type="button" key={n} aria-pressed={days === n} onClick={() => setDays(n)} className={`rounded-full py-2 text-sm font-bold ${days === n ? 'bg-terracota text-creme' : 'bg-bege'}`}>{n} dias</button>)}</div></fieldset>
          <p className="flex justify-between text-sm font-bold">Alcance estimado <span>{(daily * days * 8).toLocaleString('pt-BR')}–{(daily * days * 14).toLocaleString('pt-BR')} pessoas</span></p>
          <p className="flex justify-between text-sm font-extrabold">Total estimado <span>{formatPrice(daily * days)}</span></p>
          <button type="submit" disabled={!product} className="cta-tramas disabled:opacity-50"><Rocket size={17} /> Impulsionar</button>
          <p className="text-center text-[11px] text-marrom/75">Sem cobrança nem garantia de alcance.</p>
          {saved?.product === productId && <p role="status" className="warm-card p-3 text-sm text-oliva">Pedido registrado neste navegador — pagamento ainda não integrado. Nenhuma cobrança ou anúncio realizado. Solicitação: {saved.days} dias a {formatPrice(saved.daily)} por dia.</p>}
        </form>
      )}
    </div>
  );
}

export function PublishFair() {
  const { addFair } = useApp();
  const navigate = useNavigate();
  const [highlight, setHighlight] = useState(false);
  return (
    <div className="space-y-3">
      <ScreenHeading title="Divulgar minha feira" back="/vender" />
      <form className="space-y-3" onSubmit={e => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const name = String(data.get('name')).trim();
        const address = String(data.get('address')).trim();
        if (!name || !address) return;
        const scheduledDate = String(data.get('date'));
        const date = scheduledDate.split('-').reverse().join('/');
        const id = addFair({ name, city: USER_LOCATION.city, state: USER_LOCATION.state, region: 'Sudeste', date: `${date} · ${data.get('time')}`, scheduledDate, distanceKm: 0, image: imageAsset('feira-barracas-4.jpg'), description: `${data.get('kind')} · ${address}${highlight ? ' · Destaque simulado' : ''}`, demo: true });
        navigate(`/feiras/${id}`);
      }}>
        <label className="block text-sm font-bold">Nome da feira<input name="name" required maxLength={90} className={mobileField} placeholder="Ex.: Feira de Artesanato da Praça" /></label>
        <label className="block text-sm font-bold">Endereço <span className="text-xs text-marrom/65">· {USER_LOCATION.city}</span><input name="address" required maxLength={120} className={mobileField} placeholder="Rua, número e bairro" /></label>
        <p className="warm-card flex items-center gap-2 p-3 text-sm"><MapPin size={18} className="text-terracota" /> A feira será listada na cidade; sem pino exato nesta versão.</p>
        <fieldset className="grid grid-cols-2 gap-2"><legend className="mb-1 flex items-center gap-1.5 text-sm font-bold"><CalendarDays size={15} /> Data e horário</legend><input type="date" name="date" aria-label="Data" required className={mobileField} /><input type="time" name="time" aria-label="Horário" required className={mobileField} /></fieldset>
        <label className="block text-sm font-bold">Tipo de feira<select name="kind" className={mobileField}>{['Artesanato', 'Gastronomia', 'Moda'].map(kind => <option key={kind}>{kind}</option>)}</select></label>
        <label className="warm-card flex gap-2 p-3 text-sm font-bold"><input type="checkbox" checked={highlight} onChange={e => setHighlight(e.target.checked)} className="accent-terracota" /> Destaque na lista · simulação, sem cobrança</label>
        <button className="cta-tramas" type="submit"><Megaphone size={17} /> Publicar feira</button>
      </form>
      <SprigFooter />
    </div>
  );
}
