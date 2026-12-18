import type { Slot } from '@/lib/grammar';
import { colorSegments } from '@/lib/grammar';

/**
 * Colour-codes article forms in German text by the gender of the noun that follows
 * (e.g. "mit der Straßenbahn" → feminine, "den Kindern" → plural). Ambiguous articles
 * whose noun is unknown are shown in bold without colour rather than guessed.
 * Works in both server and client components (no hooks).
 */
export function ColoredSentence({ text, gender, nouns }: { text: string; gender?: Slot; nouns?: Map<string, Slot> }) {
  return (
    <>
      {colorSegments(text, nouns, gender).map((s, i) =>
        s.article ? <span key={i} className={s.slot ? `art-${s.slot} font-semibold` : 'font-semibold'}>{s.text}</span> : <span key={i}>{s.text}</span>)}
    </>
  );
}
