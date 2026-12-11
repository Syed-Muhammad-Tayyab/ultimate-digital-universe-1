import { AnimatePresence, motion } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { GitCompare, X } from 'lucide-react';
import { useLibrary } from '@/context/library';

export function CompareTray() {
  const { compare, toggleCompare, clearCompare } = useLibrary();
  const { pathname } = useLocation();
  const show = compare.length > 0 && pathname !== '/compare' && !pathname.startsWith('/admin');
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 120, opacity: 0 }}
          className="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl sm:bottom-6">
          <div className="glass-strong flex items-center gap-3 rounded-2xl p-3 pl-4 shadow-glow">
            <GitCompare className="h-5 w-5 shrink-0 text-accent" />
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto scrollbar-none">
              {compare.map((s) => (
                <span key={s} className="chip h-8 shrink-0 capitalize">
                  {s.replace(/-/g, ' ')}
                  <button onClick={() => toggleCompare(s)} aria-label={`Remove ${s} from compare`}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <button onClick={clearCompare} className="hidden text-xs text-muted hover:text-fg sm:block">Clear</button>
            <Link to="/compare" className="btn-primary h-9 shrink-0">Compare {compare.length}</Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
