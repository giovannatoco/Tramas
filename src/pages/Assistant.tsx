import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Check, CircleAlert, Copy, History, MessageCircle, Mic, Palette, Percent, Send, Sparkles, Tag, Wand2,
} from 'lucide-react';
import { CATEGORIES, formatPrice } from '../data/mock';
import { SELLER_ID, useApp } from '../store/AppContext';
import { SectionHeader } from '../components/SectionHeader';
import { BotanicalSprig, StitchDivider } from '../components/Ornament';
import { ScreenHeading, mobileField, outlinePill } from '../components/MobileBits';
import { useLocalSetting } from '../store/useLocalSetting';

const brl = (v: number) => formatPrice(v);

// No dev/preview local o middleware do Vite responde em /api/logo com as
// credenciais do .env.local. No app publicado, a geração vai para o Worker.
const LOGO_ENDPOINT = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  ? '/api/logo'
  : 'https://tramas-logo.tramas.workers.dev';

function num(v: string): number {
  const n = parseFloat(v.replace(/\./g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

function NeedleMascot({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 140 104" fill="none" aria-hidden="true" className={className}>
      <path d="M21 53c0-26 25-43 50-43 28 0 52 16 52 44 0 24-23 42-51 42-30 0-51-17-51-43Z" fill="#f7d9bc" />
      <path d="M40 80c-2-13 7-24 9-38 2-11 8-16 17-15 10 1 14 9 16 20 3 12 10 16 10 29 0 11-10 17-25 17-14 0-25-5-27-13Z" fill="#fff4e5" stroke="#a14021" strokeWidth="2" />
      <path d="m79 88 25-51c3-5 7-6 9-4 2 1 2 4 0 8L82 91c-1 2-4 0-3-3Z" fill="#8b9885" stroke="#4b2414" strokeWidth="2" />
      <path d="m106 43 3-6" stroke="#fff4e5" strokeLinecap="round" strokeWidth="2" />
      <path d="M108 40c17 13 0 27-13 23-12-4-17-8-20 2-3 11-14 14-23 7" stroke="#a14021" strokeLinecap="round" strokeWidth="2" />
      <path d="M56 57h.1m15 0h.1" stroke="#4b2414" strokeWidth="4" strokeLinecap="round" />
      <path d="M60 65c2 4 5 4 7 0" stroke="#4b2414" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M26 35v10m-5-5h10m87-19v10m-5-5h10M32 72v8m-4-4h8" stroke="#c27826" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

/* ---------------- Precificação ---------------- */

// Base de comparação demonstrativa — valores fictícios, sem fonte externa verificada.
// Busca automática de preços reais fica para uma etapa futura.
const PRICE_COMPARISONS: Record<
  string,
  { label: string; range: [number, number]; count: number; simulated: boolean }
> = {
  'croche-bolsa': {
    label: 'Bolsas de crochê vendidas em Campinas',
    range: [189, 450],
    count: 5,
    simulated: true,
  },
};

const NUMBER_WORDS: Record<string, number> = {
  um: 1, uma: 1, dois: 2, duas: 2, três: 3, tres: 3, quatro: 4, cinco: 5,
  seis: 6, sete: 7, oito: 8, nove: 9, dez: 10,
};

function parseGuideNumbers(text: string): { materials?: string; hours?: string } {
  const out: { materials?: string; hours?: string } = {};
  const matMatch = text.match(/r\$\s*(\d+(?:[.,]\d+)?)/i) ?? text.match(/(\d+(?:[.,]\d+)?)\s*reais/i);
  if (matMatch) out.materials = matMatch[1].replace(',', '.');
  const hourDigit = text.match(/(\d+(?:[.,]\d+)?)\s*(?:horas?|hrs?)/i);
  if (hourDigit) {
    out.hours = hourDigit[1].replace(',', '.');
  } else {
    const hourWord = text.match(new RegExp(`(${Object.keys(NUMBER_WORDS).join('|')})\\s+horas?`, 'i'));
    if (hourWord) out.hours = String(NUMBER_WORDS[hourWord[1].toLowerCase()]);
  }
  return out;
}

const ONES: Record<string, number> = { ...NUMBER_WORDS, onze: 11, doze: 12 };
const TENS: Record<string, number> = {
  vinte: 20, trinta: 30, quarenta: 40, cinquenta: 50,
  sessenta: 60, setenta: 70, oitenta: 80, noventa: 90,
};

// Extrai o primeiro número de uma resposta falada ou digitada ("25 reais", "vinte e cinco", "4").
function spokenNumber(text: string): number {
  const digits = text.match(/\d+(?:[.,]\d+)?/);
  if (digits) return parseFloat(digits[0].replace(',', '.'));
  const words = text
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .match(/[a-z]+/g) ?? [];
  let current = 0;
  let found = false;
  for (const w of words) {
    if (w === 'e' || w === 'reais' || w === 'real' || w === 'por' || w === 'hora' || w === 'horas' || w === 'porcento' || w === 'gastei' || w === 'gasto') continue;
    if (w === 'cem') { current += 100; found = true; continue; }
    if (w === 'cento') { current += current === 0 ? 100 : 0; found = true; continue; }
    if (w in TENS) { current += TENS[w]; found = true; continue; }
    if (w in ONES) { current += ONES[w]; found = true; continue; }
    if (found) break;
  }
  return found ? current : NaN;
}

function describePiece(text: string) {
  const first = text.split(/[,;.!?]|\s+e\s+(?=quero|gastei|levei|demorei|usei)/i)[0].trim();
  const title = first.replace(/^(?:(?:eu\s+)?(?:fiz|criei|produzi|costurei)\s+)?(?:(?:um|uma)\s+)?/i, '');
  const category = CATEGORIES.find(item =>
    title.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(item.id.replace('-', ' ')),
  )?.id ?? '';
  return { name: title.slice(0, 80).replace(/^./u, char => char.toLocaleUpperCase('pt-BR')), category };
}

function detectComparison(desc: string, categoryId: string) {
  const d = desc.toLowerCase();
  if (/bolsa|bag/.test(d) && (/croch/.test(d) || categoryId === 'croche')) return 'croche-bolsa';
  if (/bolsa|bag/.test(d)) return `${categoryId}-bolsa`;
  return categoryId ? `${categoryId}-peca` : '';
}

interface SpeechRecognizer {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognition(): (new () => SpeechRecognizer) | null {
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognizer; webkitSpeechRecognition?: new () => SpeechRecognizer };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type GuideKey = 'materials' | 'hours' | 'rate' | 'margin';

function PricingTool() {
  const { products, updateProduct } = useApp();
  const navigate = useNavigate();
  const ownProducts = useMemo(() => products.filter((p) => p.artisanId === SELLER_ID), [products]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]?.id ?? '');
  const [materialsCost, setMaterialsCost] = useState('');
  const [hours, setHours] = useState('');
  const [hourlyRate, setHourlyRate] = useState('25');
  const [packaging, setPackaging] = useState('');
  const [extra, setExtra] = useState('');
  const [margin, setMargin] = useState('50');
  const [applyTo, setApplyTo] = useState('');
  const [applied, setApplied] = useState(false);
  const [guideDesc, setGuideDesc] = useState('');
  const [guideStarted, setGuideStarted] = useState(false);
  const [guideStep, setGuideStep] = useState<'descrever' | 'perguntar' | 'resultado'>('descrever');
  const [guideQueue, setGuideQueue] = useState<GuideKey[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [speakTick, setSpeakTick] = useState(0);
  const [stepAnswer, setStepAnswer] = useState('');
  const [stepError, setStepError] = useState('');
  const [review, setReview] = useState<{ key: GuideKey; value: number; display: string } | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const recognitionRef = useRef<SpeechRecognizer | null>(null);
  const voiceTargetRef = useRef<'desc' | 'answer'>('desc');
  const introRef = useRef('');

  const stopListening = () => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListening(false);
  };

  const speak = (text: string) => {
    if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'pt-BR';
    utterance.rate = 1;
    const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('pt'));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  const startListening = (target: 'desc' | 'answer') => {
    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setVoiceError('O reconhecimento de fala não está disponível neste navegador. Você pode continuar digitando.');
      return;
    }
    voiceTargetRef.current = target;
    // Encerra a escuta antes de qualquer fala do assistente para não captar a própria voz.
    window.speechSynthesis?.cancel();
    const recognition = new Recognition();
    recognition.lang = 'pt-BR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? '';
      if (!transcript) return;
      if (voiceTargetRef.current === 'answer') {
        setStepAnswer((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
      } else {
        setGuideDesc((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceError('O microfone está bloqueado. Libere a permissão no navegador ou continue digitando.');
      } else if (event.error !== 'aborted') {
        setVoiceError('Não consegui ouvir. Tente novamente ou continue digitando.');
      }
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    setVoiceError('');
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setVoiceError('Não foi possível iniciar o microfone. Continue digitando.');
    }
  };

  useEffect(() => () => {
    recognitionRef.current?.stop();
    window.speechSynthesis?.cancel();
  }, []);

  const result = useMemo(() => {
    const mat = num(materialsCost);
    const h = num(hours);
    const rate = num(hourlyRate) || 0;
    const pack = num(packaging);
    const add = num(extra);
    const m = Math.min(Math.max(num(margin), 0), 95);
    const labor = h * rate;
    const cost = mat + labor + pack + add;
    const suggested = cost / (1 - m / 100);
    const profit = suggested - cost;
    const realMargin = suggested > 0 ? (profit / suggested) * 100 : 0;
    return { cost, suggested, profit, realMargin, hasInput: cost > 0, labor, others: cost - labor };
  }, [materialsCost, hours, hourlyRate, packaging, extra, margin]);

  const comparisonKey = detectComparison(guideDesc, category);
  const comparison = PRICE_COMPARISONS[comparisonKey];

  const verdict = useMemo(() => {
    if (!result.hasInput || !comparison) return null;
    const [min, max] = comparison.range;
    if (result.suggested < min) return { tone: 'abaixo', text: `Seu preço sugerido ficou abaixo da faixa de ${brl(min)} a ${brl(max)}.` };
    if (result.suggested > max)
      return {
        tone: 'acima',
        text: `Seu preço sugerido ficou acima da faixa de ${brl(min)} a ${brl(max)}.`,
        drivers:
          result.labor >= result.others
            ? `O que mais pesou foi a mão de obra (${brl(result.labor)}). Avalie se as ${num(hours) || 0}h refletem o valor real do seu trabalho.`
            : `O que mais pesou foram materiais e custos adicionais (${brl(result.others)}). Vale revisar a compra dos insumos.`,
      };
    return { tone: 'dentro', text: `Seu preço sugerido está dentro da faixa de ${brl(min)} a ${brl(max)} de peças parecidas.` };
  }, [result, comparison, hours]);

  const resultSpeech = useCallback(() => {
    if (!result.hasInput) return 'Não foi possível calcular o preço sugerido.';
    const base = `Preço sugerido: ${brl(result.suggested)}.`;
    if (!comparison) return `${base} Ainda não há peças comparáveis cadastradas para esta categoria em Campinas.`;
    return comparison.simulated
      ? `${base} A comparação com peças de Campinas é simulada, com valores fictícios.`
      : `${base} Comparação com peças de Campinas.`;
  }, [result, comparison]);

  const questionMeta: Record<GuideKey, { ask: string; hint: string; parse: (t: string) => number; format: (n: number) => string; valid: (n: number) => boolean }> = {
    materials: {
      ask: 'Quanto você gastou com materiais?',
      hint: 'Ex.: 35 reais',
      parse: (t) => {
        const p = parseGuideNumbers(t);
        return p.materials !== undefined ? num(p.materials) : spokenNumber(t);
      },
      format: (v) => `R$ ${v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`,
      valid: (v) => v > 0,
    },
    hours: {
      ask: 'Quanto tempo levou para produzir a peça?',
      hint: 'Ex.: 4 horas',
      parse: (t) => {
        const p = parseGuideNumbers(t);
        return p.hours !== undefined ? num(p.hours) : spokenNumber(t);
      },
      format: (v) => `${v} horas de trabalho`,
      valid: (v) => v > 0,
    },
    rate: {
      ask: 'Quanto você quer receber por hora?',
      hint: 'Ex.: 25 reais',
      parse: spokenNumber,
      format: (v) => `R$ ${v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} por hora`,
      valid: (v) => v > 0,
    },
    margin: {
      ask: 'Qual margem de lucro você quer?',
      hint: 'Ex.: 50%',
      parse: spokenNumber,
      format: (v) => `${v}% de margem`,
      valid: (v) => v >= 0 && v <= 95,
    },
  };

  const currentQ = guideQueue[qIndex] ?? null;
  const currentMeta = currentQ ? questionMeta[currentQ] : null;

  const applyAnswer = (key: GuideKey, value: number) => {
    const s = String(value);
    if (key === 'materials') setMaterialsCost(s);
    else if (key === 'hours') setHours(s);
    else if (key === 'rate') setHourlyRate(s);
    else setMargin(s);
  };

  const goToQuestion = (index: number) => {
    stopListening();
    setQIndex(index);
    setStepAnswer('');
    setStepError('');
    setReview(null);
    setSpeakTick((t) => t + 1);
  };

  const advanceGuide = () => {
    if (qIndex + 1 < guideQueue.length) {
      goToQuestion(qIndex + 1);
    } else {
      stopListening();
      setGuideStep('resultado');
      setSpeakTick((t) => t + 1);
    }
  };

  const handleUnderstand = () => {
    if (!currentQ || !currentMeta) return;
    const value = currentMeta.parse(stepAnswer);
    if (!Number.isFinite(value) || !currentMeta.valid(value)) {
      setStepError('Não entendi o valor. Tente de novo ou digite.');
      return;
    }
    setStepError('');
    setReview({ key: currentQ, value, display: currentMeta.format(value) });
  };

  const confirmAnswer = () => {
    if (!review || !currentQ) return;
    applyAnswer(review.key, review.value);
    advanceGuide();
  };

  const skipAnswer = () => {
    if (!currentQ) return;
    const current = num(currentQ === 'materials' ? materialsCost : currentQ === 'hours' ? hours : currentQ === 'rate' ? hourlyRate : margin);
    if (currentMeta?.valid(current)) advanceGuide();
  };

  const goBack = () => {
    if (qIndex > 0) goToQuestion(qIndex - 1);
    else {
      stopListening();
      setGuideStep('descrever');
      setSpeakTick((t) => t + 1);
    }
  };

  // Lê em voz alta a pergunta atual (ou o resultado) sempre que a etapa muda.
  useEffect(() => {
    if (guideStep === 'resultado') {
      speak(resultSpeech());
      return;
    }
    if (guideStep === 'perguntar' && currentQ) {
      const intro = introRef.current;
      introRef.current = '';
      speak(intro ? `${intro} ${questionMeta[currentQ].ask}` : questionMeta[currentQ].ask);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guideStep, qIndex, speakTick, voiceOn]);

  const applyPrice = () => {
    if (!applyTo || !result.hasInput) return;
    updateProduct(applyTo, { price: Math.round(result.suggested * 100) / 100 });
    setApplied(true);
    setTimeout(() => setApplied(false), 2500);
  };

  const field =
    'w-full rounded-xl border border-areia-escura/60 bg-white px-3.5 py-2.5 text-sm text-marrom outline-none transition focus:border-terracota focus:ring-2 focus:ring-terracota/20';
  const label = 'mb-1 block text-xs font-bold uppercase tracking-wide text-marrom/60';

  return (
    <div className="space-y-3">
      {/* Fluxo guiado: do zero ao preço comparado */}
      <section className="warm-card space-y-3 p-3" aria-label="Fluxo guiado de precificação">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={17} className="text-terracota" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-marrom">Guia rápido — preço para a sua peça</h3>
          </div>
          <label className="flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-bold text-marrom/70">
            <input
              type="checkbox"
              checked={voiceOn}
              onChange={(e) => {
                setVoiceOn(e.target.checked);
                if (!e.target.checked) window.speechSynthesis?.cancel();
              }}
              className="size-3.5 accent-terracota"
            />
            Ouvir respostas
          </label>
        </div>
        <p className="text-xs text-marrom/60">
          Assistente guiado em demonstração, sem IA externa. A conta é real; a comparação usa referências simuladas.
        </p>

        {guideStep === 'descrever' && (
          <div className="space-y-2">
            <label htmlFor="guide-desc" className={label}>
              Descreva a peça em uma frase
            </label>
            <div className="flex items-start gap-2">
              <textarea
                id="guide-desc"
                rows={2}
                className={`${field} min-w-0 flex-1`}
                value={guideDesc}
                onChange={(e) => setGuideDesc(e.target.value)}
                placeholder="Ex.: Fiz uma bolsa de crochê e quero vender em Campinas"
              />
              <button
                type="button"
                onClick={listening ? stopListening : () => startListening('desc')}
                aria-pressed={listening}
                aria-label={listening ? 'Parar de ouvir' : 'Ditar descrição por voz'}
                className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition ${listening ? 'border-terracota bg-terracota text-creme' : 'border-areia-escura/50 bg-white text-marrom/70 hover:border-terracota hover:text-terracota'}`}
              >
                <Mic size={18} aria-hidden="true" />
              </button>
            </div>
            {listening && <p className="text-xs font-bold text-terracota" role="status">Ouvindo… fale agora.</p>}
            {voiceError && <p className="text-xs font-bold text-terracota" role="alert">{voiceError}</p>}
            <button
              type="button"
              disabled={!guideDesc.trim()}
              onClick={() => {
                stopListening();
                const parsed = parseGuideNumbers(guideDesc);
                const piece = describePiece(guideDesc);
                setMaterialsCost(parsed.materials ?? '');
                setHours(parsed.hours ?? '');
                setName(piece.name);
                setCategory(piece.category);
                setPackaging('');
                setExtra('');
                const queue: GuideKey[] = [
                  ...(!parsed.materials || num(parsed.materials) <= 0 ? (['materials'] as GuideKey[]) : []),
                  ...(!parsed.hours || num(parsed.hours) <= 0 ? (['hours'] as GuideKey[]) : []),
                  'rate',
                  'margin',
                ];
                setGuideQueue(queue);
                setQIndex(0);
                setStepAnswer('');
                setStepError('');
                setReview(null);
                setSpeakTick((t) => t + 1);
                introRef.current = `Entendi: ${piece.name || 'sua peça'}.`;
                setGuideStarted(true);
                setGuideStep('perguntar');
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-terracota px-4 py-2.5 text-sm font-extrabold text-creme transition hover:bg-terracota-escura disabled:cursor-not-allowed disabled:opacity-40"
            >
              Continuar
            </button>
          </div>
        )}

        {guideStep === 'perguntar' && currentQ && currentMeta && (
          <div className="space-y-3">
            <p className="rounded-xl bg-laranja-claro/55 px-3 py-2 text-xs font-bold">
              {guideStarted && guideDesc.trim()
                ? `Entendi sua peça${name ? `: ${name}` : ''}. `
                : ''}
              Pergunta {qIndex + 1} de {guideQueue.length}: {currentMeta.ask}
            </p>

            {review ? (
              <div className="rounded-xl border border-oliva/50 bg-oliva/10 p-3 text-center">
                <p className="text-sm font-bold text-marrom">
                  Entendi: <strong>{review.display}</strong>
                </p>
                <p className="mt-0.5 text-[11px] text-marrom/60">Confira se está certo antes de continuar.</p>
                <div className="mt-2 flex justify-center gap-2">
                  <button
                    type="button"
                    onClick={confirmAnswer}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-terracota px-4 py-2 text-sm font-extrabold text-creme transition hover:bg-terracota-escura"
                  >
                    <Check size={15} aria-hidden="true" /> Confirmar
                  </button>
                  <button
                    type="button"
                    onClick={() => setReview(null)}
                    className="rounded-xl border border-areia-escura/50 px-4 py-2 text-sm font-bold text-marrom/70 transition hover:border-terracota hover:text-terracota"
                  >
                    Corrigir
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <input
                    id={`guide-q-${currentQ}`}
                    inputMode="decimal"
                    className={`${field} min-w-0 flex-1`}
                    value={stepAnswer}
                    onChange={(e) => { setStepAnswer(e.target.value); setStepError(''); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') handleUnderstand(); }}
                    placeholder={currentMeta.hint}
                    aria-label={currentMeta.ask}
                  />
                  <button
                    type="button"
                    onClick={listening ? stopListening : () => startListening('answer')}
                    aria-pressed={listening}
                    aria-label={listening ? 'Parar de ouvir' : `Responder por voz: ${currentMeta.ask}`}
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition ${listening ? 'border-terracota bg-terracota text-creme' : 'border-areia-escura/50 bg-white text-marrom/70 hover:border-terracota hover:text-terracota'}`}
                  >
                    <Mic size={18} aria-hidden="true" />
                  </button>
                </div>
                {listening && <p className="text-xs font-bold text-terracota" role="status">Ouvindo… fale agora.</p>}
                {voiceError && <p className="text-xs font-bold text-terracota" role="alert">{voiceError}</p>}
                {stepError && <p className="text-xs font-bold text-terracota" role="alert">{stepError}</p>}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={!stepAnswer.trim()}
                    onClick={handleUnderstand}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-terracota px-4 py-2.5 text-sm font-extrabold text-creme transition hover:bg-terracota-escura disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Revisar resposta
                  </button>
                  {(currentQ === 'rate' || currentQ === 'margin') && (
                    <button
                      type="button"
                      onClick={skipAnswer}
                      className="rounded-xl border border-areia-escura/50 px-4 py-2.5 text-sm font-bold text-marrom/70 transition hover:border-terracota hover:text-terracota"
                    >
                      {currentQ === 'rate' ? `Usar ${hourlyRate || 'padrão'} por hora` : `Usar ${margin || 'padrão'}%`}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={goBack}
                    className="rounded-xl border border-areia-escura/50 px-4 py-2.5 text-sm font-bold text-marrom/70 transition hover:border-terracota hover:text-terracota"
                  >
                    ← Voltar
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {guideStep === 'resultado' && (
          <div className="space-y-3" aria-live="polite">
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {[
                ['Custo total', brl(result.cost)],
                ['Preço sugerido', brl(result.suggested)],
                ['Margem', `${result.realMargin.toFixed(0)}%`],
              ].map(([l, v]) => (
                <div key={l} className={`min-w-0 rounded-xl border border-areia p-1.5 ${l === 'Preço sugerido' ? 'bg-terracota text-creme' : 'bg-bege'}`}>
                  <p className="text-[10px] font-bold">{l}</p>
                  <p className="font-display text-base [overflow-wrap:anywhere]">{result.hasInput ? v : '—'}</p>
                </div>
              ))}
            </div>

            {comparison ? (
              <div className="rounded-xl border border-areia bg-creme/70 p-3">
                <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-marrom">
                  {comparison.label}
                  {comparison.simulated && (
                    <span className="rounded-full bg-laranja/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-terracota">
                      Comparação simulada
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-marrom/70">
                  Faixa de preços: <strong className="text-marrom">{brl(comparison.range[0])} a {brl(comparison.range[1])}</strong>
                  {' '}· {comparison.count} peças na comparação
                  {comparison.simulated && ' · valores fictícios de demonstração'}
                </p>
                {verdict && (
                  <p className="mt-2 rounded-lg bg-white/80 px-3 py-2 text-sm font-semibold leading-relaxed text-marrom">
                    {verdict.text}
                    {'drivers' in verdict && verdict.drivers && (
                      <span className="mt-1 block text-xs font-normal text-marrom/65">{verdict.drivers}</span>
                    )}
                  </p>
                )}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-areia-escura/50 bg-creme/60 px-3 py-2.5 text-sm text-marrom/70">
                Ainda não há peças comparáveis cadastradas para esta categoria em Campinas.
                O cálculo acima já é válido — a comparação de mercado chega em breve.
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                navigate('/vender/produtos/novo', {
                  state: {
                    draft: {
                      name: name.trim(),
                      price: result.suggested.toFixed(2).replace('.', ','),
                      description: [
                        guideDesc.trim() || `${name || 'Peça'} feita à mão em pequenos lotes.`,
                        materialsCost.trim() ? `Materiais: custo de R$ ${materialsCost}.` : '',
                        hours.trim() ? `Tempo de produção: cerca de ${hours}h.` : '',
                        'Peça única — nenhuma igual à outra.',
                      ].filter(Boolean).join(' '),
                      category: category || undefined,
                    },
                  },
                })
              }
              disabled={!result.hasInput}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-terracota px-4 py-2.5 text-sm font-extrabold text-creme transition hover:bg-terracota-escura disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Tag size={16} aria-hidden="true" />
              Usar preço e descrição
            </button>
            <p className="text-xs text-marrom/50">
              Abre o cadastro como rascunho — nada é salvo até você confirmar na tela do produto.
            </p>
            <p className="text-xs text-marrom/50">
              A decisão é sua: o preço sugerido é um ponto de partida, não uma regra. Ajuste margem e custos se quiser.
            </p>
            <div className="flex flex-wrap gap-3">
              {voiceOn && (
                <button
                  type="button"
                  onClick={() => speak(resultSpeech())}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-terracota hover:underline"
                >
                  <Mic size={14} aria-hidden="true" /> Ouvir de novo
                </button>
              )}
              <button
                type="button"
                onClick={() => { stopListening(); setQIndex(0); setGuideStep('perguntar'); setSpeakTick((t) => t + 1); }}
                className="text-xs font-bold text-terracota hover:underline"
              >
                ← Revisar respostas
              </button>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  setGuideStep('descrever');
                  setGuideStarted(false);
                  setGuideQueue([]);
                  setQIndex(0);
                  setStepAnswer('');
                  setReview(null);
                }}
                className="text-xs font-bold text-marrom/60 hover:text-terracota hover:underline"
              >
                Nova peça
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="relative isolate overflow-hidden space-y-2 px-1 pb-2" aria-label="Conversa de precificação">
        <BotanicalSprig className="absolute -right-10 top-2 -z-10 w-29 rotate-15 opacity-70" />
        <NeedleMascot className="mx-auto h-25 w-34" />
        <label htmlFor="pc-mat" className="block w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-bege px-3 py-2 text-sm font-bold">Quanto você gastou com materiais?</label>
        <div className="ml-auto flex w-fit items-center gap-2 rounded-2xl rounded-tr-sm bg-laranja-claro/55 px-3 py-1.5 text-xs font-bold">
          R$ <input id="pc-mat" inputMode="decimal" className="w-24 rounded-lg bg-creme/90 p-1.5 text-sm" value={materialsCost} onChange={e => setMaterialsCost(e.target.value)} placeholder="0,00" />
        </div>
        <label htmlFor="pc-horas" className="block w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-bege px-3 py-2 text-sm font-bold">E quanto tempo levou para produzir a peça?</label>
        <div className="ml-auto flex w-fit items-center gap-2 rounded-2xl rounded-tr-sm bg-laranja-claro/55 px-3 py-1.5 text-xs font-bold">
          <input id="pc-horas" inputMode="decimal" className="w-16 rounded-lg bg-creme/90 p-1.5 text-sm" value={hours} onChange={e => setHours(e.target.value)} placeholder="0" /> horas
        </div>
      </section>
      <section className="space-y-2" aria-label="Resultado do cálculo">
        <dl className="grid grid-cols-3 gap-1.5 text-center" aria-live="polite">
          {[
            ['Custo total', brl(result.cost)],
            ['Preço sugerido', brl(result.suggested)],
            ['Margem', `${result.realMargin.toFixed(0)}%`],
          ].map(([label, value]) => (
            <div key={label} className={`min-w-0 rounded-xl border border-areia p-1.5 ${label === 'Preço sugerido' ? 'bg-terracota text-creme' : 'bg-bege'}`}>
              <dt className="text-[10px] font-bold">{label}</dt>
              <dd className="font-display text-base [overflow-wrap:anywhere]">{result.hasInput ? value : '—'}</dd>
            </div>
          ))}
        </dl>
        <p className="flex items-center gap-2 rounded-xl bg-laranja-claro/55 px-2.5 py-2 text-xs font-bold">
          <CircleAlert size={15} className="shrink-0 text-terracota" aria-hidden="true" />
          {result.hasInput ? `Abaixo de ${brl(result.cost)}, você vende abaixo do custo.` : 'Vender abaixo do custo gera prejuízo.'}
        </p>
      </section>
      <details className="warm-card p-3">
        <summary className="cursor-pointer font-bold">Ajustar custos e margem</summary>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="col-span-2">
            <label htmlFor="pc-nome" className={label}>Nome do produto</label>
            <input id="pc-nome" className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Bolsa de crochê colorida" />
          </div>
          <div className="col-span-2">
            <label htmlFor="pc-cat" className={label}>Categoria</label>
            <select id="pc-cat" className={field} value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="pc-hora" className={label}>Valor da sua hora (R$)</label>
            <input id="pc-hora" inputMode="decimal" className={field} value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
          </div>
          <div>
            <label htmlFor="pc-emb" className={label}>Embalagem (R$)</label>
            <input id="pc-emb" inputMode="decimal" className={field} value={packaging} onChange={(e) => setPackaging(e.target.value)} placeholder="0,00" />
          </div>
          <div className="col-span-2">
            <label htmlFor="pc-extra" className={label}>Outros custos — frete, taxas, imprevistos (R$)</label>
            <input id="pc-extra" inputMode="decimal" className={field} value={extra} onChange={(e) => setExtra(e.target.value)} placeholder="0,00" />
          </div>
          <div className="col-span-2">
            <label htmlFor="pc-margem" className={label}>Margem de lucro desejada (%)</label>
            <input id="pc-margem" inputMode="numeric" className={field} value={margin} onChange={(e) => setMargin(e.target.value)} />
            <p className="mt-1 text-xs text-marrom/50">Sugestão para começar: 50%. Peças muito artesanais podem usar 60–80%.</p>
          </div>
        </div>
        <p className="mt-3 text-xs">Somamos materiais, mão de obra, embalagem e outros custos. Dividimos esse total por (1 − margem desejada).{result.hasInput && <> Lucro estimado: <strong>{brl(result.profit)}</strong>.</>}</p>
      </details>

      <section className="warm-card p-3" aria-label="Aplicar sugestão">
          <label htmlFor="pc-aplicar" className="mb-1 block text-xs font-bold uppercase tracking-wide text-marrom/60">
            Aplicar preço a um produto seu
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select id="pc-aplicar" className={field} value={applyTo} onChange={(e) => { setApplyTo(e.target.value); setApplied(false); }}>
              <option value="">Selecione o produto…</option>
              {ownProducts.map((p) => <option key={p.id} value={p.id}>{p.name} — {brl(p.price)}</option>)}
            </select>
            <button
              type="button"
              onClick={applyPrice}
              disabled={!applyTo || !result.hasInput}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-terracota px-4 py-2.5 text-sm font-extrabold text-creme transition hover:bg-terracota-escura disabled:cursor-not-allowed disabled:opacity-40"
            >
              {applied ? <Check size={16} aria-hidden="true" /> : <Tag size={16} aria-hidden="true" />}
              {applied ? 'Preço aplicado!' : 'Aplicar preço'}
            </button>
          </div>
          <p className="mt-2 text-xs text-marrom/50">
            O preço atualiza na vitrine e no marketplace na hora.{' '}
            <Link to="/vender/produtos" className="font-bold text-terracota hover:underline">Gerenciar produtos</Link>
          </p>
      </section>
    </div>
  );
}

/* ---------------- Identidade visual (demonstração) ---------------- */

const PALETTES: { name: string; colors: [string, string, string, string] }[] = [
  { name: 'Terracota & Areia', colors: ['#a33d18', '#4b2414', '#fff8ef', '#e99b32'] },
  { name: 'Oliva & Creme', colors: ['#52672d', '#3d4d20', '#fff8ef', '#ebc9a5'] },
  { name: 'Azul índigo & Algodão', colors: ['#1f3a5f', '#14263f', '#f6f1e7', '#d9a441'] },
  { name: 'Vinho & Rosa antigo', colors: ['#6e1f2e', '#4a1420', '#fdf3ef', '#c98a5e'] },
  { name: 'Grafite & Mostarda', colors: ['#3a3a3a', '#222', '#faf7f0', '#d9a441'] },
];

const NAME_PARTS_A = ['Casa', 'Ateliê', 'Estúdio', 'Oficina', 'Cantinho'];
const NAME_PARTS_B = ['da Fibra', 'do Fio', 'da Trama', 'das Mãos', 'do Tear', 'da Raiz', 'da Cor', 'do Ponto'];
const CRAFT_WORDS: Record<string, string[]> = {
  crochê: ['ponto', 'fio', 'agulha'],
  renda: ['bilro', 'linha', 'agulha'],
  cerâmica: ['barro', 'forno', 'torno'],
  couro: ['facão', 'bancada', 'cor', 'guarnição'],
  macramê: ['nó', 'corda', 'base'],
  bordado: ['agulha', 'linha', 'tecido'],
  'moda autoral': ['tecido', 'modelagem', 'costura'],
};

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(seed) % arr.length];
}

function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

interface Suggestion {
  title: string;
  body: string;
  apply?: () => void;
}

// Gera um SVG local a partir da descrição — prévia demonstrativa enquanto não há
// serviço de IA configurado (a chave fica no servidor; no GitHub Pages estático
// é preciso um endpoint separado, ex.: função serverless ou API externa).
function buildLocalLogo(prompt: string, brandName: string): string {
  const p = prompt.toLocaleLowerCase('pt-BR');
  const [primary, secondary, bg, accent] = PALETTES[0].colors;
  const nameMatch = prompt.match(/(?:com o nome|chamado|nome d[ae])\s+([\p{L}][\p{L} .'-]{1,30})/iu);
  const label = (nameMatch?.[1] ?? brandName).trim().replace(/\s+/g, ' ').slice(0, 26);
  const initials = label.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'T';

  const motif = /flor|flower/.test(p)
    ? `<g fill="${primary}"><circle cx="64" cy="46" r="9"/><circle cx="50" cy="58" r="9"/><circle cx="64" cy="70" r="9"/><circle cx="78" cy="58" r="9"/><circle cx="64" cy="58" r="7" fill="${accent}"/></g><path d="M64 76v16" stroke="${secondary}" stroke-width="4" stroke-linecap="round"/>`
    : /novelo|fio|linha|novelo|trama|renda/.test(p)
      ? `<circle cx="64" cy="56" r="22" fill="none" stroke="${primary}" stroke-width="6"/><circle cx="64" cy="56" r="10" fill="none" stroke="${accent}" stroke-width="5"/><path d="M86 56c14 0 14 20 0 20" fill="none" stroke="${secondary}" stroke-width="5" stroke-linecap="round"/>`
      : `<path d="M64 30l26 34H38z" fill="none" stroke="${primary}" stroke-width="6" stroke-linejoin="round"/><circle cx="64" cy="56" r="7" fill="${accent}"/>`;

  const text = label
    ? `<text x="64" y="118" text-anchor="middle" font-family="Georgia, serif" font-size="15" font-weight="bold" fill="${secondary}" letter-spacing="1">${label.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 132"><rect width="128" height="132" rx="16" fill="${bg}"/><circle cx="64" cy="52" r="34" fill="none" stroke="${accent}" stroke-width="2" stroke-dasharray="4 5" opacity=".6"/>${motif}<text x="64" y="52" text-anchor="middle" dominant-baseline="central" font-family="Georgia, serif" font-size="26" font-weight="bold" fill="${primary}">${initials}</text>${text}</svg>`;
}

function IdentityTool() {
  const { getBrandTheme, saveBrandTheme } = useApp();
  const theme = getBrandTheme(SELLER_ID);

  const [brandName, setBrandName] = useState('');
  const [craft, setCraft] = useState('');
  const [story, setStory] = useState('');
  const [audience, setAudience] = useState('');
  const [style, setStyle] = useState('');
  const [values, setValues] = useState('');
  const [colorPref, setColorPref] = useState('terrosas');
  const [result, setResult] = useState<Suggestion[] | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [logoPrompt, setLogoPrompt] = useState('');
  const [logoImage, setLogoImage] = useState('');
  const [logoError, setLogoError] = useState('');
  const [logoSimulated, setLogoSimulated] = useState(false);
  const [generatingLogo, setGeneratingLogo] = useState(false);
  const generateLogo = async () => {
    const prompt = logoPrompt.trim();
    if (!prompt) return;
    setGeneratingLogo(true);
    setLogoError('');
    setLogoSimulated(false);
    setSaved(false);
    const localPreview = () => {
      const svg = buildLocalLogo(prompt, brandName);
      setLogoImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      setLogoSimulated(true);
    };
    try {
      const response = await fetch(LOGO_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = (await response.json().catch(() => null)) as { image?: string; error?: string } | null;
      if (response.ok && typeof data?.image === 'string') {
        setLogoImage(data.image);
      } else {
        setLogoError(data?.error ?? 'O serviço de imagens está indisponível no momento.');
        localPreview();
      }
    } catch {
      setLogoError('Não foi possível falar com o serviço de imagens.');
      localPreview();
    } finally {
      setGeneratingLogo(false);
    }
  };
  const [saved, setSaved] = useState(false);
  const paletteIndex = colorPref === 'oliva' ? 1 : colorPref === 'azul' ? 2 : colorPref === 'vinho' ? 3 : colorPref === 'grafite' ? 4 : 0;
  const selectedPalette = PALETTES[paletteIndex];
  const suggestedFont = style === 'Moderna' ? 'moderna' : 'serifada';
  const suggestedSlogan = result?.find(s => s.title === 'Slogan')?.body ?? 'Feito à mão, feito no Brasil.';

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  };

  const generate = () => {
    const seed = hashStr(`${brandName}|${craft}|${story}`);
    const name = brandName.trim() || `${pick(NAME_PARTS_A, seed)} ${pick(NAME_PARTS_B, seed + 1)}`;
    const craftWords = CRAFT_WORDS[craft.toLowerCase()] ?? ['trama', 'fio', 'ponto'];
    const craftWord = pick(craftWords, seed + 2);
    const palette = selectedPalette;

    const suggestions: Suggestion[] = [
      {
        title: 'Nome da marca',
        body: name,
        apply: () => saveBrandTheme(SELLER_ID, { ...theme, description: theme.description }),
      },
      {
        title: 'Slogan',
        body: pick([
          `Feito à mão, feito para durar.`,
          `Cada ${craftWord} guarda uma história.`,
          `Artesanato que abraça quem usa.`,
          `Do nosso ateliê para a sua casa.`,
          `Tradição que se veste todo dia.`,
        ], seed + 3),
        apply: () => saveBrandTheme(SELLER_ID, { ...theme, slogan: pick([
          `Feito à mão, feito para durar.`,
          `Cada ${craftWord} guarda uma história.`,
          `Artesanato que abraça quem usa.`,
          `Do nosso ateliê para a sua casa.`,
          `Tradição que se veste todo dia.`,
        ], seed + 3) }),
      },
      {
        title: 'Paleta de cores',
        body: palette.name,
        apply: () =>
          saveBrandTheme(SELLER_ID, {
            ...theme,
            primary: palette.colors[0],
            secondary: palette.colors[1],
            background: palette.colors[2],
            accent: palette.colors[3],
          }),
      },
      {
        title: 'Conceito de logotipo',
        body: `Monograma com as iniciais "${name.slice(0, 2).toUpperCase()}" entrelaçadas em linhas que lembram ${craftWord} — estilo ${style || 'artesanal natural'}.`,
      },
      {
        title: 'Biografia da marca',
        body: `${name} nasceu do desejo de valorizar o ${craft || 'artesanato'} feito com as próprias mãos. ${story ? story + ' ' : ''}Cada peça é produzida em pequenos lotes, com atenção a cada detalhe, para pessoas que ${audience || 'valorizam autenticidade e história'} — ${values || 'feito com carinho, respeito e tradição'}.`,
        apply: () =>
          saveBrandTheme(SELLER_ID, {
            ...theme,
            description: `${name} nasceu do desejo de valorizar o ${craft || 'artesanato'} feito com as próprias mãos. Cada peça é produzida em pequenos lotes, com atenção a cada detalhe.`,
          }),
      },
      {
        title: 'Descrição de produto (modelo)',
        body: `Peça de ${craft || 'artesanato'} feita à mão pela equipe da ${name}. Materiais selecionados, produção lenta e única — nenhuma peça é igual à outra. Ideal para quem busca autenticidade.`,
      },
      {
        title: 'Legenda para publicação',
        body: `Nosso ${craft || 'artesanato'} favorito está pronto ✨ Cada detalhe feito à mão com ${values || 'amor e dedicação'}. Salva esse post e marca alguém que ama peças autorais! #artesanato #feitoamao #${(craft || 'artesanato').replace(/\s/g, '')}`,
      },
      {
        title: 'Ideias de conteúdo',
        body: `1) Bastidores: filmar o processo do ${craftWord}.\n2) História da peça: mostrar a inspiração.\n3) Antes/depois: embalagem e acabamento.\n4) Encontro com cliente: mostre a entrega.\n5) Tutorial rápido: um detalhe do seu ofício.`,
      },
    ];
    setResult(suggestions);
  };

  const field =
    'w-full rounded-xl border border-areia-escura/60 bg-white px-3.5 py-2.5 text-sm text-marrom outline-none transition focus:border-terracota focus:ring-2 focus:ring-terracota/20';
  const label = 'mb-1 block text-xs font-bold uppercase tracking-wide text-marrom/60';

  return (
    <>
      <div className="warm-card space-y-3 p-3">
        <div className="flex items-center gap-2 text-sm font-bold"><Sparkles size={23} className="text-terracota" /> Que sensação você quer passar com sua marca?</div>
        <div className="flex flex-wrap gap-1.5">{['Delicada', 'Rústica', 'Colorida', 'Moderna'].map((mood, i) => <button type="button" key={mood} aria-pressed={style === mood} onClick={() => { setStyle(mood); setColorPref(['oliva', 'terrosas', 'vinho', 'grafite'][i]); setSaved(false); }} className={`rounded-full px-3 py-1 text-xs font-bold ${style === mood ? 'bg-terracota text-creme' : 'bg-areia/55'}`}>{mood}</button>)}</div>
        <div className="space-y-2">
          <label htmlFor="logo-prompt" className={label}>Descreva o logo que você quer</label>
          <textarea id="logo-prompt" className={field} rows={3} maxLength={700}
            placeholder="Ex.: Um novelo que forma uma flor, em terracota, com o nome Casa da Nega"
            value={logoPrompt} onChange={event => setLogoPrompt(event.target.value)} />
          <button type="button" className={outlinePill} disabled={generatingLogo || !logoPrompt.trim()}
            onClick={generateLogo}>{generatingLogo ? 'Gerando imagem…' : logoImage ? 'Gerar outra variação' : 'Gerar logo com IA'}</button>
          <p className="text-[11px] text-marrom/55">
            A geração usa o Cloudflare Workers AI pelo servidor local. Se o serviço estiver fora do ar, você verá uma prévia local marcada como tal.
          </p>
          {logoError && <p role="alert" className="text-sm text-terracota">{logoError}</p>}
          {logoImage && (
            <div className="space-y-1.5">
              <img src={logoImage} alt="Prévia do logotipo gerado" className="mx-auto aspect-square w-40 rounded-xl border border-areia bg-white object-contain" />
              <p className={`text-center text-[11px] font-bold uppercase tracking-wide ${logoSimulated ? 'text-marrom/50' : 'text-oliva'}`}>
                {logoSimulated ? 'Prévia local · serviço de IA indisponível' : 'Logo gerado com IA'}
              </p>
            </div>
          )}
        </div>
        <div className="text-center text-sm"><p className="font-bold">Paleta de cores · {selectedPalette.name}</p><div className="my-1 flex justify-center gap-2">{selectedPalette.colors.map(color => <span key={color} title={color} className="size-5 rounded-full border border-marrom/15" style={{ backgroundColor: color }} />)}</div><p><strong>Fonte sugerida:</strong> {suggestedFont === 'moderna' ? 'Quicksand' : 'Fredoka'}</p><p><strong>Slogan sugerido:</strong> {suggestedSlogan}</p></div>
        <button type="button" disabled={!logoImage || generatingLogo} className="cta-tramas disabled:opacity-45" onClick={() => {
          saveBrandTheme(SELLER_ID, { ...theme, logo: logoImage });
          setSaved(true);
        }}>{saved ? 'Logo aplicado à vitrine' : 'Usar este logo na vitrine'}</button>
        {saved && (
          <p role="status" className="text-center text-sm text-oliva">
            Logo aplicado à vitrine.{' '}
            <Link to={`/artesana/${SELLER_ID}`} className="font-bold text-terracota hover:underline">Ver minha vitrine</Link>
          </p>
        )}
      </div>
      <details className="rounded-2xl border border-areia p-3">
        <summary className="cursor-pointer text-sm font-bold">Personalizar sugestões</summary>
    <div className="space-y-3">
      <div className="rounded-2xl border border-areia/70 bg-white/80 p-5 shadow-sm">
        <p className="text-sm font-bold text-marrom">Conte um pouco sobre sua marca</p>
        <p className="mt-0.5 text-xs text-marrom/50">Quanto mais detalhes, melhores as sugestões. Campos vazios são completados pelo assistente.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="id-nome" className={label}>Nome da marca (se já tiver)</label>
            <input id="id-nome" className={field} value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Ex.: Casa da Nega" />
          </div>
          <div>
            <label htmlFor="id-craft" className={label}>Tipo de artesanato</label>
            <select id="id-craft" className={field} value={craft} onChange={(e) => setCraft(e.target.value)}>
              <option value="">Selecione…</option>
              {['Crochê', 'Renda', 'Bordado', 'Cerâmica', 'Couro', 'Macramê', 'Moda autoral', 'Cestaria'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="id-story" className={label}>História da marca</label>
            <textarea id="id-story" rows={2} className={field} value={story} onChange={(e) => setStory(e.target.value)} placeholder="Como tudo começou…" />
          </div>
          <div>
            <label htmlFor="id-publico" className={label}>Público-alvo</label>
            <input id="id-publico" className={field} value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Ex.: mães que valorizam decoração afetiva" />
          </div>
          <div>
            <label htmlFor="id-estilo" className={label}>Estilo desejado</label>
            <input id="id-estilo" className={field} value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Ex.: rústico, minimalista, colorido" />
          </div>
          <div>
            <label htmlFor="id-valores" className={label}>Valores que quer transmitir</label>
            <input id="id-valores" className={field} value={values} onChange={(e) => setValues(e.target.value)} placeholder="Ex.: tradição, sustentabilidade, afeto" />
          </div>
          <div>
            <label htmlFor="id-cores" className={label}>Preferência de cores</label>
            <select id="id-cores" className={field} value={colorPref} onChange={(e) => setColorPref(e.target.value)}>
              <option value="terrosas">Tons terrosos</option>
              <option value="oliva">Verde oliva</option>
              <option value="azul">Azul e algodão</option>
              <option value="vinho">Vinho e rosa</option>
              <option value="grafite">Grafite e mostarda</option>
            </select>
          </div>
        </div>
        <button
          type="button"
          onClick={generate}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-terracota px-5 py-3 text-sm font-extrabold text-creme transition hover:bg-terracota-escura"
        >
          <Wand2 size={17} aria-hidden="true" />
          Gerar sugestões
        </button>
      </div>

      {result && (
        <div className="space-y-3" aria-live="polite">
          <p className="rounded-xl bg-laranja/15 px-4 py-2.5 text-xs font-bold text-terracota">
            Modo demonstrativo: estas sugestões são geradas localmente por regras do Tramas, sem inteligência artificial externa.
            Revise, edite e aplique o que fizer sentido para a sua marca.
          </p>
          {result.map((s) => (
            <article key={s.title} className="rounded-2xl border border-areia/70 bg-white/80 p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h4 className="flex items-center gap-2 font-display text-base font-semibold text-marrom">
                  <Sparkles size={15} className="text-laranja" aria-hidden="true" />
                  {s.title}
                </h4>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => copy(s.title, s.body)}
                    className="inline-flex items-center gap-1 rounded-lg border border-areia-escura/50 px-2.5 py-1 text-xs font-bold text-marrom/70 transition hover:border-terracota hover:text-terracota"
                  >
                    {copied === s.title ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
                    {copied === s.title ? 'Copiado' : 'Copiar'}
                  </button>
                  {s.apply && (
                    <button
                      type="button"
                      onClick={s.apply}
                      className="inline-flex items-center gap-1 rounded-lg bg-oliva/15 px-2.5 py-1 text-xs font-extrabold text-oliva transition hover:bg-oliva/25"
                    >
                      <Palette size={12} aria-hidden="true" />
                      Aplicar à vitrine
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-marrom/75">{s.body}</p>
            </article>
          ))}
          <p className="text-center text-xs text-marrom/50">
            Aplicou uma sugestão? Ela já aparece na sua página pública.{' '}
            <Link to="/perfil-marca" className="font-bold text-terracota hover:underline">Abrir editor da vitrine</Link>
          </p>
        </div>
      )}

      <section className="rounded-2xl border border-areia/70 bg-white/80 p-5 text-sm text-marrom/70 shadow-sm">
        <h4 className="flex items-center gap-2 font-display text-base font-semibold text-marrom">
          <Percent size={16} className="text-terracota" aria-hidden="true" />
          Sobre a integração futura
        </h4>
        <p className="mt-1.5 leading-relaxed">
          Quando uma API de IA for configurada, este assistente poderá gerar sugestões personalizadas em linguagem natural.
          Até lá, a precificação é calculada de verdade (fórmula local) e a identidade usa sugestões demonstrativas —
          nada aqui é apresentado como resultado de IA.
        </p>
      </section>
        </div>
      </details>
    </>
  );
}

/* ---------------- Página ---------------- */

const ASSISTANT_TOPICS = [
  { question: 'Qual é o preço ideal da minha peça?', match: /preço ideal|precifica/i, answer: 'Comece pelo custo total: materiais, horas de trabalho, embalagem e taxas. Depois escolha uma margem e use a ferramenta Precificação justa para calcular e comparar.' },
  { question: 'Como calcular materiais e produção?', match: /materia|cust|produção.*calcul/i, answer: 'Calcule apenas a quantidade usada de cada material, inclua perdas e some o tempo de produção multiplicado pelo valor da sua hora. Embalagem e acabamento também entram.' },
  { question: 'Como estimar minha margem de lucro?', match: /margem|lucro/i, answer: 'A margem é a proporção do preço que sobra depois dos custos: (preço − custo) ÷ preço. Se o custo for R$ 60 e o preço R$ 100, a margem é 40%.' },
  { question: 'Que preço de venda posso testar?', match: /preço|valor de venda/i, answer: 'Teste dois preços acima do custo: um para a peça padrão e outro que inclua personalização. Compare vendas e tempo de produção antes de manter a diferença.' },
  { question: 'Crie uma legenda para meu post', match: /legenda/i, answer: 'Ideia de legenda: “Feita ponto a ponto, esta peça leva um pedaço da história do meu ateliê. Qual cor você gostaria de ver na próxima?” Troque “ponto a ponto” pelo nome da sua técnica.' },
  { question: 'Sugira hashtags para artesanato', match: /hashtag|#artesanato/i, answer: 'Experimente #feitoamao #artesanatobrasileiro #bastidoresdoatelie. Acrescente a técnica e a região, como #rendadebilro e #artesanatoemolinda, quando fizerem sentido.' },
  { question: 'Como criar minha identidade visual?', match: /identidade|paleta|logo|marca/i, answer: 'Escolha três palavras para a sensação que a marca deve transmitir. Use-as para montar uma paleta curta, uma tipografia e um símbolo ligados ao seu ofício. Veja ideias em Identidade da marca.' },
  { question: 'Como divulgar minhas peças?', match: /divulg|alcance|promo/i, answer: 'Alterne uma foto da peça pronta, um vídeo dos bastidores e um relato de cliente. Em cada publicação, diga como saber mais ou encomendar.' },
  { question: 'Como fazer o planejamento financeiro?', match: /financeir|fluxo de caixa|orçamento/i, answer: 'Liste as entradas previstas e os custos fixos do mês. Reserve parte para materiais e imprevistos e acompanhe o saldo semanalmente. Separe o dinheiro pessoal do caixa do ateliê.' },
  { question: 'Como organizar vendas e empreender?', match: /venda|empreend|negócio/i, answer: 'Registre pedidos, custos e recebimentos separadamente. Comece com poucas peças, acompanhe quais vendem melhor e revise preço e prazo no fim de cada mês.' },
  { question: 'Como organizar minha produção?', match: /produ|organiz|estoque|prazo/i, answer: 'Separe encomendas por prazo e agrupe tarefas parecidas. Reserve um tempo para acabamento e imprevistos e confira o estoque antes de prometer a entrega.' },
] as const;

interface AssistantTurn { question: string; answer: string }
interface AssistantThread { id: string; turns: AssistantTurn[] }

function AssistantChat({ credits, spend }: { credits: number; spend: () => void }) {
  const { currentUser } = useApp();
  return <AssistantHistory key={currentUser?.id ?? 'visitante'} account={currentUser?.id ?? 'visitante'} credits={credits} spend={spend} />;
}

function AssistantHistory({ account, credits, spend }: { account: string; credits: number; spend: () => void }) {
  const [threads, setThreads] = useLocalSetting<AssistantThread[]>(`tramas-assistant-chat-${account}`, []);
  const [threadId, setThreadId] = useState<string>();
  const [text, setText] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const active = threads.find(thread => thread.id === threadId);

  function ask(value: string, answer?: string) {
    const question = value.trim();
    if (!question || credits < 1) return;
    spend();
    const response = answer ?? ASSISTANT_TOPICS.find(topic => topic.match.test(question))?.answer
      ?? 'Não tenho uma resposta demonstrativa para essa pergunta. Escolha um dos tópicos abaixo, como preços, divulgação ou organização da produção.';
    const id = threadId ?? crypto.randomUUID();
    setThreadId(id);
    setThreads(previous => {
      const seen = previous.find(thread => thread.id === id);
      return [{ id, turns: [...(seen?.turns ?? []), { question, answer: response }] }, ...previous.filter(thread => thread.id !== id)];
    });
    setText('');
  }

  return <div className="space-y-4">
    <section className="warm-card space-y-3 p-3">
      <div className="flex items-center gap-3">
        <NeedleMascot className="w-20 shrink-0" />
        <div><h2 className="font-display text-lg leading-tight">Como posso ajudar?</h2><p className="mt-1 text-xs text-marrom/75">Dicas para seu ateliê · respostas de demonstração, sem IA externa.</p></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={outlinePill} onClick={() => setShowHistory(!showHistory)} aria-expanded={showHistory}><History size={15} /> Histórico</button>
        <button type="button" className={outlinePill} onClick={() => { setThreadId(undefined); setText(''); setShowHistory(false); }}>Nova conversa</button>
      </div>
      {showHistory && <section aria-label="Histórico de conversas" className="space-y-1.5 border-t border-areia pt-2">
        <h3 className="font-display">Conversas anteriores</h3>
        {threads.length === 0 ? <p className="text-xs text-marrom/75">Nenhuma conversa anterior.</p> : <ul className="max-h-44 space-y-1.5 overflow-y-auto">
          {threads.map(thread => <li key={thread.id}><button type="button" aria-current={thread.id === threadId ? 'true' : undefined} className="block w-full truncate rounded-xl bg-bege px-3 py-2 text-left text-xs font-bold" onClick={() => { setThreadId(thread.id); setShowHistory(false); }}>{thread.turns[0].question}</button></li>)}
        </ul>}
      </section>}
      {active && <div role="log" aria-label="Conversa com o assistente" className="max-h-80 space-y-2 overflow-y-auto">
        {active.turns.map(({ question, answer }, i) => <div key={i} className="space-y-2 text-sm">
          <p className="ml-auto w-fit max-w-[90%] rounded-2xl bg-terracota px-3 py-2 text-creme [overflow-wrap:anywhere]">{question}</p>
          <p className="mr-auto w-fit max-w-[95%] rounded-2xl bg-bege px-3 py-2">{answer}</p>
        </div>)}
      </div>}
      <p className="text-xs">{credits < 1 ? 'Sem créditos demonstrativos para novas perguntas. Você ainda pode consultar o histórico.' : 'Cada resposta usa 1 crédito de demonstração, sem cobrança.'}</p>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); ask(text); }}>
        <input className={mobileField} aria-label="Pergunte ao assistente" placeholder="Escreva sua pergunta…" value={text} onChange={e => setText(e.target.value)} maxLength={300} />
        <button type="submit" aria-label="Enviar pergunta" disabled={!text.trim() || credits < 1} className="grid size-10 shrink-0 place-items-center rounded-full bg-terracota text-creme disabled:opacity-50"><Send size={17} /></button>
      </form>
    </section>
    <section aria-label="Perguntas sugeridas" className="space-y-2">
      <h2 className="font-display text-lg">Experimente perguntar</h2>
      <div className="flex flex-wrap gap-1.5">
        {ASSISTANT_TOPICS.map(topic => <button key={topic.question} type="button" disabled={credits < 1} className="rounded-full border border-areia bg-creme px-2.5 py-1.5 text-xs font-bold text-terracota disabled:opacity-50" onClick={() => ask(topic.question, topic.answer)}>{topic.question}</button>)}
      </div>
    </section>
  </div>;
}

export default function Assistant() {
  const { pathname } = useLocation();
  const identity = pathname.endsWith('/identidade');
  const pricing = pathname.endsWith('/precificacao');
  const { mode } = useApp();
  const artisan = mode === 'produtora';
  const showChat = artisan && !identity && !pricing;
  const [credits, setCredits] = useLocalSetting('tramas-assistant-credits', 12);

  return (
    <div className="space-y-5">
      <ScreenHeading title={identity ? 'Identidade da marca' : pricing ? 'Precificação justa' : 'Assistente de IA'} back={identity || pricing ? '/assistente' : '/vender'} />
      <div className="flex justify-end"><Link to="/planos" className="rounded-full bg-laranja/20 px-2 py-1 text-xs font-bold text-terracota">✦ {credits} créditos</Link></div>
      <nav className="flex flex-wrap justify-center gap-2" aria-label="Ferramentas do assistente">
        {[
          ...(artisan ? [{ to: '/assistente', label: 'Chat', Icon: MessageCircle }] : []),
          { to: artisan || pricing ? '/assistente/precificacao' : '/assistente', label: 'Precificação justa', Icon: Percent },
          { to: '/assistente/identidade', label: 'Identidade da marca', Icon: Palette },
        ].map(({ to, label, Icon }) => (
          <NavLink
            key={label}
            to={to}
            end
            className={({ isActive }) => `inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-xs font-extrabold transition ${isActive ? 'bg-terracota text-creme' : 'bg-white/80 text-marrom/70 hover:bg-bege'}`}
          >
            <Icon size={16} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      {identity ? <>
        <IdentityTool />
        <Link to="/perfil-marca" className={outlinePill}>Personalizar minha vitrine</Link>
      </> : showChat ? <AssistantChat credits={credits} spend={() => setCredits(n => Math.max(0, n - 1))} /> : <PricingTool />}

      {!showChat && <p className="text-center text-[11px] text-marrom/75">Sugestões locais, sem IA externa.</p>}
      <StitchDivider />
      <SectionHeader title="Dica da semana" subtitle="Como a Dona Nega precifica" />
      <p className="mx-auto max-w-2xl text-center text-sm leading-relaxed text-marrom/70">
        Some o custo dos fios e do tingimento, conte as horas reais — incluindo desfazer e recomeçar —,
        some a embalagem e uma margem de pelo menos 50%. Peça justa valoriza o seu trabalho e o ofício inteiro.
      </p>
    </div>
  );
}
