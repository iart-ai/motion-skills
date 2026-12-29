import { Link } from 'react-router-dom';
import { useLang } from '../context/Lang.jsx';
import { byId } from '../data/products.js';

const RING = ['wd518', 'as10', 'j257', 'wt2520', 'ac12', 'nu65', 'as25', 'f2515'];

// "Nikmati produk LG, bayar bulanan" dengan cincin produk berputar. Henti bila dihala tetikus atau fokus.
export default function Intro() {
  const { t } = useLang();
  return (
    <section className="overflow-hidden border-b border-lg-line bg-[radial-gradient(120%_140%_at_85%_40%,#fff_0%,#fafafa_45%,#F5F5F6_100%)]" aria-labelledby="in-h">
      <div className="wrap grid items-center gap-6 py-10 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <span className="kick">LG Subscribe</span>
          <h2 id="in-h" className="mt-3 text-[clamp(1.9rem,3.4vw,3rem)] font-bold leading-[1.12]">{t('kd.in.h')}</h2>
          <p className="mt-3 max-w-xl text-lg-muted">{t('kd.in.p')}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/products" className="btn btn-red">{t('up.c1')}</Link>
            <Link to="/combo" className="btn btn-ghost">{t('nav.combo')}</Link>
          </div>
        </div>
        <div className="ringwrap relative hidden h-[340px] [perspective:1100px] sm:block">
          <div className="ring absolute left-1/2 top-1/2 -ml-[80px] -mt-[95px] h-[190px] w-[160px]">
            {RING.map((id, i) => (
              <Link key={id} to={`/product/${id}`} aria-label={byId[id].name} className="absolute inset-0 rounded-2xl bg-white p-3 shadow-xl [backface-visibility:hidden]" style={{ transform: `rotateY(${i * 45}deg) translateZ(230px)` }}>
                <img src={byId[id].thumb} alt="" width="350" height="350" loading="lazy" className="h-full w-full object-contain" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
