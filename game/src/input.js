// Keyboard and mouse: the only place that listens. Every action goes
// through the world, then asks the renderer to draw the new state.
import { render } from './render.js';
import {
  addLetter,
  clearGuess,
  nextRound,
  startGame,
  submitGuess,
  undoLetter,
} from './world.js';

export function bindInput(state) {
  document.getElementById('start-button').addEventListener('click', () => {
    startGame(state);
    render(state);
  });
  document.getElementById('again-button').addEventListener('click', () => {
    startGame(state);
    render(state);
  });
  document.getElementById('next-round').addEventListener('click', () => {
    nextRound(state);
    render(state);
  });
  document.getElementById('echo-button').addEventListener('click', () => {
    submitGuess(state);
    render(state);
  });
  document.getElementById('undo-button').addEventListener('click', () => {
    undoLetter(state);
    render(state);
  });
  document.getElementById('clear-button').addEventListener('click', () => {
    clearGuess(state);
    render(state);
  });

  // Tap a rack tile to add its letter; tap the guess to take it back.
  document.getElementById('rack').addEventListener('click', (event) => {
    const button = event.target.closest('button.tile');
    if (!button) return;
    addLetter(state, Number(button.dataset.index));
    render(state);
  });
  document.getElementById('guess-word').addEventListener('click', () => {
    undoLetter(state);
    render(state);
  });

  document.addEventListener('keydown', (event) => {
    if (state.screen !== 'play' || state.roundOver) {
      if (event.key === 'Enter' && state.screen === 'howto') {
        startGame(state);
        render(state);
      }
      return;
    }
    if (event.key === 'Enter') {
      submitGuess(state);
      render(state);
      return;
    }
    if (event.key === 'Backspace') {
      undoLetter(state);
      render(state);
      return;
    }
    if (/^[a-zA-Z]$/.test(event.key)) {
      const letter = event.key.toUpperCase();
      const rack = document.querySelectorAll('#rack button.tile');
      for (const button of rack) {
        if (!button.disabled && button.textContent === letter) {
          addLetter(state, Number(button.dataset.index));
          render(state);
          break;
        }
      }
    }
  });
}
