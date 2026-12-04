// The word data behind Echo Rack: rhyme families and the 12 rounds.
// A rhyme is a word in the target's family. A round's rack holds 7 letters;
// every answer must be spelled from the rack alone. The lists below were
// checked so every round hides at least 2 rhymes (55 in all).
export const FAMILIES = {
  LIGHT: ['LIGHT', 'NIGHT', 'RIGHT', 'TIGHT', 'BRIGHT', 'FLIGHT', 'SLIGHT', 'MIGHT', 'SIGHT', 'HEIGHT', 'FIGHT', 'KNIGHT', 'WHITE', 'QUITE', 'DELIGHT', 'MIDNIGHT', 'TONIGHT', 'FRIGHT'],
  RAIN: ['RAIN', 'TRAIN', 'BRAIN', 'CHAIN', 'PLAIN', 'MAIN', 'PAIN', 'GAIN', 'STAIN', 'GRAIN', 'SPRAIN', 'AGAIN', 'DRAIN', 'VAIN', 'SPAIN'],
  DAY: ['DAY', 'PLAY', 'SAY', 'WAY', 'STAY', 'PRAY', 'GRAY', 'TRAY', 'CLAY', 'SPRAY', 'TODAY', 'AWAY', 'DELAY', 'RELAY', 'SWAY', 'MAY', 'BAY', 'HAY', 'LAY', 'PAY', 'JAY'],
  CAT: ['CAT', 'HAT', 'BAT', 'SAT', 'MAT', 'RAT', 'FAT', 'PAT', 'FLAT', 'CHAT', 'THAT', 'BRAT', 'SPAT', 'SCAT', 'GNAT'],
  STAR: ['STAR', 'FAR', 'CAR', 'BAR', 'JAR', 'TAR', 'SCAR', 'SPAR', 'CHAR', 'GUITAR', 'PAR'],
  MOON: ['MOON', 'SOON', 'NOON', 'SPOON', 'CROON', 'BOON', 'LOON', 'SWOON', 'GOON', 'COON', 'TOON'],
  KING: ['KING', 'SING', 'RING', 'WING', 'THING', 'BRING', 'SPRING', 'STING', 'SWING', 'FLING', 'STRING', 'CLING', 'SLING', 'WRING'],
  BALL: ['BALL', 'FALL', 'CALL', 'TALL', 'WALL', 'HALL', 'SMALL', 'STALL', 'MALL', 'CRAWL', 'BRAWL', 'SHALL'],
  FIRE: ['FIRE', 'TIRE', 'WIRE', 'HIRE', 'HIGHER', 'BUYER', 'DIRE', 'LIAR', 'PRIOR', 'MIRE', 'SIRE', 'FLYER'],
  CAKE: ['CAKE', 'LAKE', 'MAKE', 'TAKE', 'BAKE', 'FAKE', 'RAKE', 'SNAKE', 'SHAKE', 'WAKE', 'BRAKE', 'FLAKE', 'SAKE', 'STAKE', 'QUAKE'],
  DOG: ['DOG', 'LOG', 'FOG', 'BOG', 'HOG', 'JOG', 'FROG', 'CLOG', 'SMOG', 'TOG'],
  SUN: ['SUN', 'FUN', 'RUN', 'BUN', 'GUN', 'PUN', 'SPUN', 'STUN', 'BEGUN', 'DUN', 'NUN', 'SHUN'],
};

/** One round: the word to rhyme with, and the 7-letter rack to spell from. */
export const ROUNDS = [
  { target: 'LIGHT', rack: 'TIGHTNE' },
  { target: 'RAIN', rack: 'TRAINBP' },
  { target: 'DAY', rack: 'PLAYSTR' },
  { target: 'CAT', rack: 'HATBFLN' },
  { target: 'STAR', rack: 'CARFBSU' },
  { target: 'MOON', rack: 'SOONPCN' },
  { target: 'KING', rack: 'SINGRWT' },
  { target: 'BALL', rack: 'FALLCTW' },
  { target: 'FIRE', rack: 'TIREWHS' },
  { target: 'CAKE', rack: 'LAKEMTS' },
  { target: 'DOG', rack: 'FROGLCB' },
  { target: 'SUN', rack: 'FUNRGBP' },
];

/** True when `word` can be spelled from the rack's letters, each used once. */
export function spellable(word, rack) {
  const left = {};
  for (const ch of rack) left[ch] = (left[ch] ?? 0) + 1;
  for (const ch of word) {
    if (!left[ch]) return false;
    left[ch] -= 1;
  }
  return true;
}

/** Every rhyme of a round's target that its rack can spell (target itself excluded). */
export function validAnswers(round) {
  return FAMILIES[round.target].filter(
    (word) => word !== round.target && spellable(word, round.rack),
  );
}

/** All rhymes hidden across the game, for the final tally. */
export const TOTAL_POSSIBLE = ROUNDS.reduce(
  (sum, round) => sum + validAnswers(round).length,
  0,
);
