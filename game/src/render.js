// Draws the world into the page: one function per screen, all reads from
// the world, no rules here. Called after every player action and every tick.
import { rankFor } from './config.js';
import { ROUNDS } from './words.js';
import {
  SCREEN_END,
  SCREEN_HOWTO,
  SCREEN_PLAY,
  answersOf,
  freeRack,
  guessWord,
  roundOf,
  totalPossible,
} from './world.js';

function show(id) {
  for (const name of ['howto', 'play', 'end']) {
    document.getElementById(`screen-${name}`).hidden = name !== id;
  }
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function renderHowto() {
  show('howto');
}

function renderPlay(state) {
  show('play');
  const round = roundOf(state);
  const answers = answersOf(state);
  setText('hud-round', `Round ${state.roundIndex + 1} of ${ROUNDS.length}`);
  setText('hud-score', `Score ${state.score}`);
  setText('hud-found', `Found ${state.totalFound} / ${totalPossible()}`);
  setText('target-word', round.target);
  setText('guess-word', guessWord(state) || '—');
  const bar = document.getElementById('timer-bar');
  bar.style.width = `${Math.max(0, (state.secondsLeft / 30) * 100)}%`;
  bar.classList.toggle('low', state.secondsLeft <= 10);
  setText('timer-text', `${Math.ceil(state.secondsLeft)}s`);

  const rack = document.getElementById('rack');
  rack.innerHTML = '';
  for (const tile of freeRack(state)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.textContent = tile.letter;
    button.disabled = tile.used || state.roundOver;
    button.dataset.index = String(tile.index);
    rack.appendChild(button);
  }

  const found = document.getElementById('found-list');
  found.innerHTML = '';
  for (const word of answers) {
    const li = document.createElement('li');
    li.className = state.found.includes(word) ? 'found' : 'missing';
    li.textContent = state.found.includes(word) ? `✓ ${word}` : '· · · · ·';
    found.appendChild(li);
  }
  setText('found-count', `${state.found.length} of ${answers.length} rhymes`);

  const message = document.getElementById('message');
  message.textContent = state.message;
  message.className = `message ${state.messageKind}`;

  const next = document.getElementById('next-round');
  next.hidden = !state.roundOver;
  next.textContent =
    state.roundIndex + 1 >= ROUNDS.length ? 'See my score →' : 'Next round →';
  document.getElementById('echo-button').disabled = state.roundOver || guessWord(state).length < 2;
  document.getElementById('undo-button').disabled = state.roundOver || state.guess.length === 0;
  document.getElementById('clear-button').disabled = state.roundOver || state.guess.length === 0;
}

function renderEnd(state) {
  show('end');
  const rank = rankFor(state.totalFound, totalPossible());
  setText('end-score', String(state.score));
  setText('end-found', `${state.totalFound} of ${totalPossible()} rhymes found`);
  setText('end-best', `Best round: ${state.bestRound} rhymes in one round`);
  setText('end-rank', rank.title);
  setText('end-blurb', rank.blurb);
}

export function render(state) {
  if (state.screen === SCREEN_HOWTO) renderHowto();
  else if (state.screen === SCREEN_PLAY) renderPlay(state);
  else if (state.screen === SCREEN_END) renderEnd(state);
}
