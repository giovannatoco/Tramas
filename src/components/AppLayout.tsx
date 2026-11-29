import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Bell, Compass, Home, MapPin, MessageCircle, Plus, ShoppingBag, User } from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../store/AppContext';

const NAV_ITEMS = [
  { to: '/inicio', label: 'Início', icon: Home },
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/criar', label: 'Criar', icon: Plus },
  { to: '/mapa', label: 'Mapa', icon: MapPin },
  { to: '/perfil', label: 'Perfil', icon: User },
];

function AppHeader() {
  const { cartCount, unreadChatCount, currentUser } = useApp();
  const initials = currentUser?.name.split(' ').slice(0, 2).map((word) => word[0]).join('').toUpperCase() || 'VC';
  const actions = [
    { to: '/chat', label: 'Mensagens', count: unreadChatCount, icon: MessageCircle },
    { to: '/sacola', label: 'Sacola de compras', count: cartCount, icon: ShoppingBag },
    { to: '/notificacoes', label: 'Notificações', count: 0, icon: Bell },
  ];

  return (
    <header className="flex shrink-0 items-center justify-between gap-2 border-b border-areia/45 px-4 py-1.5">
      <Link to="/inicio" aria-label="Tramas — página inicial" className="inline-flex">
        <Logo size="sm" withSlogan={false} />
      </Link>
      <div className="flex items-center gap-1">
        {actions.map(({ to, label, count, icon: Icon }) => (
          <Link key={to} to={to} aria-label={count ? `${label} (${count})` : label}
            className="relative grid size-9 place-items-center rounded-full transition hover:bg-areia/35">
            <Icon size={18} aria-hidden="true" />
            {count > 0 && (
              <span className="absolute right-0 top-0 grid min-h-4 min-w-4 place-items-center rounded-full bg-terracota px-1 text-[10px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        ))}
        <Link to="/perfil" aria-label="Meu perfil"
          className="grid size-8 place-items-center rounded-full bg-verde-tramas text-xs font-bold text-creme">
          {initials}
        </Link>
      </div>
    </header>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const isFeed = pathname === '/feed';

  return (
    <div className={`flex min-h-full flex-col ${isFeed ? 'h-full' : ''}`}>
      {!isFeed && <AppHeader />}
      <main className={isFeed ? 'min-h-0 flex-1' : 'min-w-0 flex-1 px-4 py-4'}>
        <Outlet />
      </main>
      <nav aria-label="Navegação principal" className="phone-tabs">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-bold ${isActive ? 'text-terracota' : 'text-marrom hover:text-terracota'}`
            }
          >
            {to === '/criar' ? (
              <span className="grid size-10 place-items-center rounded-full bg-terracota text-white shadow-md">
                <Icon size={23} aria-hidden="true" />
                <span className="sr-only">{label}</span>
              </span>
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
