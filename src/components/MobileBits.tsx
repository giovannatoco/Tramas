import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { BotanicalSprig } from './Ornament';

export function ScreenHeading({ title, back, action }: { title: string; back?: string; action?: ReactNode }) {
  return (
    <header className="grid min-h-9 grid-cols-[2rem_minmax(0,1fr)_2rem] items-center gap-1">
      {back ? <Link to={back} aria-label="Voltar" className="grid size-8 place-items-center rounded-full hover:bg-bege"><ArrowLeft size={18} /></Link> : <span />}
      <h1 className="text-center font-display text-[23px] font-bold leading-tight">{title}</h1>
      {action}
    </header>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return <div className="flex items-center gap-2 rounded-xl bg-oliva/15 p-3 text-sm font-bold leading-tight text-oliva"><ShieldCheck size={20} className="shrink-0" aria-hidden="true" />{children}</div>;
}

export function SprigFooter() {
  return <div aria-hidden="true" className="relative h-14 overflow-hidden"><BotanicalSprig className="absolute -bottom-14 left-0 w-23 -rotate-12 opacity-75" /><BotanicalSprig className="absolute -bottom-14 right-0 w-23 rotate-12 opacity-75" /></div>;
}

export const mobileField = 'block w-full min-w-0 rounded-xl border border-areia bg-creme px-3 py-2.5 text-sm';
export const outlinePill = 'inline-flex items-center justify-center gap-1 rounded-full border border-terracota/60 px-4 py-2 text-sm font-bold text-terracota hover:bg-terracota/10';
