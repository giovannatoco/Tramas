import { Captions, Check, Crown, Gem, Leaf, ListChecks, Moon, Type, Eye, Accessibility as AccessibilityIcon, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScreenHeading, SprigFooter, outlinePill } from '../components/MobileBits';
import { useLocalSetting } from '../store/useLocalSetting';
import { ACC_DEFAULTS, ACC_KEY, applyAccessibility } from '../store/accessibility';
import { imageAsset } from '../data/assets';

export function AccessibilitySettings() {
  const [stored, setSettings] = useLocalSetting(ACC_KEY, ACC_DEFAULTS);
  const settings = { ...ACC_DEFAULTS, ...stored };
  const update = (next: typeof settings) => { setSettings(next); applyAccessibility(next); };
  return (
    <div className="space-y-3">
      <ScreenHeading title="Acessibilidade" back="/perfil" />
      <p className="text-center text-sm">Escolha como você prefere navegar pelo Tramas.</p>
      <section className="warm-card space-y-3 p-4" aria-label="Recursos de acessibilidade">
        {([
          ['contrast', 'Modo de alto contraste', Eye],
          ['largeText', 'Texto maior', Type],
          ['reducedMotion', 'Reduzir animações', AccessibilityIcon],
          ['dark', 'Modo escuro', Moon],
          ['simplified', 'Modo simplificado', ListChecks],
          ['descriptions', 'Mostrar descrições de imagens', AccessibilityIcon],
          ['captions', 'Ativar legendas disponíveis nos vídeos', Captions],
        ] as const).map(([key, label, Icon]) => <label key={key} className="flex cursor-pointer items-center gap-2 border-b border-areia/60 pb-3 last:border-none last:pb-0"><Icon size={18} /><span className="flex-1 text-sm font-bold">{label}</span><input type="checkbox" role="switch" className="peer sr-only" checked={settings[key]} onChange={e => update({ ...settings, [key]: e.target.checked })} /><span aria-hidden="true" className="h-5 w-9 shrink-0 rounded-full bg-areia-escura p-0.5 after:block after:size-4 after:rounded-full after:bg-white peer-checked:bg-oliva peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-terracota" /></label>)}
      </section>
      <p className="text-xs">O Tramas usa os recursos do leitor de tela do seu aparelho. As legendas são exibidas quando o vídeo tem uma faixa disponível.</p>
      <figure className="warm-card overflow-hidden"><img src={imageAsset('bordado-brasil-1.jpg')} alt="Flores bordadas em tecido cru" className="h-40 w-full object-cover" /><figcaption className="media-description px-3 pt-2 text-sm">Flores bordadas em tecido cru</figcaption><div className="p-3"><h2 className="font-display text-xl font-bold">Prévia do texto</h2><p className="text-sm">Bordado à mão, peça única. Feito no Brasil, com cuidado em cada ponto.</p></div></figure>
      <button type="button" onClick={() => update(ACC_DEFAULTS)} className={outlinePill}>Restaurar preferências</button>
      <Link to="/ajuda" className={outlinePill}>Central de Ajuda</Link>
      <SprigFooter />
    </div>
  );
}

const PLANS = [
  { key: 'Gratuito', price: 'R$ 0', icon: Leaf, features: ['Vitrine pública', 'Novas encomendas', 'Ferramentas básicas'] },
  { key: 'Premium', price: 'R$ 29,90', frequency: '/mês', icon: Crown, features: ['Mais destaque no mapa', 'Mais créditos do assistente', 'Relatórios da vitrine'] },
] as const;

export function Plans() {
  const [plan, setPlan] = useLocalSetting<(typeof PLANS)[number]['key']>('tramas-plan', 'Gratuito');
  const [message, setMessage] = useLocalSetting('tramas-plan-action', '');
  return (
    <div className="space-y-3">
      <ScreenHeading title="Escolha seu plano" back="/perfil" />
      <section className="grid grid-cols-2 gap-2.5 pt-4" aria-label="Planos">
        {PLANS.map(({ icon: Icon, ...item }) => {
          const premium = item.key === 'Premium';
          const selected = plan === item.key;
          return (
            <article key={item.key} className={`relative flex min-w-0 flex-col gap-2 rounded-2xl border px-2.5 pb-3 pt-5 shadow-sm ${premium ? 'border-terracota bg-laranja-claro/25' : 'border-areia bg-creme'}`}>
              {premium && <span className="absolute -top-3 left-1/2 w-max -translate-x-1/2 rounded-full bg-terracota px-2.5 py-1 text-[10px] font-bold text-creme">Mais escolhido</span>}
              <Icon aria-hidden="true" className={`mx-auto ${premium ? 'text-terracota' : 'text-oliva'}`} size={24} />
              <h2 className="text-center font-display text-xl">{item.key}</h2>
              <p className="text-center font-display text-lg leading-tight">{item.price}{'frequency' in item && <small className="block font-sans text-[10px]">{item.frequency}</small>}</p>
              <ul className="flex-1 space-y-2 py-1 text-xs">{item.features.map(f => <li key={f} className="flex gap-1"><Check size={13} className="shrink-0 text-oliva" />{f}</li>)}</ul>
              <button type="button" aria-label={`${selected ? 'Selecionado' : 'Escolher'}: ${item.key}`} disabled={selected} className="cta-tramas px-1 text-xs disabled:bg-oliva" onClick={() => { setPlan(item.key); setMessage(`Plano ${item.key} selecionado na demonstração.`); }}>{selected ? 'Selecionado' : 'Escolher'}</button>
            </article>
          );
        })}
      </section>
      <section className="space-y-2"><h2 className="font-display text-xl font-bold">Pacotes de créditos</h2>{[[20, 'R$ 9,90'], [50, 'R$ 19,90']].map(([count, price]) => <button type="button" key={count} onClick={() => setMessage(`Pacote de ${count} créditos consultado. Nenhuma compra foi realizada.`)} className="warm-card flex w-full items-center gap-2 p-3 text-left"><Gem size={20} className="text-terracota" /><strong className="flex-1">{count} créditos</strong><span>{price}</span></button>)}</section>
      {message && <p role="status" className="rounded-xl bg-bege p-2 text-sm">{message}</p>}
      <p className="text-center text-[11px] text-marrom/75">Seleção demonstrativa, sem cobrança.</p>
      <Link to="/assistente" className={outlinePill}><Zap size={16} /> Abrir assistente</Link>
      <SprigFooter />
    </div>
  );
}
