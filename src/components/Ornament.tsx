export function StitchDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`trama-ponto ${className}`} role="separator" aria-hidden="true" />
  );
}

/** Cantos decorativos suaves inspirados em renda/bordado */
export function CornerFlourish({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`tramas-decoration ${className} ${flip ? '-scale-x-100' : ''}`}
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M4 116C4 60 20 30 60 20c12-3 24-2 32 4"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="1 9"
      />
      <path
        d="M12 116c0-40 12-64 44-74 10-3 20-2 26 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="1 7"
        opacity="0.6"
      />
      <circle cx="96" cy="20" r="5" fill="currentColor" opacity="0.8" />
      <circle cx="104" cy="30" r="3" fill="currentColor" opacity="0.5" />
      <circle cx="86" cy="12" r="3" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function FloralCorner({ flip = false, className = '' }: { flip?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 140 140"
      aria-hidden="true"
      className={`tramas-decoration pointer-events-none absolute h-28 w-28 text-areia-escura/50 md:h-40 md:w-40 ${className} ${flip ? '-scale-x-100' : ''}`}
      fill="none"
    >
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <ellipse
          key={deg}
          cx="70"
          cy="34"
          rx="10"
          ry="22"
          transform={`rotate(${deg} 70 70)`}
          fill="currentColor"
          opacity="0.35"
        />
      ))}
      <circle cx="70" cy="70" r="9" fill="#E99B32" opacity="0.5" />
    </svg>
  );
}

export function BotanicalSprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 104 132" className={`tramas-decoration pointer-events-none ${className}`} aria-hidden="true">
      <path d="M14 129C40 98 55 77 68 37M36 101C54 89 73 83 98 73M50 80C45 61 35 47 23 33M58 65C71 55 83 47 97 43" fill="none" stroke="#88734a" strokeWidth="2" />
      <g fill="#6f7942" stroke="#88734a" strokeWidth="0.6">
        <path d="M68 40C56 26 62 13 76 2c5 14 2 29-8 38ZM63 56C49 53 43 41 48 27c13 6 19 16 15 29ZM74 54c5-15 16-20 27-18-3 12-13 19-27 18ZM49 78C34 73 26 62 27 48c15 4 25 14 22 30ZM34 102C18 100 8 90 5 76c17 3 29 11 29 26ZM50 95c7-13 20-16 33-12-8 10-20 15-33 12ZM71 87c7-14 19-19 31-17-5 12-19 18-31 17Z" />
      </g>
      <g fill="none" stroke="#dfb477" strokeWidth="0.85">
        <path d="m68 39 7-31M63 55 50 32m25 21 22-14M48 76 30 53M32 100 9 80m43 14 27-10m-6 1 25-13" />
      </g>
      <g fill="#ba5729">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse key={deg} cx="24" cy="22" rx="4" ry="9" transform={`rotate(${deg} 24 34)`} />
        ))}
      </g>
      <circle cx="24" cy="34" r="4.5" fill="#e99b32" />
    </svg>
  );
}
