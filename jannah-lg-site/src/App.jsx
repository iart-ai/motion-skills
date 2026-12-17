import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import WhatsAppFloat from './components/WhatsAppFloat.jsx';
import CompareBar from './components/CompareBar.jsx';
import ComboBar from './components/ComboBar.jsx';
import { useLang } from './context/Lang.jsx';
import Home from './pages/Home.jsx';
const Products = lazy(() => import('./pages/Products.jsx'));
const Categories = lazy(() => import('./pages/Categories.jsx'));
const ProductDetail = lazy(() => import('./pages/ProductDetail.jsx'));
const Promotions = lazy(() => import('./pages/Promotions.jsx'));
const ComboPage = lazy(() => import('./pages/ComboPage.jsx'));
const Compare = lazy(() => import('./pages/Compare.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const Contact = lazy(() => import('./pages/Contact.jsx'));
const Faq = lazy(() => import('./pages/Faq.jsx'));
const Terms = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Terms })));
const Privacy = lazy(() => import('./pages/Legal.jsx').then((m) => ({ default: m.Privacy })));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { if (!window.location.hash) window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const { t } = useLang();
  return (
    <>
      <ScrollTop />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-lg-ink focus:px-4 focus:py-2 focus:text-white">{t('a11y.skip')}</a>
      <Header />
      <main id="main" tabIndex="-1">
        <Suspense fallback={<div className="wrap py-24 text-center text-lg-muted" role="status">…</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/category/:cat" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/promotions" element={<Promotions />} />
          <Route path="/combo" element={<ComboPage />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppFloat />
      <CompareBar />
      <ComboBar />
    </>
  );
}
