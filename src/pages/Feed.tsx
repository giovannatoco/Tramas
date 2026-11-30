import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Search } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { PostCard } from '../components/PostCard';
import Logo from '../components/Logo';

export default function Feed() {
  const { posts, savedPostIds } = useApp();
  const [tab, setTab] = useState<'feed' | 'salvos'>('feed');
  const shown = tab === 'salvos' ? posts.filter((p) => savedPostIds.includes(p.id)) : posts;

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
