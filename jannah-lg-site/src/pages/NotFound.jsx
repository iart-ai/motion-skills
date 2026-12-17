import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import { useLang } from '../context/Lang.jsx';

export function NotFoundBody() {
  const { t } = useLang();
  return (
    <div className="wrap py-24 text-center">
      <Seo title={t('nf.h')} description={t('nf.p')} path="/404" />
      <h1 className="text-4xl font-extrabold">{t('nf.h')}</h1>
      <p className="mx-auto mt-3 max-w-md text-lg-muted">{t('nf.p')}</p>
      <Link to="/products" className="btn btn-red mt-8">{t('feat.all')}</Link>
    </div>
  );
}
export default NotFoundBody;
