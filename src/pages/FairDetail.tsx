import { CalendarDays, MapPin, Navigation } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ARTISANS, formatPrice } from '../data/mock';
import { SELLER_ID, useApp } from '../store/AppContext';
import { useLocalSetting } from '../store/useLocalSetting';
import { useFavorites } from '../components/FavoritesContext';
import { FavoriteButton } from '../components/FavoriteButton';
import { ProductImage } from '../components/ProductImage';
import { ScreenHeading, SprigFooter, outlinePill } from '../components/MobileBits';
import { NotFoundLink } from './NotFound';

export default function FairDetail() {
  const { id } = useParams();
  const { fairs, products, reservedFairIds, reserveFair, currentUser } = useApp();
  const [participating, setParticipating] = useLocalSetting<string[]>('tramas-fair-participation', []);
  const fair = fairs.find(f => f.id === id);
  const { toggle, favorites } = useFavorites();
  if (!fair) return <NotFoundLink />;
  const confirmed = participating.includes(fair.id);
  const seller = ARTISANS.find(a => a.id === SELLER_ID);
  const makers = ARTISANS.filter(a => a.region === fair.region && a.id !== SELLER_ID).slice(0, 3);
  if (confirmed && seller) makers.unshift(seller);
  const pieces = products.filter(p => p.active !== false && makers.some(m => m.id === p.artisanId)).slice(0, 3);
  const reserved = reservedFairIds.includes(fair.id);
  return (
    <div className="space-y-3">
      <ScreenHeading title="Feira de artesanato" back="/mapa" />
      <article className="warm-card overflow-hidden">
        <img src={fair.image} alt="" className="h-43 w-full object-cover" />
        <div className="p-3">
          <div className="flex items-start justify-between gap-2"><h2 className="font-display text-2xl font-bold leading-tight">{fair.name}</h2><FavoriteButton active={favorites.has(`fair-${fair.id}`)} onToggle={() => toggle(`fair-${fair.id}`)} label={fair.name} /></div>
          <p className="mt-1 flex items-center gap-1.5 text-sm"><CalendarDays size={15} />{fair.date}</p>
          <p className="flex items-center gap-1.5 text-sm"><MapPin size={15} />{fair.city}, {fair.state}</p>
          <p className="mt-2 text-sm">{fair.description}</p>
          <Link to={fair.lat != null && fair.lng != null ? `/mapa?feira=${fair.id}` : '/feiras'} className="cta-tramas mt-3"><Navigation size={15} /> {fair.lat != null && fair.lng != null ? 'Ver no mapa' : 'Ver todas as feiras'}</Link>
        </div>
      </article>
      <section>
        <h2 className="font-display text-lg font-bold">Artesãs confirmadas</h2>
        {currentUser?.role === 'produtora' && <div className="my-2 space-y-1">
          <button type="button" className={`${outlinePill} disabled:opacity-60`} disabled={confirmed} onClick={() => setParticipating(previous => previous.includes(fair.id) ? previous : [...previous, fair.id])}>{confirmed ? 'Participação confirmada neste navegador' : 'Confirmar participação'}</button>
          <p className="text-xs" role="status">{confirmed ? 'Casa da Nega foi adicionada à lista demonstrativa.' : 'Registro local; não confirma vaga com a organização.'}</p>
        </div>}
        <p className="mb-2 text-xs">Participantes ilustrativos da feira demonstrativa.</p>
        {makers.length === 0 ? <p className="text-sm">Nenhuma artesã cadastrada para esta feira.</p> : <ul className="grid grid-cols-3 gap-2">{makers.map(m => <li key={m.id}><Link to={`/artesana/${m.id}`} className="warm-card block h-full overflow-hidden"><img src={m.cover} alt="" className="h-16 w-full object-cover" /><p className="p-2 text-xs font-bold leading-tight">{m.brand}</p></Link></li>)}</ul>}
      </section>
      <section>
        <h2 className="mb-2 font-display text-lg font-bold">Peças que estarão na feira</h2>
        {pieces.length === 0 ? <p className="text-sm">Sem peças nesta demonstração.</p> : <ul className="grid grid-cols-3 gap-2">{pieces.map(piece => <li key={piece.id}><Link to={`/produtos/${piece.id}`} aria-label={piece.name} className="warm-card block overflow-hidden"><ProductImage product={piece} className="h-16 w-full object-cover" /><p className="p-2 text-xs font-bold">{formatPrice(piece.price)}</p></Link></li>)}</ul>}
      </section>
      <button type="button" disabled={reserved} onClick={() => reserveFair(fair.id)} className="cta-tramas disabled:bg-oliva">{reserved ? 'Reserva simulada confirmada' : 'Reservar para retirar'}</button>
      <p className="text-center text-xs">A reserva é simulada e não vincula uma peça específica.</p>
      <SprigFooter />
    </div>
  );
}
