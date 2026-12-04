// Boot: a real game, or one staged scene when ?shot= names it.
import { bindInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { newWorld, tick } from './world.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const state = shot ? stageShot(shot, newWorld()) : newWorld();

bindInput(state);
render(state);

// The clock: 10 ticks a second while a round is running.
setInterval(() => {
  const before = state.secondsLeft;
  tick(state, 0.1);
  if (state.secondsLeft !== before) render(state);
}, 100);

// For the curious: window.__world holds the live game state.
window.__world = state;
