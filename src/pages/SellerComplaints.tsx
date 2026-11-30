import { useState } from 'react';
import { Link } from 'react-router-dom';
import { mobileField, outlinePill } from '../components/MobileBits';
import { CLAIM_REPLIES_KEY, readClaim, type ClaimReply } from '../store/complaints';
import { SELLER_ID, useApp } from '../store/AppContext';
import { useLocalSetting } from '../store/useLocalSetting';

const examples = [
  { id: 'demo-claim-1', buyer: 'Luciana Prado', selection: 'Não recebi', details: 'A entrega estava prevista para ontem. Poderia conferir o envio?', demo: true, to: undefined },
  { id: 'demo-claim-2', buyer: 'Rita Lopes', selection: 'Diferente do combinado', details: 'A cor do acabamento parece diferente da foto.', demo: true, to: undefined },
];

export default function SellerComplaints() {
  const { orders, commissions } = useApp();
  const [replies, setReplies] = useLocalSetting<Record<string, ClaimReply>>(CLAIM_REPLIES_KEY, {});
  const [notice, setNotice] = useState('');
  const purchases = [
    ...orders.map(order => ({ ...order, to: `/vender/pedidos?pedido=${order.id}` })),
    ...commissions.map(order => ({ ...order, to: '/vender/encomendas' })),
  ];
  const claims = purchases.flatMap(purchase => {
    const details = purchase.artisanId === SELLER_ID ? readClaim(purchase.id) : null;
    return details ? [{ ...details, id: purchase.id, buyer: purchase.buyerName, to: purchase.to, demo: false }] : [];
  });
  return (
    <section className="space-y-3" aria-label="Reclamações">
      <p className="text-sm">Respostas e resoluções ficam neste navegador e não são enviadas aos clientes.</p>
      {!claims.length && <p className="text-xs text-marrom/70">Nenhuma reclamação registrada para sua loja. Veja os exemplos abaixo.</p>}
      {notice && <p role="status" className="rounded-xl bg-oliva/15 p-2 text-sm">{notice}</p>}
      {[...claims, ...examples].map(claim => {
        const reply = replies[claim.id];
        return <article key={claim.id} className="warm-card space-y-2 p-3">
          <div className="flex flex-wrap justify-between gap-1 text-xs"><strong>{claim.buyer}{claim.demo ? ' · Exemplo' : ` · ${claim.id}`}</strong><span>{reply?.resolved ? 'Resolvida localmente' : 'Em aberto'}</span></div>
          <h2 className="font-display text-lg">{claim.selection}</h2>
          {claim.details && <p className="break-words text-sm">{claim.details}</p>}
          {claim.to && <Link to={claim.to} className={outlinePill}>Ver pedido</Link>}
          {reply?.response && <p className="rounded-xl bg-bege p-2 text-sm"><strong>Resposta local:</strong> {reply.response}</p>}
          {!reply?.resolved && <>
            <form className="space-y-2" onSubmit={event => {
              event.preventDefault();
              const response = String(new FormData(event.currentTarget).get('response') ?? '').trim();
              if (!response) { setNotice('Escreva uma resposta antes de salvar.'); return; }
              setReplies(previous => ({ ...previous, [claim.id]: { ...previous[claim.id], response } }));
              event.currentTarget.reset();
              setNotice('Resposta salva neste navegador; nada foi enviado.');
            }}>
              <label className="block text-sm font-bold">Responder<textarea name="response" className={mobileField} rows={2} maxLength={500} required /></label>
              <button className={outlinePill} type="submit">Salvar resposta</button>
            </form>
            <button className={outlinePill} type="button" onClick={() => {
              setReplies(previous => ({ ...previous, [claim.id]: { ...previous[claim.id], resolved: true } }));
              setNotice('Marcada como resolvida neste navegador. Nenhum pagamento foi alterado.');
            }}>Marcar como resolvida</button>
          </>}
        </article>;
      })}
    </section>
  );
}
