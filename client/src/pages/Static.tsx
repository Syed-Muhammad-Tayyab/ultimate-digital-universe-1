import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BadgeCheck, Mail, MessageSquare, Radar, Send, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { api, ApiError } from '@/lib/api';
import { useSettings, useStats } from '@/hooks/useSettings';
import { Seo } from '@/components/ui/Seo';
import { Field, Input, Spinner, Textarea } from '@/components/ui/primitives';

function PageHero({ eyebrow, title, text }: { eyebrow: string; title: React.ReactNode; text?: string }) {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="grid-bg absolute inset-0 opacity-50" />
      <div className="absolute -top-24 left-1/4 h-72 w-[36rem] rounded-full bg-accent/15 blur-[120px]" />
      <div className="container relative py-16 sm:py-20">
        <div className="eyebrow mb-3">{eyebrow}</div>
        <h1 className="max-w-3xl text-4xl font-semibold sm:text-6xl">{title}</h1>
        {text && <p className="mt-5 max-w-2xl text-lg text-muted">{text}</p>}
      </div>
    </section>
  );
}

export function About() {
  const { data: s } = useSettings();
  const { data: st } = useStats();
  return (
    <>
      <Seo title="About us" description={s?.site.description} />
      <PageHero eyebrow="About" title={<>Mapping the <span className="text-gradient">digital universe</span></>} text={s?.site.description} />
      <div className="container grid gap-12 py-16 lg:grid-cols-2">
        <div className="space-y-5 leading-relaxed text-muted">
          <h2 className="text-2xl font-semibold text-fg">Why we built this</h2>
          <p>Finding the real download page for a tool shouldn’t mean wading through ad-stuffed mirrors, fake “download” buttons and bundled installers. Ultimate Digital Universe is a clean, curated directory that sends you straight to the official source — every time.</p>
          <p>We organise {st?.resources ?? 'hundreds of'} resources into {st?.categories ?? 20} categories and {st?.subcategories ?? 'hundreds of'} subcategories, covering cybersecurity, development, AI, gaming, creative work and everyday productivity.</p>
          <h2 className="pt-4 text-2xl font-semibold text-fg">How we verify links</h2>
          <p>Editors add links from the publisher’s own website or an authorised store (such as Steam, the Microsoft Store or GitHub Releases for open-source projects). An automated checker then visits each link on a schedule and records the result and date, which you’ll see on every resource page. Community reports flag anything that changes in between.</p>
          <p className="text-sm">Developed by <span className="font-semibold text-fg">{s?.site.developer || 'Syed Muhammad Tayyab'}</span>.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <figure className="overflow-hidden rounded-2xl border bg-surface shadow-ambient sm:col-span-2">
            <img src="/images/udu-banner.jpg" alt="Ultimate Digital Universe — every type of software: Linux, gaming, PC, mobile, web and cloud, operating systems" className="aspect-square w-full object-cover sm:aspect-[16/10]" loading="lazy" />
          </figure>
          {[
            { icon: BadgeCheck, t: 'Official sources only', d: 'No mirrors, no repacks, no hosted installers.' },
            { icon: Radar, t: 'Monitored links', d: 'Automated checks with a visible “last verified” date.' },
            { icon: Users, t: 'Community powered', d: 'Anyone can suggest tools or report a problem.' },
            { icon: Sparkles, t: 'Smart discovery', d: 'Describe what you need in plain language.' },
          ].map(({ icon: I, t, d }) => (
            <div key={t} className="card p-6"><div className="neu grid h-11 w-11 place-items-center rounded-xl text-accent"><I className="h-5 w-5" /></div><h3 className="mt-4 font-semibold">{t}</h3><p className="mt-1 text-sm text-muted">{d}</p></div>
          ))}
          <div className="card p-6 sm:col-span-2"><p className="text-sm text-muted">Product names, logos and trademarks belong to their respective owners. Listing a product does not imply endorsement by, or affiliation with, its publisher.</p></div>
        </div>
      </div>
    </>
  );
}

export function Contact() {
  const { data: s } = useSettings();
  const [f, setF] = useState({ name: '', email: '', subject: '', message: '', company_site: '' });
  const [err, setErr] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const m = useMutation({
    mutationFn: () => api.post('community/contact', { ...f, company_site: f.company_site || undefined }),
    onSuccess: () => { setSent(true); toast.success('Message sent — we’ll get back to you soon.'); },
    onError: (e: Error) => { if (e instanceof ApiError) setErr(e.fields || {}); toast.error(e.message); },
  });
  return (
    <>
      <Seo title="Contact us" description="Questions, partnerships or corrections — get in touch." />
      <PageHero eyebrow="Contact" title="Let’s talk" text="Questions, partnership ideas or a correction to a listing? Send us a message." />
      <div className="container grid gap-10 py-16 lg:grid-cols-[1fr_1.5fr]">
        <div className="space-y-4">
          <div className="card flex gap-4 p-5"><Mail className="h-5 w-5 text-accent" /><div><div className="font-semibold">Email</div><a href={`mailto:${s?.site.contactEmail}`} className="text-sm text-muted hover:text-fg">{s?.site.contactEmail}</a></div></div>
          <div className="card flex gap-4 p-5"><MessageSquare className="h-5 w-5 text-accent" /><div><div className="font-semibold">Report a listing</div><p className="text-sm text-muted">Use “Report a broken link” on any resource page for the fastest fix.</p></div></div>
          <div className="card flex gap-4 p-5"><Send className="h-5 w-5 text-accent" /><div><div className="font-semibold">Suggest a tool</div><Link to="/submit" className="text-sm text-accent">Submit a resource →</Link></div></div>
        </div>
        {sent ? (
          <div className="card grid place-items-center p-10 text-center"><div><ShieldCheck className="mx-auto h-12 w-12 text-ok" /><h2 className="mt-4 text-2xl font-semibold">Message received</h2><p className="mt-2 text-muted">Thanks, {f.name.split(' ')[0]}. We usually reply within two working days.</p></div></div>
        ) : (
          <form className="card space-y-4 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" error={err.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} invalid={!!err.name} /></Field>
              <Field label="Email" error={err.email}><Input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} invalid={!!err.email} /></Field>
            </div>
            <Field label="Subject" error={err.subject}><Input value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} invalid={!!err.subject} /></Field>
            <Field label="Message" error={err.message}><Textarea rows={6} maxLength={4000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} invalid={!!err.message} /></Field>
            <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden value={f.company_site} onChange={(e) => setF({ ...f, company_site: e.target.value })} />
            <button className="btn-primary h-12 w-full" disabled={m.isPending}>{m.isPending && <Spinner />}Send message</button>
          </form>
        )}
      </div>
    </>
  );
}

function Legal({ title, updated, sections }: { title: string; updated: string; sections: [string, string][] }) {
  return (
    <>
      <Seo title={title} />
      <PageHero eyebrow="Legal" title={title} text={`Last updated ${updated}`} />
      <div className="container max-w-3xl py-16">
        <div className="space-y-10">
          {sections.map(([h, b]) => (
            <section key={h}><h2 className="text-xl font-semibold">{h}</h2><p className="mt-3 whitespace-pre-line leading-relaxed text-muted">{b}</p></section>
          ))}
        </div>
      </div>
    </>
  );
}

export const Privacy = () => (
  <Legal title="Privacy Policy" updated="December 2026" sections={[
    ['Overview', 'This policy explains what information Ultimate Digital Universe (“we”) collects when you use the website and how it is used. You can browse the directory without creating an account.'],
    ['Information we collect', '• Account data you provide: name, email address and a securely hashed password.\n• Library data: favourites, collections and recently viewed resources when you are signed in.\n• Submissions, reports, contact messages and newsletter sign-ups you choose to send.\n• Aggregate usage: page views and outbound link clicks per resource, stored as counts without personal identifiers. Search terms are stored without linking them to you.'],
    ['Local storage', 'We store your theme preference, guest favourites, compare tray and recently viewed list in your browser’s local storage. You can clear it at any time from your browser settings.'],
    ['Cookies', 'We use one strictly necessary, httpOnly session cookie to keep you signed in. We do not use advertising or cross-site tracking cookies.'],
    ['Third-party services', 'Resource icons are loaded from Google’s public favicon service and photography from Unsplash. Outbound links take you to third-party websites governed by their own privacy policies.'],
    ['Your rights', 'You can update your profile, export or delete your collections, and request deletion of your account by contacting us. Newsletter subscribers can unsubscribe at any time.'],
    ['Security', 'Passwords are hashed with bcrypt, sessions are signed, inputs are validated server-side and requests are rate-limited. No system is perfectly secure, but we work to protect your data.'],
    ['Contact', 'Questions about privacy? Reach us through the Contact page.'],
  ]} />
);

export const Terms = () => (
  <Legal title="Terms & Conditions" updated="December 2026" sections={[
    ['Acceptance', 'By using Ultimate Digital Universe you agree to these terms. If you do not agree, please do not use the website.'],
    ['What we provide', 'A directory of links to official websites and authorised distribution platforms for software, games, web applications and digital services. We do not host, distribute or modify third-party software or game files.'],
    ['Third-party content', 'Listed products are owned by their respective publishers. We are not responsible for third-party websites, software, licences, pricing or availability. Always review a publisher’s own terms before downloading or purchasing.'],
    ['Responsible use', 'Security tools listed in the Cybersecurity category must only be used on systems you own or have explicit written permission to test. Misuse may be illegal.'],
    ['User contributions', 'When you submit a resource, report or collection, you confirm it is accurate to the best of your knowledge and that you have the right to share it. We may edit, decline or remove contributions.'],
    ['Accounts', 'You are responsible for keeping your credentials secure. We may suspend accounts that abuse the service, attempt unauthorised access or submit spam.'],
    ['Disclaimer', 'The service is provided “as is” without warranties. Although we verify links, we cannot guarantee that every link is always current or that third-party software is free from defects.'],
    ['Changes', 'We may update these terms. Continued use after changes means you accept the revised terms.'],
  ]} />
);
