// All movement and interactions advance through the fixed simulation step.
import { DATA, WORLD_W, WORLD_H, RANGE } from './config.js';
import { mulberry32 } from './random.js';
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export function createWorld(seed = 1) {
  const rand = mulberry32(seed);
  const bodies = DATA.map((d, i) => ({ name:d[0], kind:d[1], resource:d[2], color:d[3], blurb:d[4], x:d[5] + rand()*100-50, y:d[6] + rand()*100-50, r:i < 4 ? 45+i*2 : 32, found:false, cooldown:0 }));
  const rocks = Array.from({length:32}, (_, i) => ({ x:800+rand()*850, y:650+rand()*240, r:13+rand()*15, vx:(rand()-.5)*18, vy:(rand()-.5)*12, phase:rand()*6.28, cooldown:0, kind:'rock', resource:'ore', name:`Drift ${i+1}` }));
  const stars = Array.from({length:180}, () => ({x:rand()*WORLD_W,y:rand()*WORLD_H,r:.5+rand()*1.5,layer:rand(),a:.25+rand()*.65}));
  return {seed, bodies, rocks, stars, ship:{x:350,y:450,vx:0,vy:0,angle:-.5}, resources:{ore:0,gas:0,relic:0}, fuel:100,hull:100,time:0,invuln:0, mode:'title', log:[], waypoint:null,target:null,effect:0,effectKind:'',events:[], camera:{x:0,y:0}};
}
export function scan(w) {
  const candidates = [...w.bodies, ...w.rocks].filter(o => distance(w.ship,o) <= o.r + RANGE).sort((a,b) => distance(w.ship,a)-a.r-(distance(w.ship,b)-b.r));
  const obj = w.target && candidates.includes(w.target) ? w.target : candidates[0];
  if (!obj) { w.events.push('warning'); return; }
  if (!obj.found && obj.kind !== 'rock') {
    obj.found = true; obj.cooldown = 3; w.resources[obj.resource] += 12;
    w.log.unshift(obj); w.events.push('discovery'); w.effectKind = 'scan';
    if (w.log.length === 6) w.mode = 'finish';
  } else if (obj.cooldown <= 0) {
    w.resources[obj.resource] += obj.kind === 'rock' ? 2 : 3; obj.cooldown = 3;
    w.events.push('harvest'); w.effectKind = 'harvest';
  } else { w.events.push('warning'); return; }
  w.effect = 1;
}
export function step(w, controls, dt) {
  if (w.mode !== 'play') return;
  w.time += dt; w.effect = Math.max(0,w.effect-dt); w.invuln = Math.max(0,w.invuln-dt);
  for (const o of [...w.bodies,...w.rocks]) o.cooldown = Math.max(0,o.cooldown-dt);
  for (const r of w.rocks) { r.x += r.vx*dt; r.y += r.vy*dt; if(r.x<800||r.x>1650) r.vx *= -1; if(r.y<650||r.y>890) r.vy *= -1; }
  let x = controls.x || 0, y = controls.y || 0;
  if (x || y) w.waypoint = null;
  else if (w.waypoint) { x=w.waypoint.x-w.ship.x; y=w.waypoint.y-w.ship.y; if(Math.hypot(x,y)<18) {w.waypoint=null;x=0;y=0;} }
  const len=Math.hypot(x,y), boosting=controls.boost && len && w.fuel>0;
  if(len && w.fuel>0) { x/=len; y/=len; const accel=boosting?240:145; w.ship.vx+=x*accel*dt; w.ship.vy+=y*accel*dt; w.ship.angle=Math.atan2(y,x); w.fuel=Math.max(0,w.fuel-(boosting?1.6:.55)*dt); }
  const drag=Math.exp(-1.4*dt); w.ship.vx*=drag; w.ship.vy*=drag;
  w.ship.x=Math.max(18,Math.min(WORLD_W-18,w.ship.x+w.ship.vx*dt)); w.ship.y=Math.max(18,Math.min(WORLD_H-18,w.ship.y+w.ship.vy*dt));
  for(const b of w.bodies) if(b.kind==='station' && distance(w.ship,b)<b.r+65) w.fuel=Math.min(100,w.fuel+3*dt);
  for(const r of w.rocks) if(distance(w.ship,r)<r.r+12 && !w.invuln) { w.hull=Math.max(0,w.hull-18); w.invuln=1.5; w.events.push('warning'); if(!w.hull) w.mode='finish'; }
  if(controls.scan) scan(w);
}
