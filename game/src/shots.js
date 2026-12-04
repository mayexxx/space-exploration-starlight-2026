import { STEP } from './config.js';

export function stageShot(name, world) {
  world.reset();
  const s = world.state;
  if (name === 'start') {
    for (let i = 0; i < 120; i++) world.step(STEP, {});
    return 'title';
  }
  for (let i = 0; i < 24000 && !s.finished; i++) {
    const p = s.ship;
    if (name === 'action' && s.discovered >= 2) {
      const deepRocks = s.rocks.filter(r => r.y >= 800);
      const rock = deepRocks.reduce((a, b) =>
        Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a);
      const dx = rock.x - p.x, dy = rock.y - p.y, d = Math.hypot(dx, dy);
      world.step(STEP, { x: dx, y: dy, interact: d < rock.r + 30 });
      if (s.effectKind === 'harvest' && s.effect > .9 && p.hull < 100 && p.y >= 750) break;
      continue;
    }
    const target = s.bodies.filter(b => !b.discovered).reduce((a, b) =>
      !a || Math.hypot(b.x - p.x, b.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? b : a, null);
    if (!target) break;
    const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy);
    world.step(STEP, { x: d > target.r + 75 ? dx : 0, y: d > target.r + 75 ? dy : 0,
      interact: d < target.r + 90 });
    if (name === 'play' && s.discovered >= 2 && s.effect > .9) break;
  }
  return s.finished ? 'finish' : 'play';
}
