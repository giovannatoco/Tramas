import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { BatteryFull, Signal, Wifi } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function PhoneFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const viewport = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    viewport.current?.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
    <div className="phone-stage">
      <div className="phone-frame textura-papel">
        <div className="phone-status" aria-hidden="true">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <Signal size={14} />
            <Wifi size={13} />
            <BatteryFull size={18} />
          </span>
        </div>
        <div ref={viewport} className="phone-viewport">
          {children}
        </div>
      </div>
    </div>
  );
}
