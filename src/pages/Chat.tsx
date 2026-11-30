import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ImagePlus, MessageCircle, Package, Send, ShieldCheck, Store } from 'lucide-react';
import { COMMISSION_STATUS_LABELS, ORDER_STATUS_LABELS, SELLER_ID, getArtisan, useApp, type Conversation } from '../store/AppContext';
import { NotFoundLink } from './NotFound';
import { BotanicalSprig } from '../components/Ornament';
import { MediaPreview } from '../components/MediaPreview';
import { formatPrice } from '../data/mock';
import { maskContact } from '../data/chatPrivacy';
import { saveMedia } from '../data/localMedia';
import type { ChatAttachment } from '../types';
import { mobileField } from '../components/MobileBits';

function timeLabel(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function messageSummary(attachment?: ChatAttachment) {
  if (!attachment) return '';
  if (attachment.kind === 'media') return attachment.item.kind === 'video' ? 'Vídeo' : 'Foto';
  if (attachment.kind === 'product') return `Peça: ${attachment.name}`;
  return `${attachment.custom ? 'Encomenda' : 'Pedido'} ${attachment.id}`;
}

function ChatAvatar({ name, photo }: { name: string; photo?: string }) {
  return photo ? <img src={photo} alt="" className="size-10 shrink-0 rounded-full object-cover" />
    : <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-bege text-xs font-bold text-terracota">{name.split(' ').slice(0, 2).map(word => word[0]).join('').toUpperCase()}</span>;
}

function ConversationList({ conversations, sellerView }: { conversations: Conversation[]; sellerView: boolean }) {
  if (conversations.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-areia-escura/40 bg-white/60 p-8 text-center">
        <MessageCircle size={28} className="mx-auto text-marrom/30" aria-hidden="true" />
        <p className="mt-2 text-sm text-marrom/60">
          {sellerView
            ? 'Nenhuma conversa ainda. Quando uma compradora chamar, ela aparece aqui.'
            : 'Nenhuma conversa ainda. Toque em "Conversar" no perfil de uma artesã para começar.'}
        </p>
        {!sellerView && (
          <Link to="/explorar" className="mt-3 inline-block text-sm font-bold text-terracota hover:underline">
            Explorar artesãs
          </Link>
        )}
      </div>
    );
  }
  return (
    <ul className="space-y-2">
      {conversations.map((c) => {
        const artisan = getArtisan(c.artisanId);
        const last = c.messages[c.messages.length - 1];
        const unread = sellerView ? c.unread : c.buyerUnread ?? 0;
        const name = sellerView ? c.buyerName : artisan?.brand ?? 'Artesã';
        return (
          <li key={c.id}>
            <Link
              to={`${sellerView ? '/vender/chat' : '/chat'}/${c.id}`}
              className="warm-card flex items-center gap-3 p-3 transition hover:border-terracota"
            >
              <ChatAvatar name={name} photo={sellerView ? c.buyerAvatar : artisan?.avatar ?? artisan?.cover} />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold text-marrom">
                    {name}
                  </span>
                  {last && <span className="shrink-0 text-[11px] text-marrom/40">{timeLabel(last.createdAt)}</span>}
                </span>
                <span className="block truncate text-xs text-marrom/60">
                  {last ? maskContact(last.text) || messageSummary(last.attachment) : c.productName ? `Sobre: ${c.productName}` : 'Conversa iniciada'}
                </span>
              </span>
              {unread > 0 && <span className="size-2.5 shrink-0 rounded-full bg-terracota"><span className="sr-only">{unread} não lidas</span></span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Thread({ conversationId, asSeller }: { conversationId: string; asSeller: boolean }) {
  const { conversations, sendChatMessage, markConversationRead, currentUser, products, orders, commissions } = useApp();
  const conv = conversations.find((c) => c.id === conversationId);
  const [text, setText] = useState('');
  const [picker, setPicker] = useState<'product' | 'order'>();
  const [selected, setSelected] = useState('');
  const [fileError, setFileError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const artisan = conv ? getArtisan(conv.artisanId) : undefined;

  useEffect(() => {
    if (conv) markConversationRead(conversationId, asSeller);
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, asSeller, conv?.messages.length]);

  if (!conv) return <NotFoundLink />;

  const name = asSeller ? conv.buyerName : artisan?.brand ?? 'Artesã';
  const shopProducts = products.filter(product => product.artisanId === conv.artisanId && product.active !== false);
  const eligibleOrders: Extract<ChatAttachment, { kind: 'order' }>[] = [
    ...orders.filter(o => o.artisanId === conv.artisanId && o.buyerName === conv.buyerName).map(o => ({ kind: 'order' as const, id: o.id, name: o.items[0]?.name ?? 'Pedido', status: ORDER_STATUS_LABELS[o.status] })),
    ...commissions.filter(c => c.artisanId === conv.artisanId && c.buyerName === conv.buyerName).map(c => ({ kind: 'order' as const, id: c.id, name: c.productName ?? 'Encomenda personalizada', status: COMMISSION_STATUS_LABELS[c.status], custom: true })),
  ];
  const selectedProduct = shopProducts.find(product => product.id === selected);
  const selectedOrder = eligibleOrders.find(order => order.id === selected);
  const send = () => {
    const t = text.trim();
    if (!t) return;
    sendChatMessage(conversationId, asSeller ? 'produtora' : 'comprador', t);
    setText('');
  };

  async function attachMedia(file?: File) {
    if (!file) return;
    setBusy(true);
    setFileError('');
    try {
      const item = await saveMedia(file);
      sendChatMessage(conversationId, 'produtora', '', { kind: 'media', item: { ...item, label: item.kind === 'image' ? 'Foto compartilhada no chat' : 'Vídeo compartilhado no chat' } });
    } catch {
      setFileError('Não foi possível adicionar este arquivo. Escolha uma foto ou vídeo compatível.');
    } finally { setBusy(false); }
  }

  return (
    <div className="warm-card flex h-[calc(var(--phone-height)-11.5rem)] min-h-[18rem] flex-col overflow-hidden">
      <header className="flex items-center gap-3 border-b border-areia/60 bg-creme/80 px-4 py-3">
        <Link to={asSeller ? '/vender/chat' : '/chat'} className="rounded-lg p-1.5 text-marrom/60 hover:bg-bege hover:text-marrom" aria-label="Voltar para conversas">
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
        <ChatAvatar name={name} photo={asSeller ? conv.buyerAvatar : artisan?.avatar ?? artisan?.cover} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-marrom">
            {name}
          </p>
          <p className="truncate text-xs text-marrom/50">
            {conv.productName ? `Peça: ${conv.productName}` : 'Conversa direta'} · demonstração, sem tempo real
          </p>
        </div>
        {conv.productId && (
          <Link
            to={`/produtos/${conv.productId}`}
            className="inline-flex items-center gap-1.5 rounded-full bg-bege px-3 py-1.5 text-xs font-bold text-terracota hover:bg-areia/40"
          >
            <Package size={12} aria-hidden="true" />
            Ver peça
          </Link>
        )}
      </header>
      {asSeller && <p className="flex items-center gap-1.5 border-b border-areia/60 px-3 py-2 text-[11px] font-bold text-oliva"><ShieldCheck size={14} />Mantenha a negociação no Tramas · mensagens locais.</p>}

      <div ref={logRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-creme/45 p-4" role="log" aria-label="Mensagens">
        {conv.messages.length === 0 && (
          <p className="py-8 text-center text-sm text-marrom/50">
            {asSeller
              ? 'Nenhuma mensagem ainda. Diga olá para a compradora!'
              : `Diga olá para ${artisan?.name ?? 'a artesã'}! Ela responde pelo chat do Tramas.`}
          </p>
        )}
        {conv.messages.map((m) => {
          const mine = asSeller ? m.from === 'produtora' : m.from === 'comprador';
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                  m.from === 'sistema'
                    ? 'bg-laranja/15 text-center text-xs text-marrom/70'
                    : mine
                      ? 'rounded-br-md bg-(--chat-sent-background) text-marrom'
                      : 'rounded-bl-md bg-creme text-marrom'
                }`}
              >
                {m.text && <p className="[overflow-wrap:anywhere]">{maskContact(m.text)}</p>}
                {m.attachment && <SharedMessage attachment={m.attachment} />}
                <p className="mt-1 text-[10px] text-marrom/65">{timeLabel(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
      </div>

      {asSeller && <div className="space-y-2 border-t border-areia/60 bg-creme px-3 py-2">
        <input ref={fileRef} type="file" className="sr-only" tabIndex={-1} aria-label="Arquivo de mensagem" accept="image/*,video/*" onChange={e => { void attachMedia(e.target.files?.[0]); e.target.value = ''; }} />
        <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-terracota">
          <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1 rounded-full bg-bege px-2 py-1.5"><ImagePlus size={13} />{busy ? 'Adicionando…' : 'Foto ou vídeo'}</button>
          <button type="button" aria-expanded={picker === 'product'} onClick={() => { setPicker(picker === 'product' ? undefined : 'product'); setSelected(''); }} className="inline-flex items-center gap-1 rounded-full bg-bege px-2 py-1.5"><Store size={13} />Peça</button>
          <button type="button" aria-expanded={picker === 'order'} onClick={() => { setPicker(picker === 'order' ? undefined : 'order'); setSelected(''); }} className="inline-flex items-center gap-1 rounded-full bg-bege px-2 py-1.5"><Package size={13} />Encomenda</button>
        </div>
        {fileError && <p role="alert" className="text-xs text-terracota">{fileError}</p>}
        {picker && <div className="flex items-center gap-2">
          <select aria-label={picker === 'product' ? 'Peça a compartilhar' : 'Encomenda a compartilhar'} className={mobileField} value={selected} onChange={e => setSelected(e.target.value)}>
            <option value="">{picker === 'product' ? shopProducts.length ? 'Selecione uma peça' : 'Nenhuma peça disponível' : eligibleOrders.length ? 'Selecione um pedido' : 'Nenhum pedido desta cliente'}</option>
            {picker === 'product' ? shopProducts.map(product => <option key={product.id} value={product.id}>{product.name}</option>) : eligibleOrders.map(order => <option key={order.id} value={order.id}>{order.id} · {order.name}</option>)}
          </select>
          <button type="button" disabled={picker === 'product' ? !selectedProduct : !selectedOrder} className="rounded-full bg-terracota px-2 py-2 text-[11px] font-bold text-creme disabled:opacity-40" onClick={() => {
            const attachment = picker === 'product' ? selectedProduct && { kind: 'product' as const, id: selectedProduct.id, name: selectedProduct.name } : selectedOrder;
            if (attachment) { sendChatMessage(conversationId, 'produtora', '', attachment); setPicker(undefined); }
          }}>Compartilhar</button>
        </div>}
      </div>}
      <form
        className="flex items-center gap-2 border-t border-areia/60 bg-white p-3"
        onSubmit={(e) => { e.preventDefault(); send(); }}
      >
        <label htmlFor="msg-input" className="sr-only">Escrever mensagem</label>
        <input
          id="msg-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={asSeller ? 'Responder à compradora…' : 'Escrever mensagem…'}
          className="min-w-0 flex-1 rounded-full border border-areia-escura/40 bg-creme px-4 py-2.5 text-sm text-marrom outline-none focus:border-terracota"
          maxLength={500}
        />
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Enviar mensagem"
          className="grid h-10 w-10 place-items-center rounded-full bg-terracota text-creme transition hover:bg-terracota-escura disabled:opacity-40"
        >
          <Send size={16} aria-hidden="true" />
        </button>
      </form>
      {currentUser && <span className="sr-only">Logada como {currentUser.name}</span>}
    </div>
  );
}

function SharedMessage({ attachment }: { attachment: ChatAttachment }) {
  const { products } = useApp();
  if (attachment.kind === 'media') return <MediaPreview item={attachment.item} className="max-h-52 w-full rounded-xl object-contain" />;
  if (attachment.kind === 'order') return <div className="rounded-xl bg-creme p-2 text-xs">
    <p className="font-bold">{messageSummary(attachment)}</p><p>{attachment.name}</p><p className="text-oliva">{attachment.status}</p>
  </div>;
  const product = products.find(item => item.id === attachment.id);
  return product ? <Link to={`/produtos/${product.id}`} className="flex items-center gap-2 rounded-xl bg-creme p-2 text-xs">
    <img src={product.image} alt="" className="size-10 shrink-0 rounded-lg object-cover" />
    <span><strong>{product.name}</strong><br />{formatPrice(product.price)} · Ver peça</span>
  </Link> : <p className="text-xs">{attachment.name} · peça indisponível</p>;
}

export default function Chat({ sellerView = false }: { sellerView?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const { conversations, currentUser } = useApp();
  const asSeller = sellerView;

  const sellerConvs = conversations.filter((c) => c.artisanId === SELLER_ID);
  const buyerConvs = conversations.filter(c => c.buyerId ? c.buyerId === currentUser?.id : c.buyerName === (currentUser?.name ?? 'Você'));
  const list = [...(asSeller ? sellerConvs : buyerConvs)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return (
    <div className="space-y-5">
      <header className={id ? 'sr-only' : 'warm-card relative isolate overflow-hidden p-4 pr-16'}>
        <BotanicalSprig className="absolute -right-7 -top-9 -z-10 w-25 rotate-30 opacity-70" />
        <h1 className="font-display text-2xl font-semibold text-marrom">{asSeller ? 'Conversas' : 'Mensagens'}</h1>
        <p className="mt-1 text-sm text-marrom/70">
          {asSeller
            ? 'Acompanhe as conversas com suas clientes. Demonstração sem envio em tempo real.'
            : 'Fale direto com as artesãs. Demonstração: as respostas da produtora são feitas pela área dela.'}
        </p>
      </header>

      {id ? (
        list.some(conversation => conversation.id === id) ? <Thread key={id} conversationId={id} asSeller={asSeller} /> : <NotFoundLink />
      ) : (
        <div>
          <ConversationList conversations={list} sellerView={asSeller} />
          {asSeller && sellerConvs.length === 0 && (
            <p className="mt-3 text-center text-xs text-marrom/40">Dica: uma compradora pode iniciar pelo perfil de uma artesã.</p>
          )}
        </div>
      )}
    </div>
  );
}
