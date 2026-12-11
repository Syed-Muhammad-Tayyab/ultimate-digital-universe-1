import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Seo } from '@/components/ui/Seo';
import { CssOrb } from '@/components/home/HeroVisual';
import { SearchBox } from '@/components/layout/SearchBox';

export default function NotFound() {
  return (
    <>
      <Seo title="Lost in space" noindex />
      <div className="container grid min-h-[70vh] items-center gap-10 py-16 lg:grid-cols-2">
        <div>
          <div className="eyebrow mb-4"><Compass className="h-3.5 w-3.5" /> Error 404</div>
          <h1 className="text-6xl font-semibold sm:text-8xl"><span className="text-gradient">404</span></h1>
          <h2 className="mt-4 text-2xl font-semibold">This page drifted out of orbit.</h2>
          <p className="mt-3 max-w-md text-muted">The link may be outdated or the resource may have moved. Try searching the universe instead.</p>
          <div className="mt-8 max-w-md"><SearchBox /></div>
          <div className="mt-6 flex gap-3"><Link to="/" className="btn-primary">Back home</Link><Link to="/categories" className="btn-ghost">Browse categories</Link></div>
        </div>
        <div className="relative h-80 lg:h-[460px]"><div className="grid h-full place-items-center"><CssOrb /></div></div>
      </div>
    </>
  );
}
