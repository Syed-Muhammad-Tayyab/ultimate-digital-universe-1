import { Link } from 'react-router-dom';
import { AtSign, Briefcase, Camera, Code2, PlayCircle, ShieldCheck } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useSettings } from '@/hooks/useSettings';
import { Logo } from './Logo';
import { NewsletterForm } from '@/components/home/NewsletterForm';

export function Footer() {
  const { data: cats } = useCategories();
  const { data: s } = useSettings();
  const socials = s?.site.socials;
  const icons = [
    { href: socials?.github, icon: Code2, label: 'GitHub' },
    { href: socials?.linkedin, icon: Briefcase, label: 'LinkedIn' },
    { href: socials?.instagram, icon: Camera, label: 'Instagram' },
    { href: socials?.x, icon: AtSign, label: 'X' },
    { href: socials?.youtube, icon: PlayCircle, label: 'YouTube' },
  ].filter((x) => x.href);

  return (
    <footer className="relative mt-16 border-t bg-surface">
      <div className="container relative grid gap-12 py-16 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Logo name={s?.site.name} />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{s?.site.description}</p>
          <div className="mt-6 max-w-sm"><NewsletterForm compact /></div>
          <div className="mt-6 flex gap-2">
            {icons.map(({ href, icon: I, label }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="flex h-10 items-center gap-2 rounded-xl border px-3 text-xs text-muted transition hover:border-accent/50 hover:text-fg"><I className="h-4 w-4" />{label}</a>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
          <FooterCol title="Discover" links={[['Explore all', '/explore'], ['Categories', '/categories'], ['Collections', '/collections'], ['Compare', '/compare'], ['New this week', '/explore?new=7&sort=recent'], ['Editor’s Choice', '/explore?editors=1']]} />
          <FooterCol title="Popular" links={(cats || []).slice(0, 6).map((c) => [c.name.split(' & ')[0], `/category/${c.slug}`])} />
          <FooterCol title="Community" links={[['Submit a resource', '/submit'], ['Favourites', '/favorites'], ['Your profile', '/profile'], ['Create account', '/register']]} />
          <FooterCol title="Company" links={[['About', '/about'], ['Contact', '/contact'], ['Privacy Policy', '/privacy'], ['Terms & Conditions', '/terms'], ['Sitemap', '/sitemap.xml']]} />
        </div>
      </div>
      <div className="border-t bg-bg/60">
        <div className="container flex flex-wrap items-center justify-between gap-4 py-5 text-sm text-muted">
          <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-ok" />Every listing links to the publisher’s official source and is re-checked automatically.</span>
          <span className="flex gap-6"><a href="/about" className="hover:text-fg">How we verify</a><a href="/submit" className="hover:text-fg">Publisher submissions</a><a href="/terms" className="hover:text-fg">Licensing &amp; use</a></span>
        </div>
      </div>
      <div className="border-t">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-xs text-subtle sm:flex-row">
          <p>© {new Date().getFullYear()} {s?.site.name || 'Ultimate Digital Universe'}. All trademarks belong to their respective owners.</p>
          <p className="flex flex-wrap items-center justify-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-accent" /> Developed by{' '}
            <a href="https://github.com/Syed-Muhammad-Tayyab" target="_blank" rel="noopener noreferrer" className="font-semibold text-fg hover:text-accent">Syed Muhammad Tayyab</a>
            <span className="text-subtle">· Official links only — we never host installers</span></p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-subtle">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {links.map(([label, to]) => (
          <li key={to}>{to.endsWith('.xml') ? <a href={to} className="text-sm text-muted hover:text-fg">{label}</a> : <Link to={to} className="text-sm text-muted hover:text-fg">{label}</Link>}</li>
        ))}
      </ul>
    </div>
  );
}
