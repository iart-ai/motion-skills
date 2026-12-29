import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useLang } from '../context/Lang.jsx';

// Risalah rasmi LG bagi Promosi Q1. Home hanya memaparkannya semasa promosi aktif.
const FLYERS = [
  'Double Huat88: dari RM5 sebulan', 'Penapis air: dari RM8 sebulan', 'Harga penapis air', 'Penapis udara: dari RM5 sebulan',
  'Harga penapis udara Booster', 'Harga penapis udara AeroMini, AeroCat Tower dan HIT', 'Harga penapis udara WallFit', 'Peti sejuk: dari RM10 sebulan',
  'Harga peti sejuk InstaView, Side-by-Side dan Top Freezer', 'Harga peti sejuk Side-by-Side dan Multi-Door', 'Mesin basuh dan pengering: dari RM9 sebulan', 'Harga WashTower dan washer dryer',
  'Harga pengering dan washer dryer', 'Harga mesin basuh', 'Penghawa dingin DUALCOOL: dari RM75 sebulan', 'Harga penghawa dingin',
].map((alt, i) => ({ alt, src: `/img/flyers/${String(i + 1).padStart(2, '0')}.webp` }));

export default function FlyerStrip() {
  const { t } = useLang();
  const ref = useRef(null);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [held, setHeld] = useState(false); // tetikus atau fokus di atas jalur

  const move = (dir) => {
    const el = ref.current;
    const step = el.firstElementChild.offsetWidth + 12;
    const end = el.scrollWidth - el.clientWidth - 4;
    if (dir > 0 && el.scrollLeft >= end) el.scrollTo({ left: 0, behavior: 'smooth' });
    else if (dir < 0 && el.scrollLeft <= 4) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    else el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  useEffect(() => {
    if (paused || held) return;
    const id = setInterval(() => move(1), 3000);
    return () => clearInterval(id);
  }, [paused, held]);

  const ctl = 'grid h-10 w-10 place-items-center rounded-full border border-lg-line bg-white hover:border-lg-ink';
  return (
    <section aria-label={t('kd.fly')} className="py-4">
      <ul ref={ref} className="flex gap-3 overflow-x-auto px-3 [scrollbar-width:none]" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        {FLYERS.map((f) => (
          <li key={f.src} className="w-[62vw] flex-none sm:w-[300px]">
            <a href={f.src} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-xl bg-white">
              <img src={f.src} alt={f.alt} width="1000" height="1419" loading="lazy" decoding="async" className="aspect-[1000/1419] w-full object-cover" />
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-center gap-3">
        <button type="button" className={ctl} onClick={() => move(-1)} aria-label={t('kd.prev')}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
        <button type="button" className={ctl} onClick={() => setPaused((p) => !p)} aria-label={t(paused ? 'kd.play' : 'kd.pause')}>{paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}</button>
        <button type="button" className={ctl} onClick={() => move(1)} aria-label={t('kd.next')}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
      </div>
    </section>
  );
}
