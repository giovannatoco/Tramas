import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Camera, X } from 'lucide-react';
import { useApp, SELLER_ID } from '../store/AppContext';
import { ARTISANS, CATEGORIES, REGIONS, TECHNIQUES } from '../data/mock';
import type { Region } from '../types';
import { StitchDivider } from '../components/Ornament';
import { ScreenHeading } from '../components/MobileBits';
import { imageAsset } from '../data/assets';
import { saveMedia, type MediaItem } from '../data/localMedia';
import { MediaPreview } from '../components/MediaPreview';
import { NotFoundLink } from './NotFound';

const GALLERY = [
  imageAsset('cesta-palha-3.jpg'),
  imageAsset('couro-bolsa-1.jpg'),
  imageAsset('couro-carteira-1.jpg'),
  imageAsset('bordado-arte-2.jpg'),
  imageAsset('bordado-brasil-1.jpg'),
  imageAsset('croche-colcha-1.jpg'),
  imageAsset('croche-colcha-3.jpg'),
  imageAsset('ceramica-tigelas-1.jpg'),
  imageAsset('ceramica-tigelas-2.jpg'),
  imageAsset('ceramica-vaso-1.jpg'),
  imageAsset('macrame-painel-1.jpg'),
  imageAsset('moda-vestido-3.jpg'),
  imageAsset('renda-bilro-0.jpg'),
  imageAsset('renda-ponto-3.jpg'),
  imageAsset('tear-tapete-1.jpg'),
];

const inputCls =
  'w-full rounded-xl border border-areia bg-creme px-4 py-2.5 text-sm font-semibold text-marrom focus:border-terracota';

export default function ProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id && id !== 'novo');
  const { products, addProduct, updateProduct } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const artisan = ARTISANS.find((a) => a.id === SELLER_ID);
  const draft = !isEdit
    ? (location.state as { draft?: { name?: string; price?: string; description?: string; category?: string } } | null)?.draft
    : undefined;

  const existing = useMemo(
    () => (isEdit ? products.find((p) => p.id === id && p.artisanId === SELLER_ID) : undefined),
    [isEdit, id, products],
  );

  const [name, setName] = useState(existing?.name ?? draft?.name ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : (draft?.price ?? ''));
  const [category, setCategory] = useState(existing?.category ?? draft?.category ?? 'croche');
  const [technique, setTechnique] = useState(existing?.technique ?? TECHNIQUES[1]);
  const [region, setRegion] = useState<Region>(existing?.region ?? artisan?.region ?? 'Sudeste');
  const [image, setImage] = useState(existing?.image ?? GALLERY[0]);
  const [badge, setBadge] = useState(existing?.badge ?? '');
  const [description, setDescription] = useState(existing?.story ?? draft?.description ?? '');
  const [materials, setMaterials] = useState(existing?.materials ?? '');
  const [leadTime, setLeadTime] = useState(existing?.leadTime ?? '');
  const [stock, setStock] = useState(existing?.stock?.toString() ?? '');
  const [customOrder, setCustomOrder] = useState(existing?.customOrder ?? existing?.badge === 'Encomenda');
  const [media, setMedia] = useState<MediaItem[]>(existing?.media ?? []);
  const [uploadError, setUploadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Informe o nome da peça.';
    const priceNum = Number(price.replace(',', '.'));
    if (!price.trim() || !Number.isFinite(priceNum) || priceNum <= 0) errs.price = 'Informe um preço válido.';
    if (stock && (!/^\d+$/.test(stock) || !Number.isSafeInteger(Number(stock)))) errs.stock = 'Informe um estoque inteiro, a partir de zero.';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const data = {
      name: name.trim(),
      price: priceNum,
      image,
      category,
      technique,
      artisanId: SELLER_ID,
      location: existing?.location ?? artisan?.location ?? '',
      region,
      badge: badge.trim() || undefined,
      active: existing?.active ?? true,
      story: description.trim() || undefined,
      materials: materials.trim() || undefined,
      leadTime: leadTime.trim() || undefined,
      stock: stock === '' ? undefined : Number(stock),
      customOrder,
      media,
    };

    if (isEdit && existing) {
      updateProduct(existing.id, data);
    } else {
      addProduct(data);
    }
    navigate('/vender/produtos');
  };

  if (isEdit && !existing) return <NotFoundLink />;

  return (
    <div className="mx-auto max-w-2xl">
      <ScreenHeading title={isEdit ? 'Editar produto' : 'Novo produto'} back="/vender/produtos" />
      <p className="mt-1 text-center text-sm text-marrom/60">
        Peças cadastradas aparecem na vitrine pública da {artisan?.brand}.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <section className="warm-card space-y-2 p-3">
          <h2 className="font-display text-lg">Fotos e vídeos</h2>
          <label className="block text-sm font-bold">Adicionar arquivos<input type="file" className={inputCls} accept="image/*,video/*" multiple disabled={busy} onChange={async e => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = '';
            if (media.length + files.length > 8) { setUploadError('Adicione até oito arquivos.'); return; }
            setUploadError('');
            setBusy(true);
            try { const items = await Promise.all(files.map(saveMedia)); setMedia(previous => [...previous, ...items]); }
            catch { setUploadError('Não foi possível guardar os arquivos. Selecione fotos ou vídeos compatíveis.'); }
            finally { setBusy(false); }
          }} /></label>
          {uploadError && <p role="alert" className="text-sm text-terracota">{uploadError}</p>}
          <div className="grid grid-cols-3 gap-2">{media.map(item => <div key={item.src} className="relative">
            <MediaPreview item={item} thumbnail className="aspect-square w-full rounded-lg object-cover" />
            <button type="button" aria-label={`Remover ${item.label}`} className="absolute right-1 top-1 rounded-full bg-creme p-1" onClick={() => setMedia(previous => previous.filter(value => value.src !== item.src))}><X size={15} /></button>
          </div>)}</div>
          <p className="text-xs text-marrom/75">Os arquivos ficam disponíveis neste navegador.</p>
        </section>
        <details className="warm-card overflow-hidden">
          <summary className="flex cursor-pointer items-center gap-3 p-3 font-bold">
            <img src={image} alt="" className="size-20 rounded-xl object-cover" />
            <span className="flex-1 leading-tight"><Camera size={18} className="mb-1 text-terracota" />Foto da peça<span className="mt-1 block text-xs font-normal">Escolher na galeria demonstrativa</span></span>
          </summary>
          <div role="group" aria-label="Fotos da galeria" className="grid grid-cols-4 gap-2 border-t border-areia p-3">
            {GALLERY.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setImage(src)}
                aria-pressed={image === src}
                aria-label={`Usar foto ${src.split('/').pop()}`}
                className={`overflow-hidden rounded-xl border-2 transition ${
                  image === src ? 'border-terracota ring-2 ring-terracota/30' : 'border-transparent hover:border-areia-escura'
                }`}
              >
                <img src={src} alt="" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
        </details>
        <section className="warm-card space-y-3 p-4" aria-label="Dados da peça">
          <div>
            <label htmlFor="nome" className="mb-1.5 block text-sm font-bold text-marrom">
              Nome da peça
            </label>
            <input
              id="nome"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ex.: Colcha de crochê amarelinha"
              className={inputCls}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'nome-erro' : undefined}
            />
            {errors.name && (
              <p id="nome-erro" className="mt-1 text-xs font-semibold text-terracota">{errors.name}</p>
            )}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="preco" className="mb-1.5 block text-sm font-bold text-marrom">
                Preço (R$)
              </label>
              <input
                id="preco"
                type="text"
                inputMode="decimal"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="ex.: 129,90"
                className={inputCls}
                aria-invalid={Boolean(errors.price)}
                aria-describedby={errors.price ? 'preco-erro' : undefined}
              />
              {errors.price && (
                <p id="preco-erro" className="mt-1 text-xs font-semibold text-terracota">{errors.price}</p>
              )}
            </div>
            <div>
              <label htmlFor="badge" className="mb-1.5 block text-sm font-bold text-marrom">
                Selo <span className="font-normal text-marrom/50">(opcional)</span>
              </label>
              <input
                id="badge"
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="ex.: Peça única, Encomenda"
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="categoria" className="mb-1.5 block text-sm font-bold text-marrom">
                Categoria
              </label>
              <select
                id="categoria"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputCls}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="tecnica" className="mb-1.5 block text-sm font-bold text-marrom">
                Técnica
              </label>
              <select
                id="tecnica"
                value={technique}
                onChange={(e) => setTechnique(e.target.value)}
                className={inputCls}
              >
                {TECHNIQUES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="regiao" className="mb-1.5 block text-sm font-bold text-marrom">
                Região de origem
              </label>
              <select
                id="regiao"
                value={region}
                onChange={(e) => setRegion(e.target.value as Region)}
                className={inputCls}
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <label className="block text-sm font-bold">Descrição<textarea className={inputCls} value={description} onChange={e => setDescription(e.target.value)} rows={3} /></label>
          <label className="block text-sm font-bold">Materiais<input className={inputCls} value={materials} onChange={e => setMaterials(e.target.value)} /></label>
          <label className="block text-sm font-bold">Prazo de produção<input className={inputCls} value={leadTime} onChange={e => setLeadTime(e.target.value)} placeholder="Ex.: 7 dias úteis" /></label>
          <label className="block text-sm font-bold">Estoque<input type="text" inputMode="numeric" className={inputCls} value={stock} onChange={e => { setStock(e.target.value); if (errors.stock) setErrors(previous => ({ ...previous, stock: '' })); }} aria-invalid={Boolean(errors.stock)} aria-describedby={errors.stock ? 'estoque-erro' : undefined} /></label>
          {errors.stock && <p id="estoque-erro" role="alert" className="text-sm text-terracota">{errors.stock}</p>}
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={customOrder} onChange={e => setCustomOrder(e.target.checked)} /> Aceitar encomendas personalizadas</label>
        </section>

        <StitchDivider />

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={busy}
            className="flex-1 rounded-full bg-terracota px-6 py-3.5 text-base font-bold text-creme shadow-md transition hover:bg-terracota-escuro"
          >
            {isEdit ? 'Salvar alterações' : 'Cadastrar produto'}
          </button>
          <Link
            to="/vender/produtos"
            className="rounded-full border border-areia-escura/60 px-6 py-3.5 text-sm font-bold text-marrom transition hover:bg-bege"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
