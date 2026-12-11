import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowDown, ArrowRight, ArrowUpRight, BadgeCheck, Download, Flame, Gamepad2, Layers, Lock, Radar, ShieldCheck, Sparkles,
  Star, Zap, Award, GitBranch, Clock3, Heart, Bot,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { HomeData, Resource } from '@/lib/types';
import { compact, goUrl, hostOf } from '@/lib/utils';
import { useSettings, useStats } from '@/hooks/useSettings';
import { Seo } from '@/components/ui/Seo';
import { Reveal, SectionHeader } from '@/components/ui/Reveal';
import { SearchBox } from '@/components/layout/SearchBox';
import { StatCounter } from '@/components/home/StatCounter';
import { NewsletterForm } from '@/components/home/NewsletterForm';
import { ResourceCard, ResourceGridSkeleton } from '@/components/resource/ResourceCard';
import { CategoryCard } from '@/components/resource/CategoryCard';
import { Spotlight } from '@/components/resource/Spotlight';
import { FavoriteButton, PlatformIcons, PricingBadge, ResourceLogo } from '@/components/resource/bits';
import { CategoryIcon } from '@/lib/icons';

// Four wide tiles + sixteen regular ones fill a 4-column grid exactly (24 cells)
const WIDE = [0, 3, 12, 15];

export default function Home() {
  const { data: settings } = useSettings();
  const { data: stats } = useStats();
  const { data, isLoading } = useQuery({ queryKey: ['home'], queryFn: () => api.get<HomeData>('public/home') });
  const on = (k: string) => settings?.home.sections?.[k] !== false;
  const nav = useNavigate();

  return (
    <>
      <Seo />
      {/* ───────────── HERO ───────────── */}
      <section className="noise relative isolate overflow-hidden">
        <div className="grid-bg absolute inset-0 -z-20 opacity-60" />
        <div className="absolute left-1/2 top-24 -z-10 h-[30rem] w-[56rem] max-w-[120vw] -translate-x-1/2 rounded-full bg-accent/15 blur-[130px]" />
        <div className="container relative flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center pb-16 pt-14 text-center">
          <motion.span initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border bg-surface/70 px-4 py-1.5 text-xs text-muted backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-ok shadow-[0_0_10px] shadow-ok" />
            {settings?.home.heroBadge || 'Now indexing the digital universe'}
          </motion.span>

          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 max-w-5xl text-[2.6rem] font-semibold uppercase leading-[0.98] sm:text-6xl lg:text-7xl xl:text-8xl">
            {(settings?.home.heroTitle || 'Everything Digital. One Universe.').split('. ').map((part, i, arr) => (
              <span key={i} className={i === arr.length - 1 ? 'text-gradient block' : 'block'}>{part}{i < arr.length - 1 ? '.' : ''}</span>
            ))}
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            {settings?.home.heroSubtitle}
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.35 }} className="mt-9 w-full max-w-2xl text-left">
            <SearchBox size="lg" />
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/categories" className="btn-primary h-12 px-6">Explore Categories <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/explore?mode=smart" className="btn-ghost h-12 px-5"><Sparkles className="h-4 w-4 text-accent" /> Smart discovery</Link>
          </motion.div>

          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.65 }} className="mt-12 grid w-full max-w-xl grid-cols-3 divide-x rounded-2xl border bg-surface/60 py-4 backdrop-blur">
            {[
              ['Resources', stats?.resources], ['Categories', stats?.categories], ['Free & open', stats?.free],
            ].map(([k, v]) => (
              <div key={k as string} className="px-3">
                <dd className="font-display text-2xl font-semibold sm:text-3xl">{v ?? '—'}</dd>
                <dt className="mt-1 text-[11px] uppercase tracking-wider text-subtle">{k}</dt>
              </div>
            ))}
          </motion.dl>

          <a href="#discover" className="mt-12 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted hover:text-fg">
            <ArrowDown className="h-4 w-4 animate-bounce" /> Discover
          </a>
        </div>

        {/* Category marquee */}
        {!!data?.categories.length && (
          <div className="relative border-y bg-surface/40 py-4 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
            <div className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
              {[...data.categories, ...data.categories].map((c, i) => (
                <Link key={`${c.id}-${i}`} to={`/category/${c.slug}`} className="chip h-10 shrink-0 gap-2 bg-surface/60 px-4 text-sm">
                  <CategoryIcon name={c.icon} className="h-4 w-4" style={{ color: c.color }} /> {c.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <div id="discover" className="scroll-mt-24" />

      {/* ───────────── SPOTLIGHT (Stitch banner) ───────────── */}
      <section className="container pt-16"><Reveal><Spotlight /></Reveal></section>

      {/* ───────────── FEATURED ───────────── */}
      {on('featured') && (
        <section className="container pt-20">
          <Reveal><SectionHeader eyebrow="Featured software" title={<>Hand-picked <span className="text-gradient">essentials</span></>}
            text="The tools our editors reach for first — trusted, actively maintained and linked to their official sources."
            action={<Link to="/explore?featured=1" className="btn-ghost">View all featured <ArrowRight className="h-4 w-4" /></Link>} /></Reveal>
          {isLoading ? <ResourceGridSkeleton /> : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data?.featured.map((r, i) => <Reveal key={r.id} delay={i * 0.04}><ResourceCard r={r} /></Reveal>)}
            </div>
          )}
        </section>
      )}

      {/* ───────────── TRENDING ───────────── */}
      {on('trending') && (
        <section className="container pt-24">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <div className="lg:sticky lg:top-28">
                <div className="eyebrow mb-3"><Flame className="h-3.5 w-3.5" /> Trending tools</div>
                <h2 className="text-3xl font-semibold md:text-4xl">What everyone is opening this week</h2>
                <p className="mt-4 text-muted">Momentum picks across AI, development and security, ranked by real visits from this directory and editorial signals.</p>
                <Link to="/explore?trending=1" className="btn-soft mt-6">All trending <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </Reveal>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
              {isLoading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-24" />) :
                data?.trending.map((r, i) => <Reveal key={r.id} delay={i * 0.03}><RankedRow r={r} rank={i + 1} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {/* ───────────── GAMES ───────────── */}
      {on('games') && (
        <section className="relative mt-24 overflow-hidden py-24">
          <div className="absolute inset-0 -z-10">
            <img src={data?.categories.find((c) => c.slug === 'gaming-entertainment')?.image_url || ''} alt="" className="h-full w-full object-cover opacity-20" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-b from-bg via-bg/80 to-bg" />
          </div>
          <div className="container">
            <Reveal><SectionHeader eyebrow="Popular games" title={<>Press start on <span className="text-gradient">something legendary</span></>}
              text="Official game sites, stores and launchers — from free-to-play shooters to cosy farming sims."
              action={<Link to="/gaming" className="btn-ghost"><Gamepad2 className="h-4 w-4" /> Gaming hub</Link>} /></Reveal>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {isLoading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-44" />) :
                data?.games.map((r, i) => <Reveal key={r.id} delay={i * 0.04}><GameTile r={r} /></Reveal>)}
            </div>
          </div>
        </section>
      )}

      {/* ───────────── AI SHOWCASE ───────────── */}
      {on('ai') && (
        <section className="container pt-16">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border bg-surface/60 p-6 sm:p-10">
              <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent2/20 blur-[100px]" />
              <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-accent/20 blur-[100px]" />
              <div className="relative grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <div className="eyebrow mb-3"><Bot className="h-3.5 w-3.5" /> AI tools showcase</div>
                  <h2 className="text-3xl font-semibold md:text-4xl">Your <span className="text-gradient">AI co-pilots</span>, compared.</h2>
                  <p className="mt-4 text-muted">Assistants, image and video generators, coding copilots and automation — with honest pricing labels.</p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {['AI Chatbots', 'AI Image Generators', 'AI Coding Assistants', 'AI Automation'].map((s) => (
                      <Link key={s} to={`/category/ai-tools-artificial-intelligence/${s.toLowerCase().replace(/ /g, '-')}`} className="chip">{s}</Link>
                    ))}
                  </div>
                  <Link to="/ai-tools" className="btn-primary mt-8">Open the AI hub <ArrowRight className="h-4 w-4" /></Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
                  {isLoading ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-36" />) :
                    data?.ai.slice(0, 6).map((r, i) => (
                      <Reveal key={r.id} delay={i * 0.05}>
                        <Link to={`/resource/${r.slug}`} className="group flex h-full gap-4 rounded-2xl border bg-bg/40 p-4 backdrop-blur transition hover:border-accent/50 hover:bg-bg/70">
                          <ResourceLogo r={r} size={52} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2"><span className="font-semibold">{r.name}</span><PricingBadge pricing={r.pricing} /></div>
                            <div className="text-xs text-subtle">{r.subcategory_name}</div>
                            <p className="mt-2 line-clamp-2 text-sm text-muted">{r.short_description}</p>
                          </div>
                        </Link>
                      </Reveal>
                    ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      {/* ───────────── RECENT + DOWNLOADS ───────────── */}
      {(on('recent') || on('downloads')) && (
        <section className="container grid gap-10 pt-24 lg:grid-cols-2">
          {on('recent') && (
            <div>
              <Reveal><SectionHeader eyebrow="Recently added" title="Fresh in the universe" action={<Link to="/explore?sort=recent" className="text-sm font-semibold text-accent">See all →</Link>} /></Reveal>
              <div className="space-y-3">
                {isLoading ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-20" />) :
                  data?.recent.slice(0, 6).map((r, i) => <Reveal key={r.id} delay={i * 0.03}><ResourceCard r={r} variant="row" /></Reveal>)}
              </div>
            </div>
          )}
          {on('downloads') && (
            <div>
              <Reveal><SectionHeader eyebrow="Most popular downloads" title="Official download pages" action={<Link to="/explore?download=1" className="text-sm font-semibold text-accent">See all →</Link>} /></Reveal>
              <div className="card divide-y overflow-hidden">
                {isLoading ? <div className="p-4"><div className="skeleton h-64" /></div> :
                  data?.downloads.slice(0, 7).map((r, i) => (
                    <div key={r.id} className="flex items-center gap-4 p-4 transition hover:bg-elev/50">
                      <span className="w-6 font-mono text-sm text-subtle">{String(i + 1).padStart(2, '0')}</span>
                      <ResourceLogo r={r} size={40} />
                      <div className="min-w-0 flex-1">
                        <Link to={`/resource/${r.slug}`} className="block truncate font-semibold hover:text-accent">{r.name}</Link>
                        <div className="flex items-center gap-2 text-xs text-subtle"><PlatformIcons platforms={r.platforms} /> {hostOf(r.download_url)}</div>
                      </div>
                      <a href={goUrl(r.slug, 'download')} target="_blank" rel="noopener noreferrer nofollow" className="btn-soft h-9 px-3"><Download className="h-4 w-4" /><span className="hidden sm:inline">Download</span></a>
                    </div>
                  ))}
              </div>
              <p className="mt-3 flex items-center gap-2 text-xs text-subtle"><ShieldCheck className="h-3.5 w-3.5 text-ok" /> Downloads open on the publisher’s official page. We never host files.</p>
            </div>
          )}
        </section>
      )}

      {/* ───────────── CATEGORIES ───────────── */}
      {on('categories') && (
        <section className="container pt-24">
          <Reveal><SectionHeader eyebrow="Explore by category" title={<>Twenty worlds. <span className="text-gradient">One map.</span></>}
            text="Every category has its own hub with subcategories, filters and curated picks."
            action={<Link to="/categories" className="btn-ghost"><Layers className="h-4 w-4" /> All categories</Link>} /></Reveal>
          <div className="grid grid-flow-row-dense gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {isLoading ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton h-52 rounded-3xl" />) :
              data?.categories.map((c, i) => (
                <Reveal key={c.id} delay={(i % 4) * 0.05} className={WIDE.includes(i) ? 'sm:col-span-2' : ''}>
                  <CategoryCard c={c} index={i} large={WIDE.includes(i)} />
                </Reveal>
              ))}
          </div>
        </section>
      )}

      {/* ───────────── EDITOR'S CHOICE + OPEN SOURCE ───────────── */}
      {(on('editorsChoice') || on('openSource')) && (
        <section className="container grid gap-6 pt-24 lg:grid-cols-2">
          {on('editorsChoice') && (
            <Reveal>
              <div className="card h-full p-6 sm:p-8">
                <div className="eyebrow mb-3 text-amber-600"><Award className="h-3.5 w-3.5" /> Editor’s choice</div>
                <h3 className="text-2xl font-semibold">Best in class, no contest</h3>
                <div className="mt-6 grid gap-3">{data?.editorsChoice.map((r) => <ResourceCard key={r.id} r={r} variant="compact" />)}</div>
                <Link to="/explore?editors=1" className="mt-6 inline-flex text-sm font-semibold text-accent">All editor’s picks →</Link>
              </div>
            </Reveal>
          )}
          {on('openSource') && (
            <Reveal delay={0.08}>
              <div className="card h-full p-6 sm:p-8">
                <div className="eyebrow mb-3 text-cyan-700"><GitBranch className="h-3.5 w-3.5" /> Open source spotlight</div>
                <h3 className="text-2xl font-semibold">Free as in freedom</h3>
                <div className="mt-6 grid gap-3">{data?.openSource.map((r) => <ResourceCard key={r.id} r={r} variant="compact" />)}</div>
                <Link to="/explore?pricing=open-source" className="mt-6 inline-flex text-sm font-semibold text-accent">Explore {stats?.open_source ?? ''} open-source tools →</Link>
              </div>
            </Reveal>
          )}
        </section>
      )}

      {/* ───────────── COLLECTIONS ───────────── */}
      {on('collections') && !!data?.collections.length && (
        <section className="container pt-24">
          <Reveal><SectionHeader eyebrow="Featured collections" title="Starter kits, curated" text="Opinionated bundles to get you productive in minutes."
            action={<Link to="/collections" className="btn-ghost">All collections <ArrowRight className="h-4 w-4" /></Link>} /></Reveal>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {data.collections.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.05}>
                <Link to={`/collections/${c.id}`} className="group relative flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-3xl border p-5">
                  {c.cover_url && <img src={c.cover_url.replace('w=1600', 'w=800')} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-110" />}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/50 to-black/10" />
                  <div className="mb-auto flex -space-x-2">
                    {c.preview?.map((p) => <ResourceLogo key={p.slug} r={p} size={36} className="ring-2 ring-bg" />)}
                  </div>
                  <h3 className="mt-6 text-lg font-semibold text-white">{c.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-white/70">{c.description}</p>
                  <span className="mt-3 text-xs text-white/60">{c.item_count} resources</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────────── WHY ───────────── */}
      {on('why') && (
        <section className="container pt-24">
          <Reveal><SectionHeader eyebrow="Why choose us" title={<>A directory you can <span className="text-gradient">actually trust</span></>} /></Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: BadgeCheck, title: 'Official sources only', text: 'Every link points to the publisher or an authorised store. We never host installers or repacks.' },
              { icon: Radar, title: 'Link health monitoring', text: 'Automated checks flag broken or moved links, and every resource shows when it was last verified.' },
              { icon: Sparkles, title: 'Smart discovery', text: 'Describe what you need in plain words — “free video editor for Linux” — and get matching tools instantly.' },
              { icon: Zap, title: 'Compare in seconds', text: 'Put up to four tools side by side: pricing, platforms, links and categories at a glance.' },
              { icon: Heart, title: 'Your personal library', text: 'Save favourites, build shareable collections and pick up where you left off on any device.' },
              { icon: Lock, title: 'Privacy-respecting', text: 'No ad trackers. Browse freely without an account; sign in only to sync your library.' },
            ].map(({ icon: I, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <div className="card glow-border h-full p-6">
                  <div className="neu grid h-12 w-12 place-items-center rounded-2xl text-accent"><I className="h-5 w-5" /></div>
                  <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* ───────────── STATS ───────────── */}
      {on('stats') && stats && (
        <section className="container pt-24">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border bg-gradient-to-br from-accent/15 via-surface/60 to-accent3/10 p-8 sm:p-12">
              <div className="grid-bg absolute inset-0 opacity-40" />
              <div className="relative grid grid-cols-2 gap-8 lg:grid-cols-4">
                {[
                  { label: 'Curated resources', value: stats.resources, icon: Star },
                  { label: 'Subcategories', value: stats.subcategories, icon: Layers },
                  { label: 'Open-source projects', value: stats.open_source, icon: GitBranch },
                  { label: 'Official links opened', value: stats.clicks, icon: ArrowUpRight },
                ].map(({ label, value, icon: I }) => (
                  <div key={label}>
                    <I className="h-5 w-5 text-accent" />
                    <div className="mt-3 font-display text-4xl font-semibold sm:text-5xl"><StatCounter value={value} /></div>
                    <div className="mt-1 text-sm text-muted">{label}</div>
                  </div>
                ))}
              </div>
              <p className="relative mt-8 flex items-center gap-2 text-xs text-subtle"><Clock3 className="h-3.5 w-3.5" /> Live figures from our database{stats.last_verified_at ? ` · links last verified ${new Date(stats.last_verified_at).toLocaleDateString()}` : ''}.</p>
            </div>
          </Reveal>
        </section>
      )}

      {/* ───────────── NEWSLETTER ───────────── */}
      {on('newsletter') && (
        <section className="container pt-24">
          <Reveal>
            <div className="glass relative overflow-hidden rounded-[2rem] p-8 text-center sm:p-14">
              <div className="absolute left-1/2 top-0 h-64 w-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/25 blur-[100px]" />
              <div className="relative mx-auto max-w-2xl">
                <div className="eyebrow mb-4 justify-center"><Sparkles className="h-3.5 w-3.5" /> The weekly orbit</div>
                <h2 className="text-3xl font-semibold sm:text-4xl">New tools, fresh releases, zero spam.</h2>
                <p className="mt-4 text-muted">One email a week with the best new additions, trending picks and open-source gems.</p>
                <div className="mx-auto mt-8 max-w-lg"><NewsletterForm /></div>
              </div>
            </div>
          </Reveal>
        </section>
      )}

      <section className="container pt-16 text-center">
        <button onClick={() => nav('/submit')} className="text-sm text-muted hover:text-fg">Know a great tool we’re missing? <span className="font-semibold text-accent">Suggest it →</span></button>
      </section>
    </>
  );
}

function RankedRow({ r, rank }: { r: Resource; rank: number }) {
  return (
    <Link to={`/resource/${r.slug}`} className="group flex h-full items-center gap-4 rounded-2xl border bg-surface/60 p-4 transition hover:-translate-y-0.5 hover:border-accent/40">
      <span className="font-display text-3xl font-semibold text-line/20 transition group-hover:text-accent">{String(rank).padStart(2, '0')}</span>
      <ResourceLogo r={r} size={44} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2"><span className="truncate font-semibold">{r.name}</span><Flame className="h-3.5 w-3.5 shrink-0 text-orange-600" /></div>
        <div className="truncate text-xs text-muted">{r.short_description}</div>
      </div>
      <FavoriteButton r={r} />
    </Link>
  );
}

function GameTile({ r }: { r: Resource }) {
  return (
    <Link to={`/resource/${r.slug}`} className="group relative flex h-full min-h-[180px] flex-col justify-between overflow-hidden rounded-2xl border bg-surface/70 p-5 backdrop-blur transition hover:-translate-y-1 hover:border-pink-500/40">
      <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-pink-500/20 blur-2xl transition group-hover:bg-pink-500/35" />
      <div className="flex items-center justify-between">
        <ResourceLogo r={r} size={48} />
        <span className="rounded-full border px-2.5 py-1 text-[11px] text-muted">{r.subcategory_name?.replace(' Games', '')}</span>
      </div>
      <div className="mt-6">
        <h3 className="text-lg font-semibold">{r.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{r.short_description}</p>
        <div className="mt-3 flex items-center justify-between"><PricingBadge pricing={r.pricing} /><span className="text-xs text-subtle">{r.clicks ? `${compact(r.clicks)} visits` : hostOf(r.website_url)}</span></div>
      </div>
    </Link>
  );
}
