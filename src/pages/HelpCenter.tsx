import { useState } from 'react';
import { BookOpen, CircleHelp, MessageCircle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ScreenHeading, mobileField, outlinePill } from '../components/MobileBits';

const questions = [
  { title: 'Como acompanho uma encomenda?', answer: 'Abra Minhas encomendas no Perfil, selecione a encomenda e veja a etapa, as mensagens e o código de rastreamento quando disponível.', to: '/encomendas', label: 'Minhas encomendas' },
  { title: 'O que fazer se a peça não chegou?', answer: 'Em Meus pedidos, abra o acompanhamento, converse pelo Tramas ou escolha Abrir reclamação. Nesta versão, a reclamação fica no navegador.', to: '/pedidos', label: 'Meus pedidos' },
  { title: 'Como faço para divulgar minhas peças?', answer: 'Alterne para o modo artesã. No topo, toque em Publicar para mostrar o processo ou vincular uma peça à publicação.', to: '/perfil', label: 'Abrir Perfil' },
  { title: 'Como altero a aparência do app?', answer: 'Em Acessibilidade, escolha texto maior, modo escuro, alto contraste ou modo simplificado.', to: '/configuracoes', label: 'Abrir Acessibilidade' },
];

export default function HelpCenter() {
  const [status, setStatus] = useState('');
  return <div className="space-y-3">
    <ScreenHeading title="Central de Ajuda" back="/perfil" />
    <p className="text-sm">Encontre orientações para comprar, vender e acompanhar suas peças no Tramas.</p>
    <section className="warm-card space-y-2 p-3">
      <h2 className="flex items-center gap-2 font-display text-lg"><BookOpen size={17} /> Tutoriais</h2>
      <h3 className="font-bold">Vamos te ajudar a vender sua primeira peça</h3>
      <ol className="list-decimal space-y-1 pl-5 text-sm">
        <li>Abra o Perfil e alterne para o modo artesã.</li>
        <li>Prepare a história da sua marca.</li>
        <li>Cadastre uma peça com foto, preço e prazo.</li>
      </ol>
      <Link to="/vender/boas-vindas" className="cta-tramas">Começar tutorial</Link>
    </section>
    <section className="warm-card space-y-2 p-3">
      <h2 className="flex items-center gap-2 font-display text-lg"><CircleHelp size={17} /> Perguntas frequentes</h2>
      {questions.map(item => <details className="rounded-xl bg-bege p-2 text-sm" key={item.title}>
        <summary className="cursor-pointer font-bold">{item.title}</summary>
        <p className="my-2">{item.answer}</p>
        <Link to={item.to} className={outlinePill}>{item.label}</Link>
      </details>)}
    </section>
    <section className="warm-card space-y-2 p-3">
      <h2 className="flex items-center gap-2 font-display text-lg"><ShieldCheck size={17} /> Segurança e pagamentos</h2>
      <p className="text-sm">Mantenha a negociação dentro do Tramas e não compartilhe senhas ou dados bancários. Pagamentos protegidos e saques ainda não estão integrados; esta versão não movimenta dinheiro.</p>
    </section>
    <section className="warm-card space-y-2 p-3">
      <h2 className="font-display text-lg">Orientações para vender</h2>
      <p className="text-sm">Informe preço, materiais, estoque e prazo antes de publicar. Se aceitar encomendas personalizadas, combine as opções e o acabamento pelo chat.</p>
      <Link to="/assistente/precificacao" className={outlinePill}>Calcular o preço de uma peça</Link>
    </section>
    <section className="warm-card space-y-2 p-3">
      <h2 className="font-display text-lg">Dúvidas sobre encomendas</h2>
      <p className="text-sm">Antes de aprovar uma proposta, confirme materiais, medidas, prazo e preço. Você pode acompanhar o andamento e conversar no próprio pedido.</p>
      <Link to="/encomendas" className={outlinePill}>Consultar minhas encomendas</Link>
    </section>
    <form className="warm-card space-y-2 p-3" onSubmit={event => {
      event.preventDefault();
      const message = String(new FormData(event.currentTarget).get('message') ?? '').trim();
      if (!message) { setStatus('Escreva sua dúvida antes de continuar.'); return; }
      setStatus('Suporte ainda não integrado. Sua mensagem não foi enviada.');
    }}>
      <h2 className="flex items-center gap-2 font-display text-lg"><MessageCircle size={17} /> Suporte</h2>
      <p className="text-sm">Não inclua senhas, dados bancários ou documentos.</p>
      <label className="block text-sm font-bold">E-mail para contato<input name="email" type="email" autoComplete="email" required className={mobileField} /></label>
      <label className="block text-sm font-bold">Como podemos ajudar?<textarea name="message" required maxLength={500} rows={3} className={mobileField} /></label>
      <button type="submit" className="cta-tramas">Consultar suporte</button>
      {status && <p role="status" className="text-sm">{status}</p>}
    </form>
  </div>;
}
