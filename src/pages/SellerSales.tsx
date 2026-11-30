import { Link } from 'react-router-dom';
import { OrderStatusBadge } from '../components/OrderBits';
import { ScreenHeading, outlinePill } from '../components/MobileBits';
import { formatPrice } from '../data/mock';
import { SELLER_ID, useApp } from '../store/AppContext';

export default function SellerSales() {
  const { orders } = useApp();
  const sales = orders.filter(order => order.artisanId === SELLER_ID && order.status !== 'aguardando' && order.status !== 'recusado')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <div className="space-y-3">
    <ScreenHeading title="Minhas vendas" back="/vender" />
    <section className="warm-card space-y-1 p-3">
      <p className="text-sm">Total de vendas confirmadas neste navegador</p>
      <strong className="font-display text-2xl text-terracota">{formatPrice(sales.reduce((sum, sale) => sum + sale.total, 0))}</strong>
    </section>
    {sales.length ? <ul className="space-y-2">{sales.map(order => <li key={order.id}>
      <Link className="warm-card flex items-center justify-between gap-3 p-3" to={`/vender/pedidos?pedido=${order.id}`}>
        <span className="min-w-0"><strong className="block">{order.items.map(item => item.name).join(', ')}</strong><small>{order.id} · {order.buyerName}</small><small className="block">{order.createdAt}</small></span>
        <span className="shrink-0 text-right text-sm"><strong className="block">{formatPrice(order.total)}</strong><OrderStatusBadge status={order.status} /></span>
      </Link>
    </li>)}</ul> : <p className="warm-card p-3 text-sm">Ainda não há vendas confirmadas.</p>}
    <Link to="/carteira" className={outlinePill}>Abrir minha carteira</Link>
  </div>;
}
