import { useMemo, useState } from 'react';
import { ChevronRight, Clock, Crown, Wallet as WalletIcon } from 'lucide-react';
import { formatPrice } from '../data/mock';
import { COMMISSION_STATUS_LABELS, SELLER_ID, useApp, ORDER_STATUS_LABELS } from '../store/AppContext';
import { SectionHeader } from '../components/SectionHeader';
import { StitchDivider } from '../components/Ornament';
import { Link } from 'react-router-dom';
import { Notice, ScreenHeading } from '../components/MobileBits';

const brl = formatPrice;
const COST_RATIO = 0.55; // estimativa de custo de produção — demonstrativo

type Period = '30' | '90' | 'tudo';

export default function Wallet() {
  const { orders, products, commissions } = useApp();
  const [period, setPeriod] = useState<Period>('tudo');
  const [withdrawal, setWithdrawal] = useState(false);

  const sellerOrders = useMemo(() => orders.filter((o) => o.artisanId === SELLER_ID && o.status !== 'recusado'), [orders]);

  const stats = useMemo(() => {
    // base de corte relativa à venda mais recente (dados demonstrativos com datas futuras)
    const dates = sellerOrders.map((o) => o.createdAt).sort();
    const latest = Date.parse(dates[dates.length - 1] ?? '1970-01-01');
    const cutoff = period === 'tudo' ? -Infinity : latest - Number(period) * 86400000;
    const inPeriod = sellerOrders.filter(o => Date.parse(o.createdAt) >= cutoff);
    const paid = inPeriod.filter((o) => o.status !== 'aguardando');
    const pending = inPeriod.filter((o) => o.status === 'aguardando');

    const revenue = paid.reduce((s, o) => s + o.total, 0);
    const pendingAmount = pending.reduce((s, o) => s + o.total, 0);
    const settled = paid.filter(o => o.status === 'entregue').reduce((s, o) => s + o.total, 0);
    const estCost = revenue * COST_RATIO;
    const profit = revenue - estCost;
    const count = paid.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);
    const ticket = count > 0 ? revenue / count : 0;

    const pendingCommissions = commissions
      .filter((c) => c.artisanId === SELLER_ID && c.status === 'aguardando_aprovacao' && c.proposedPrice)
      .reduce((s, c) => s + (c.proposedPrice ?? 0), 0);

    // vendas por mês
    const byMonth = new Map<string, number>();
    inPeriod.forEach((o) => {
      if (o.status === 'aguardando') return;
      const key = o.createdAt.slice(0, 7);
      byMonth.set(key, (byMonth.get(key) ?? 0) + o.total);
    });
    const months = [...byMonth.entries()].sort(([a], [b]) => a.localeCompare(b));
    const maxMonth = Math.max(1, ...months.map(([, v]) => v));

    // produtos mais vendidos
    const qty = new Map<string, { name: string; qty: number; revenue: number }>();
    inPeriod.forEach((o) => {
      if (o.status === 'aguardando') return;
      o.items.forEach((i) => {
        const cur = qty.get(i.productId) ?? { name: i.name, qty: 0, revenue: 0 };
        qty.set(i.productId, { name: i.name, qty: cur.qty + i.qty, revenue: cur.revenue + i.price * i.qty });
      });
    });
    const topProducts = [...qty.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    // movimentações
    const movements = [
      ...sellerOrders.map((o) => ({
        id: o.id,
        label: `Pedido ${o.id} — ${o.items.map((i) => i.name).join(', ').slice(0, 40)}`,
        amount: o.total,
        kind: o.status === 'aguardando' ? 'a_receber' : 'venda',
        date: o.createdAt,
        status: ORDER_STATUS_LABELS[o.status],
      })),
      ...commissions
        .filter((c) => c.artisanId === SELLER_ID && c.proposedPrice)
        .map((c) => ({
          id: c.id,
          label: `Encomenda ${c.id} — ${c.productName ?? 'peça personalizada'}`,
          amount: c.proposedPrice ?? 0,
          kind: 'a_receber',
          date: c.createdAt,
          status: COMMISSION_STATUS_LABELS[c.status],
        })),
    ].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12);

    const recentOrders = [...inPeriod].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 3);
    return { revenue, settled, pendingAmount, pendingCommissions, profit, ticket, count, months, maxMonth, topProducts, movements, recentOrders, orderCount: paid.length };
  }, [sellerOrders, commissions, period]);

  return (
    <div className="space-y-4">
      <ScreenHeading title="Minha carteira" back="/vender" />
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex min-w-0 flex-col items-center rounded-2xl bg-terracota px-2 py-4 text-center text-creme shadow-sm">
          <WalletIcon size={24} aria-hidden="true" />
          <p className="mt-2 text-xs font-bold">Saldo disponível</p>
          <p className="font-display text-xl [overflow-wrap:anywhere]">{brl(stats.settled * (1 - COST_RATIO))}</p>
          <p className="text-[10px]">Após custos estimados</p>
        </div>
        <div className="flex min-w-0 flex-col items-center rounded-2xl bg-laranja-claro/75 px-2 py-4 text-center shadow-sm">
          <Clock size={24} aria-hidden="true" />
          <p className="mt-2 text-xs font-bold">A liberar</p>
          <p className="font-display text-xl [overflow-wrap:anywhere]">{brl((stats.revenue - stats.settled) * (1 - COST_RATIO))}</p>
          <p className="text-[10px]">Após entrega e custos</p>
        </div>
      </div>
      <p className="text-center text-[11px] text-marrom/75">Valores estimados; sem movimentação bancária.</p>
      <section className="warm-card space-y-2 p-3" aria-label="Recebimentos e saque">
        <p className="flex justify-between gap-2 text-sm font-bold">Valores recebidos <span>{brl(stats.settled)}</span></p>
        <button type="button" className="cta-tramas" onClick={() => setWithdrawal(true)}>Sacar</button>
        {withdrawal && <p role="status" className="text-sm text-oliva">Saque indisponível: pagamentos ainda não integrados. Nenhum valor foi movimentado.</p>}
      </section>
      <Notice>Pagamento protegido: o valor só é liberado após o recebimento da peça. Nesta demonstração, não há retenção ou transferência real.</Notice>
      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Filtrar por período">
          {([['30', '30 dias'], ['90', '90 dias'], ['tudo', 'Tudo']] as const).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => setPeriod(k)}
              aria-pressed={period === k}
              className={`rounded-full px-4 py-2 text-xs font-extrabold transition ${period === k ? 'bg-terracota text-creme' : 'bg-white/80 text-marrom/60 hover:bg-bege'}`}
            >
              {lbl}
            </button>
          ))}
      </div>
      <section aria-labelledby="vendas-recentes">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 id="vendas-recentes" className="font-display text-xl">Minhas vendas</h2>
          <Link to="/vender/pedidos" className="shrink-0 text-xs font-bold text-terracota">Ver todas</Link>
        </div>
        <ul className="warm-card divide-y divide-areia/60 px-3">
          {stats.recentOrders.map(order => (
            <li key={order.id} className="flex items-center gap-2 py-2.5">
              {order.items[0] && <img src={order.items[0].image} alt="" className="size-11 rounded-lg object-cover" />}
              <div className="min-w-0 flex-1 text-xs"><p className="truncate font-bold">{order.items[0]?.name ?? order.id}</p>{brl(order.total)}</div>
              <span className={`max-w-24 rounded-full px-2 py-1 text-center text-[10px] font-bold ${order.status === 'entregue' ? 'bg-oliva/15 text-oliva' : 'bg-laranja/20 text-marrom'}`}>{order.status === 'entregue' ? 'Liberado' : ORDER_STATUS_LABELS[order.status]}</span>
            </li>
          ))}
          {stats.recentOrders.length === 0 && <li className="py-3 text-sm">Nenhuma venda no período.</li>}
        </ul>
      </section>
      <Link to="/planos" className="flex items-center gap-3 rounded-2xl bg-laranja-claro/60 p-3 text-marrom hover:bg-laranja-claro">
        <Crown size={25} className="shrink-0 text-terracota" aria-hidden="true" />
        <span className="flex-1"><strong className="block font-display text-lg">Seja Premium</strong><span className="block text-xs">Conheça os benefícios para sua vitrine.</span></span>
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
      <dl className="warm-card grid grid-cols-3 gap-2 p-3 text-center text-xs">
        {[
          ['Faturamento', stats.revenue, `${stats.orderCount} pedidos pagos`],
          ['A receber', stats.pendingAmount + stats.pendingCommissions, 'Pedidos e propostas'],
          ['Ticket médio', stats.ticket, `${stats.count} peças vendidas`],
        ].map(([label, value, detail]) => (
          <div key={label} className="min-w-0"><dt className="font-bold">{label}</dt><dd className="font-display text-base text-terracota [overflow-wrap:anywhere]">{brl(Number(value))}</dd><dd className="text-[10px]">{detail}</dd></div>
        ))}
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Faturamento por mês */}
        <section className="rounded-2xl border border-areia/70 bg-white/80 p-5 shadow-sm" aria-labelledby="graf-mes">
          <SectionHeader title="Faturamento por mês" subtitle="Vendas confirmadas, sem pedidos aguardando" />
          {stats.months.length === 0 ? (
            <p className="py-6 text-center text-sm text-marrom/50">Sem vendas no período.</p>
          ) : (
            <ul className="space-y-2.5">
              {stats.months.map(([month, value]) => (
                <li key={month} className="flex items-center gap-3">
                  <span className="w-14 shrink-0 text-xs font-bold text-marrom/60">{month.split('-').reverse().join('/')}</span>
                  <span className="h-5 flex-1 overflow-hidden rounded-full bg-bege">
                    <span
                      className="block h-full rounded-full bg-terracota transition-all"
                      style={{ width: `${(value / stats.maxMonth) * 100}%` }}
                    />
                  </span>
                  <span className="w-20 shrink-0 text-right text-xs font-extrabold text-marrom">{brl(value)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Produtos mais vendidos */}
        <section className="rounded-2xl border border-areia/70 bg-white/80 p-5 shadow-sm" aria-labelledby="top-prod">
          <SectionHeader title="Produtos mais vendidos" subtitle="Por receita no período" />
          {stats.topProducts.length === 0 ? (
            <p className="py-6 text-center text-sm text-marrom/50">Sem vendas no período.</p>
          ) : (
            <ul className="space-y-3">
              {stats.topProducts.map((p, i) => (
                <li key={p.name} className="flex items-center gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-laranja/20 text-xs font-extrabold text-terracota">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-marrom">{p.name}</span>
                    <span className="text-xs text-marrom/50">{p.qty} {p.qty === 1 ? 'peça' : 'peças'}</span>
                  </span>
                  <span className="text-sm font-extrabold text-marrom">{brl(p.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 rounded-lg bg-bege/70 px-3 py-2 text-xs text-marrom/60">
            Lucro estimado no período: <strong className="text-oliva">{brl(stats.profit)}</strong> (custo estimado em {Math.round(COST_RATIO * 100)}% da receita — refine no Assistente de precificação).
          </p>
        </section>
      </div>

      {/* Movimentações */}
      <section className="rounded-2xl border border-areia/70 bg-white/80 p-5 shadow-sm" aria-labelledby="mov">
        <SectionHeader title="Histórico de movimentações" subtitle="Pedidos e encomendas da sua marca" />
        {stats.movements.length === 0 ? (
          <p className="py-4 text-center text-sm text-marrom/50">Nenhuma movimentação ainda.</p>
        ) : (
          <ul className="divide-y divide-areia/50">
            {stats.movements.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-marrom">{m.label}</p>
                  <p className="text-xs text-marrom/50">{m.date} · {m.status}</p>
                </div>
                <span className={`shrink-0 text-sm font-extrabold ${m.kind === 'a_receber' ? 'text-laranja' : 'text-oliva'}`}>
                  {m.kind === 'a_receber' ? '+' : ''}{brl(m.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <StitchDivider />
      <p className="text-center text-xs text-marrom/40">
        Produtos cadastrados: {products.filter((p) => p.artisanId === SELLER_ID && p.active !== false).length} ·
        Encomendas ativas: {commissions.filter((c) => c.artisanId === SELLER_ID && !['concluida', 'cancelada'].includes(c.status)).length}
      </p>
    </div>
  );
}
