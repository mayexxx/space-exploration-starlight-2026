import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, HIT, HARVEST, DISCOVER, FINISH, WARNING } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const parsed = Number.parseInt(params.get('seed') || '1', 10);
const world = createWorld(createRandom(Number.isInteger(parsed) ? parsed : 1));
const canvas = document.getElementById('game'), status = document.getElementById('status');
const renderer = createRenderer(canvas), audio = createAudio();

// Paint twice before allowing the capture client to proceed.
function runShot(name) {
  const screen = stageShot(name, world);
  let count = 0;
  function paint() {
    renderer.draw(world.state, screen);
    if (++count < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, audio.unlock);
  let screen = 'title', last = performance.now(), acc = 0, pending = false;
  function start() {
    world.reset(); screen = 'play'; acc = 0;
    status.textContent = 'Expedition started.';
  }
  function events(flags) {
    if (flags & DISCOVER) {
      audio.play('discover'); status.textContent = 'Discovered ' + world.state.log[0].name;
    } else if (flags & HARVEST) audio.play('harvest');
    if (flags & (HIT | WARNING)) audio.play('warning');
    if (flags & FINISH) {
      screen = 'finish'; status.textContent = world.state.failed ? 'Expedition failed.' : 'Chart complete.';
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    acc += Math.min((now - last) / 1000, .25); last = now;
    for (const action of input.take()) {
      if (action.type === 'KeyM') { status.textContent = audio.toggle() ? 'Audio muted.' : 'Audio on.'; continue; }
      if (screen === 'title' && (action.type === 'Space' || action.type === 'click')) { start(); continue; }
      if (screen === 'finish' && action.type === 'KeyR') { start(); continue; }
      if (action.type === 'KeyP' || action.type === 'Escape') {
        if (screen === 'play') screen = 'paused'; else if (screen === 'paused') screen = 'play';
        continue;
      }
      if (screen !== 'play') continue;
      if (action.type === 'Space') { pending = true; audio.play('scan'); }
      if (action.type === 'click') {
        const point = renderer.toWorld(action.x, action.y, world.state);
        const body = world.state.bodies.find(b => Math.hypot(point.x - b.x, point.y - b.y) < b.r + 15);
        world.state.target = body || null;
        world.state.waypoint = body ? { x: body.x, y: body.y } : point;
      }
    }
    if (screen === 'play') {
      while (acc >= STEP && screen === 'play') {
        const control = input.control(); control.interact = pending; pending = false;
        events(world.step(STEP, control)); acc -= STEP;
      }
      if (world.state.ship.boosting) audio.play('boost');
    } else if (screen === 'title') {
      while (acc >= STEP) { world.state.elapsed += STEP; acc -= STEP; }
    } else acc = 0;
    renderer.draw(world.state, screen);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play') screen = 'paused'; });
  status.textContent = 'Starlight Cartographer. Press Space or click to start.';
  requestAnimationFrame(frame);
}
if (params.get('shot')) runShot(params.get('shot')); else runGame();
