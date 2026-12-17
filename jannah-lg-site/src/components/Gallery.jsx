import { useEffect, useRef, useState } from 'react';
import { ZoomIn, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';
import { Placeholder } from './ui.jsx';

// Galeri produk dengan lakaran kecil dan zum (klik untuk buka, gerak tetikus/jari untuk zum).
export default function Gallery({ images, name }) {
  const { t } = useLang();
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [scaled, setScaled] = useState(false);
  const btn = useRef(null);
  useEffect(() => setI(0), [images]);
  useEffect(() => {
    if (!zoom) return undefined;
    const key = (e) => { if (e.key === 'Escape') setZoom(false); if (e.key === 'ArrowRight') setI((x) => (x + 1) % images.length); if (e.key === 'ArrowLeft') setI((x) => (x - 1 + images.length) % images.length); };
    document.addEventListener('keydown', key); document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', key); document.body.style.overflow = ''; btn.current?.focus(); };
  }, [zoom, images.length]);
  if (!images.length) return <Placeholder label={name} className="aspect-square w-full rounded-2xl border border-lg-line" />;
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); const p = e.touches ? e.touches[0] : e; setPos({ x: ((p.clientX - r.left) / r.width) * 100, y: ((p.clientY - r.top) / r.height) * 100 }); };

  return (
    <div>
      <button ref={btn} type="button" onClick={() => { setZoom(true); setScaled(false); }} aria-label={`${t('pd.zoom')}: ${name}`} className="group relative block aspect-square w-full overflow-hidden rounded-2xl border border-lg-line bg-white">
        <img src={images[i]} alt={`${name} ${i + 1}/${images.length}`} className="h-full w-full object-contain p-4 transition duration-500 group-hover:scale-105" />
        <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-lg-ink/85 px-3 py-1.5 text-xs font-semibold text-white"><ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />{t('pd.zoom')}</span>
      </button>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label={t('pd.gallery')}>
          {images.map((src, k) => (
            <button key={src} type="button" onClick={() => setI(k)} aria-label={`${name} ${k + 1}`} aria-current={k === i} className={`aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${k === i ? 'border-brand' : 'border-lg-line hover:border-lg-ink'}`}>
              <img src={src} alt="" loading="lazy" className="h-full w-full object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
      {zoom && (
        <div role="dialog" aria-modal="true" aria-label={name} className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4">
          <button type="button" onClick={() => setZoom(false)} aria-label={t('close')} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white text-lg-ink"><X className="h-5 w-5" aria-hidden="true" /></button>
          {images.length > 1 && <>
            <button type="button" onClick={() => setI((x) => (x - 1 + images.length) % images.length)} aria-label="Previous" className="absolute left-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-lg-ink"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
            <button type="button" onClick={() => setI((x) => (x + 1) % images.length)} aria-label="Next" className="absolute right-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white text-lg-ink"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
          </>}
          <div className="h-[82vh] w-full max-w-4xl cursor-zoom-in overflow-hidden rounded-2xl bg-white" onClick={() => setScaled((s) => !s)} onMouseMove={scaled ? move : undefined} onTouchMove={scaled ? move : undefined}>
            <img src={images[i]} alt={name} className="h-full w-full select-none object-contain transition-transform duration-200" style={{ transform: scaled ? 'scale(2.2)' : 'scale(1)', transformOrigin: `${pos.x}% ${pos.y}%` }} draggable="false" />
          </div>
        </div>
      )}
    </div>
  );
}
