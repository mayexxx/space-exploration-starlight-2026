import { CHART, SCAN_RANGE } from './config.js';

export const HIT = 1, HARVEST = 2, DISCOVER = 4, FINISH = 8, WARNING = 16;
const templates = [
  ['Vespera', 'planet', 'gas', '#8ccfc6', 'A quiet ocean beneath pearlescent clouds.'],
  ['Orun Vale', 'planet', 'ore', '#dc9a69', 'Copper dunes trace an ancient impact basin.'],
  ['Lumae', 'planet', 'relic', '#a19cdb', 'Strange rings carry fragments of a lost age.'],
  ['Thessil', 'planet', 'gas', '#dfb86e', 'Amber storms circle a cold, blue heart.'],
  ['Kite Anchorage', 'station', 'ore', '#75cbd8', 'A remote refuelling outpost among the stars.'],
  ['Nacre Relay', 'station', 'relic', '#e5bd80', 'A silent listening post with a luminous core.']
];
const positions = [[470, 380], [1120, 270], [1870, 420], [1720, 1250], [420, 1160], [1120, 1120]];
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

// A reset restores the same seeded chart and its original rock trajectories.
export function createWorld(random) {
  const bodies = templates.map((t, i) => ({
    name: t[0], kind: t[1], resource: t[2], color: t[3], blurb: t[4],
    x: positions[i][0] + (random() - .5) * 100,
    y: positions[i][1] + (random() - .5) * 100,
    r: t[1] === 'planet' ? 45 + i * 2 : 32, discovered: false, cooldown: 0
  }));
  const rocks = Array.from({ length: 32 }, () => ({
    x: 800 + random() * 850, y: 650 + random() * 240, r: 13 + random() * 15,
    vx: (random() - .5) * 13, vy: (random() - .5) * 13,
    phase: random() * 6.28, cooldown: 0
  }));
  const origins = rocks.map(({ x, y, vx, vy }) => ({ x, y, vx, vy }));
  const stars = Array.from({ length: 180 }, () => ({
    x: random() * CHART.width, y: random() * CHART.height,
    r: .5 + random() * 1.6, layer: random()
  }));
  const state = { bodies, rocks, stars, ship: {}, resources: {}, log: [] };

  function reset() {
    Object.assign(state.ship, {
      x: bodies[0].x - 155, y: bodies[0].y + 80, vx: 0, vy: 0, angle: -.4,
      fuel: 100, hull: 100, invulnerable: 0, thrusting: false, boosting: false
    });
    Object.assign(state.resources, { ore: 0, gas: 0, relic: 0 });
    for (const body of bodies) { body.discovered = false; body.cooldown = 0; }
    rocks.forEach((rock, i) => Object.assign(rock, origins[i], { cooldown: 0 }));
    Object.assign(state, { log: [], elapsed: 0, discovered: 0, waypoint: null,
      target: null, effect: 0, effectKind: '', finished: false, failed: false });
  }

  function interact() {
    if (state.finished) return 0;
    const p = state.ship;
    const candidates = [...bodies, ...rocks].filter(o => Math.hypot(o.x - p.x, o.y - p.y) < o.r + SCAN_RANGE);
    const chosen = state.target && candidates.includes(state.target) ? state.target :
      candidates.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (!chosen || chosen.cooldown > 0) return WARNING;
    let event = HARVEST;
    if (chosen.name && !chosen.discovered) {
      chosen.discovered = true;
      state.discovered++;
      state.resources[chosen.resource] += 12;
      state.log.unshift({ name: chosen.name, blurb: chosen.blurb, resource: chosen.resource });
      chosen.cooldown = 3;
      event = DISCOVER;
      if (state.discovered === 6) { state.finished = true; event |= FINISH; }
    } else {
      state.resources[chosen.resource || 'ore'] += chosen.name ? 3 : 2;
      chosen.cooldown = 3;
    }
    state.effect = 1;
    state.effectKind = event & DISCOVER ? 'scan' : 'harvest';
    return event;
  }

  function step(dt, control = {}) {
    if (state.finished) return 0;
    let events = 0;
    const p = state.ship;
    state.elapsed += dt;
    state.effect = Math.max(0, state.effect - dt);
    p.invulnerable = Math.max(0, p.invulnerable - dt);
    for (const body of bodies) body.cooldown = Math.max(0, body.cooldown - dt);
    let dx = control.x || 0, dy = control.y || 0;
    if (dx || dy) state.waypoint = null;
    else if (state.waypoint) {
      dx = state.waypoint.x - p.x;
      dy = state.waypoint.y - p.y;
      if (Math.hypot(dx, dy) < 20) { state.waypoint = null; dx = 0; dy = 0; }
    }
    const length = Math.hypot(dx, dy);
    p.thrusting = !!length && p.fuel > 0;
    p.boosting = p.thrusting && !!control.boost;
    if (p.thrusting) {
      dx /= length; dy /= length;
      p.angle = Math.atan2(dy, dx);
      const acceleration = p.boosting ? 240 : 145;
      p.vx += dx * acceleration * dt;
      p.vy += dy * acceleration * dt;
      p.fuel = Math.max(0, p.fuel - (p.boosting ? 1.6 : .55) * dt);
    }
    const drag = Math.exp(-1.4 * dt);
    p.vx *= drag; p.vy *= drag;
    p.x = clamp(p.x + p.vx * dt, 20, CHART.width - 20);
    p.y = clamp(p.y + p.vy * dt, 20, CHART.height - 20);
    for (const body of bodies) {
      if (body.kind === 'station' && Math.hypot(body.x - p.x, body.y - p.y) < body.r + 65)
        p.fuel = Math.min(100, p.fuel + 3 * dt);
    }
    for (const rock of rocks) {
      rock.x += rock.vx * dt; rock.y += rock.vy * dt;
      if (rock.x < 780 || rock.x > 1680) rock.vx *= -1;
      if (rock.y < 620 || rock.y > 930) rock.vy *= -1;
      rock.cooldown = Math.max(0, rock.cooldown - dt);
      if (Math.hypot(rock.x - p.x, rock.y - p.y) < rock.r + 12 && p.invulnerable === 0) {
        p.hull = Math.max(0, p.hull - 18);
        p.invulnerable = 1.5;
        events |= HIT;
        if (!p.hull) { state.finished = true; state.failed = true; events |= FINISH; }
      }
    }
    if (control.interact) events |= interact();
    return events;
  }
  reset();
  return { state, reset, step, interact };
}
