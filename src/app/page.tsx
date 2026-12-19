import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, BarChart3, Brain, CalendarCheck, Check, Flame, Layers, ListChecks, Medal, Palette, RefreshCw, Sparkles, Target, Zap } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { SiteFooter } from '@/components/SiteFooter';
import { LandingAuthButtons, LandingNavAuth } from '@/components/LandingAuth';
import { SITE } from '@/lib/config';

export const metadata: Metadata = {
  title: { absolute: 'Deutsch Master — Finally Understand German Articles (der, die, das)' },
  alternates: { canonical: '/' },
};

const FAQ = [
  { q: 'Is Deutsch Master free?', a: 'Yes. All lessons, the 1,000+ word vocabulary and every quiz mode are free. The site is supported by unobtrusive banner ads that never appear over quiz answers or inside lessons.' },
  { q: 'Which level is it for?', a: 'Complete beginners (A1) up to early A2. The learning path starts with der, die and das and moves through the four cases, pronouns, sentence structure and prepositions.' },
  { q: 'Do I need an account?', a: 'No. There is no sign-up. Your XP, streaks, mistakes and vocabulary mastery are saved on your own device. If you uninstall the app or clear your browser data, that progress is deleted.' },
  { q: 'Does it work offline?', a: 'No. Deutsch Master is an online app: lessons, vocabulary and quizzes load from the internet each time, so you need a connection. It works on any normal mobile connection.' },
  { q: 'Is there an Android app?', a: 'Yes. The Android app needs an internet connection and keeps your progress inside the app on your phone. Uninstalling the app deletes that progress.' },
  { q: 'How does the review system decide what I practise?', a: 'Every word has a mastery score. Words you get wrong come back within minutes; words you know come back after days or weeks. The app also tracks which articles and cases you confuse and gives you more practice on them.' },
];

const FEATURES = [
  { icon: Palette, title: 'Colour-coded articles', body: 'der is blue, die is red, das is green, plurals are orange — everywhere in the app, so gender sticks visually.' },
  { icon: Layers, title: '51 bite-sized lessons', body: '10 A1 units: gender, all four cases, indefinite articles, pronouns, sentence structure, prepositions and everyday topics.' },
  { icon: Brain, title: '15 quiz types', body: 'Articles, translation, gender, cases, sentence correction, timed and mastery challenges — generated from real grammar rules.' },
  { icon: RefreshCw, title: 'Spaced repetition', body: 'An SM-2-inspired system schedules each noun just before you would forget it.' },
  { icon: Target, title: 'Smart weakness detection', body: 'Mix up der and das, or Akkusativ and Dativ? You will get targeted practice until it clicks.' },
  { icon: ListChecks, title: 'Mistake tracking', body: 'Every wrong answer is saved with an explanation. Review them, filter by topic, and practise only your mistakes.' },
];

export default function Landing() {
  const jsonLd = [
    { '@context': 'https://schema.org', '@type': 'WebApplication', name: SITE.name, url: SITE.url, applicationCategory: 'EducationalApplication', operatingSystem: 'Web, Android', description: SITE.description, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, inLanguage: 'en', educationalLevel: 'A1–A2' },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ];
  return (
    <div className="min-h-dvh">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="sticky top-0 z-30 border-b border-line/70 bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" aria-label="Deutsch Master home"><Logo /></Link>
          <nav className="flex items-center gap-1 text-sm" aria-label="Primary">
            <Link href="/learn" className="btn-ghost hidden sm:inline-flex">Lessons</Link>
            <Link href="/grammar" className="btn-ghost hidden sm:inline-flex">Grammar</Link>
            <Link href="/vocabulary" className="btn-ghost hidden md:inline-flex">Vocabulary</Link>
            <LandingNavAuth />
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_30rem_at_70%_-10%,rgb(18_183_106/0.14),transparent),radial-gradient(40rem_20rem_at_0%_20%,rgb(37_99_235/0.08),transparent)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pb-16 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
            <div>
              <p className="chip mb-5 border-brand-200 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-300"><Sparkles className="h-3.5 w-3.5" aria-hidden />German Made Simple. Grammar Made Natural.</p>
              <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                Finally Understand <span className="relative whitespace-nowrap text-brand-600 dark:text-brand-400">German Articles.</span>
              </h1>
              <p className="mt-5 max-w-xl text-lg muted">Master <b className="art-masculine">der</b>, <b className="art-feminine">die</b>, <b className="art-neuter">das</b>, and German grammar through interactive lessons, smart quizzes, and personalized learning.</p>
              <LandingAuthButtons />
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm muted">
                {['1,000+ nouns with articles & plurals', 'No sign-up needed', 'Free to use'].map((t) => <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-brand-600" aria-hidden />{t}</li>)}
              </ul>
            </div>

            {/* Quiz preview */}
            <div className="relative" aria-label="Quiz preview">
              <div className="card rotate-1 p-6 shadow-lift sm:p-8">
                <p className="text-center text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-400">Choose the correct article</p>
                <p className="my-6 text-center font-display text-3xl font-bold">Ich sehe <span className="rounded-lg border-b-4 border-brand-400 px-2 text-transparent">___</span> Mann.</p>
                <p className="-mt-3 mb-5 text-center text-sm muted">“I see the man.”</p>
                <div className="grid grid-cols-2 gap-3">
                  {['der', 'den', 'dem', 'des'].map((o) => (
                    <div key={o} className={`rounded-2xl border-2 px-4 py-3 text-center text-lg font-semibold ${o === 'den' ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/15' : 'border-line'}`}>{o}{o === 'den' && <Check className="ml-1.5 inline h-4 w-4 text-brand-600" aria-hidden />}</div>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl border border-brand-200 bg-brand-50 p-4 text-sm dark:border-brand-500/30 dark:bg-brand-500/10">
                  <b>Richtig!</b> Mann is masculine. Here it is the direct object, so it is Akkusativ → <b className="art-masculine">den</b> Mann. In the Akkusativ, der changes to den.
                </div>
              </div>
              <div className="card absolute -bottom-6 -left-4 hidden -rotate-3 items-center gap-3 px-4 py-3 sm:flex">
                <Flame className="h-6 w-6 text-orange-500" aria-hidden /><div><div className="text-xs muted">Keep your streak</div><div className="font-display font-bold">Learn a little every day</div></div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="features">
          <h2 id="features" className="text-center font-display text-3xl font-bold tracking-tight">Everything you need to master German grammar</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center muted">Short lessons, visual learning, interactive exercises, spaced repetition and personalised quizzes — built for English-speaking learners.</p>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <div key={title} className="card p-6">
                <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"><Icon className="h-5 w-5" aria-hidden /></div>
                <h3 className="font-display text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-sm muted">{body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Grammar + vocab preview */}
        <section className="border-y border-line bg-surface" aria-labelledby="grammar-preview">
          <div className="mx-auto grid grid-cols-1 max-w-6xl gap-10 px-6 py-16 lg:grid-cols-2">
            <div>
              <h2 id="grammar-preview" className="font-display text-3xl font-bold tracking-tight">The whole article system on one page</h2>
              <p className="mt-3 muted">Clear tables, plain-English explanations, colour-coded examples, memory tips and common mistakes for every case.</p>
              <div className="card mt-6 overflow-x-auto">
                <table className="w-full text-center text-sm">
                  <caption className="sr-only">Definite articles by case and gender</caption>
                  <thead><tr className="border-b border-line text-xs uppercase muted"><th className="p-3 text-left">Case</th><th className="p-3">Masc.</th><th className="p-3">Fem.</th><th className="p-3">Neut.</th><th className="p-3">Plural</th></tr></thead>
                  <tbody className="font-semibold">
                    {[['Nominativ', 'der', 'die', 'das', 'die'], ['Akkusativ', 'den', 'die', 'das', 'die'], ['Dativ', 'dem', 'der', 'dem', 'den'], ['Genitiv', 'des', 'der', 'des', 'der']].map(([c, ...r]) => (
                      <tr key={c} className="border-b border-line last:border-0"><th scope="row" className="p-3 text-left font-medium">{c}</th><td className="art-masculine p-3">{r[0]}</td><td className="art-feminine p-3">{r[1]}</td><td className="art-neuter p-3">{r[2]}</td><td className="art-plural p-3">{r[3]}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Link href="/grammar" className="btn-secondary mt-5">Open the grammar reference <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </div>
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight">1,000+ real nouns, with article and plural</h2>
              <p className="mt-3 muted">Every word comes with its gender, plural, an example sentence and translation — across 22 everyday topics.</p>
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { a: 'der', w: 'Tisch', p: 'Tische', e: 'table', g: 'masculine' },
                  { a: 'die', w: 'Lampe', p: 'Lampen', e: 'lamp', g: 'feminine' },
                  { a: 'das', w: 'Buch', p: 'Bücher', e: 'book', g: 'neuter' },
                  { a: 'der', w: 'Bahnhof', p: 'Bahnhöfe', e: 'train station', g: 'masculine' },
                ].map((v) => (
                  <div key={v.w} className={`rounded-2xl border p-4 bg-art-${v.g}`}>
                    <div className="font-display text-xl font-bold"><span className={`art-${v.g}`}>{v.a}</span> {v.w}</div>
                    <div className="text-sm muted">the {v.e}</div>
                    <div className="mt-2 text-sm"><span className="art-plural font-semibold">die</span> {v.p}</div>
                  </div>
                ))}
              </div>
              <Link href="/vocabulary" className="btn-secondary mt-5">Browse vocabulary <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            </div>
          </div>
        </section>

        {/* Dashboard + gamification */}
        <section className="mx-auto max-w-6xl px-6 py-16" aria-labelledby="progress-preview">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div className="card p-6" aria-label="Example dashboard (illustration)">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wide muted">Example dashboard</p>
              <div className="grid grid-cols-3 gap-3">
                {[{ i: Zap, l: 'Total XP', c: 'text-brand-600' }, { i: Flame, l: 'Day streak', c: 'text-orange-500' }, { i: Medal, l: 'Achievements', c: 'text-violet-500' }].map(({ i: I, l, c }) => (
                  <div key={l} className="rounded-2xl bg-surface-muted p-3 text-center"><I className={`mx-auto h-5 w-5 ${c}`} aria-hidden /><div className="mt-1 text-xs muted">{l}</div></div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-surface-muted p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><BarChart3 className="h-4 w-4" aria-hidden />Your weak areas</div>
                <p className="text-sm muted">Your real accuracy per topic appears here after a few quizzes, with a one-tap review for each weak spot.</p>
              </div>
            </div>
            <div>
              <h2 id="progress-preview" className="font-display text-3xl font-bold tracking-tight">Stay motivated, see real progress</h2>
              <ul className="mt-6 space-y-4">
                {[
                  { i: Zap, t: 'Earn XP', b: '+5 XP per correct answer, +25 XP for a lesson, +20 XP for a perfect quiz, +50 XP for finishing your daily challenges.' },
                  { i: Medal, t: 'Level up', b: 'Climb from Anfänger to Deutsch-Profi and beyond, and unlock achievements like Article Master and Case Champion.' },
                  { i: Flame, t: 'Keep your streak', b: 'Learn every day — streaks use your own timezone, so midnight is your midnight.' },
                  { i: CalendarCheck, t: 'Daily challenges', b: 'Three fresh goals every day, from learning 10 new nouns to scoring 80% in a mixed quiz.' },
                ].map(({ i: I, t, b }) => (
                  <li key={t} className="flex gap-4"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"><I className="h-5 w-5" aria-hidden /></div><div><h3 className="font-display font-bold">{t}</h3><p className="text-sm muted">{b}</p></div></li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-line bg-surface" aria-labelledby="faq">
          <div className="mx-auto max-w-3xl px-6 py-16">
            <h2 id="faq" className="text-center font-display text-3xl font-bold tracking-tight">Frequently asked questions</h2>
            <div className="mt-8 space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="card group p-5">
                  <summary className="cursor-pointer list-none font-semibold marker:hidden">{f.q}<span className="float-right text-ink-muted transition group-open:rotate-45">+</span></summary>
                  <p className="mt-3 text-sm muted">{f.a}</p>
                </details>
              ))}
            </div>
            <div className="mt-10 text-center"><Link href="/learn" className="btn-primary px-6 py-3 text-base">Start learning <ArrowRight className="h-4 w-4" aria-hidden /></Link></div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
