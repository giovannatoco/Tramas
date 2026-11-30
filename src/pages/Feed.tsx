import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, Search, X } from 'lucide-react';
import { useApp, type Post } from '../store/AppContext';
import { PostCard } from '../components/PostCard';
import Logo from '../components/Logo';
import { ARTISANS } from '../data/mock';
import { imageAsset, publicAsset } from '../data/assets';
import { ScreenHeading } from '../components/MobileBits';

const PROCESS_POST: Post = {
  id: 'post-processo-ceramica', authorId: 'a5', image: imageAsset('ceramica-processo-2.jpg'),
  media: [{ src: publicAsset('processo-ceramica.mp4'), kind: 'video', label: 'Montagem sem áudio: torno, secagem e acabamento da cerâmica', captions: publicAsset('processo-ceramica.vtt') }],
  caption: 'Do torno ao acabamento: três etapas da cerâmica artesanal em uma montagem de fotos do ateliê.',
  tags: ['ceramica', 'processoartesanal'], likes: 36, comments: 0, createdAt: '2026-11-23', kind: 'processo',
};

function BuyerFeed() {
  const { posts, savedPostIds } = useApp();
  const [params] = useSearchParams();
  const requested = params.get('post');
  const [tab, setTab] = useState<'feed' | 'salvos'>('feed');
  const shown = requested ? [...posts, PROCESS_POST].filter(post => post.id === requested) : tab === 'salvos' ? posts.filter((p) => savedPostIds.includes(p.id)) : posts;

  return (
    <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-marrom">
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-center justify-between gap-1 bg-linear-to-b from-marrom/80 to-transparent px-3 pb-5 pt-2">
        <h1 className="sr-only">Feed de bastidores</h1>
        <Link to="/inicio" aria-label="Tramas — página inicial" className="pointer-events-auto flex shrink-0 rounded-xl bg-creme/95 px-1.5 shadow-sm">
          <Logo size="sm" withSlogan={false} />
        </Link>
        <div className="pointer-events-auto flex gap-1" role="group" aria-label="Filtrar publicações">
        {([
          ['feed', 'Para você'],
          ['salvos', `Salvos (${savedPostIds.length})`],
        ] as const).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            aria-pressed={tab === k}
            onClick={() => setTab(k)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-xs font-extrabold transition ${
              tab === k ? 'bg-creme text-marrom shadow-sm' : 'bg-marrom/70 text-creme hover:bg-terracota'
            }`}
          >
            {k === 'salvos' && <Bookmark size={13} aria-hidden="true" />}
            {lbl}
          </button>
        ))}
        </div>
        <Link to="/explorar" aria-label="Buscar no Tramas" className="pointer-events-auto grid size-9 place-items-center rounded-full bg-marrom/70 text-creme hover:bg-terracota">
          <Search size={18} aria-hidden="true" />
        </Link>
      </header>

      <section aria-label="Publicações" className="min-h-0 flex-1">
        {shown.length === 0 ? (
          <div className="warm-card mx-4 mt-18 p-8 text-center">
            <Bookmark size={26} className="mx-auto text-marrom/30" aria-hidden="true" />
            <p className="mt-2 text-sm text-marrom/75">
              {tab === 'salvos' ? 'Nenhuma publicação salva ainda. Toque em "Salvar" em qualquer post do feed.' : 'Nenhuma publicação no feed ainda.'}
            </p>
          </div>
        ) : (
          <div key={tab} className="h-full snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]">
            {shown.map((post) => (
              <PostCard key={post.id} post={post} immersive />
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

const FILTERS = ['Para você', 'Seguindo', 'Mais recentes', 'Salvos'] as const;

function ArtisanFeed() {
  const { posts: storedPosts, followedIds, savedPostIds } = useApp();
  const posts = [...storedPosts.slice(0, 2), PROCESS_POST, ...storedPosts.slice(2)];
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('Para você');
  const [params] = useSearchParams();
  const requested = params.get('post');
  const [story, setStory] = useState<{ artisanId: string; index: number }>();
  const artisan = ARTISANS.find(a => a.id === story?.artisanId);
  const photo = artisan?.processPhotos[story?.index ?? 0];
  const shown = requested ? posts.filter(post => post.id === requested) : filter === 'Seguindo' ? posts.filter(post => followedIds.includes(post.authorId))
    : filter === 'Salvos' ? posts.filter(post => savedPostIds.includes(post.id))
    : filter === 'Mais recentes' ? [...posts].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : posts;

  return <div className="space-y-4">
    <ScreenHeading title="Feed" action={<Link to="/explorar" aria-label="Buscar no Tramas" className="grid size-8 place-items-center rounded-full bg-bege"><Search size={17} /></Link>} />
    <section aria-label="Stories das artesãs">
      <ul className="flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none]">
        {ARTISANS.filter(a => a.processPhotos.length > 0).map(a => <li key={a.id} className="w-15 shrink-0 text-center">
          <button type="button" onClick={() => setStory({ artisanId: a.id, index: 0 })} aria-label={`Stories de ${a.name}`} aria-expanded={story?.artisanId === a.id} className="space-y-1 text-[11px] font-bold">
            <span className="block rounded-full border-2 border-terracota p-0.5"><img src={a.avatar ?? a.cover} alt="" className="size-12 rounded-full object-cover" /></span>
            <span className="block w-14 truncate">{a.name.split(' ')[0]}</span>
          </button>
        </li>)}
      </ul>
      {story && artisan && photo && <section aria-label={`Story de ${artisan.name}`} className="warm-card mt-2 space-y-2 p-2">
        <header className="flex items-center justify-between px-1"><h2 className="font-display">{artisan.name}</h2><button type="button" aria-label="Fechar story" onClick={() => setStory(undefined)}><X size={19} /></button></header>
        <img src={photo.src} alt={photo.caption} className="aspect-[4/3] w-full rounded-xl object-cover" />
        <div className="flex items-center justify-between gap-2 px-1 text-xs"><p>{photo.caption}</p><button type="button" className="shrink-0 font-bold text-terracota" onClick={() => story.index + 1 < artisan.processPhotos.length ? setStory({ ...story, index: story.index + 1 }) : setStory(undefined)}>{story.index + 1 < artisan.processPhotos.length ? 'Próximo' : 'Concluir'}</button></div>
      </section>}
    </section>
    {requested ? <Link to="/feed" className="text-sm font-bold text-terracota">Ver todas as publicações</Link> : <div role="group" aria-label="Filtrar publicações" className="flex flex-wrap gap-1.5">
      {FILTERS.map(label => <button type="button" key={label} aria-pressed={filter === label} onClick={() => setFilter(label)} className={`rounded-full px-2.5 py-2 text-xs font-bold ${filter === label ? 'bg-terracota text-creme' : 'bg-bege text-marrom'}`}>{label}</button>)}
    </div>}
    <section aria-label="Publicações" className="space-y-4">
      {shown.length ? shown.map(post => <PostCard key={post.id} post={post} social />) : <p className="warm-card p-4 text-sm">{requested ? 'Publicação indisponível neste navegador.' : filter === 'Seguindo' ? 'Siga artesãs para ver suas publicações aqui.' : filter === 'Salvos' ? 'Nenhuma publicação salva ainda.' : 'Nenhuma publicação ainda.'}</p>}
    </section>
  </div>;
}

export default function Feed() {
  const { currentUser } = useApp();
  return currentUser?.role === 'produtora' ? <ArtisanFeed /> : <BuyerFeed />;
}
