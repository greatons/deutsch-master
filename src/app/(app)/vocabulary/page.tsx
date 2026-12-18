'use client';
import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import clsx from 'clsx';
import { toast } from 'sonner';
import { BookOpen, CheckCircle2, Layers, Play, Search, X } from 'lucide-react';
import { useAuth } from '@/components/Providers';
import { AdBanner, EmptyState, ErrorState, GenderBadge, PageHeader, PageSkeleton, ProgressBar, SpeakButton, Spinner, useAsync } from '@/components/ui';
import { Flashcards } from '@/components/Flashcards';
import { getMastery, getVocabulary, markVocabMastered } from '@/lib/data';
import { CATEGORIES, CATEGORY_LABELS, type Category, type Gender, type MasteryRow } from '@/lib/types';
import { isMastered } from '@/lib/srs';

const PAGE = 60;

function VocabularyInner() {
  const params = useSearchParams();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<Category | 'all'>('all');
  const [gender, setGender] = useState<Gender | 'all'>('all');
  const [level, setLevel] = useState<'all' | 'A1' | 'A2'>('all');
  const [status, setStatus] = useState<'all' | 'new' | 'learning' | 'mastered'>('all');
  const [limit, setLimit] = useState(PAGE);
  const [flash, setFlash] = useState(params.get('flashcards') === '1' || params.get('review') === '1');
  const [marking, setMarking] = useState<number | null>(null);

  const { data, error, loading, reload } = useAsync(async () => {
    const [vocab, mastery] = await Promise.all([getVocabulary(), user ? getMastery() : Promise.resolve(new Map<number, MasteryRow>())]);
    return { vocab, mastery };
  }, [user?.id]);

  useEffect(() => setLimit(PAGE), [q, cat, gender, level, status]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const s = q.trim().toLowerCase();
    return data.vocab.filter((v) => {
      if (cat !== 'all' && v.category !== cat) return false;
      if (gender !== 'all' && v.gender !== gender) return false;
      if (level !== 'all' && v.level !== level) return false;
      const m = data.mastery.get(v.id);
      if (status === 'new' && m) return false;
      if (status === 'mastered' && !(m && isMastered(m))) return false;
      if (status === 'learning' && (!m || isMastered(m))) return false;
      if (s && !`${v.word} ${v.plural ?? ''} ${v.english}`.toLowerCase().includes(s)) return false;
      return true;
    });
  }, [data, q, cat, gender, level, status]);

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return null;

  if (flash) {
    return <Flashcards vocab={cat === 'all' ? data.vocab : data.vocab.filter((v) => v.category === cat)} mastery={data.mastery} onExit={() => { setFlash(false); reload(); }} />;
  }

  const masteredCount = [...data.mastery.values()].filter((m) => isMastered(m)).length;

  return (
    <div>
      <PageHeader title="Vocabulary" subtitle={`${data.vocab.length.toLocaleString()} German nouns with article, plural and example sentence.`}
        action={<div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setFlash(true)}><Layers className="h-4 w-4" aria-hidden />Flashcards</button>
          <Link href={`/quiz/play?mode=practice${cat !== 'all' ? `&category=${cat}` : ''}`} className="btn-primary"><Play className="h-4 w-4" aria-hidden />Practise{cat !== 'all' ? ` ${CATEGORY_LABELS[cat]}` : ''}</Link>
        </div>} />

      {user && (
        <div className="card mb-5 flex flex-wrap items-center gap-4 p-4">
          <div className="min-w-[10rem] flex-1"><div className="text-sm font-semibold">{masteredCount} of {data.vocab.length} mastered</div><ProgressBar value={masteredCount / data.vocab.length} className="mt-2" label="Vocabulary mastered" /></div>
          <div className="flex gap-4 text-xs muted"><span><b className="art-masculine">der</b> masculine</span><span><b className="art-feminine">die</b> feminine</span><span><b className="art-neuter">das</b> neuter</span><span><b className="art-plural">die</b> plural</span></div>
        </div>
      )}

      {/* Filters — one row */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[12rem] flex-1">
          <span className="sr-only">Search vocabulary</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 muted" aria-hidden />
          <input className="input pl-9" placeholder="Search German or English…" value={q} onChange={(e) => setQ(e.target.value)} />
          {q && <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1 muted" onClick={() => setQ('')} aria-label="Clear search"><X className="h-4 w-4" /></button>}
        </label>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value as Category | 'all')} aria-label="Topic">
          <option value="all">All topics</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
        </select>
        <select className="input w-auto" value={gender} onChange={(e) => setGender(e.target.value as Gender | 'all')} aria-label="Gender">
          <option value="all">All genders</option><option value="masculine">der · masculine</option><option value="feminine">die · feminine</option><option value="neuter">das · neuter</option>
        </select>
        <select className="input w-auto" value={level} onChange={(e) => setLevel(e.target.value as 'all' | 'A1' | 'A2')} aria-label="Level">
          <option value="all">A1 + A2</option><option value="A1">A1</option><option value="A2">A2</option>
        </select>
        {user && (
          <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Learning status">
            <option value="all">Any status</option><option value="new">New</option><option value="learning">Learning</option><option value="mastered">Mastered</option>
          </select>
        )}
      </div>

      <p className="mb-3 text-sm muted" aria-live="polite">{filtered.length} words</p>
      {filtered.length === 0 ? (
        <EmptyState icon={<BookOpen className="h-6 w-6" />} title="No words match" body="Try a different search or filter." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, limit).map((v) => {
            const m = data.mastery.get(v.id);
            const mastered = m ? isMastered(m) : false;
            return (
              <li key={v.id} className={clsx('rounded-2xl border p-4', `bg-art-${v.gender}`)}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-display text-xl font-bold"><span className={`art-${v.gender}`}>{v.article}</span> {v.word}</div>
                    <div className="text-sm muted">the {v.english}</div>
                  </div>
                  <SpeakButton text={`${v.article} ${v.word}`} />
                </div>
                <dl className="mt-3 space-y-1 text-sm">
                  <div className="flex gap-2"><dt className="w-14 shrink-0 text-xs font-semibold uppercase muted">Plural</dt><dd>{v.plural ? <><span className="art-plural font-semibold">die</span> {v.plural}</> : <span className="muted">no plural</span>}</dd></div>
                  <div className="flex items-center gap-2"><dt className="w-14 shrink-0 text-xs font-semibold uppercase muted">Gender</dt><dd><GenderBadge gender={v.gender} /> <span className="ml-1 text-xs muted">{CATEGORY_LABELS[v.category]} · {v.level}</span></dd></div>
                </dl>
                <p className="mt-3 border-t border-black/5 pt-3 text-sm dark:border-white/10"><span className="font-medium">{v.example_de}</span><br /><span className="muted">{v.example_en}</span></p>
                {user && (
                  <div className="mt-3 flex items-center gap-2">
                    <ProgressBar value={(m?.mastery ?? 0) / 100} className="h-1.5" label={`Mastery of ${v.word}`} />
                    <span className="w-10 text-right text-xs tabular-nums muted">{m?.mastery ?? 0}%</span>
                    {mastered ? <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" aria-label="Mastered" /> : (
                      <button className="shrink-0 text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300" disabled={marking === v.id}
                        onClick={async () => {
                          setMarking(v.id);
                          try { await markVocabMastered(v.id); toast.success(`${v.article} ${v.word} marked as mastered`); reload(); }
                          catch (e) { toast.error((e as Error).message); }
                          setMarking(null);
                        }}>{marking === v.id ? <Spinner /> : 'I know this'}</button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {limit < filtered.length && <div className="mt-6 text-center"><button className="btn-secondary" onClick={() => setLimit((l) => l + PAGE)}>Show more ({filtered.length - limit} left)</button></div>}
      <AdBanner placement="vocabulary" />
    </div>
  );
}

export default function VocabularyPage() {
  return <Suspense fallback={<PageSkeleton />}><VocabularyInner /></Suspense>;
}
