import { Star } from 'lucide-react';
import { ScreenHeading } from '../components/MobileBits';

const reviews = [
  { name: 'Marina Alves', score: 5, date: '08/11/2026', comment: 'A colcha ficou linda. Dá para ver o cuidado em cada ponto!' },
  { name: 'Carla Mendes', score: 5, date: '03/11/2026', comment: 'Adorei a textura e as cores. Recomendo a Casa da Nega.' },
  { name: 'João Pedro', score: 4, date: '27/10/2026', comment: 'Peça muito bem-feita. Gostaria de ter recebido uma atualização no meio da produção.' },
  { name: 'Ana Souza', score: 5, date: '22/10/2026', comment: 'A embalagem chegou impecável. Vou comprar de novo.' },
] as const;
const distribution = [[5, 194], [4, 6], [3, 3], [2, 1], [1, 1]] as const;
const count = distribution.reduce((sum, [, n]) => sum + n, 0);
const average = distribution.reduce((sum, [score, n]) => sum + score * n, 0) / count;

export default function SellerReviews() {
  return <div className="space-y-4">
    <ScreenHeading title="Avaliações" back="/vender" />
    <section aria-label="Resumo das avaliações" className="warm-card space-y-3 p-4">
      <p className="flex items-center gap-2"><Star size={23} className="text-terracota" aria-hidden="true" /><strong className="font-display text-3xl">{average.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</strong><span className="text-sm">{count} avaliações · demonstração</span></p>
      <ol className="space-y-2">{distribution.map(([score, n]) => <li key={score} className="grid grid-cols-[2rem_1fr_2rem] items-center gap-2 text-right text-sm" aria-label={`${score} de 5: ${n} avaliações`}>
        <span>{score}★</span><span aria-hidden="true" className="h-2 rounded-full bg-bege"><span className="block h-full rounded-full bg-terracota" style={{ width: `${n / count * 100}%` }} /></span><span>{n}</span>
      </li>)}</ol>
    </section>
    <section aria-labelledby="reviews-recents" className="space-y-2">
      <h2 id="reviews-recents" className="font-display text-xl">Comentários recentes</h2>
      <ul className="space-y-2">{reviews.map(review => <li key={review.name} className="warm-card space-y-1 p-3"><p className="flex flex-wrap justify-between gap-1 font-bold">{review.name}<span className="text-xs text-terracota" aria-label={`Nota ${review.score} de 5`}>{'★'.repeat(review.score)}</span></p><p className="text-xs">{review.date}</p><p className="text-sm">{review.comment}</p></li>)}</ul>
    </section>
  </div>;
}
