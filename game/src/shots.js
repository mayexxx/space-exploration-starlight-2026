// Drive the same simulation used during play to prepare capture scenes.
import { createWorld, step, distance } from './world.js';
import { DT } from './config.js';
export function stage(name, seed) {
  const w=createWorld(seed);
  if(name==='start') {
    w.ship.x=w.bodies[0].x-90;
    w.ship.y=w.bodies[0].y+95;
    return w;
  }
  w.mode='play';
  let ticks=0, lastScan=-1000;
  const limit=name==='play'?2:6;
  while(w.log.length<limit && ticks<30000 && w.mode==='play') {
    const target=w.bodies.filter(b=>!b.found).sort((a,b)=>distance(w.ship,a)-distance(w.ship,b))[0];
    const dx=target.x-w.ship.x, dy=target.y-w.ship.y, near=Math.hypot(dx,dy)<target.r+100;
    w.target=target;
    step(w,{x:near?0:dx,y:near?0:dy,boost:true,scan:near&&ticks-lastScan>180},DT);
    if(near&&ticks-lastScan>180) lastScan=ticks; ticks++;
    if(name==='action' && w.ship.y>=750 && w.rocks.some(r=>distance(w.ship,r)<r.r+100)) break;
  }
  if(name==='action') {
    const rock=w.rocks.filter(r=>r.y>=750).sort((a,b)=>distance(w.ship,a)-distance(w.ship,b))[0];
    for(let i=0;i<5000 && distance(w.ship,rock)>rock.r+8 && w.mode==='play';i++) step(w,{x:rock.x-w.ship.x,y:rock.y-w.ship.y,boost:true},DT);
    w.target=rock;
    for(let i=0;i<95 && w.mode==='play';i++) step(w,{x:rock.x-w.ship.x,y:rock.y-w.ship.y,scan:i===94},DT);
  }
  return w;
}
