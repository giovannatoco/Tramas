import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, ImagePlus, Send, X } from 'lucide-react';
import { MediaPreview } from '../components/MediaPreview';
import { ScreenHeading, mobileField, outlinePill } from '../components/MobileBits';
import { imageAsset } from '../data/assets';
import { ARTISANS } from '../data/mock';
import { saveMedia, type MediaItem } from '../data/localMedia';
import { SELLER_ID, useApp, type Post } from '../store/AppContext';

const GALLERY = [
  ['ateliê-mãos-1.jpg', 'Mãos trabalhando no ateliê'], ['bordado-arte-1.jpg', 'Bordado no bastidor'],
  ['bordado-brasil-2.jpg', 'Bordado brasileiro'], ['ceramica-processo-2.jpg', 'Produção de cerâmica'],
  ['couro-processo-1.jpg', 'Oficina de couro'], ['croche-colcha-2.jpg', 'Colcha de crochê'],
  ['fios-lã-2.jpg', 'Fios de lã'], ['loom-tear-3.jpg', 'Tear artesanal'],
  ['macrame-extra-1.jpg', 'Fibras de macramê'], ['mercado-artesanato-1.jpg', 'Mercado artesanal'],
  ['processo-mãos-3.jpg', 'Processo feito à mão'], ['renda-bilro-1.jpg', 'Renda de bilro'],
].map(([file, label]): MediaItem => ({ src: imageAsset(file), kind: 'image', label }));
const TYPES = { conteudo: 'Conteúdo', produto: 'Divulgação de produto', processo: 'Processo artesanal' } as const;
const MEDIA_LIMIT = 8;

export default function CreatePost() {
  const { addPost, currentUser, products } = useApp();
  const navigate = useNavigate();
  const artisanMode = currentUser?.role === 'produtora';
  const [authorId, setAuthorId] = useState(SELLER_ID);
  const [kind, setKind] = useState<NonNullable<Post['kind']>>('conteudo');
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [caption, setCaption] = useState('');
  const [tags, setTags] = useState('');
  const [location, setLocation] = useState(currentUser?.location ?? '');
  const [productId, setProductId] = useState('');
  const [showcase, setShowcase] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const author = artisanMode ? SELLER_ID : authorId;
  const shopProducts = products.filter(product => product.artisanId === author && product.active !== false);
  const linked = shopProducts.find(product => product.id === productId);
  const tagList = [...new Set(tags.toLowerCase().split(/[\s,]+/).map(tag => tag.replace(/^#+/, '')).filter(Boolean))];

  async function attach(files: File[]) {
    if (!files.length) return;
    if (files.length + media.length > MEDIA_LIMIT) { setError(`Selecione até ${MEDIA_LIMIT} mídias.`); return; }
    setError('');
    setBusy(true);
    try {
      const items = await Promise.all(files.map(saveMedia));
      setMedia(previous => [...previous, ...items]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Não foi possível salvar os arquivos neste navegador.');
    } finally {
      setBusy(false);
    }
  }

  function publish(event: React.FormEvent) {
    event.preventDefault();
    if (!media.length || !caption.trim() || (kind === 'produto' && !linked)) {
      setError(!media.length ? 'Adicione pelo menos uma foto ou vídeo.' : !caption.trim() ? 'Escreva uma legenda para a publicação.' : 'Vincule uma peça da sua loja para divulgá-la.');
      return;
    }
    addPost({ authorId: author, kind, media, image: media.find(item => item.kind === 'image')?.src ?? '', caption: caption.trim(), tags: tagList, location: location.trim(), productId: linked?.id, showcase: artisanMode ? showcase : true });
    navigate('/feed');
  }

  return <div className="space-y-4">
    <ScreenHeading title="Criar publicação" back={artisanMode ? '/feed' : '/inicio'} />
    <p className="text-center text-sm text-marrom/70">Mostre o que suas mãos estão criando.</p>
    <form onSubmit={publish} className="space-y-4">
      <section className="warm-card space-y-2 p-3">
        <label htmlFor="post-kind" className="block text-sm font-bold">Tipo de publicação</label>
        <select id="post-kind" className={mobileField} value={kind} onChange={e => setKind(e.target.value as keyof typeof TYPES)}>
          {Object.entries(TYPES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select>
        {artisanMode ? <p className="text-xs text-marrom/70">Publicando na loja de demonstração: {ARTISANS.find(a => a.id === SELLER_ID)?.brand}.</p>
          : <label className="block text-sm font-bold">Publicando como<select className={mobileField} value={authorId} onChange={e => { setAuthorId(e.target.value); setProductId(''); }}>{ARTISANS.map(a => <option key={a.id} value={a.id}>{a.brand}</option>)}</select></label>}
      </section>
      <section className="warm-card space-y-2 p-3" aria-labelledby="post-media">
        <h2 id="post-media" className="font-display text-lg">Fotos e vídeos</h2>
        <input ref={fileRef} className="sr-only" tabIndex={-1} aria-label="Arquivos de publicação" type="file" accept="image/*,video/*" multiple onChange={e => { void attach(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-terracota p-3 text-sm font-bold text-terracota"><ImagePlus size={19} />{busy ? 'Preparando mídia…' : 'Adicionar fotos ou vídeos'}</button>
        {media.length > 0 && <ul className="grid grid-cols-4 gap-2">{media.map(item => <li key={item.src} className="relative overflow-hidden rounded-lg">
          <MediaPreview item={item} thumbnail className="aspect-square w-full object-cover" />
          <button type="button" aria-label={`Remover ${item.label}`} onClick={() => setMedia(previous => previous.filter(value => value.src !== item.src))} className="absolute right-0.5 top-0.5 rounded-full bg-creme p-0.5"><X size={14} /></button>
        </li>)}</ul>}
        <details open>
          <summary className="cursor-pointer py-1 text-xs font-bold text-marrom/75">Galeria de demonstração</summary>
          <div className="grid grid-cols-6 gap-1.5">
            {GALLERY.map(item => {
              const selected = media.some(value => value.src === item.src);
              return <button type="button" key={item.src} disabled={busy} aria-label={item.label} aria-pressed={selected} className={`overflow-hidden rounded-lg border-2 ${selected ? 'border-terracota' : 'border-transparent'}`}
                onClick={() => { if (!selected && media.length >= MEDIA_LIMIT) { setError(`Selecione até ${MEDIA_LIMIT} mídias.`); return; } setError(''); setMedia(previous => selected ? previous.filter(value => value.src !== item.src) : [...previous, item]); }}>
                <img src={item.src} alt="" className="aspect-square w-full object-cover" />
              </button>;
            })}
          </div>
        </details>
        <p className="text-[11px] text-marrom/70">Os arquivos enviados ficam neste navegador; não são publicados na internet.</p>
      </section>
      <section className="warm-card space-y-3 p-3">
        <label className="block text-sm font-bold">Legenda<textarea className={mobileField} rows={3} maxLength={1000} value={caption} placeholder="Conte a história da sua peça…" onChange={e => setCaption(e.target.value)} /></label>
        <label className="block text-sm font-bold">Hashtags<input className={mobileField} value={tags} maxLength={200} placeholder="#artesanato #feitoamao" onChange={e => setTags(e.target.value)} /></label>
        <label className="block text-sm font-bold">Localização<input className={mobileField} value={location} maxLength={90} placeholder="Cidade / UF" onChange={e => setLocation(e.target.value)} /></label>
        <label className="block text-sm font-bold">Vincular peça<select className={mobileField} value={productId} onChange={e => setProductId(e.target.value)}>
          <option value="">Nenhuma peça</option>{shopProducts.map(product => <option key={product.id} value={product.id}>{product.name}</option>)}
        </select></label>
        {artisanMode && <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="size-4 accent-terracota" checked={showcase} onChange={e => setShowcase(e.target.checked)} /> Mostrar também na vitrine</label>}
      </section>
      {error && <p role="alert" className="rounded-xl bg-terracota/10 p-3 text-sm font-bold text-terracota">{error}</p>}
      <button type="button" className={`${outlinePill} w-full`} onClick={() => setPreview(!preview)} aria-expanded={preview}><Eye size={17} /> {preview ? 'Ocultar prévia' : 'Ver prévia'}</button>
      {preview && <section aria-label="Prévia da publicação" className="warm-card space-y-2 p-3">
        <h2 className="font-display text-lg">Prévia · {TYPES[kind]}</h2>
        {media.length ? <div className="grid grid-cols-2 gap-2">{media.map(item => <MediaPreview key={item.src} item={item} className="aspect-square w-full rounded-xl object-cover" />)}</div> : <p className="text-sm">Adicione mídia para completar a prévia.</p>}
        {location && <p className="text-xs text-oliva">{location}</p>}
        <p className="text-sm [overflow-wrap:anywhere]">{caption || 'Sua legenda aparece aqui.'}</p>
        <p className="text-xs font-bold text-terracota">{tagList.map(tag => `#${tag}`).join(' ')}</p>
        {linked && <p className="text-xs font-bold">Peça: {linked.name}</p>}
      </section>}
      <button type="submit" disabled={busy} className="cta-tramas w-full gap-2 disabled:opacity-50"><Send size={17} /> Publicar no feed</button>
    </form>
  </div>;
}
