import { useState } from 'react';
import { Bell, Camera, ChevronRight, Heart, MapPin, Package, Send, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { formatPrice } from '../data/mock';
import { COMMISSION_STATUS_LABELS, ORDER_STATUS_LABELS, SELLER_ID, getArtisan, useApp } from '../store/AppContext';
import { useLocalSetting } from '../store/useLocalSetting';
import { Notice, ScreenHeading, SprigFooter, mobileField, outlinePill } from '../components/MobileBits';
import { NotFoundLink } from './NotFound';
import { CLAIM_REPLIES_KEY, type ClaimDetails, type ClaimReply } from '../store/complaints';

export function Notifications() {
  const { orders, mode, fairs } = useApp();
  const [read, setRead] = useLocalSetting<string[]>('tramas-notifications-read', []);
  const seller = mode === 'produtora';
  const orderItems = (seller ? orders.filter(order => order.artisanId === SELLER_ID) : orders).slice(0, 4)
    .map(o => ({ id: o.id + o.status, icon: Package, title: ORDER_STATUS_LABELS[o.status], detail: o.items[0]?.name ?? o.id, to: seller ? `/vender/pedidos?pedido=${o.id}` : `/pedidos/${o.id}`, date: o.createdAt }));
  const fairItems = fairs.slice(0, 2).map(f => ({ id: f.id, icon: MapPin, title: f.name, detail: 'Confira a programação da feira', to: `/feiras/${f.id}`, date: f.date }));
  return (
    <div className="space-y-3">
      <ScreenHeading title="Notificações" back="/inicio" action={<Bell size={19} />} />
      <Link to={seller ? '/vender/pedidos' : '/pedidos'} className={outlinePill}>Meus pedidos</Link>
      {([['Pedidos', orderItems], ['Na agenda', fairItems]] as const).map(([title, entries]) => (
        <section key={title} className="space-y-2">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {entries.length === 0 && <p className="text-sm">Nenhuma atualização.</p>}
          {entries.map(({ id, icon: Icon, title, detail, to, date }) => (
            <Link key={id} to={to} onClick={() => setRead(prev => prev.includes(id) ? prev : [...prev, id])} className="warm-card flex items-center gap-3 p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-laranja/20 text-terracota"><Icon size={19} /></span>
              <span className="min-w-0 flex-1"><strong className="block text-sm">{title}</strong><span className="block text-xs">{detail}</span><small className="text-marrom/70">{date}</small></span>
              {!read.includes(id) && <span className="size-2 rounded-full bg-terracota" aria-label="Nova" />}
              <ChevronRight size={15} />
            </Link>
          ))}
        </section>
      ))}
      <SprigFooter />
    </div>
  );
}

function usePurchase(id = '') {
  const { orders, commissions, products } = useApp();
  const order = orders.find(o => o.id === id);
  const commission = commissions.find(c => c.id === id);
  const artisan = getArtisan(order?.artisanId ?? commission?.artisanId ?? '');
  const item = order?.items[0];
  const product = products.find(p => p.id === commission?.productId);
  return { order, commission, artisan, name: item?.name ?? commission?.productName ?? 'Peça personalizada', image: item?.image ?? commission?.referenceImage ?? product?.image ?? artisan?.cover, price: order?.total ?? commission?.proposedPrice };
}

function PurchaseCard({ name, image, price, large = false }: { name: string; image?: string; price?: number; large?: boolean }) {
  return (
    <div className={`warm-card overflow-hidden ${large ? '' : 'flex items-center gap-3 p-2'}`}>
      {image && <img src={image} alt="" className={large ? 'h-44 w-full object-cover' : 'size-16 shrink-0 rounded-lg object-cover'} />}
      <div className={large ? 'p-3' : 'min-w-0'}><p className="font-display text-lg font-bold leading-tight">{name}</p>{price != null && <p className="text-sm font-extrabold text-terracota">{formatPrice(price)}</p>}</div>
    </div>
  );
}

function TrackingBody({ id }: { id: string }) {
  const purchase = usePurchase(id);
  const { order, commission, artisan } = purchase;
  const { advanceOrderStatus, advanceCommission } = useApp();
  const [texts, setTexts] = useLocalSetting<string[]>(`tramas-tracking-${id}`, []);
  const [text, setText] = useState('');
  if (!order && !commission) return <NotFoundLink />;
  const status = order?.status ?? commission?.status;
  const progress = [
    ['confirmado', 'aprovada'], ['em_producao'], ['pronta_envio'], ['enviado', 'enviada'], ['entregue', 'concluida'],
  ].findIndex(group => status && group.includes(status));
  const canConfirm = status === 'enviado' || status === 'enviada';
  const back = order ? '/pedidos' : '/encomendas';
  return (
    <div className="space-y-3">
      <ScreenHeading title="Minha encomenda" back={back} />
      <PurchaseCard {...purchase} large />
      <ol className="grid grid-cols-5 gap-1 text-center text-[10px] font-bold" aria-label="Acompanhamento">
        {['Confirmado', 'Em produção', 'Pronto', 'Enviado', 'Recebido'].map((label, i) => <li key={label}><span className={`mx-auto mb-1 block size-3 rounded-full border ${i <= progress ? 'border-terracota bg-terracota' : 'border-areia-escura bg-creme'}`} />{label}</li>)}
      </ol>
      <p className="text-center text-xs font-bold">{order ? ORDER_STATUS_LABELS[order.status] : commission && COMMISSION_STATUS_LABELS[commission.status]}</p>
      {order?.trackingCode && <p className="warm-card p-3 text-sm"><strong>Código de rastreamento:</strong> {order.trackingCode}</p>}
      <Notice><span>Pagamento protegido até o recebimento <small className="text-[10px]">· simulação</small></span></Notice>
      <section className="warm-card space-y-3 p-3" aria-labelledby="conversa-encomenda">
        <h2 id="conversa-encomenda" className="font-display text-lg font-bold">Chat com pagamento protegido</h2>
        <div className="max-h-44 space-y-2 overflow-auto" role="log">
          <p className="w-fit max-w-[85%] rounded-xl bg-creme p-2 text-sm"><strong>{artisan?.brand ?? 'Ateliê'}</strong><br />Oi! Podemos tirar suas dúvidas sobre a peça por aqui.</p>
          {texts.map((message, i) => <p key={i} className="ml-auto w-fit max-w-[85%] break-words rounded-xl bg-areia/70 p-2 text-sm">{message}</p>)}
        </div>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (text.trim()) { setTexts(prev => [...prev, text.trim()]); setText(''); } }}>
          <input aria-label="Digite uma mensagem" placeholder="Digite uma mensagem…" value={text} maxLength={500} onChange={e => setText(e.target.value)} className={mobileField} />
          <button type="submit" disabled={!text.trim()} aria-label="Enviar mensagem" className="grid size-10 shrink-0 place-items-center rounded-full bg-terracota text-creme disabled:opacity-45"><Send size={16} /></button>
        </form>
        <p className="text-center text-[11px] text-marrom/75">Chat local, sem envio ao ateliê.</p>
      </section>
      <button type="button" disabled={!canConfirm} className="cta-tramas disabled:opacity-45" onClick={() => order ? advanceOrderStatus(id) : advanceCommission(id)}>Confirmar recebimento</button>
      <div className="grid grid-cols-2 gap-2">
        <Link to={`/pedidos/${id}/reclamacao`} className={outlinePill}>Abrir reclamação</Link>
        <Link to={`/pedidos/${id}/avaliar`} className={outlinePill}>Avaliar</Link>
      </div>
    </div>
  );
}

export function Tracking() {
  const { id = '' } = useParams();
  return <TrackingBody key={id} id={id} />;
}

function FeedbackBody({ id, review }: { id: string; review: boolean }) {
  const purchase = usePurchase(id);
  const [selection, setSelection] = useState('');
  const [details, setDetails] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [photo, setPhoto] = useState('');
  const [saved, setSaved] = useLocalSetting<ClaimDetails | null>(`tramas-${review ? 'review' : 'claim'}-${id}`, null);
  const [replies] = useLocalSetting<Record<string, ClaimReply>>(CLAIM_REPLIES_KEY, {});
  const reply = review ? undefined : replies[id];
  if (!purchase.order && !purchase.commission) return <NotFoundLink />;
  const title = review ? 'Como foi sua experiência?' : 'Abrir reclamação';
  return (
    <div className="space-y-3">
      <ScreenHeading title={title} back={`/${purchase.order ? 'pedidos' : 'encomendas'}/${id}`} />
      <PurchaseCard {...purchase} large={review} />
      {saved ? <div role="status" className="warm-card p-4 font-bold">{review ? 'Avaliação registrada' : 'Reclamação registrada'} neste navegador. Nenhum dado foi enviado.</div> : (
        <form className="space-y-3" onSubmit={e => { e.preventDefault(); if (selection) setSaved({ selection, details: details.trim(), tags, photo }); }}>
          {review ? (
            <>
              <p className="font-bold">{purchase.artisan?.brand}</p>
              <div role="group" aria-label="Nota" className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map(n => <button type="button" key={n} aria-pressed={selection === String(n)} aria-label={`${n} de 5 estrelas`} onClick={() => setSelection(String(n))} className="p-1 text-terracota"><Star size={29} fill={Number(selection) >= n ? 'currentColor' : 'none'} /></button>)}
              </div>
              <div className="flex flex-wrap gap-1.5">{['Acabamento perfeito', 'Chegou no prazo', 'Embalagem caprichada', 'Atendimento atencioso'].map(tag => <button key={tag} type="button" aria-pressed={tags.includes(tag)} onClick={() => setTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag])} className={`rounded-full px-3 py-1 text-xs font-bold ${tags.includes(tag) ? 'bg-oliva text-creme' : 'bg-bege'}`}>{tag}</button>)}</div>
            </>
          ) : (
            <fieldset className="space-y-1"><legend className="mb-1 font-bold">Qual é o problema?</legend>{['Não recebi', 'Produto com defeito', 'Diferente do combinado', 'Outro'].map(reason => <label key={reason} className="flex items-center gap-2 rounded-xl bg-bege/70 p-2 text-sm"><input type="radio" name="reason" required checked={selection === reason} onChange={() => setSelection(reason)} className="accent-terracota" />{reason}</label>)}</fieldset>
          )}
          <label className="block text-sm font-bold">{review ? 'Conte mais (opcional)' : 'Conte mais detalhes'}<textarea value={details} onChange={e => setDetails(e.target.value)} maxLength={500} rows={3} className={mobileField} /></label>
          <label className="block rounded-xl border border-dashed border-areia-escura p-3 text-center text-sm font-bold"><Camera size={18} className="mx-auto" />{photo || 'Adicionar foto (opcional)'}<input type="file" accept="image/*" className="mt-2 block w-full text-xs" onChange={e => setPhoto(e.target.files?.[0]?.name ?? '')} /></label>
          <button type="submit" disabled={!selection} className="cta-tramas disabled:opacity-45">{review ? 'Enviar avaliação' : 'Enviar reclamação'}</button>
          {!review && <p className="text-center text-[11px] text-marrom/75">Proteção de pagamento simulada durante a análise.</p>}
        </form>
      )}
      {saved && reply && <section className="warm-card space-y-1 p-3"><h2 className="font-display text-lg">{reply.resolved ? 'Resolvida neste navegador' : 'Atualização local'}</h2>{reply.response && <p className="break-words text-sm">{reply.response}</p>}</section>}
      {review && <Heart size={16} className="mx-auto text-terracota" aria-hidden="true" />}
      <SprigFooter />
    </div>
  );
}

export function OrderFeedback({ review = false }: { review?: boolean }) {
  const { id = '' } = useParams();
  return <FeedbackBody key={`${id}-${review}`} id={id} review={review} />;
}
