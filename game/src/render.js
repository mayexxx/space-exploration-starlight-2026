import { FIELD, CHART, FONT } from './config.js';

export function createRenderer(canvas) {
  const c = canvas.getContext('2d'), view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const d = window.devicePixelRatio || 1;
    canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    view.scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    view.x = (canvas.width - FIELD.width * view.scale) / 2;
    view.y = (canvas.height - FIELD.height * view.scale) / 2;
  }
  function text(s, x, y, size = 14, color = '#c2d7d8', align = 'left', weight = 400) {
    c.fillStyle = color; c.font = weight + ' ' + size + 'px ' + FONT; c.textAlign = align;
    if (x === 1000 && size === 10) c.fillText(s, x, y, 240); else c.fillText(s, x, y);
  }
  function line(x1, y1, x2, y2, color = '#36556a', width = 1) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath();
    c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  }
  function circle(x, y, r, color, stroke) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    if (color) { c.fillStyle = color; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.stroke(); }
  }
  function panel(x, y, w, h) {
    c.fillStyle = 'rgba(6,20,35,.90)'; c.fillRect(x, y, w, h);
    c.strokeStyle = '#315367'; c.lineWidth = 1; c.strokeRect(x + .5, y + .5, w - 1, h - 1);
  }
  function camera(s, screen) { return { x: s.ship.x - (screen === 'title' ? 850 : 480), y: s.ship.y - 365 }; }
  function toWorld(x, y, s) { const v = camera(s); return { x: x + v.x, y: y + v.y }; }
  function draw(s, screen) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#030a15'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    c.fillStyle = '#08182b'; c.fillRect(0, 0, 1280, 720);
    const v = camera(s, screen);
    for (const n of [[200, 130, 360, 'rgba(36,92,113,.11)'], [800, 470, 420, 'rgba(78,68,128,.10)'], [1100, 120, 260, 'rgba(26,106,116,.08)']]) {
      const g = c.createRadialGradient(n[0], n[1], 0, n[0], n[1], n[2]);
      g.addColorStop(0, n[3]); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
    }
    for (const star of s.stars) {
      const x = ((star.x - v.x * (.25 + star.layer * .65)) % 1280 + 1280) % 1280;
      const y = ((star.y - v.y * (.25 + star.layer * .65)) % 720 + 720) % 720;
      circle(x, y, star.r, star.layer > .7 ? '#c6e5de' : '#557787');
      if (star.r > 1.8) { line(x - 4, y, x + 4, y, '#789ca8'); line(x, y - 4, x, y + 4, '#789ca8'); }
    }
    c.save(); c.translate(-v.x, -v.y); c.strokeStyle = 'rgba(108,169,180,.09)';
    for (let x = 0; x < CHART.width; x += 200) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, CHART.height); c.stroke(); }
    for (let y = 0; y < CHART.height; y += 200) { c.beginPath(); c.moveTo(0, y); c.lineTo(CHART.width, y); c.stroke(); }
    for (const b of s.bodies) {
      c.save(); c.translate(b.x, b.y);
      if (b.kind === 'planet') {
        circle(0, 0, b.r, '#142d42'); circle(-5, -5, b.r - 4, b.color);
        c.save(); c.beginPath(); c.arc(-5, -5, b.r - 4, 0, Math.PI * 2); c.clip();
        c.fillStyle = 'rgba(12,35,54,.22)';
        c.beginPath(); c.ellipse(5, 12, b.r * 1.2, b.r * .22, -.35, 0, 7); c.fill();
        c.beginPath(); c.ellipse(-10, -16, b.r * 1.1, b.r * .13, -.35, 0, 7); c.fill(); c.restore();
        if (b.resource === 'relic') {
          c.strokeStyle = '#d6c9a5'; c.lineWidth = 3; c.beginPath();
          c.ellipse(0, 0, b.r * 1.4, b.r * .3, -.4, 0, 7); c.stroke();
        }
      } else {
        c.rotate(Math.PI / 4); c.strokeStyle = b.color; c.lineWidth = 3; c.strokeRect(-23, -23, 46, 46);
        line(-38, 0, 38, 0, b.color, 3); line(0, -38, 0, 38, b.color, 3);
        circle(0, 0, 12, b.color); circle(0, 0, 5, '#f7e0a7');
      }
      c.restore(); circle(b.x, b.y, b.r + 14, null, b.discovered ? '#83c9c8' : '#4b6d7e');
      if (screen !== 'finish') {
        text(b.discovered ? b.name : 'UNCHARTED SIGNAL', b.x, b.y + b.r + 35, 11,
          b.discovered ? '#d6e8df' : '#7b9dab', 'center', 600);
      }
    }
    for (const r of s.rocks) {
      c.save(); c.translate(r.x, r.y); c.rotate(r.phase + s.elapsed * .05); c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, rr = r.r * (i % 2 ? .79 : 1);
        if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath(); c.fillStyle = '#596977'; c.fill(); c.strokeStyle = '#a4a9a1'; c.stroke();
      line(-r.r * .4, 0, r.r * .3, -r.r * .35, '#344955', 2); c.restore();
    }
    if (s.waypoint) {
      circle(s.waypoint.x, s.waypoint.y, 13, null, '#e6b76a');
      line(s.waypoint.x - 20, s.waypoint.y, s.waypoint.x + 20, s.waypoint.y, '#e6b76a');
      line(s.waypoint.x, s.waypoint.y - 20, s.waypoint.x, s.waypoint.y + 20, '#e6b76a');
    }
    const p = s.ship;
    if (s.effect > 0) {
      c.globalAlpha = s.effect; circle(p.x, p.y, 35 + (1 - s.effect) * 100, null, s.effectKind === 'scan' ? '#75ecdf' : '#ffca79'); c.globalAlpha = 1;
    }
    c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
    if (p.thrusting) {
      c.fillStyle = '#efa95e'; c.beginPath(); c.moveTo(-12, -7);
      c.lineTo(-32 - (p.boosting ? 13 : 0), 0); c.lineTo(-12, 7); c.fill();
    }
    c.fillStyle = '#dbe9e2'; c.strokeStyle = '#6bc9d1'; c.lineWidth = 2; c.beginPath();
    c.moveTo(19, 0); c.lineTo(-13, -13); c.lineTo(-8, 0); c.lineTo(-13, 13); c.closePath(); c.fill(); c.stroke();
    circle(0, 0, 4, '#5db8c7'); c.restore(); c.restore();
    if (screen !== 'title') {
      panel(20, 18, 908, 76); text('SURVEY VESSEL  /  SC-01', 38, 40, 11, '#87b2bd', 'left', 700);
      text('ORE', 38, 68, 10, '#d6a967', 'left', 700); text(String(s.resources.ore).padStart(2, '0'), 75, 70, 22, '#f1d6a0', 'left', 700);
      text('GAS', 130, 68, 10, '#8bcdd0', 'left', 700); text(String(s.resources.gas).padStart(2, '0'), 168, 70, 22, '#d9f4ee', 'left', 700);
      text('RELIC', 222, 68, 10, '#bbacd9', 'left', 700); text(String(s.resources.relic).padStart(2, '0'), 269, 70, 22, '#e1d7f4', 'left', 700);
      function bar(label, value, x, color) {
        text(label, x, 40, 10, '#8faeb7', 'left', 700); text(Math.ceil(value) + '%', x + 145, 40, 11, '#dbe7df', 'right');
        c.fillStyle = '#243b49'; c.fillRect(x, 50, 145, 8); c.fillStyle = color; c.fillRect(x, 50, 145 * value / 100, 8);
      }
      bar('FUEL', p.fuel, 340, '#e7b56d'); bar('HULL', p.hull, 510, '#68c7ce');
      text('DISCOVERED', 700, 40, 10, '#8faeb7', 'left', 700); text(s.discovered + ' / 6', 700, 70, 22, '#e9d2a0', 'left', 700);
      text('FLIGHT TIME', 813, 40, 10, '#8faeb7', 'left', 700); text(formatTime(s.elapsed), 813, 70, 21, '#e5efea', 'left', 700);
      panel(950, 18, 310, 365); text('FIELD NOTES', 970, 47, 12, '#e1b970', 'left', 700);
      text('DISCOVERY LOG', 970, 74, 21, '#e6f1e9', 'left', 700); line(970, 90, 1240, 90);
      if (!s.log.length) { text('No discoveries logged yet.', 970, 120, 13, '#88a7af'); text('Approach a signal and press SPACE.', 970, 143, 12, '#6c909d'); }
      s.log.slice(0, 5).forEach((entry, i) => {
        const y = 117 + i * 49;
        text('0' + (s.discovered - i), 970, y, 11, '#d8aa69', 'left', 700);
        text(entry.name, 1000, y, 14, '#d9e9e1', 'left', 700);
        text(entry.resource.toUpperCase() + '  /  ' + entry.blurb, 1000, y + 17, 10, '#81a1a9');
      });
      panel(20, 511, 240, 189); text('SECTOR MAP', 36, 534, 11, '#d9b06e', 'left', 700);
      const mx = 36, my = 546, mw = 205, mh = 136; c.strokeStyle = '#36586a'; c.strokeRect(mx, my, mw, mh);
      for (const b of s.bodies) circle(mx + b.x / CHART.width * mw, my + b.y / CHART.height * mh, b.kind === 'station' ? 3 : 4, b.discovered ? '#f0c47d' : '#6f9aa5');
      circle(mx + p.x / CHART.width * mw, my + p.y / CHART.height * mh, 3, '#80f4ec');
      text('WASD / ARROWS  THRUST    •    SHIFT  BOOST', 282, 671, 11, '#a6c2c4');
      text('CLICK  NAVIGATE / TARGET    •    SPACE  SCAN / HARVEST', 282, 690, 11, '#a6c2c4');
      text('P  PAUSE   /   M  MUTE', 1244, 697, 10, '#86a5aa', 'right');
    }
    if (screen === 'title') {
      panel(80, 115, 655, 493); text('✦  THE CELESTIAL SURVEY', 118, 160, 12, '#e2b875', 'left', 700);
      text('STARLIGHT', 114, 242, 61, '#edf4e8', 'left', 700); text('CARTOGRAPHER', 114, 309, 57, '#edf4e8', 'left', 700);
      line(118, 335, 691, 335, '#527283'); text('Six distant signals. One uncharted sector.', 118, 374, 19, '#b8d3d0');
      text('Discover strange worlds, gather their stories,', 118, 407, 15, '#88aab0'); text('and bring your survey ship safely home.', 118, 430, 15, '#88aab0');
      text('WASD / ARROWS to fly   ·   CLICK to navigate', 118, 481, 13, '#d4ded3'); text('SPACE to scan   ·   SHIFT to boost   ·   M to mute', 118, 505, 13, '#d4ded3');
      text('CLICK OR PRESS SPACE TO BEGIN  →', 118, 557, 15, '#f0c27c', 'left', 700);
    }
    if (screen === 'paused' || screen === 'finish') {
      panel(335, 144, 610, 425);
      if (screen === 'paused') {
        text('FLIGHT PAUSED', 640, 280, 40, '#eef2e5', 'center', 700); text('Your chart awaits.', 640, 330, 17, '#a2c0c0', 'center');
        text('PRESS P OR ESC TO RESUME', 640, 390, 14, '#eac181', 'center', 700);
      } else {
        text(s.failed ? 'EXPEDITION LOST' : 'CHART COMPLETE', 640, 218, 36, '#edf2e5', 'center', 700);
        text(s.failed ? 'Your survey ends among the stars.' : 'The sector has a place on the map, thanks to you.', 640, 255, 15, '#9dbbbd', 'center');
        line(385, 280, 895, 280); text('ORE  ' + s.resources.ore + '     GAS  ' + s.resources.gas + '     RELIC  ' + s.resources.relic, 640, 324, 20, '#ecc586', 'center', 700);
        text('TIME  ' + formatTime(s.elapsed) + '     FUEL  ' + Math.ceil(p.fuel) + '%     HULL  ' + Math.ceil(p.hull) + '%', 640, 366, 15, '#b9d3cf', 'center');
        text('RANK  /  ' + (s.failed ? 'WAYFARER' : p.hull > 65 ? 'MASTER CARTOGRAPHER' : 'STAR SURVEYOR'), 640, 419, 17, '#e9c584', 'center', 700);
        text('PRESS R TO BEGIN AGAIN', 640, 510, 13, '#91cfd0', 'center', 700);
      }
    }
  }
  resize(); window.addEventListener('resize', resize); return { draw, toWorld };
}
function formatTime(t) {
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
