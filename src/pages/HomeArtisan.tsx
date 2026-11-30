import { Link } from 'react-router-dom';
import { CalendarDays, ChartColumnIncreasing, Package, Plus } from 'lucide-react';
import { formatPrice, USER_LOCATION } from '../data/mock';
import { ORDER_STATUS_LABELS, SELLER_ID, useApp } from '../store/AppContext';
import { outlinePill } from '../components/MobileBits';

export default function HomeArtisan() {
  const { currentUser, orders, fairs, products } = useApp();
  const shopOrders = orders.filter(order => order.artisanId === SELLER_ID);
  const sales = shopOrders.filter(order => order.status !== 'aguardando' && order.status !== 'recusado').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pending = shopOrders.filter(order => order.status === 'aguardando');
  const pieces = products.filter(product => product.artisanId === SELLER_ID && product.active !== false);
  const location = currentUser?.location?.split('/')[0];
  const nearby = [...fairs].sort((a, b) => Number(b.city === location) - Number(a.city === location) || a.distanceKm - b.distanceKm).slice(0, 2);
  return (
    <div className="space-y-4">
      <header className="warm-card space-y-2 p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-terracota">Início da artesã</p>
        <h1 className="font-display text-2xl">Olá, {currentUser?.name.split(' ')[0] ?? 'artesã'}!</h1>
        <p className="text-sm">Veja o que precisa da sua atenção e organize o dia do seu ateliê.</p>
        <div className="grid grid-cols-2 gap-2">
          <Link to="/vender/produtos/novo" className="cta-tramas px-2 text-xs"><Plus size={15} /> Cadastrar produto</Link>
          <Link to="/vender" className={outlinePill}><ChartColumnIncreasing size={15} /> Meu painel</Link>
        </div>
      </header>
      <section className="warm-card space-y-2 p-4" aria-label="Resumo do negócio">
        <h2 className="font-display text-xl">Resumo do negócio</h2>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-xl bg-bege p-2"><dt>Peças ativas</dt><dd className="font-bold text-terracota">{pieces.length}</dd></div>
          <div className="rounded-xl bg-bege p-2"><dt>Vendas confirmadas</dt><dd className="font-bold text-terracota">{sales.length}</dd></div>
        </dl>
        <Link to="/vender/pedidos" className="flex items-center gap-2 text-sm font-bold text-terracota"><Package size={17} /> Pedidos pendentes: {pending.length}</Link>
      </section>
      <section className="warm-card space-y-2 p-4">
        <h2 className="font-display text-xl">Vendas recentes</h2>
        {sales.length ? <ul className="divide-y divide-areia">{sales.slice(0, 2).map(order => <li key={order.id}>
          <Link to={`/vender/pedidos?pedido=${order.id}`} className="flex justify-between gap-2 py-2 text-sm">
            <span>{order.items[0]?.name ?? order.id}<small className="block">{ORDER_STATUS_LABELS[order.status]}</small></span>
            <strong className="shrink-0">{formatPrice(order.total)}</strong>
          </Link>
        </li>)}</ul> : <p className="text-sm">Nenhuma venda confirmada ainda.</p>}
        <Link to="/vender/vendas" className={outlinePill}>Ver minhas vendas</Link>
      </section>
      <section className="warm-card space-y-2 p-4">
        <h2 className="font-display text-xl">Dicas para vender mais</h2>
        <p className="text-sm">Mostre uma etapa da produção e explique o que torna sua peça única.</p>
        <Link to="/criar" className={outlinePill}>Publicar bastidores</Link>
      </section>
      <section className="warm-card space-y-2 p-4">
        <h2 className="flex items-center gap-2 font-display text-xl"><CalendarDays size={18} /> Feiras próximas</h2>
        <p className="text-xs">Mostrando feiras cadastradas; distâncias de referência: {USER_LOCATION.city}.</p>
        {nearby.length ? <ul className="space-y-1 text-sm">{nearby.map(fair => <li key={fair.id}><Link to={`/feiras/${fair.id}`} className="font-bold text-terracota">{fair.name}</Link> · {fair.city}/{fair.state}</li>)}</ul> : <p className="text-sm">Nenhuma feira cadastrada.</p>}
        <Link to="/mapa" className={outlinePill}>Abrir mapa de feiras</Link>
      </section>
      <section className="warm-card space-y-2 p-4">
        <h2 className="font-display text-xl">Recomendações para você</h2>
        <p className="text-sm">{pending.length ? 'Responda aos novos pedidos para combinar os próximos passos.' : pieces.length ? 'Confira seus compromissos da semana e planeje a produção.' : 'Cadastre sua primeira peça para preparar sua vitrine.'}</p>
        <Link to={pending.length ? '/vender/pedidos' : pieces.length ? '/vender/agenda' : '/vender/produtos/novo'} className={outlinePill}>{pending.length ? 'Abrir pedidos' : pieces.length ? 'Abrir agenda' : 'Cadastrar primeira peça'}</Link>
      </section>
    </div>
  );
}
