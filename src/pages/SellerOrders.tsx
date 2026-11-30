import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, MessageCircle, Package } from 'lucide-react';
import { useApp, SELLER_ID, ORDER_STATUS_LABELS, type OrderStatus } from '../store/AppContext';
import { formatPrice } from '../data/mock';
import { OrderProgress, OrderStatusBadge } from '../components/OrderBits';
import { ScreenHeading, SprigFooter, mobileField, outlinePill } from '../components/MobileBits';
import SellerComplaints from './SellerComplaints';

const TABS: { label: string; statuses: OrderStatus[] }[] = [
  { label: 'Novos', statuses: ['aguardando'] },
  { label: 'Em produção', statuses: ['confirmado', 'em_producao'] },
  { label: 'Enviados', statuses: ['enviado'] },
  { label: 'Concluídos', statuses: ['entregue', 'recusado'] },
];

const NEXT: Partial<Record<OrderStatus, OrderStatus>> = { confirmado: 'em_producao', em_producao: 'enviado', enviado: 'entregue' };

export default function SellerOrders() {
  const { orders, advanceOrderStatus, declineOrder, ensureOrderConversation, saveTrackingCode, setOrderDueDate } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useSearchParams();
  const focus = orders.find(order => order.artisanId === SELLER_ID && order.id === query.get('pedido'));
  const selectedTab = Number(query.get('aba') ?? 0);
  const showClaims = query.get('aba') === 'reclamacoes';
  const tab = focus ? TABS.findIndex(item => item.statuses.includes(focus.status)) : TABS[selectedTab] ? selectedTab : 0;
  const [alert, setAlert] = useState('');
  const filtered = orders.filter(o => o.artisanId === SELLER_ID && TABS[tab].statuses.includes(o.status)).sort((a, b) => Number(b.id === focus?.id) - Number(a.id === focus?.id));
  return (
    <div className="space-y-3">
      <ScreenHeading title="Meus pedidos" back="/vender" action={<Link to="/notificacoes" aria-label="Notificações"><Bell size={18} /></Link>} />
      <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar pedidos">
        {TABS.map(({ label }, i) => <button type="button" key={label} aria-pressed={!showClaims && tab === i} onClick={() => { setQuery({ aba: String(i) }); setAlert(''); }} className={`flex-1 rounded-full px-2 py-2 text-[11px] font-extrabold ${!showClaims && tab === i ? 'bg-terracota text-creme' : 'bg-bege'}`}>{label}</button>)}
        <button type="button" aria-pressed={showClaims} onClick={() => { setQuery({ aba: 'reclamacoes' }); setAlert(''); }} className={`flex-1 rounded-full px-2 py-2 text-[11px] font-extrabold ${showClaims ? 'bg-terracota text-creme' : 'bg-bege'}`}>Reclamações</button>
      </div>
      {alert && <p role="status" className="rounded-xl bg-oliva/15 p-2 text-center text-sm text-oliva">{alert}</p>}
      {showClaims ? <SellerComplaints /> : filtered.length === 0 ? <div className="warm-card p-6 text-center"><Package className="mx-auto mb-2 text-terracota" /><p className="font-bold">Nenhum pedido nesta etapa.</p></div> : (
        <ul className="space-y-3">
          {filtered.map(order => {
            const next = NEXT[order.status];
            return (
              <li key={order.id} className="warm-card space-y-3 p-3">
                <div className="flex items-center justify-between gap-2"><p className="font-display font-bold">{order.buyerName}</p><OrderStatusBadge status={order.status} /></div>
                <ul className="space-y-1.5">{order.items.map(item => <li key={item.productId} className="flex items-center gap-2"><img src={item.image} alt="" className="size-16 shrink-0 rounded-lg object-cover" /><div className="min-w-0 flex-1"><p className="text-sm font-bold">{item.name}</p><small>{item.qty} un. · {order.payment}</small></div></li>)}</ul>
                <p className="flex justify-between gap-2 text-xs"><span>{order.id} · {order.createdAt}</span><strong className="text-sm text-terracota">{formatPrice(order.total)}</strong></p>
                <OrderProgress status={order.status} />
                <p className="text-xs">Entrega: {order.address}</p>
                {['aguardando', 'confirmado', 'em_producao', 'enviado'].includes(order.status) && <form className="space-y-1" onSubmit={event => {
                  event.preventDefault();
                  const date = String(new FormData(event.currentTarget).get('dueDate') ?? '');
                  setOrderDueDate(order.id, date);
                  setAlert(date ? 'Prazo salvo na sua agenda.' : 'Prazo removido da agenda.');
                }}>
                  <label className="block text-xs font-bold" htmlFor={`due-${order.id}`}>{order.status === 'enviado' ? 'Previsão de entrega' : 'Prazo de produção'}</label>
                  <div className="flex gap-2"><input id={`due-${order.id}`} name="dueDate" type="date" defaultValue={order.dueDate} className={mobileField} /><button className={outlinePill} type="submit" aria-label="Salvar prazo">Salvar</button></div>
                </form>}
                {['confirmado', 'em_producao', 'enviado'].includes(order.status) ? <form className="space-y-1" onSubmit={event => {
                  event.preventDefault();
                  const code = String(new FormData(event.currentTarget).get('tracking') ?? '').trim();
                  if (code && !/^[a-z0-9][a-z0-9 -]{2,39}$/i.test(code)) { setAlert('Use de 3 a 40 letras, números, espaços ou hífens no código.'); return; }
                  saveTrackingCode(order.id, code); setAlert(code ? 'Código de rastreamento salvo neste navegador.' : 'Código de rastreamento removido.');
                }}>
                  <label className="block text-xs font-bold" htmlFor={`tracking-${order.id}`}>Código de rastreamento</label>
                  <div className="flex gap-2"><input id={`tracking-${order.id}`} name="tracking" maxLength={40} defaultValue={order.trackingCode} placeholder="Ex.: AB123456789BR" className={mobileField} /><button type="submit" className={outlinePill}>Salvar</button></div>
                </form> : order.trackingCode && <p className="text-xs">Rastreamento: {order.trackingCode}</p>}
                <button type="button" className={`${outlinePill} w-full`} onClick={() => navigate(`/vender/chat/${ensureOrderConversation(order)}`)}><MessageCircle size={15} /> Conversar com comprador</button>
                {order.status === 'aguardando' ? <div className="grid grid-cols-2 gap-2"><button type="button" className="cta-tramas bg-oliva" onClick={() => { advanceOrderStatus(order.id); setAlert('Pedido aceito. Veja a aba Em produção.'); }}>Aceitar</button><button type="button" className={outlinePill} onClick={() => { declineOrder(order.id); setAlert('Pedido recusado. Veja a aba Concluídos.'); }}>Recusar</button></div> : next && <button type="button" className="cta-tramas" onClick={() => advanceOrderStatus(order.id)}>Marcar como {ORDER_STATUS_LABELS[next].toLowerCase()}</button>}
              </li>
            );
          })}
        </ul>
      )}
      <SprigFooter />
    </div>
  );
}
