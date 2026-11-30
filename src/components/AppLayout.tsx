import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, Compass, Home, LayoutGrid, MapPin, MessageCircle, Package, Plus, ShoppingBag, Sparkles, Store, User } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../store/AppContext';

const NAV_ITEMS = [
  { to: '/inicio', label: 'Início', icon: Home },
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/criar', label: 'Criar', icon: Plus },
  { to: '/mapa', label: 'Mapa', icon: MapPin },
  { to: '/perfil', label: 'Perfil', icon: User },
];

const ARTISAN_NAV = [
  ...NAV_ITEMS.slice(0, 2),
  { to: '/feed', label: 'Feed', icon: LayoutGrid },
  { to: '/vender/pedidos', label: 'Pedidos', icon: Package },
  { to: '/vender', label: 'Minha loja', icon: Store },
];

function AppHeader() {
  const { cartCount, unreadChatCount, currentUser } = useApp();
  const initials = currentUser?.name.split(' ').slice(0, 2).map((word) => word[0]).join('').toUpperCase() || 'VC';
  const artisan = currentUser?.role === 'produtora';
  const actions = artisan ? [
    { to: '/criar', label: 'Publicar', count: 0, icon: Plus },
    { to: '/sacola', label: 'Sacola', count: cartCount, icon: ShoppingBag },
    { to: '/vender/chat', label: 'Conversas', count: unreadChatCount, icon: MessageCircle },
    { to: '/assistente', label: 'Assistente de IA', count: 0, icon: Sparkles },
  ] : [
    { to: '/chat', label: 'Mensagens', count: unreadChatCount, icon: MessageCircle },
    { to: '/sacola', label: 'Sacola de compras', count: cartCount, icon: ShoppingBag },
    { to: '/notificacoes', label: 'Notificações', count: 0, icon: Bell },
  ];

  return (
    <header className={`flex shrink-0 items-center justify-between gap-2 border-b border-areia/45 py-1.5 ${artisan ? 'sticky top-0 z-30 bg-creme px-3' : 'px-4'}`}>
      <Link to="/inicio" aria-label="Tramas — página inicial" className="inline-flex">
        <Logo size="sm" withSlogan={false} />
      </Link>
      <div className="flex min-w-0 items-center gap-1">
        {actions.map(({ to, label, count, icon: Icon }) => (
          <Link key={to} to={to} aria-label={count ? `${label} (${count})` : label}
            className={`relative flex flex-col items-center justify-center rounded-lg transition hover:bg-areia/35 ${artisan ? 'h-10 w-11 min-w-0 gap-0.5' : 'size-9'}`}>
            <Icon size={to === '/assistente' ? 15 : 18} className={to === '/assistente' ? 'text-terracota' : undefined} aria-hidden="true" />
            {artisan && <span aria-hidden="true" className="whitespace-nowrap text-[8px] font-bold leading-none">{to === '/assistente' ? 'Assistente IA' : label}</span>}
            {count > 0 && (
              <span className="absolute right-0 top-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-terracota px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        ))}
        <Link to="/perfil" aria-label="Meu perfil"
          className="grid size-8 shrink-0 place-items-center rounded-full bg-verde-tramas text-xs font-bold text-creme">
          {initials}
        </Link>
      </div>
    </header>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const { currentUser } = useApp();
  const artisan = currentUser?.role === 'produtora';
  const isFeed = !artisan && pathname === '/feed';

  return (
    <div className={`flex min-h-full flex-col ${isFeed ? 'h-full' : ''}`}>
      {!isFeed && <AppHeader />}
      <main className={isFeed ? 'min-h-0 flex-1' : 'min-w-0 flex-1 px-4 py-4'}>
        <Outlet />
      </main>
      <nav aria-label="Navegação principal" className="phone-tabs">
        {(artisan ? ARTISAN_NAV : NAV_ITEMS).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/vender'}
            className={({ isActive }) =>
              `flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold ${isActive ? 'text-terracota' : 'text-marrom hover:text-terracota'}`
            }
          >
            {to === '/criar' ? (
              <span className="grid size-10 place-items-center rounded-full bg-terracota text-white shadow-md">
                <Icon size={23} aria-hidden="true" />
                <span className="sr-only">{label}</span>
              </span>
            ) : to === '/feed' ? (
              <>
                <span className="grid size-11 place-items-center rounded-full bg-terracota text-white shadow-md">
                  <Icon size={21} aria-hidden="true" />
                </span>
                {label}
              </>
            ) : (
              <>
                <Icon size={19} aria-hidden="true" />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
