import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight, MapPin, Play, Star } from 'lucide-react';
import { ARTISANS, CATEGORIES, FAIRS, USER_LOCATION } from '../data/mock';
import { useApp } from '../store/AppContext';
import type { Region } from '../types';
import { ProductCard } from '../components/cards';
import { FairCard } from '../components/FairCard';
import { SearchBar } from '../components/SearchBar';
import { BotanicalSprig } from '../components/Ornament';
import { imageAsset } from '../data/assets';

const REGION_TILES: { name: Region; image: string; position?: string }[] = [
  { name: 'Nordeste', image: imageAsset('renda-bilro-0.jpg'), position: '70% center' },
  { name: 'Sul', image: imageAsset('macrame-painel-1.jpg') },
  { name: 'Sudeste', image: imageAsset('bordado-brasil-1.jpg'), position: '32% center' },
  { name: 'Norte', image: imageAsset('bordado-arte-2.jpg') },
  { name: 'Centro-Oeste', image: imageAsset('tear-tapete-1.jpg') },
];

function HomeHeading({ title, id, to, location }: { title: string; id: string; to: string; location?: string }) {
  return (
    <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
      <h2 id={id} className="font-display text-[19px] font-semibold leading-tight">{title}</h2>
      {location && (
        <span className="inline-flex items-center gap-0.5 text-[10px] font-bold">
          <MapPin size={12} aria-hidden="true" /> {location}
        </span>
      )}
      <Link to={to} className="ml-auto inline-flex items-center gap-0.5 text-[11px] font-extrabold hover:text-terracota">
        Ver tudo <ChevronRight size={13} aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function HomeBuyer() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { products } = useApp();
  const featuredProducts = products.filter((p) => p.active !== false).slice(0, 8);
  const artisansNear = ARTISANS.filter((artisan) => artisan.location.includes(USER_LOCATION.city));
  const nearbyFairs = FAIRS.filter((fair) => fair.city === USER_LOCATION.city).slice(0, 3);
  const otherArtisans = ARTISANS.filter((artisan) => !artisansNear.includes(artisan)).slice(0, 2);

  return (
    <div className="space-y-5">
      <h1 className="sr-only">Início — Tramas</h1>
      <div className="space-y-3">
        <SearchBar
          value={query}
          onChange={setQuery}
          onSubmit={(q) => navigate(`/explorar${q ? `?q=${encodeURIComponent(q)}` : ''}`)}
        />
        <ul aria-label="Técnicas artesanais" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {CATEGORIES.map(({ id, name }) => (
            <li key={id} className="shrink-0">
              <Link to={`/explorar?categoria=${id}`} className="block rounded-full bg-areia/55 px-3 py-1.5 text-[11px] font-extrabold hover:bg-areia">
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <section aria-labelledby="regioes">
        <HomeHeading title="Por região" id="regioes" to="/explorar" />
        <ul className="grid grid-cols-5 gap-1.5">
          {REGION_TILES.map(({ name, image, position }) => (
            <li key={name} className="min-w-0">
              <Link to={`/explorar?regiao=${encodeURIComponent(name)}`} className="warm-card flex h-full flex-col overflow-hidden rounded-xl hover:border-terracota">
                <img src={image} alt="" className="h-17 w-full object-cover" style={{ objectPosition: position }} />
                <span className="grid flex-1 place-items-center px-0.5 py-1.5 text-center text-[10px] font-extrabold leading-tight">{name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="proximidade">
        <HomeHeading title="Perto de você" id="proximidade" to="/explorar?tab=artesas" location={`${USER_LOCATION.city} – ${USER_LOCATION.state}`} />
        {artisansNear.length === 0 && (
          <p className="warm-card mb-3 p-3 text-sm">Ainda não há artesãs cadastradas em {USER_LOCATION.city}.</p>
        )}
        <ul className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none]">
          {[...artisansNear, ...otherArtisans].map((artisan) => (
            <li key={artisan.id} className="w-[calc((100%-1rem)/3)] min-w-[96px] shrink-0 snap-start">
              <Link to={`/artesana/${artisan.id}`} className="warm-card block h-full overflow-hidden rounded-xl hover:border-terracota">
                <div className="relative">
                  <img src={artisan.cover} alt="" className="h-24 w-full object-cover" />
                  <span className="absolute inset-x-1 bottom-1 rounded-full bg-creme/95 px-1.5 py-0.5 text-center text-[9px] font-extrabold">
                    {artisansNear.includes(artisan) ? artisan.location : 'Outras cidades'}
                  </span>
                </div>
                <div className="space-y-1 p-2">
                  <p className="truncate text-[11px] font-extrabold" title={artisan.brand}>{artisan.brand}</p>
                  <p className="flex items-center gap-1 text-[10px] font-bold">
                    <Star size={11} className="fill-laranja text-laranja" aria-hidden="true" /> {artisan.rating.toLocaleString('pt-BR')} ({artisan.reviews})
                  </p>
                  <span className="block truncate rounded-full bg-areia/45 px-1.5 py-0.5 text-[9px] font-bold">{artisan.craft}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Link to="/feed" className="relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-verde-tramas p-4 text-creme shadow-sm">
        <BotanicalSprig className="absolute -bottom-9 right-0 w-28 opacity-60" />
        <div className="relative">
          <p className="font-display text-lg font-semibold">Feed de bastidores</p>
          <p className="text-xs text-creme/85">Histórias de quem faz à mão.</p>
        </div>
        <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-creme text-verde-tramas">
          <Play size={17} aria-hidden="true" />
        </span>
      </Link>

      <section aria-labelledby="destaques">
        <HomeHeading title="Peças em destaque" id="destaques" to="/explorar" />
        <ul className="grid grid-cols-2 gap-3">
          {featuredProducts.map((product) => (
            <li key={product.id} className="min-w-0">
              <ProductCard product={product} artisan={ARTISANS.find((a) => a.id === product.artisanId)} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="feiras">
        <HomeHeading title="Feiras e eventos" id="feiras" to="/feiras" />
        <p className="mb-2 text-xs text-marrom/70">Eventos de exemplo — a agenda real chega em breve.</p>
        <ul className="grid gap-3">
          {nearbyFairs.map((fair) => <li key={fair.id}><FairCard fair={fair} /></li>)}
        </ul>
        <Link to="/mapa" className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-terracota">
          Abrir mapa <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
