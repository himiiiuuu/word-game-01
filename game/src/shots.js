// The screenshot scenes behind ?shot=start|play|feedback|end. Each one
// drives the real world forward with fixed moves, so every frame is what a
// short game really looks like and the same query always gives the same frame.
import { ROUND_SECONDS } from './config.js';
import { ROUNDS } from './words.js';
import { answersOf, newWorld, nextRound, startGame, submitGuess, tick } from './world.js';

/** Tap a word's letters, left to right, using each rack tile at most once. */
function typeWord(state, word) {
  const rackLetters = ROUNDS[state.roundIndex].rack.split('');
  const used = new Set(state.guess);
  for (const letter of word) {
    for (let index = 0; index < rackLetters.length; index += 1) {
      if (rackLetters[index] === letter && !used.has(index)) {
        used.add(index);
        state.guess.push(index);
        break;
      }
    }
  }
}

/** Jump a fresh world straight to `roundIndex` with a clean round. */
function jumpToRound(state, roundIndex) {
  state.roundIndex = roundIndex;
  state.found = [];
  state.guess = [];
  state.secondsLeft = ROUND_SECONDS;
  state.roundOver = false;
  state.roundOverReason = '';
  state.roundBonus = 0;
  state.score = 0;
  state.totalFound = 0;
}

/**
 * Stage `name` on a fresh world and return it: 'start' shows the how-to
 * screen, 'play' a round in progress, 'feedback' a wrong guess being
 * corrected, 'end' the final score. Any other name is 'start'.
 */
export function stageShot(name, world) {
  const state = world ?? newWorld();
  if (name === 'play') {
    startGame(state);
    // Round 3 (DAY): two rhymes found, a third half-typed, 18s left.
    jumpToRound(state, 2);
    typeWord(state, 'PLAY');
    submitGuess(state);
    typeWord(state, 'SAY');
    submitGuess(state);
    typeWord(state, 'PRAY');
    state.secondsLeft = 18;
    state.message = '✓ SAY rhymes with DAY! +13  (2 of 8 found)';
    state.messageKind = 'good';
    return state;
  }
  if (name === 'feedback') {
    startGame(state);
    // Round 5 (STAR): two rhymes found, then a wrong guess, −5s.
    jumpToRound(state, 4);
    typeWord(state, 'CAR');
    submitGuess(state);
    typeWord(state, 'FAR');
    submitGuess(state);
    typeWord(state, 'BARS');
    submitGuess(state);
    state.secondsLeft = 25;
    return state;
  }
  if (name === 'end') {
    startGame(state);
    // Play the whole game on autopilot: find most rhymes, miss a few,
    // let the tide run out on the last round.
    const keep = [1, 0.6, 0.75, 1, 0.5, 1, 0.6, 0.75, 1, 0.5, 1, 0.6];
    for (let round = 0; round < 12; round += 1) {
      const answers = answersOf(state);
      const take = Math.max(1, Math.round(answers.length * keep[round]));
      for (let i = 0; i < take; i += 1) {
        typeWord(state, answers[i]);
        submitGuess(state);
      }
      if (!state.roundOver) tick(state, state.secondsLeft);
      nextRound(state);
    }
    return state;
  }
  return state;
}
