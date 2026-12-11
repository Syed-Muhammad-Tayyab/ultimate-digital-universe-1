import { Helmet } from 'react-helmet-async';
import { useSettings } from '@/hooks/useSettings';

export function Seo({ title, description, image, noindex }: { title?: string; description?: string; image?: string | null; noindex?: boolean }) {
  const { data: s } = useSettings();
  const full = title ? (s?.seo.titleTemplate || '%s · Ultimate Digital Universe').replace('%s', title) : s?.seo.defaultTitle;
  const desc = description || s?.seo.description;
  const raw = image || s?.seo.ogImage || '/images/udu-og.jpg';
  const img = raw.startsWith('/') && typeof window !== 'undefined' ? `${window.location.origin}${raw}` : raw;
  return (
    <Helmet>
      {full && <title>{full}</title>}
      {desc && <meta name="description" content={desc} />}
      {s?.seo.keywords && <meta name="keywords" content={s.seo.keywords} />}
      <meta property="og:title" content={full} />
      {desc && <meta property="og:description" content={desc} />}
      {img && <meta property="og:image" content={img} />}
      <meta property="og:url" content={typeof window !== 'undefined' ? window.location.href : ''} />
      <meta name="twitter:card" content="summary_large_image" />
      {noindex && <meta name="robots" content="noindex" />}
    </Helmet>
  );
}
