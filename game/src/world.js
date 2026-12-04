// The game state, with no DOM in it: every rule lives here, so the same
// world can be driven by a player, by the screenshot scenes, or by a test.
import {
  PERFECT_BONUS_PER_SECOND,
  POINTS_PER_LETTER,
  POINTS_PER_WORD,
  ROUND_SECONDS,
  WRONG_COST_SECONDS,
} from './config.js';
import { ROUNDS, TOTAL_POSSIBLE, validAnswers } from './words.js';

export const SCREEN_HOWTO = 'howto';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';

/** A fresh world, sitting on the how-to screen. */
export function newWorld() {
  return {
    screen: SCREEN_HOWTO,
    roundIndex: 0,
    found: [],
    guess: [], // rack indices, in the order tapped
    secondsLeft: ROUND_SECONDS,
    score: 0,
    message: '',
    messageKind: '', // '' | 'good' | 'bad' | 'info'
    roundOver: false,
    roundOverReason: '', // '' | 'time' | 'perfect'
    roundBonus: 0,
    totalFound: 0,
    bestRound: 0,
  };
}

export function roundOf(state) {
  return ROUNDS[state.roundIndex];
}

export function answersOf(state) {
  return validAnswers(roundOf(state));
}

export function rackOf(state) {
  return roundOf(state).rack.split('');
}

/** The word the player has tapped so far, or '' when the guess is empty. */
export function guessWord(state) {
  const rack = rackOf(state);
  return state.guess.map((index) => rack[index]).join('');
}

/** Rack indices the player has not tapped yet. */
export function freeRack(state) {
  const used = new Set(state.guess);
  return rackOf(state).map((letter, index) => ({ letter, index, used: used.has(index) }));
}

export function startGame(state) {
  state.screen = SCREEN_PLAY;
  state.roundIndex = 0;
  state.score = 0;
  state.totalFound = 0;
  state.bestRound = 0;
  beginRound(state);
}

function beginRound(state) {
  state.found = [];
  state.guess = [];
  state.secondsLeft = ROUND_SECONDS;
  state.message = `Round ${state.roundIndex + 1} of ${ROUNDS.length}: find every word that rhymes with ${roundOf(state).target}!`;
  state.messageKind = 'info';
  state.roundOver = false;
  state.roundOverReason = '';
  state.roundBonus = 0;
}

/** Tap a rack tile: add its letter to the guess, if it is still free. */
export function addLetter(state, index) {
  if (state.screen !== SCREEN_PLAY || state.roundOver) return false;
  if (state.guess.includes(index)) return false;
  if (state.guess.length >= rackOf(state).length) return false;
  state.guess.push(index);
  return true;
}

/** Take the last tapped letter back. */
export function undoLetter(state) {
  if (state.screen !== SCREEN_PLAY || state.roundOver) return false;
  state.guess.pop();
  return true;
}

/** Clear the whole guess. */
export function clearGuess(state) {
  if (state.screen !== SCREEN_PLAY || state.roundOver) return false;
  state.guess = [];
  return true;
}

/** Submit the tapped word: rhyme check first, then the rack, then the book. */
export function submitGuess(state) {
  if (state.screen !== SCREEN_PLAY || state.roundOver) return false;
  const word = guessWord(state);
  state.guess = [];
  if (word.length < 2) {
    state.message = 'Too short — a rhyme needs at least 2 letters.';
    state.messageKind = 'bad';
    return false;
  }
  const answers = answersOf(state);
  if (!answers.includes(word)) {
    state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_COST_SECONDS);
    state.message = `${word} does not rhyme with ${roundOf(state).target}. (−${WRONG_COST_SECONDS}s)`;
    state.messageKind = 'bad';
    if (state.secondsLeft <= 0) {
      endRound(state, 'time');
      state.message = `${word} does not rhyme with ${roundOf(state).target}. Time's up!`;
      state.messageKind = 'bad';
    }
    return false;
  }
  if (state.found.includes(word)) {
    state.message = `${word} is already on the board.`;
    state.messageKind = 'bad';
    return false;
  }
  const points = POINTS_PER_WORD + word.length * POINTS_PER_LETTER;
  state.score += points;
  state.found.push(word);
  state.totalFound += 1;
  state.bestRound = Math.max(state.bestRound, state.found.length);
  if (state.found.length === answers.length) {
    endRound(state, 'perfect');
  } else {
    state.message = `✓ ${word} rhymes with ${roundOf(state).target}! +${points}  (${state.found.length} of ${answers.length} found)`;
    state.messageKind = 'good';
  }
  return true;
}

/** Advance the clock; the round ends when the tide runs out. */
export function tick(state, dt) {
  if (state.screen !== SCREEN_PLAY || state.roundOver) return;
  state.secondsLeft = Math.max(0, state.secondsLeft - dt);
  if (state.secondsLeft <= 0) endRound(state, 'time');
}

function endRound(state, reason) {
  state.roundOver = true;
  state.roundOverReason = reason;
  const answers = answersOf(state);
  if (reason === 'perfect') {
    state.roundBonus = Math.ceil(state.secondsLeft) * PERFECT_BONUS_PER_SECOND;
    state.score += state.roundBonus;
    state.message = `PERFECT ECHO! All ${answers.length} rhymes found — time bonus +${state.roundBonus}.`;
    state.messageKind = 'good';
  } else {
    const missed = answers.filter((word) => !state.found.includes(word));
    state.message =
      missed.length === 0
        ? 'Time! Round over.'
        : `Time! You missed: ${missed.join(', ')}.`;
    state.messageKind = 'info';
  }
}

/** Move on: the next round, or the end screen after the last one. */
export function nextRound(state) {
  if (state.screen !== SCREEN_PLAY || !state.roundOver) return false;
  state.roundIndex += 1;
  if (state.roundIndex >= ROUNDS.length) {
    state.screen = SCREEN_END;
    state.message = '';
    state.messageKind = '';
  } else {
    beginRound(state);
  }
  return true;
}

export function totalPossible() {
  return TOTAL_POSSIBLE;
}
