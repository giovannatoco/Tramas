import { Check, Crown, Gem, Type, Eye, Accessibility as AccessibilityIcon, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScreenHeading, SprigFooter, outlinePill } from '../components/MobileBits';
import { useLocalSetting } from '../store/useLocalSetting';
import { ACC_DEFAULTS, ACC_KEY, applyAccessibility } from '../store/accessibility';

export function AccessibilitySettings() {
  const [settings, setSettings] = useLocalSetting(ACC_KEY, ACC_DEFAULTS);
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
        ] as const).map(([key, label, Icon]) => <label key={key} className="flex cursor-pointer items-center gap-2 border-b border-areia/60 pb-3 last:border-none last:pb-0"><Icon size={18} /><span className="flex-1 text-sm font-bold">{label}</span><input type="checkbox" role="switch" className="peer sr-only" checked={settings[key]} onChange={e => update({ ...settings, [key]: e.target.checked })} /><span aria-hidden="true" className="h-5 w-9 shrink-0 rounded-full bg-areia-escura p-0.5 after:block after:size-4 after:rounded-full after:bg-white peer-checked:bg-oliva peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-terracota" /></label>)}
      </section>
      <section className="warm-card overflow-hidden"><img src="/images/bordado-brasil-1.jpg" alt="Flores bordadas em tecido cru" className="h-40 w-full object-cover" /><div className="p-3"><h2 className="font-display text-xl font-bold">Prévia do texto</h2><p className="text-sm">Bordado à mão, peça única. Feito no Brasil, com cuidado em cada ponto.</p></div></section>
      <button type="button" onClick={() => update(ACC_DEFAULTS)} className={outlinePill}>Restaurar preferências</button>
      <SprigFooter />
    </div>
  );
}

const PLANS = [
  { key: 'Gratuito', price: 'R$ 0', features: ['Vitrine pública', 'Novas encomendas', 'Ferramentas básicas'] },
  { key: 'Premium', price: 'R$ 29,90/mês', features: ['Mais destaque no mapa', 'Mais créditos do assistente', 'Relatórios da vitrine'] },
] as const;

export function Plans() {
  const [plan, setPlan] = useLocalSetting<(typeof PLANS)[number]['key']>('tramas-plan', 'Gratuito');
  const [message, setMessage] = useLocalSetting('tramas-plan-action', '');
  return (
    <div className="space-y-3">
      <ScreenHeading title="Escolha seu plano" back="/perfil" />
      <p className="text-center text-sm">Conheça as opções. A seleção abaixo é demonstrativa.</p>
      <section className="grid grid-cols-2 gap-2" aria-label="Planos">
        {PLANS.map(item => <article key={item.key} className={`warm-card flex min-w-0 flex-col gap-2 p-3 ${plan === item.key ? 'ring-1 ring-terracota' : ''}`}><Crown className={item.key === 'Premium' ? 'text-terracota' : 'text-oliva'} size={23} /><h2 className="font-display text-xl font-bold">{item.key}</h2><p className="font-display text-base font-bold">{item.price}</p><ul className="flex-1 space-y-1 text-xs">{item.features.map(f => <li key={f} className="flex gap-1"><Check size={13} className="shrink-0 text-oliva" />{f}</li>)}</ul><button type="button" disabled={plan === item.key} className="cta-tramas px-1 text-xs disabled:bg-oliva" onClick={() => { setPlan(item.key); setMessage(`Plano ${item.key} selecionado na demonstração.`); }}>{plan === item.key ? 'Selecionado' : 'Escolher'}</button></article>)}
      </section>
      <section className="space-y-2"><h2 className="font-display text-xl font-bold">Pacotes de créditos</h2>{[[20, 'R$ 9,90'], [50, 'R$ 19,90']].map(([count, price]) => <button type="button" key={count} onClick={() => setMessage(`Pacote de ${count} créditos consultado. Nenhuma compra foi realizada.`)} className="warm-card flex w-full items-center gap-2 p-3 text-left"><Gem size={20} className="text-terracota" /><strong className="flex-1">{count} créditos</strong><span>{price}</span></button>)}</section>
      {message && <p role="status" className="rounded-xl bg-bege p-2 text-sm">{message}</p>}
      <Link to="/assistente" className={outlinePill}><Zap size={16} /> Abrir assistente</Link>
      <SprigFooter />
    </div>
  );
}
