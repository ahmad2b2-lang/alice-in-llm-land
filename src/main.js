import { AliceGameEngine } from './game/engine.js';

const mount = document.getElementById('game-canvas-wrap');
const engine = new AliceGameEngine(mount);

// Expose clean inspection handle on window for testing & diagnostics
window.__ALICE_GAME__ = engine;
