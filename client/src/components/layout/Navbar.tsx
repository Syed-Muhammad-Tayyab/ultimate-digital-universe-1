import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown, FolderHeart, GitCompare, Heart, History, Library, LayoutDashboard, LogOut, Menu, PlusCircle, Search,
  User as UserIcon, X,
} from 'lucide-react';
import { useAuth } from '@/context/auth';
import { useLibrary } from '@/context/library';
import { useCategories } from '@/hooks/useCategories';
import { useSettings } from '@/hooks/useSettings';
import { CategoryIcon } from '@/lib/icons';
import { cn } from '@/lib/utils';
import { Modal } from '@/components/ui/primitives';
import { Logo } from './Logo';
import { SearchBox } from './SearchBox';
import { ThemePanel, ThemeToggle } from './ThemeToggle';

const HUBS = [
  { to: '/gaming', label: 'Gaming', icon: 'Gamepad2' },
  { to: '/ai-tools', label: 'AI Tools', icon: 'BrainCircuit' },
  { to: '/cybersecurity', label: 'Cybersecurity', icon: 'ShieldCheck' },
];

function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const on = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) close(); };
    document.addEventListener('mousedown', on);
    return () => document.removeEventListener('mousedown', on);
  }, [open, close]);
  return ref;
}

export function Navbar() {
  const { user, isStaff, logout } = useAuth();
  const { favoriteIds, compare } = useLibrary();
  const { data: cats } = useCategories();
  const { data: settings } = useSettings();
  const [mobile, setMobile] = useState(false);
  const [mega, setMega] = useState(false);
  const [search, setSearch] = useState(false);
  const [lib, setLib] = useState(false);
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const nav = useNavigate();
  const libRef = useOutside(lib, () => setLib(false));
  const menuRef = useOutside(menu, () => setMenu(false));
  const megaRef = useOutside(mega, () => setMega(false));

  useEffect(() => { setMobile(false); setMega(false); setMenu(false); setLib(false); }, [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearch(true); }
      if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement).tagName)) { e.preventDefault(); setSearch(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const libCount = favoriteIds.size + compare.length;
  const navCls = ({ isActive }: { isActive: boolean }) => cn('rounded-full px-3 py-2 text-sm font-semibold transition', isActive ? 'text-accent' : 'text-muted hover:text-fg');

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-surface">
        <div className="container flex h-[72px] items-center gap-4 lg:gap-6">
          <Link to="/" aria-label="Home" className="shrink-0"><Logo name={settings?.site.name} /></Link>

          <div className="hidden min-w-[220px] flex-1 md:block md:max-w-md">
            <SearchBox size="sm" placeholder="Search…" />
          </div>

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
            <NavLink to="/explore" className={navCls}>Catalog</NavLink>
            <div className="relative" ref={megaRef}>
              <button onClick={() => setMega((v) => !v)} aria-expanded={mega}
                className={cn('flex items-center gap-1 rounded-full px-3 py-2 text-sm font-semibold transition', pathname.startsWith('/categor') || HUBS.some((h) => pathname === h.to) ? 'text-accent' : 'text-muted hover:text-fg')}>
                Categories <ChevronDown className={cn('h-3.5 w-3.5 transition', mega && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {mega && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full pt-3">
                    <div className="w-[780px] rounded-2xl border bg-surface p-4 shadow-lift">
                      <div className="mb-3 grid grid-cols-3 gap-2">
                        {HUBS.map((h) => (
                          <Link key={h.to} to={h.to} className="flex items-center gap-2 rounded-xl bg-accent/10 px-3 py-2.5 text-sm font-semibold text-accent hover:bg-accent/15">
                            <CategoryIcon name={h.icon} className="h-4 w-4" /> {h.label} hub
                          </Link>
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-0.5">
                        {cats?.map((c) => (
                          <Link key={c.id} to={`/category/${c.slug}`} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-elev">
                            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: `${c.color}1f` }}>
                              <CategoryIcon name={c.icon} className="h-4 w-4" style={{ color: c.color }} />
                            </span>
                            <span className="min-w-0 flex-1 truncate text-sm">{c.name}</span>
                            <span className="font-mono text-[11px] text-subtle">{c.resource_count}</span>
                          </Link>
                        ))}
                      </div>
                      <Link to="/categories" className="mt-3 block rounded-full border py-2 text-center text-sm font-semibold text-accent hover:bg-elev">Browse all categories →</Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <NavLink to="/explore?pricing=open-source" className={() => cn(navCls({ isActive: false }), 'hidden 2xl:block')}>Open Source</NavLink>
            <NavLink to="/game-setups" className={navCls}>Game Setups</NavLink>
            <NavLink to="/collections" className={(a) => cn(navCls(a), 'hidden xl:block')}>Collections</NavLink>
            <NavLink to="/submit" className={(a) => cn(navCls(a), 'hidden 2xl:block')}>Submit</NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setSearch(true)} className="grid h-10 w-10 place-items-center rounded-full border md:hidden" aria-label="Search"><Search className="h-4 w-4" /></button>
            <ThemeToggle className="hidden sm:flex" />

            {/* My Library */}
            <div className="relative hidden sm:block" ref={libRef}>
              <button onClick={() => setLib((v) => !v)} aria-expanded={lib} className="btn-ghost h-10 px-3 sm:px-4" aria-label="My library">
                <Library className="h-4 w-4 text-accent" /><span className="hidden lg:inline">My Library</span>
                {libCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 font-mono text-[10px] text-white">{libCount}</span>}
              </button>
              <AnimatePresence>
                {lib && (
                  <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full mt-2 w-64 rounded-2xl border bg-surface p-2 shadow-lift">
                    <LibLink to="/favorites" icon={<Heart className="h-4 w-4" />} label="Favourites" count={favoriteIds.size} />
                    <LibLink to="/collections?tab=mine" icon={<FolderHeart className="h-4 w-4" />} label="My collections" />
                    <LibLink to="/compare" icon={<GitCompare className="h-4 w-4" />} label="Compare" count={compare.length} />
                    <LibLink to="/favorites#recent" icon={<History className="h-4 w-4" />} label="Recently viewed" />
                    {!user && <p className="border-t px-3 pb-1 pt-2 text-xs text-subtle"><Link to="/login" className="font-semibold text-accent">Sign in</Link> to sync your library across devices.</p>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user ? (
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenu((v) => !v)} className="flex items-center gap-1.5 rounded-full border p-1 pr-2 hover:bg-elev" aria-expanded={menu} aria-label="Account menu">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-accent to-accent2 text-sm font-bold text-white">{user.name[0]}</span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-muted sm:block" />
                </button>
                <AnimatePresence>
                  {menu && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.16 }}
                      className="absolute right-0 top-full mt-2 w-60 rounded-2xl border bg-surface p-2 shadow-lift">
                      <div className="px-3 py-2"><div className="truncate font-semibold">{user.name}</div><div className="truncate text-xs text-subtle">{user.email}</div></div>
                      <div className="my-1 border-t" />
                      {isStaff && <LibLink to="/admin" icon={<LayoutDashboard className="h-4 w-4" />} label="Admin dashboard" />}
                      <LibLink to="/profile" icon={<UserIcon className="h-4 w-4" />} label="Profile" />
                      <LibLink to="/submit" icon={<PlusCircle className="h-4 w-4" />} label="Submit a resource" />
                      <div className="my-1 border-t" />
                      <button onClick={async () => { await logout(); nav('/'); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-danger hover:bg-danger/10"><LogOut className="h-4 w-4" />Sign out</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="btn-primary hidden h-10 sm:inline-flex">Sign in</Link>
            )}
            <button onClick={() => setMobile(true)} className="grid h-10 w-10 place-items-center rounded-full border xl:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          </div>
        </div>
      </header>

      {/* Mobile / tablet drawer */}
      <AnimatePresence>
        {mobile && (
          <motion.div className="fixed inset-0 z-[70] xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobile(false)} />
            <motion.aside initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-l bg-surface p-5">
              <div className="mb-6 flex items-center justify-between"><Logo compact /><button onClick={() => setMobile(false)} className="grid h-10 w-10 place-items-center rounded-full border" aria-label="Close menu"><X className="h-5 w-5" /></button></div>
              <nav className="space-y-1">
                {[{ to: '/', label: 'Home' }, { to: '/explore', label: 'Catalog' }, { to: '/categories', label: 'All categories' }, ...HUBS, { to: '/game-setups', label: 'Game Setups' }, { to: '/collections', label: 'Collections' }, { to: '/favorites', label: 'Favourites' }, { to: '/compare', label: 'Compare' }, { to: '/submit', label: 'Submit a resource' }, { to: '/about', label: 'About' }, { to: '/contact', label: 'Contact' }].map((l) => (
                  <NavLink key={l.to} to={l.to} end className={({ isActive }) => cn('block rounded-xl px-4 py-3 text-base font-medium', isActive ? 'bg-accent/10 text-accent' : 'text-muted hover:bg-elev')}>{l.label}</NavLink>
                ))}
              </nav>
              <div className="mt-6 text-xs font-semibold uppercase tracking-wider text-subtle">Categories</div>
              <div className="mt-2 grid gap-0.5">
                {cats?.map((c) => (
                  <Link key={c.id} to={`/category/${c.slug}`} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted hover:bg-elev">
                    <CategoryIcon name={c.icon} className="h-4 w-4" style={{ color: c.color }} /><span className="flex-1">{c.name}</span><span className="font-mono text-[11px] text-subtle">{c.resource_count}</span>
                  </Link>
                ))}
              </div>
              <div className="mt-6 text-xs font-semibold uppercase tracking-wider text-subtle">Theme</div>
              <ThemePanel className="mt-3 rounded-2xl border p-4" />
              {!user && <Link to="/login" className="btn-primary mt-6">Sign in</Link>}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal open={search} onClose={() => setSearch(false)} title="Search the universe" wide>
        <div className="min-h-[340px]"><SearchBox autoFocus onDone={() => setSearch(false)} /></div>
      </Modal>
    </>
  );
}

function LibLink({ to, icon, label, count }: { to: string; icon: React.ReactNode; label: string; count?: number }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted hover:bg-elev hover:text-fg">
      <span className="text-accent">{icon}</span><span className="flex-1">{label}</span>
      {!!count && <span className="rounded-full bg-elev px-2 font-mono text-[11px] text-fg">{count}</span>}
    </Link>
  );
}
