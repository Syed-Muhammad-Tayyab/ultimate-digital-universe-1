import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { Spinner } from '@/components/ui/primitives';
import { cn } from '@/lib/utils';

export function NewsletterForm({ compact }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [hp, setHp] = useState('');
  const [done, setDone] = useState(false);
  const m = useMutation({
    mutationFn: () => api.post('community/newsletter', { email, company_site: hp || undefined }),
    onSuccess: () => { setDone(true); toast.success('You’re subscribed — welcome to the universe!'); },
    onError: (e: Error) => toast.error(e.message),
  });
  if (done) return <p className="flex items-center gap-2 text-sm text-ok"><Check className="h-4 w-4" /> Subscribed. Watch your inbox for the weekly digest.</p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className={cn('flex gap-2', compact ? '' : 'flex-col sm:flex-row')}>
      <label className="sr-only" htmlFor={compact ? 'nl-f' : 'nl-h'}>Email address</label>
      <input id={compact ? 'nl-f' : 'nl-h'} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
        className={cn('input', compact ? 'h-10' : 'h-12 flex-1')} />
      <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={hp} onChange={(e) => setHp(e.target.value)} name="company_site" />
      <button className={cn('btn-primary', compact ? 'h-10 px-3' : 'h-12 px-6')} disabled={m.isPending} aria-label="Subscribe">
        {m.isPending ? <Spinner /> : compact ? <ArrowRight className="h-4 w-4" /> : <>Subscribe <ArrowRight className="h-4 w-4" /></>}
      </button>
    </form>
  );
}
