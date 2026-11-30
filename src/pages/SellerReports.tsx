import { useState } from 'react';
import { ScreenHeading, mobileField } from '../components/MobileBits';
import { formatPrice } from '../data/mock';
import { DEMO_NEW_FOLLOWERS, DEMO_PIECE_VIEWS } from '../data/sellerMetrics';
import { SELLER_ID, useApp } from '../store/AppContext';

type Row = { label: string; value: number };
const qty = (value: number) => value.toLocaleString('pt-BR');

function Bars({ title, rows, units = qty, note, ceiling }: { title: string; rows: Row[]; units?: (value: number) => string; note?: string; ceiling?: number }) {
  const max = ceiling ?? Math.max(1, ...rows.map(row => row.value));
  return <section className="warm-card space-y-2 p-3">
    <h2 className="font-display text-lg">{title}</h2>
    {note && <p className="text-xs text-marrom/70">{note}</p>}
    {rows.length ? <ul className="space-y-2">{rows.map(({ label, value }, i) => <li key={i}>
      <p className="flex justify-between gap-2 text-sm"><span className="min-w-0 break-words">{label}</span><strong className="shrink-0">{units(value)}</strong></p>
      <span aria-hidden="true" className="mt-1 block h-2 rounded-full bg-bege"><span className="block h-full rounded-full bg-terracota" style={{ width: `${value / max * 100}%` }} /></span>
    </li>)}</ul> : <p className="text-sm">Sem dados neste período.</p>}
  </section>;
}

export default function SellerReports() {
  const { orders, posts, products, likedPostIds, postComments } = useApp();
  const [period, setPeriod] = useState('all');
  const confirmed = orders.filter(order => order.artisanId === SELLER_ID && order.status !== 'aguardando' && order.status !== 'recusado');
  const months = [...new Set(confirmed.map(order => order.createdAt.slice(0, 7)))].sort().reverse();
  const ordersInPeriod = confirmed.filter(order => period === 'all' || order.createdAt.startsWith(period));
  const revenue = new Map<string, number>();
  const best = new Map<string, Row>();
  for (const order of ordersInPeriod) {
    const date = period === 'all' ? order.createdAt.slice(0, 7) : order.createdAt;
    revenue.set(date, (revenue.get(date) ?? 0) + order.total);
    for (const item of order.items) best.set(item.productId, { label: item.name, value: (best.get(item.productId)?.value ?? 0) + item.qty });
  }
  const revenueRows = [...revenue].sort(([a], [b]) => a.localeCompare(b)).map(([date, value]) => ({ label: date.split('-').reverse().join('/'), value }));
  const views = products.filter(product => product.artisanId === SELLER_ID && DEMO_PIECE_VIEWS[product.id]).map(product => ({ label: product.name, value: DEMO_PIECE_VIEWS[product.id] })).sort((a, b) => b.value - a.value);
  const engagement = posts.filter(post => post.authorId === SELLER_ID && (period === 'all' || post.createdAt.startsWith(period))).map(post => ({
    label: post.caption.length > 55 ? post.caption.slice(0, 55) + '…' : post.caption,
    value: post.likes + post.comments + Number(likedPostIds.includes(post.id)) + (postComments[post.id]?.length ?? 0),
  })).sort((a, b) => b.value - a.value).slice(0, 5);
  return <div className="space-y-3">
    <ScreenHeading title="Relatórios" back="/vender" />
    <label className="block text-sm font-bold">Período<select className={mobileField} value={period} onChange={event => setPeriod(event.target.value)}>
      <option value="all">Todo o período</option>
      {months.map(month => <option key={month} value={month}>{month.split('-').reverse().join('/')}</option>)}
    </select></label>
    <Bars title="Faturamento por período" rows={revenueRows} units={formatPrice} note="Vendas confirmadas registradas neste navegador." />
    <Bars title="Produtos mais vendidos" rows={[...best.values()].sort((a, b) => b.value - a.value).slice(0, 5)} units={n => `${qty(n)} un.`} />
    <Bars title="Produtos mais visualizados" rows={views} note="Amostra demonstrativa, sem medição ao vivo." />
    <section className="warm-card space-y-1 p-3"><h2 className="font-display text-lg">Conversão de visualizações em vendas</h2><p className="text-sm">Indisponível: ainda não há dados que vinculem visualizações a compras.</p></section>
    <Bars title="Crescimento de seguidores" rows={DEMO_NEW_FOLLOWERS.map((value, i) => ({ label: `Semana ${i + 1}`, value }))} note="Novos seguidores por semana · amostra demonstrativa." />
    <Bars title="Desempenho das publicações" rows={engagement} units={n => `${qty(n)} interações`} note="Curtidas e comentários do Feed." />
  </div>;
}
