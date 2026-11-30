import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from '../components/Logo';
import { BotanicalSprig, FloralCorner } from '../components/Ornament';
import { useApp } from '../store/AppContext';

export default function Welcome() {
  const { currentUser, enterDemo, canUseArtisanMode, switchMode } = useApp();
  const [showGoogleNote, setShowGoogleNote] = useState(false);

  return (
    <main className="welcome-screen relative isolate flex min-h-full flex-col overflow-hidden">
      <FloralCorner className="-left-11 -top-9 scale-150" />
      <BotanicalSprig className="absolute -right-5 top-2 w-24 -rotate-34 opacity-85" />
      <BotanicalSprig className="absolute -bottom-4 -left-4 w-32 -rotate-14" />
      <BotanicalSprig className="absolute -bottom-4 -right-2 w-24 rotate-12" />

      <div className="relative z-10 mx-auto flex w-full flex-1 flex-col items-center justify-center px-6 pb-20 pt-8 text-center">
        <Logo size="lg" />
        <div className="mt-4 h-2 w-23 rounded-[50%] border-t-2 border-terracota/70" aria-hidden="true" />

        <section className="mt-5 w-full" aria-labelledby="escolha-titulo">
          <h1 id="escolha-titulo" className="mx-auto max-w-60 font-display text-[25px] font-semibold leading-tight">
            Como você quer<br /> usar o Tramas?
          </h1>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              to="/inicio"
              onClick={() => currentUser ? switchMode('comprador') : enterDemo('comprador')}
              className="warm-card flex flex-col items-center justify-center gap-2 p-3 transition hover:border-terracota"
            >
              <ChoiceIllustration />
              <span className="flex min-h-10 items-center text-[15px] font-extrabold leading-tight">Quero comprar</span>
            </Link>

            <Link
              to={currentUser && !canUseArtisanMode ? '/perfil' : '/vender'}
              onClick={() => currentUser ? switchMode('produtora') : enterDemo('produtora')}
              className="warm-card flex flex-col items-center justify-center gap-2 p-3 transition hover:border-oliva"
            >
              <ChoiceIllustration seller />
              <span className="flex min-h-10 items-center text-[15px] font-extrabold leading-tight">Quero vender minha arte</span>
            </Link>
          </div>
        </section>

        <div className="mt-6 flex w-full flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setShowGoogleNote((v) => !v)}
            aria-expanded={showGoogleNote}
            className="inline-flex items-center justify-center gap-2.5 rounded-full border border-areia bg-creme px-6 py-3 text-sm font-bold shadow-sm transition hover:bg-white"
          >
            <GoogleIcon />
            Entrar com Google
          </button>
          {showGoogleNote && (
            <p role="status" className="rounded-xl bg-bege px-4 py-2.5 text-xs font-semibold text-marrom/70">
              Demonstração: a autenticação com Google será integrada em uma próxima etapa.
            </p>
          )}
          <Link to="/cadastro" className="cta-tramas">Criar conta</Link>
          <Link to="/entrar" className="self-center px-4 py-2 text-sm font-extrabold text-terracota underline underline-offset-3">
            Já tem conta? Entrar
          </Link>
        </div>
      </div>
    </main>
  );
}

function ChoiceIllustration({ seller = false }: { seller?: boolean }) {
  return (
    <svg viewBox="0 0 90 86" className="size-[76px]" aria-hidden="true">
      <ellipse cx="45" cy="45" rx="35" ry="32" fill="#f7d8ac" opacity=".7" />
      {seller ? (
        <>
          <path d="M50 27C19 7 16 38 36 47c18 8 29-8 36 2 7 10-18 10-17 19 1 7 12 4 20 9" fill="none" stroke="#a14021" strokeWidth="2" strokeLinecap="round" />
          <path d="M26 73 54 17c6-11 16-8 9 4L26 73Z" fill="#cec8b9" stroke="#4b4d40" strokeWidth="1.7" />
          <path d="m55 22 5-8" stroke="#4b4d40" strokeWidth="2" strokeLinecap="round" />
          <path d="M19 71C9 71 7 64 7 59c9 2 12 7 12 12Zm1-1c-7-7-5-12-1-17 5 5 6 11 1 17Z" fill="#687a43" />
        </>
      ) : (
        <>
          <path d="M25 56C13 53 12 45 13 40c9 3 14 8 12 16Zm-1 6C14 66 7 61 6 55c9-2 15 0 18 7Z" fill="#687a43" />
          <path d="M35 36c-1-28 24-31 25-7m-18 4c-1-22 23-28 24-4" fill="none" stroke="#773414" strokeWidth="2.5" />
          <path d="m25 31 43-6 12 44-47 9-12-8Z" fill="#ab4322" />
          <path d="m33 32 35-7 12 44-47 9Z" fill="#ca602b" />
          <g fill="#f6d797">
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <ellipse key={deg} cx="54" cy="48" rx="2.5" ry="5" transform={`rotate(${deg} 54 55)`} />
            ))}
          </g>
          <circle cx="54" cy="55" r="2.5" fill="#6a6f3b" />
        </>
      )}
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.09 3.57-5.16 3.57-8.81z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.87-3c-1.07.72-2.44 1.14-4.07 1.14-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.27v-3.1H1.29a12 12 0 0 0 0 10.74l3.98-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.63l3.98 3.1C6.22 6.88 8.87 4.77 12 4.77z"
      />
    </svg>
  );
}
