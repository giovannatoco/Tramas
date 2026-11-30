import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { ARTISANS } from '../data/mock';
import { useFavorites } from '../components/FavoritesContext';
import { ArtisanCard, ProductCard } from '../components/cards';
import { FairCard } from '../components/FairCard';
import { ScreenHeading, SprigFooter } from '../components/MobileBits';

const tabs = ['Peças', 'Artesãs', 'Feiras'] as const;

export default function Favorites() {
  const { products, fairs } = useApp();
  const { favorites } = useFavorites();
  const [tab, setTab] = useState<(typeof tabs)[number]>('Peças');
  const pieces = products.filter(p => favorites.has(`prod-${p.id}`));
  const artisans = ARTISANS.filter(a => favorites.has(`art-${a.id}`));
  const savedFairs = fairs.filter(f => favorites.has(`fair-${f.id}`));
  const active = tab === 'Peças' ? pieces : tab === 'Artesãs' ? artisans : savedFairs;
  const browse = tab === 'Feiras' ? '/feiras' : tab === 'Artesãs' ? '/explorar?tab=artesas' : '/explorar';
  return (
    <div className="space-y-3">
      <ScreenHeading title="Favoritos" back="/perfil" action={<Link to="/sacola" aria-label="Sacola"><ShoppingBag size={18} /></Link>} />
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Tipos de favoritos">{tabs.map(t => <button type="button" key={t} aria-pressed={tab === t} onClick={() => setTab(t)} className={`rounded-full py-2 text-sm font-extrabold ${tab === t ? 'bg-terracota text-creme' : 'bg-bege'}`}>{t}</button>)}</div>
      {active.length === 0 ? <div className="warm-card p-5 text-center"><Heart className="mx-auto text-terracota" size={28} /><p className="mb-3 mt-2 font-bold">Nada favoritado nesta aba.</p><Link to={browse} className="cta-tramas">Explorar {tab.toLocaleLowerCase('pt-BR')}</Link></div> : (
        <ul className={tab === 'Peças' ? 'grid grid-cols-2 gap-2' : 'space-y-3'}>
          {tab === 'Peças' && pieces.map(p => <li key={p.id} className="min-w-0"><ProductCard product={p} artisan={ARTISANS.find(a => a.id === p.artisanId)} /></li>)}
          {tab === 'Artesãs' && artisans.map(a => <li key={a.id}><ArtisanCard artisan={a} /></li>)}
          {tab === 'Feiras' && savedFairs.map(f => <li key={f.id}><FairCard fair={f} /></li>)}
        </ul>
      )}
      <SprigFooter />
    </div>
  );
}
