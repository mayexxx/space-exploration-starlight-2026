// Translate screen gestures and held keys into survey controls.
import { W, H } from './config.js';
export function createInput(canvas, getWorld, audio) {
  const keys=new Set(); let scan=false;
  window.addEventListener('keydown', e=>{ if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault(); if(e.repeat) return; audio.unlock(); const w=getWorld();
    if(e.code==='KeyM') audio.toggle();
    else if(e.code==='Space') { if(w.mode==='title') w.mode='play'; else if(w.mode==='play') scan=true; }
    else if(e.code==='KeyP'||e.code==='Escape') {if(w.mode==='play') w.mode='paused'; else if(w.mode==='paused') w.mode='play';}
    else if(e.code==='KeyR' && w.mode==='finish') window.restartGame();
    keys.add(e.code);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  canvas.addEventListener('click',e=>{ audio.unlock(); const w=getWorld(); if(w.mode==='title'){w.mode='play';return;} if(w.mode!=='play') return;
    const rect=canvas.getBoundingClientRect(), x=(e.clientX-rect.left)*W/rect.width+w.camera.x, y=(e.clientY-rect.top)*H/rect.height+w.camera.y;
    const target=w.bodies.find(b=>Math.hypot(x-b.x,y-b.y)<b.r+12); w.target=target||null; w.waypoint={x:target?target.x:x,y:target?target.y:y};
  });
  return { read(){const result={x:(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),y:(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0),boost:keys.has('ShiftLeft')||keys.has('ShiftRight'),scan}; scan=false; return result;} };
}
