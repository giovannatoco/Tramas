import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Rocket,
  CalendarDays,
  ChartColumnIncreasing,
  MessageSquareText,
  Package,
  PackagePlus,
  Settings,
  ShoppingBag,
  Sparkles,
  Store,
  Wallet,
} from 'lucide-react';
import { useApp, SELLER_ID, type Order } from '../store/AppContext';
import { ARTISANS, formatPrice } from '../data/mock';
import { OrderStatusBadge } from '../components/OrderBits';
import { BotanicalSprig, StitchDivider } from '../components/Ornament';
import { SectionHeader } from '../components/SectionHeader';
import { outlinePill } from '../components/MobileBits';
import { imageAsset } from '../data/assets';

interface Shortcut {
  title: string;
  description: string;
  icon: typeof Store;
  to?: string;
  badge?: string;
  accent?: string;
}

const SHORTCUTS: Shortcut[] = [
  {
    title: 'Minha marca',
    description: 'Perfil público, história e vitrine da sua marca no Tramas.',
    icon: Store,
    to: '/perfil-marca',
  },
  {
    title: 'Meus produtos',
    description: 'Cadastre, edite e organize suas peças disponíveis.',
    icon: ShoppingBag,
    to: '/vender/produtos',
  },
  {
    title: 'Meus pedidos',
    description: 'Acompanhe vendas, encomendas e status de envio.',
    icon: Package,
    to: '/vender/pedidos',
  },
  {
    title: 'Encomendas',
    description: 'Propostas de preço e produção de peças personalizadas.',
    icon: PackagePlus,
    to: '/vender/encomendas',
  },
  {
    title: 'Mensagens',
    description: 'Conversas com compradoras e dúvidas sobre peças.',
    icon: MessageSquareText,
    to: '/vender/chat',
  },
  {
    title: 'Assistente de IA',
    description: 'Precificação justa e identidade visual para sua marca.',
    icon: Sparkles,
    to: '/assistente',
    badge: 'Demo',
    accent: 'bg-laranja/15 text-laranja',
  },
  {
    title: 'Minha carteira',
    description: 'Faturamento, lucro estimado e histórico financeiro.',
    icon: Wallet,
    to: '/carteira',
    badge: 'Demo',
  },
  {
    title: 'Feiras e eventos',
    description: 'Eventos artesanais e participação da sua marca.',
    icon: CalendarDays,
    to: '/feiras',
    badge: 'Demo',
  },
  {
    title: 'Configurações',
    description: 'Dados da marca, preferências e acessibilidade.',
    icon: Settings,
    to: '/configuracoes',
  },
];

const WEEK = 7 * 24 * 60 * 60 * 1000;
const WEEK_DATE = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'UTC' });

function WeeklySales({ orders }: { orders: Order[] }) {
  const sales = orders
    .filter(order => order.status !== 'aguardando' && order.status !== 'recusado')
    .map(order => ({ date: Date.parse(order.createdAt), total: order.total }))
    .filter(sale => Number.isFinite(sale.date));
  const latest = sales.reduce((date, sale) => Math.max(date, sale.date), -Infinity);
  const weeks = sales.length === 0 ? [] : Array.from({ length: 4 }, (_, index) => {
    const end = latest - (3 - index) * WEEK;
    const start = end - WEEK;
    return { end, total: sales.filter(sale => sale.date > start && sale.date <= end).reduce((total, sale) => total + sale.total, 0) };
  });
  const max = Math.max(1, ...weeks.map(week => week.total));

  return (
    <section className="warm-card p-3" aria-labelledby="vendas-semana">
      <h2 id="vendas-semana" className="flex items-center gap-2 font-display text-lg"><ChartColumnIncreasing size={18} className="text-terracota" aria-hidden="true" /> Vendas por semana</h2>
      {weeks.length === 0 ? <p className="py-4 text-center text-sm">Ainda não há vendas confirmadas.</p> : (
        <ol className="mt-3 grid grid-cols-4 gap-2" aria-label="Totais nas quatro semanas até a última venda">
          {weeks.map(({ end, total }) => (
            <li key={end} className="min-w-0 text-center text-[10px] font-bold">
              <div className="flex h-25 flex-col items-center justify-end gap-1 border-b border-areia">
                {formatPrice(total)}
                <span aria-hidden="true" className="w-7 shrink-0 rounded-t-md bg-linear-to-t from-terracota-escuro to-terracota" style={{ height: total > 0 ? `${(total / max) * 72}%` : 0 }} />
              </div>
              <p className="pt-1">Até {WEEK_DATE.format(end)}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function SellerDashboard() {
  const { products, orders } = useApp();
  const artisan = ARTISANS.find((a) => a.id === SELLER_ID) ?? ARTISANS[1];

  const myProducts = products.filter((p) => p.artisanId === SELLER_ID);
  const myOrders = orders.filter((o) => o.artisanId === SELLER_ID);
  const activeOrders = myOrders.filter((o) => o.status !== 'entregue' && o.status !== 'recusado');
  const recentOrders = [...myOrders]
    .sort((a, b) => b.id.localeCompare(a.id))
    .slice(0, 3);

  const stats = [
    { label: 'Peças na vitrine', value: String(myProducts.filter((p) => p.active !== false).length) },
    { label: 'Pedidos ativos', value: String(activeOrders.length) },
    { label: 'Avaliações', value: String(artisan.reviews) },
  ];

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <header className="warm-card relative isolate flex flex-wrap items-center justify-between gap-3 overflow-hidden p-4 pr-15">
        <BotanicalSprig className="absolute -right-5 -bottom-5 -z-10 w-25 rotate-10 opacity-85" />
        <div>
          <p className="text-sm font-semibold text-marrom/60">Área da produtora</p>
          <h1 className="font-display text-2xl font-semibold text-marrom">
            Meu painel
          </h1>
          <p className="mt-1 text-sm font-bold text-verde-tramas">Casa da Nega</p>
        </div>
        <Link
          to="/artesana/a2"
          className="inline-flex items-center gap-2 rounded-full border border-areia-escura/60 bg-white px-5 py-2.5 text-sm font-bold text-marrom transition hover:bg-bege"
        >
          Ver minha marca pública
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <Link to="/vender/impulsionar" className={outlinePill}><Rocket size={14} /> Impulsionar peça</Link>
        <Link to="/vender/feiras/nova" className={outlinePill}><CalendarDays size={14} /> Divulgar feira</Link>
      </div>

      {/* Resumo */}
      <section aria-label="Resumo da loja" className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div
            key={s.label}
            className="warm-card min-w-0 px-1.5 py-3 text-center"
          >
            <p className="font-display text-base font-semibold text-terracota [overflow-wrap:anywhere]">{s.value}</p>
            <p className="mt-1 text-xs font-bold text-marrom/60">{s.label}</p>
          </div>
        ))}
      </section>

      <WeeklySales orders={myOrders} />

      <section className="warm-card overflow-hidden" aria-labelledby="primeira-peca">
        <img src={imageAsset('atelie-costura-3.jpg')} alt="" className="h-24 w-full object-cover" />
        <div className="p-3">
          <h2 id="primeira-peca" className="font-display text-xl font-bold leading-tight">Vamos te ajudar a vender sua primeira peça</h2>
          <p className="my-2 text-sm">Conte a história da sua marca e prepare a primeira peça da vitrine.</p>
          <div className="grid grid-cols-2 gap-2"><Link to="/vender/boas-vindas" className="cta-tramas">Começar</Link><Link to="/assistente" className={outlinePill}>Pedir ajuda</Link></div>
        </div>
      </section>

      <StitchDivider />

      {/* Atalhos */}
      <section aria-labelledby="atalhos-titulo">
        <SectionHeader title="Gerencie seu negócio" subtitle="Atalhos para as ferramentas da produtora" />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SHORTCUTS.map((s) => (
            <li key={s.title}>
              <ShortcutCard {...s} />
            </li>
          ))}
        </ul>
      </section>

      <StitchDivider />

      {/* Pedidos recentes */}
      <section aria-labelledby="pedidos-titulo">
        <SectionHeader
          title="Pedidos recentes"
          subtitle={recentOrders.length === 0 ? 'Nenhum pedido ainda' : undefined}
          action={
            <Link to="/vender/pedidos" className="inline-flex items-center gap-1 text-sm font-bold text-terracota hover:underline">
              Ver todos <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        />
        {recentOrders.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-areia-escura bg-white/60 p-6 text-center text-sm text-marrom/60">
            Assim que uma compradora finalizar um pedido, ele aparece aqui.
          </p>
        ) : (
          <ul className="space-y-3">
            {recentOrders.map((o) => (
              <li
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-areia/70 bg-white/80 p-4 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="font-display font-semibold text-marrom">Pedido {o.id}</p>
                  <p className="mt-0.5 text-sm text-marrom/60">
                    {o.buyerName} · {o.items.map((i) => i.name).join(', ')}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-terracota">{formatPrice(o.total)}</p>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <Link
                    to="/vender/pedidos"
                    className="grid h-9 w-9 place-items-center rounded-full border border-areia-escura/50 text-marrom transition hover:bg-bege"
                    aria-label={`Detalhes do pedido ${o.id}`}
                  >
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Chat / mensagens */}
      <section className="rounded-3xl border border-areia/70 bg-white/80 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-bege text-terracota">
              <MessageSquareText size={20} aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-marrom">Mensagens de compradores</h2>
              <p className="text-sm text-marrom/60">3 conversas aguardando sua resposta</p>
            </div>
          </div>
          <Link
            to="/chat"
            className="rounded-full bg-terracota px-5 py-2.5 text-sm font-bold text-creme transition hover:bg-terracota-escuro"
          >
            Abrir chat
          </Link>
        </div>
      </section>

      {/* Perfil público */}
      <section
        className="relative overflow-hidden rounded-3xl bg-marrom p-6 text-creme sm:p-8"
        aria-labelledby="marca-titulo"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="marca-titulo" className="font-display text-2xl font-semibold">
              Sua marca no Tramas
            </h2>
            <p className="mt-1 max-w-md text-sm text-creme/75">
              {artisan.brand} · {artisan.craft} · {artisan.location}
            </p>
            <p className="mt-1 text-sm font-semibold text-laranja-claro">
              ★ {artisan.rating.toFixed(1)} · {artisan.reviews} avaliações
            </p>
          </div>
          <img
            src={artisan.cover}
            alt={`Capa da marca ${artisan.brand}`}
            className="h-24 w-40 rounded-2xl object-cover sm:h-28 sm:w-48"
          />
        </div>
      </section>
    </div>
  );
}

function ShortcutCard({ title, description, icon: Icon, to, badge, accent }: Shortcut) {
  const content = (
    <>
      <span
        className={`grid h-10 w-10 place-items-center rounded-xl ${
          accent ?? 'bg-bege text-terracota'
        }`}
      >
        <Icon size={19} aria-hidden="true" />
      </span>
      <span className="mt-2.5 flex items-center gap-1.5">
        <span className="text-sm font-display font-semibold text-marrom">{title}</span>
        {badge && (
          <span className="rounded-full bg-laranja/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-terracota">
            {badge}
          </span>
        )}
      </span>
      <span className="mt-1 block text-sm leading-relaxed text-marrom/60">{description}</span>
    </>
  );

  const cls =
    'flex h-full flex-col rounded-2xl border border-areia/70 bg-white/80 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md';

  if (to) {
    return (
      <Link to={to} className={cls}>
        {content}
      </Link>
    );
  }
  return <div className={cls}>{content}</div>;
}
