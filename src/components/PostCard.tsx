import { useRef, useState } from 'react';
import { Link, useHref } from 'react-router-dom';
import { BadgeCheck, Bookmark, Check, ChevronLeft, ChevronRight, Heart, MessageCircle, Share2, X } from 'lucide-react';
import { getArtisan, useApp, type Post } from '../store/AppContext';
import { formatPrice } from '../data/mock';
import { MediaPreview } from './MediaPreview';

export function PostCard({ post, immersive = false, social = false }: { post: Post; immersive?: boolean; social?: boolean }) {
  const { togglePostLike, togglePostSave, savedPostIds, likedPostIds, postComments, addPostComment, products, followedIds, toggleFollow } = useApp();
  const liked = likedPostIds.includes(post.id);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [shared, setShared] = useState(false);
  const commentsRef = useRef<HTMLDialogElement>(null);
  const artisan = getArtisan(post.authorId);
  const saved = savedPostIds.includes(post.id);
  const comments = postComments[post.id] ?? [];
  const following = artisan ? followedIds.includes(artisan.id) : false;
  const displayLikes = post.likes + (liked ? 1 : 0);
  const linked = post.productId ? products.find((product) => product.id === post.productId) : undefined;
  const artisanHref = useHref(`/artesana/${post.authorId}`);
  const postHref = useHref({ pathname: '/feed', search: `?post=${encodeURIComponent(post.id)}` });

  if (!artisan) return null;
  const media = post.media?.length ? post.media : [{ src: post.image, kind: 'image' as const, label: `Publicação de ${artisan.name}: ${post.caption.slice(0, 80)}` }];
  const avatar = artisan.avatar ?? artisan.cover;
  const tags = post.tags.filter(tag => !post.caption.toLowerCase().split(/\s+/).includes(`#${tag.toLowerCase()}`));

  const share = async () => {
    const url = new URL(social ? postHref : artisanHref, window.location.href).href;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Tramas — ${artisan.brand}`, text: post.caption.slice(0, 100), url });
      } else {
        await navigator.clipboard.writeText(url);
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      }
    } catch {
      /* usuário cancelou o compartilhamento */
    }
  };

  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addPostComment(post.id, commentText);
    setCommentText('');
  };

  if (social) return (
    <article className="warm-card overflow-hidden" aria-label={`Publicação de ${artisan.name}`}>
      <header className="flex items-center gap-2.5 p-3">
        <Link to={`/artesana/${artisan.id}`} aria-label={`Ver perfil de ${artisan.name}`}><img src={avatar} alt="" className="size-10 rounded-full object-cover" /></Link>
        <div className="min-w-0 flex-1">
          <Link to={`/artesana/${artisan.id}`} className="flex items-center gap-1.5 font-display leading-tight">{artisan.name}
            {['a1', 'a2', 'a5'].includes(artisan.id) && <BadgeCheck size={15} className="text-oliva" aria-label="Loja verificada (demonstração)" />}
          </Link>
          <p className="text-xs text-marrom/70">{post.location || artisan.location}</p>
        </div>
        <button type="button" aria-pressed={following} onClick={() => toggleFollow(artisan.id)} className="rounded-full border border-areia px-2.5 py-1.5 text-xs font-bold text-terracota">{following ? 'Seguindo' : 'Seguir'}</button>
      </header>
      <div className="relative bg-bege">
        <MediaPreview item={media[mediaIndex]} className="aspect-[4/3] w-full object-cover" />
        {media[mediaIndex].kind === 'image' && <p className="media-description p-2 text-xs">{media[mediaIndex].label}</p>}
        {media.length > 1 && <>
          <p className="absolute right-2 top-2 rounded-full bg-marrom/80 px-2 py-1 text-xs text-creme">{mediaIndex + 1}/{media.length}</p>
          {mediaIndex > 0 && <button type="button" aria-label="Mídia anterior" onClick={() => setMediaIndex(mediaIndex - 1)} className="absolute left-2 top-1/2 rounded-full bg-creme p-1"><ChevronLeft size={19} /></button>}
          {mediaIndex < media.length - 1 && <button type="button" aria-label="Próxima mídia" onClick={() => setMediaIndex(mediaIndex + 1)} className="absolute right-2 top-1/2 rounded-full bg-creme p-1"><ChevronRight size={19} /></button>}
        </>}
      </div>
      <div className="space-y-2 p-3">
        <div className="flex items-center gap-3 text-terracota">
          <button type="button" className="flex items-center gap-1 text-xs font-bold" aria-label="Curtir publicação" aria-pressed={liked} onClick={() => togglePostLike(post.id)}><Heart size={21} fill={liked ? 'currentColor' : 'none'} />{displayLikes}</button>
          <button type="button" className="flex items-center gap-1 text-xs font-bold" aria-label="Comentar publicação" aria-haspopup="dialog" onClick={() => commentsRef.current?.showModal()}><MessageCircle size={21} />{post.comments + comments.length}</button>
          <button type="button" aria-label={shared ? 'Link copiado' : 'Compartilhar publicação'} onClick={share}>{shared ? <Check size={21} /> : <Share2 size={21} />}</button>
          <button type="button" aria-label="Salvar publicação" aria-pressed={saved} className="ml-auto" onClick={() => togglePostSave(post.id)}><Bookmark size={21} fill={saved ? 'currentColor' : 'none'} /></button>
        </div>
        {post.kind && <p className="text-[11px] font-bold text-oliva">{{ conteudo: 'Conteúdo', produto: 'Divulgação de produto', processo: 'Processo artesanal' }[post.kind]}</p>}
        <p className="text-sm [overflow-wrap:anywhere]">{post.caption}</p>
        {tags.length > 0 && <p className="text-xs font-bold text-terracota [overflow-wrap:anywhere]">{tags.map(tag => `#${tag}`).join(' ')}</p>}
        {linked && <Link to={`/produtos/${linked.id}`} className="flex items-center gap-2 rounded-xl bg-bege p-2 text-xs font-bold">
          <img src={linked.image} alt="" className="size-9 rounded-lg object-cover" /><span className="min-w-0 flex-1 truncate">{linked.name}</span><span className="shrink-0 text-terracota">Comprar {formatPrice(linked.price)}</span>
        </Link>}
      </div>
      <dialog ref={commentsRef} aria-label="Comentários da publicação" className="fixed inset-x-0 top-auto bottom-0 mx-auto w-full max-w-[390px] space-y-2 rounded-t-3xl border border-areia bg-creme p-4 pb-6 text-marrom backdrop:bg-marrom/55">
        <header className="flex items-center justify-between"><h3 className="font-display text-lg">Comentários</h3><button type="button" aria-label="Fechar comentários" onClick={() => commentsRef.current?.close()}><X size={19} /></button></header>
        {post.comments > 0 && <p className="text-xs text-marrom/65">{post.comments} comentários anteriores (demonstração)</p>}
        {comments.length === 0 && post.comments === 0 && <p className="text-xs">Seja a primeira pessoa a comentar.</p>}
        <ul className="max-h-40 space-y-2 overflow-y-auto">{comments.map(comment => <li className="rounded-lg bg-creme p-2 text-sm [overflow-wrap:anywhere]" key={comment.id}><strong>{comment.author}: </strong>{comment.text}</li>)}</ul>
        <form onSubmit={submitComment} className="flex gap-2"><input aria-label="Escrever comentário" maxLength={280} placeholder="Escreva um comentário…" className="min-w-0 flex-1 rounded-full bg-creme px-3 py-2 text-sm" value={commentText} onChange={e => setCommentText(e.target.value)} /><button type="submit" disabled={!commentText.trim()} className="rounded-full bg-terracota px-3 text-xs font-bold text-white disabled:opacity-50">Enviar</button></form>
      </dialog>
    </article>
  );

  return (
    <article className={`relative flex snap-start flex-col overflow-hidden bg-marrom ${immersive ? 'h-full snap-always' : 'h-[30rem] max-h-[70dvh] rounded-3xl border border-areia/70 shadow-lg'}`}>
      <MediaPreview item={media[0]} className="absolute inset-0 h-full w-full object-cover" />
      <div className={`pointer-events-none absolute inset-0 bg-linear-to-t from-[#241208]/95 to-transparent ${immersive ? 'from-5% to-65%' : 'via-[#241208]/40'}`} aria-hidden="true" />

      <header className={`relative z-10 flex items-center gap-2 ${immersive ? 'mt-auto px-4 pr-[4.5rem] pb-2' : 'p-4'}`}>
        <Link
          to={`/artesana/${artisan.id}`}
          className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-creme/60 bg-terracota text-xs font-bold text-creme"
          aria-label={`Ver perfil de ${artisan.name}`}
        >
          {artisan.initials}
        </Link>
        <div className="min-w-0">
          <Link to={`/artesana/${artisan.id}`} className="block truncate font-display font-semibold text-creme">
            {artisan.name}
          </Link>
          <p className="truncate text-xs font-semibold text-creme/70">{artisan.location}</p>
        </div>
        <button
          type="button"
          onClick={() => artisan && toggleFollow(artisan.id)}
          aria-pressed={following}
          className="ml-auto shrink-0 rounded-full border border-creme/70 bg-marrom/60 px-3 py-1 text-xs font-extrabold text-creme transition hover:bg-terracota"
        >
          {following ? 'Seguindo' : 'Seguir'}
        </button>
      </header>

      <div className={`relative z-10 space-y-2 px-4 pb-3 ${immersive ? '' : 'mt-auto'}`}>
        <div className="max-h-[20dvh] overflow-y-auto pr-14">
          <p className="text-creme-on-media text-[13px] leading-snug text-creme [overflow-wrap:anywhere]">{post.caption}</p>
          <p className="mt-1 text-[10px] font-semibold text-laranja-claro">{post.createdAt}</p>
        </div>
        {linked && (
          immersive ? (
            <Link to={`/produtos/${linked.id}`} className="cta-tramas shadow-md" aria-label={`Comprar ${linked.name} — ${formatPrice(linked.price)}`}>
              Comprar {formatPrice(linked.price)}
            </Link>
          ) : (
            <Link
              to={`/produtos/${linked.id}`}
              className="flex items-center gap-2.5 rounded-2xl bg-creme/95 p-2 pr-3 shadow backdrop-blur transition hover:bg-creme"
            >
              <img src={linked.image} alt={linked.name} className="h-11 w-11 rounded-xl object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-marrom">{linked.name}</span>
                <span className="text-xs font-extrabold text-terracota">{formatPrice(linked.price)}</span>
              </span>
              <span className="rounded-full bg-terracota px-3 py-1.5 text-[11px] font-extrabold text-creme">
                Ver peça
              </span>
            </Link>
          )
        )}
      </div>

      <aside className={`absolute bottom-21 right-3 z-10 flex flex-col items-center gap-1 overflow-y-auto [scrollbar-width:none] ${immersive ? 'max-h-[calc(100%-10rem)]' : 'max-h-[calc(100%-5.5rem)]'}`}>
        <button
          type="button"
          onClick={() => togglePostLike(post.id)}
          aria-pressed={liked}
          aria-label={liked ? 'Descurtir publicação' : 'Curtir publicação'}
          className="flex flex-col items-center gap-1 text-creme"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-marrom/40 backdrop-blur transition hover:bg-terracota">
            <Heart size={20} fill={liked ? '#A33D18' : 'none'} strokeWidth={2.2} />
          </span>
          <span className="text-xs font-bold">{displayLikes}</span>
        </button>
        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          aria-expanded={showComments}
          aria-label="Comentar publicação"
          className="flex flex-col items-center gap-1 text-creme"
        >
          <span className={`grid h-11 w-11 place-items-center rounded-full backdrop-blur transition ${showComments ? 'bg-terracota' : 'bg-marrom/40 hover:bg-terracota'}`}>
            <MessageCircle size={20} />
          </span>
          <span className="text-xs font-bold">{post.comments + comments.length}</span>
        </button>
        <button
          type="button"
          onClick={share}
          aria-label="Compartilhar publicação"
          className="flex flex-col items-center gap-1 text-creme"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-marrom/40 backdrop-blur transition hover:bg-terracota">
            {shared ? <Check size={20} /> : <Share2 size={20} />}
          </span>
          <span className="text-xs font-bold">{shared ? 'Copiado' : 'Enviar'}</span>
        </button>
        <button
          type="button"
          onClick={() => togglePostSave(post.id)}
          aria-pressed={saved}
          aria-label={saved ? 'Remover dos salvos' : 'Salvar publicação'}
          className="flex flex-col items-center gap-1 text-creme"
        >
          <span className="grid h-11 w-11 place-items-center rounded-full bg-marrom/40 backdrop-blur transition hover:bg-terracota">
            <Bookmark size={20} fill={saved ? '#E99B32' : 'none'} strokeWidth={2.2} />
          </span>
          <span className="text-xs font-bold">{saved ? 'Salvo' : 'Salvar'}</span>
        </button>
      </aside>

      {/* Painel de comentários */}
      {showComments && (
        <div className="absolute inset-0 z-20 flex flex-col bg-marrom/95 p-4 backdrop-blur-sm" role="dialog" aria-label="Comentários da publicação">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-semibold text-creme">Comentários</h3>
            <button
              type="button"
              onClick={() => setShowComments(false)}
              aria-label="Fechar comentários"
              className="rounded-full bg-creme/15 p-2 text-creme transition hover:bg-creme/25"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
          <ul className="mt-3 flex-1 space-y-2.5 overflow-y-auto">
            {post.comments > 0 && (
              <li className="rounded-xl bg-creme/5 p-3 text-center text-xs text-creme/50">
                +{post.comments} {post.comments === 1 ? 'comentário anterior' : 'comentários anteriores'} (demonstrativo)
              </li>
            )}
            {comments.length === 0 && post.comments === 0 && (
              <li className="py-6 text-center text-sm text-creme/60">Seja a primeira pessoa a comentar.</li>
            )}
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl bg-creme/10 p-3">
                <p className="text-xs font-extrabold text-laranja-claro">{c.author} <span className="font-normal text-creme/50">· {c.createdAt}</span></p>
                <p className="mt-0.5 text-sm text-creme">{c.text}</p>
              </li>
            ))}
          </ul>
          <form onSubmit={submitComment} className="mt-3 flex gap-2">
            <label htmlFor={`comment-${post.id}`} className="sr-only">Escrever comentário</label>
            <input
              id={`comment-${post.id}`}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Escreva um comentário…"
              maxLength={280}
            className="min-w-0 flex-1 rounded-full border border-creme/30 bg-creme/10 px-4 py-2.5 text-sm text-creme placeholder:text-creme/50 outline-none focus:border-laranja"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              aria-label="Publicar comentário"
              className="rounded-full bg-terracota px-4 py-2.5 text-xs font-extrabold text-creme transition hover:bg-terracota-escura disabled:opacity-40"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
