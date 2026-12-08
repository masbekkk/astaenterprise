import SEO from '@/components/SEO';
import { useApp } from '@/context/AppContext';

export default function NotFound() {
  const { lang } = useApp();
  const en = lang === 'en';
  return <section className="mx-auto max-w-3xl px-6 py-24">
    <SEO title={en ? 'Page not found — BerkahEmas' : 'Halaman tidak ditemukan — BerkahEmas'} robots="noindex, follow" />
    <p>404</p>
    <h1 className="my-6 text-3xl font-semibold">{en ? 'Page not found' : 'Halaman tidak ditemukan'}</h1>
    <a className="underline" href={en ? '/en/' : '/'}>{en ? 'Return to BerkahEmas' : 'Kembali ke BerkahEmas'}</a>
  </section>;
}
