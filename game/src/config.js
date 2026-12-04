// The game's numbers: one place for every rule the how-to screen states.
export const ROUND_SECONDS = 30;
export const WRONG_COST_SECONDS = 5;
export const POINTS_PER_WORD = 10;
/** Points on top of the flat 10, one per letter of the word found. */
export const POINTS_PER_LETTER = 1;
/** Time bonus per second left when a round ends with every rhyme found. */
export const PERFECT_BONUS_PER_SECOND = 2;

/** End-of-game ranks by share of the 55 hidden rhymes found. */
export const RANKS = [
  { min: 1.0, title: 'PERFECT ECHO', blurb: 'Every single rhyme. The rack had nothing left to hide.' },
  { min: 0.7, title: 'ECHO MASTER', blurb: 'The rhymes hear you coming.' },
  { min: 0.4, title: 'RHYME HUNTER', blurb: 'A sharp ear — a few echoes still got away.' },
  { min: 0.0, title: 'ECHO ROOKIE', blurb: 'The rack is patient. Play again and listen closer.' },
];

export function rankFor(found, total) {
  const share = total === 0 ? 0 : found / total;
  for (const rank of RANKS) if (share >= rank.min) return rank;
  return RANKS[RANKS.length - 1];
}
