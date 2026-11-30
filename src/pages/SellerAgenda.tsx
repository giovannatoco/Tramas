import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ScreenHeading, mobileField, outlinePill } from '../components/MobileBits';
import { FAIR_PARTICIPATION_KEY, NEARBY_FAIR_KM, localDateKey, nextFairDate } from '../data/fairDiscovery';
import { SELLER_ID, useApp } from '../store/AppContext';
import { useLocalSetting } from '../store/useLocalSetting';

type Entry = { id: string; title: string; kind: string; date?: string; to?: string; detail?: string; reminder?: boolean };
type Reminder = { id: string; title: string; date: string };
const monthName = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const dateLabel = (date: string) => date.split('-').reverse().join('/');

export default function SellerAgenda() {
  const { orders, commissions, fairs } = useApp();
  const [confirmed] = useLocalSetting<string[]>(FAIR_PARTICIPATION_KEY, []);
  const [reminders, setReminders] = useLocalSetting<Reminder[]>('tramas-agenda-reminders', []);
  const [notice, setNotice] = useState('');
  const [view, setView] = useState<'calendar' | 'list'>('calendar');
  const [today] = useState(() => new Date());
  const todayKey = localDateKey(today);
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState('');
  const soon = localDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7));
  const entries: Entry[] = [
    ...orders.filter(order => order.artisanId === SELLER_ID && !['entregue', 'recusado'].includes(order.status)).map(order => ({
      id: order.id, title: order.items[0]?.name ?? order.id, kind: order.status === 'enviado' ? 'Entrega' : 'Prazo de produção',
      date: order.dueDate, to: `/vender/pedidos?pedido=${order.id}`, detail: order.buyerName,
    })),
    ...commissions.filter(entry => entry.artisanId === SELLER_ID && !['concluida', 'cancelada'].includes(entry.status)).map(entry => ({
      id: entry.id, title: entry.productName ?? 'Encomenda personalizada', kind: 'Encomenda', date: entry.proposedDeadline ?? entry.deadline,
      to: '/vender/encomendas', detail: entry.buyerName,
    })),
    ...fairs.filter(fair => confirmed.includes(fair.id) || fair.distanceKm <= NEARBY_FAIR_KM).flatMap(fair => {
      const date = nextFairDate(fair, today);
      const isConfirmed = confirmed.includes(fair.id);
      return date && date < todayKey && !isConfirmed ? [] : [{ id: fair.id, title: fair.name, kind: 'Feira e evento', date,
        to: `/feiras/${fair.id}`, detail: `${isConfirmed ? 'Participação local confirmada · ' : ''}${fair.city}/${fair.state} · ${fair.date}` }];
    }),
    ...reminders.map(reminder => ({ ...reminder, kind: 'Lembrete', reminder: true })),
  ].sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'));
  const displayed = view === 'calendar' ? selected ? entries.filter(entry => entry.date === selected) :
    entries.filter(entry => entry.date?.startsWith(localDateKey(month).slice(0, 7))) : entries;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  function shiftMonth(amount: number) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + amount, 1));
    setSelected('');
  }
  return <div className="space-y-3">
    <ScreenHeading title="Agenda da artesã" back="/vender" />
    <p className="text-sm">Acompanhe produção, entregas e eventos. Prazos e lembretes são locais.</p>
    <div className="flex gap-2" role="group" aria-label="Visualização da agenda">
      {([['calendar', 'Calendário'], ['list', 'Lista']] as const).map(([value, label]) => <button key={value} type="button" aria-pressed={view === value} className={`${outlinePill} flex-1 aria-pressed:bg-terracota aria-pressed:text-creme`} onClick={() => setView(value)}>{label}</button>)}
    </div>
    {view === 'calendar' && <section className="warm-card space-y-2 p-3" aria-label="Calendário mensal">
      <div className="flex items-center justify-between gap-2">
        <button type="button" className={outlinePill} aria-label="Mês anterior" onClick={() => shiftMonth(-1)}><ChevronLeft size={16} /></button>
        <h2 className="font-display text-lg capitalize" aria-live="polite">{monthName.format(month)}</h2>
        <button type="button" className={outlinePill} aria-label="Próximo mês" onClick={() => shiftMonth(1)}><ChevronRight size={16} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => <span className="font-bold" key={day}>{day}</span>)}
        {Array.from({ length: month.getDay() }, (_, i) => <span key={`empty-${i}`} aria-hidden="true" />)}
        {Array.from({ length: days }, (_, i) => {
          const day = localDateKey(new Date(month.getFullYear(), month.getMonth(), i + 1));
          const count = entries.filter(entry => entry.date === day).length;
          return <button key={day} type="button" aria-pressed={selected === day} aria-current={day === todayKey ? 'date' : undefined}
            aria-label={`${dateLabel(day)}: ${count} compromisso(s)`} onClick={() => setSelected(previous => previous === day ? '' : day)}
            className={`relative min-h-9 rounded-lg border text-xs font-bold ${selected === day ? 'border-terracota bg-terracota text-creme' : day === todayKey ? 'border-terracota' : 'border-transparent bg-bege'}`}>
            {i + 1}{count > 0 && <span className="absolute inset-x-0 bottom-1 mx-auto size-1 rounded-full bg-current" aria-hidden="true" />}
          </button>;
        })}
      </div>
    </section>}
    <section className="warm-card space-y-2 p-3">
      <h2 className="font-display text-lg">{selected && view === 'calendar' ? `Compromissos de ${dateLabel(selected)}` : view === 'list' ? 'Lista de compromissos' : 'Compromissos do mês'}</h2>
      {displayed.length ? <ul className="divide-y divide-areia">{displayed.map(entry => <li key={entry.id} className="flex items-center justify-between gap-2 py-2 text-sm">
        <div className="min-w-0">
          <p className="text-xs font-bold text-terracota">{entry.kind} · {entry.date ? dateLabel(entry.date) : 'Data a combinar'}</p>
          {entry.to ? <Link to={entry.to} className="font-bold underline-offset-2 hover:underline">{entry.title}</Link> : <strong className="break-words">{entry.title}</strong>}
          {entry.detail && <p className="text-xs">{entry.detail}</p>}
          {entry.date && entry.date <= soon && !entry.reminder && ['Encomenda', 'Prazo de produção', 'Entrega'].includes(entry.kind) && <p className="text-xs font-bold">{entry.date < todayKey ? 'Prazo vencido' : 'Prazo próximo'}</p>}
        </div>
        {entry.reminder && <button type="button" className={outlinePill} onClick={() => { setReminders(previous => previous.filter(reminder => reminder.id !== entry.id)); setNotice('Lembrete removido.'); }}>Remover</button>}
      </li>)}</ul> : <p className="text-sm">Nenhum compromisso nesta seleção. Use a lista para ver itens sem data.</p>}
    </section>
    <form className="warm-card space-y-2 p-3" onSubmit={event => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const title = String(data.get('title') ?? '').trim();
      const date = String(data.get('date') ?? '');
      if (!title || !date) { setNotice('Informe o lembrete e a data.'); return; }
      setReminders(previous => [...previous, { id: crypto.randomUUID(), title, date }]);
      event.currentTarget.reset();
      setNotice('Lembrete salvo neste navegador.');
    }}>
      <h2 className="font-display text-lg">Adicionar lembrete</h2>
      <label className="block text-sm font-bold">Lembrete<input name="title" required maxLength={100} className={mobileField} /></label>
      <label className="block text-sm font-bold">Data do lembrete<input type="date" name="date" required className={mobileField} /></label>
      <button type="submit" className="cta-tramas">Salvar lembrete</button>
      {notice && <p role="status" className="text-sm">{notice}</p>}
    </form>
  </div>;
}
