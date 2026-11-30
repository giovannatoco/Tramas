import { useEffect, useRef, useState } from 'react';
import { readMedia, type MediaItem } from '../data/localMedia';
import { ACC_CHANGED } from '../store/accessibility';

export function MediaPreview({ item, className, thumbnail = false }: { item: MediaItem; className?: string; thumbnail?: boolean }) {
  const [loaded, setLoaded] = useState<{ key: string; url: string }>();
  const [failed, setFailed] = useState('');
  const track = useRef<HTMLTrackElement>(null);
  useEffect(() => {
    if (!item.captions || thumbnail) return;
    const sync = () => {
      if (track.current) track.current.track.mode = document.documentElement.classList.contains('tramas-captions') ? 'showing' : 'disabled';
    };
    sync();
    window.addEventListener(ACC_CHANGED, sync);
    return () => window.removeEventListener(ACC_CHANGED, sync);
  }, [item.captions, thumbnail, loaded]);
  useEffect(() => {
    if (!item.src.startsWith('local:')) return;
    let active = true;
    let url = '';
    readMedia(item.src.slice(6)).then(blob => {
      if (!active) return;
      if (!blob) { setFailed(item.src); return; }
      url = URL.createObjectURL(blob);
      setLoaded({ key: item.src, url });
    }).catch(() => { if (active) setFailed(item.src); });
    return () => { active = false; if (url) URL.revokeObjectURL(url); };
  }, [item.src]);
  const src = item.src.startsWith('local:') ? loaded?.key === item.src ? loaded.url : undefined : item.src;
  if (failed === item.src || !src) return <div className={`grid place-items-center bg-bege text-xs ${className ?? ''}`}>{failed === item.src ? 'Mídia indisponível neste navegador' : 'Carregando mídia…'}</div>;
  return item.kind === 'video'
    ? <video src={src} aria-label={item.label} className={className} controls={!thumbnail} muted={thumbnail} playsInline preload="metadata" onError={() => setFailed(item.src)}>{!thumbnail && item.captions && <track ref={track} kind="captions" src={item.captions} srcLang="pt-BR" label="Português" />}</video>
    : <img src={src} alt={item.label} className={className} loading="lazy" onError={() => setFailed(item.src)} />;
}
