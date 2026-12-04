// Canvas-only chart, instrumentation, and screen overlays.
import { W,H,WORLD_W,WORLD_H } from './config.js';
const C={ink:'#071625',cyan:'#8dd9d5',amber:'#efbf77',muted:'#78949c',line:'#31515d',white:'#e8f3e9'};
function text(c,s,x,y,size=13,color=C.white,weight=400){c.fillStyle=color;c.font=`${weight} ${size}px system-ui`;c.fillText(s,x,y);}
function line(c,x1,y1,x2,y2,color=C.line){c.strokeStyle=color;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function panel(c,x,y,w,h){c.fillStyle='rgba(5,19,31,.88)';c.fillRect(x,y,w,h);c.strokeStyle='#345965';c.strokeRect(x+.5,y+.5,w-1,h-1);c.fillStyle=C.amber;c.fillRect(x,y,25,2);}
function circle(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function time(t){return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(Math.floor(t%60)).padStart(2,'0')}`;}
function body(c,b,x,y,labels){
  c.save();c.translate(x,y);
  if(b.kind==='planet'){
    c.shadowBlur=28;c.shadowColor=b.color;circle(c,0,0,b.r,b.color);c.shadowBlur=0;
    c.save();c.beginPath();c.arc(0,0,b.r,0,7);c.clip();c.fillStyle='rgba(8,31,54,.24)';c.fillRect(-b.r,b.r*.2,b.r*2,b.r);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;
    for(let i=-2;i<3;i++){c.beginPath();c.ellipse(0,i*14,b.r*1.15,10,-.25,0,Math.PI*2);c.stroke();}c.restore();
    if(b.name==='Lumae'){c.strokeStyle='#d2c9f0';c.lineWidth=3;c.beginPath();c.ellipse(0,0,b.r*1.65,b.r*.35,-.3,0,7);c.stroke();}
  }else{
    c.rotate(Math.PI/4);c.strokeStyle=b.color;c.lineWidth=3;c.strokeRect(-b.r*.65,-b.r*.65,b.r*1.3,b.r*1.3);c.rotate(-Math.PI/4);
    circle(c,0,0,13,b.color);c.strokeStyle=b.color;for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.strokeRect(22,-8,23,16);c.restore();}
  }
  c.strokeStyle='rgba(192,230,223,.35)';c.lineWidth=1;c.beginPath();c.arc(0,0,b.r+9,0,7);c.stroke();
  if(labels){text(c,b.found?b.name.toUpperCase():'UNKNOWN SIGNAL',b.r+20,-4,11,b.found?C.white:C.cyan,700);text(c,b.found?b.resource.toUpperCase():'UNSURVEYED',b.r+20,13,9,C.muted);}
  c.restore();
}
function ship(c,w,x,y){c.save();c.translate(x,y);c.rotate(w.ship.angle);c.fillStyle='#e8d2a3';c.strokeStyle='#8de6df';c.lineWidth=2;c.beginPath();c.moveTo(20,0);c.lineTo(-12,-11);c.lineTo(-7,0);c.lineTo(-12,11);c.closePath();c.fill();c.stroke();circle(c,1,0,3,'#63d8dc');c.restore();if(w.effect){c.strokeStyle=w.effectKind==='scan'?'#89e5db':'#f4c37a';c.lineWidth=2;c.globalAlpha=w.effect;c.beginPath();c.arc(x,y,35+(1-w.effect)*100,0,7);c.stroke();c.globalAlpha=1;}}
export function render(c,w,muted){
  const cam=w.camera;cam.x=Math.max(0,Math.min(WORLD_W-W,w.ship.x-W/2));cam.y=Math.max(0,Math.min(WORLD_H-H,w.ship.y-H/2));
  if(w.mode==='title'){cam.x=w.bodies[0].x-1080;cam.y=w.bodies[0].y-350;}
  c.fillStyle='#071526';c.fillRect(0,0,W,H);
  const glow=c.createRadialGradient(840-cam.x*.15,260-cam.y*.1,10,840-cam.x*.15,260-cam.y*.1,520);glow.addColorStop(0,'rgba(42,91,110,.23)');glow.addColorStop(1,'rgba(7,21,38,0)');c.fillStyle=glow;c.fillRect(0,0,W,H);
  const glow2=c.createRadialGradient(200,620,0,200,620,390);glow2.addColorStop(0,'rgba(95,70,100,.14)');glow2.addColorStop(1,'rgba(7,21,38,0)');c.fillStyle=glow2;c.fillRect(0,0,W,H);
  c.strokeStyle='rgba(105,158,167,.10)';c.lineWidth=1;for(let x=-(cam.x%200);x<W;x+=200)line(c,x,0,x,H,'rgba(105,158,167,.10)');for(let y=-(cam.y%200);y<H;y+=200)line(c,0,y,W,y,'rgba(105,158,167,.10)');
  for(const s of w.stars){const x=((s.x-cam.x*(.3+s.layer*.7))%W+W)%W,y=((s.y-cam.y*(.3+s.layer*.7))%H+H)%H;c.globalAlpha=s.a;circle(c,x,y,s.r,'#d9e9df');if(s.r>1.7){line(c,x-4,y,x+4,y,'#a3d9dc');line(c,x,y-4,x,y+4,'#a3d9dc');}}c.globalAlpha=1;
  for(const b of w.bodies) {
    const titlePlanet=w.mode==='title' && b===w.bodies[0];
    body(c,titlePlanet?{...b,found:true}:b,b.x-cam.x,b.y-cam.y,w.mode==='title'?titlePlanet:w.mode!=='finish');
  }
  for(const r of w.rocks){const x=r.x-cam.x,y=r.y-cam.y;c.save();c.translate(x,y);c.rotate(r.phase);c.fillStyle='#576a70';c.strokeStyle='#a2b4aa';c.lineWidth=1;c.beginPath();for(let i=0;i<9;i++){let a=i*Math.PI*2/9,rad=r.r*(i%3===0?.8:1);if(i===0)c.moveTo(Math.cos(a)*rad,Math.sin(a)*rad);else c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}c.closePath();c.fill();c.stroke();line(c,-r.r*.4,-3,r.r*.3,4,'#374b53');c.restore();}
  if(w.waypoint){c.strokeStyle=C.amber;c.beginPath();c.arc(w.waypoint.x-cam.x,w.waypoint.y-cam.y,12,0,7);c.stroke();}
  ship(c,w,w.ship.x-cam.x,w.ship.y-cam.y);
  if(w.mode!=='title') hud(c,w,muted);
  if(w.mode==='title'){panel(c,314,92,652,532);text(c,'THE CELESTIAL SURVEY',356,143,12,C.cyan,700);text(c,'STARLIGHT',354,213,49,C.white,700);text(c,'CARTOGRAPHER',354,268,49,C.amber,700);line(c,356,293,922,293);text(c,'Six distant signals. One uncharted sector.',356,329,17,C.white);text(c,'WASD / ARROWS  —  THRUST',356,384,13,C.cyan,700);text(c,'CLICK  —  SET COURSE / TARGET',356,411,13,C.cyan,700);text(c,'SPACE  —  SCAN / HARVEST     SHIFT  —  BOOST',356,438,13,C.cyan,700);text(c,'P / ESC  —  PAUSE     M  —  MUTE',356,465,13,C.cyan,700);text(c,'CLICK OR PRESS SPACE TO BEGIN',356,555,15,C.amber,700);text(c,'SURVEY VESSEL  /  SECTOR 01',356,590,10,C.muted);}
  if(w.mode==='paused'){panel(c,440,265,400,150);text(c,'SURVEY PAUSED',480,325,28,C.white,700);text(c,'P OR ESC TO RESUME',480,370,13,C.amber,700);}
  if(w.mode==='finish'){panel(c,350,118,580,490);text(c,w.hull>0?'CHART COMPLETE':'EXPEDITION LOST',390,175,32,C.white,700);text(c,'THE CELESTIAL SURVEY  /  SETTLEMENT',390,203,11,C.cyan,700);line(c,390,225,890,225);text(c,'ORE',390,263,11,C.muted,700);text(c,'GAS',555,263,11,C.muted,700);text(c,'RELIC',720,263,11,C.muted,700);text(c,String(w.resources.ore),390,301,30,C.amber,700);text(c,String(w.resources.gas),555,301,30,C.cyan,700);text(c,String(w.resources.relic),720,301,30,'#c7b9ed',700);line(c,390,325,890,325);text(c,`TIME  ${time(w.time)}`,390,360,14,C.white,700);text(c,`FUEL  ${Math.round(w.fuel)}%`,555,360,14,C.white,700);text(c,`HULL  ${Math.round(w.hull)}%`,720,360,14,C.white,700);text(c,'RANK',390,420,11,C.muted,700);text(c,w.hull>65?'MASTER CARTOGRAPHER':'STAR SURVEYOR',390,455,25,C.amber,700);text(c,'PRESS R TO BEGIN AGAIN',390,550,13,C.cyan,700);}
}
function hud(c,w,muted){
  panel(c,20,18,880,70);text(c,'CELESTIAL SURVEY',38,42,10,C.muted,700);text(c,`ORE  ${w.resources.ore}`,38,68,16,C.amber,700);text(c,`GAS  ${w.resources.gas}`,165,68,16,C.cyan,700);text(c,`RELIC  ${w.resources.relic}`,292,68,16,'#c7b9ed',700);
  text(c,`FUEL  ${Math.round(w.fuel)}%`,450,42,10,C.muted,700);c.fillStyle='#213f49';c.fillRect(450,52,120,7);c.fillStyle=C.cyan;c.fillRect(450,52,120*w.fuel/100,7);
  text(c,`HULL  ${Math.round(w.hull)}%`,600,42,10,C.muted,700);c.fillStyle='#213f49';c.fillRect(600,52,120,7);c.fillStyle=C.amber;c.fillRect(600,52,120*w.hull/100,7);
  text(c,`DISCOVERED  ${w.log.length}/6`,752,42,10,C.muted,700);text(c,time(w.time),752,68,17,C.white,700);
  panel(c,948,18,312,248);text(c,'DISCOVERY LOG',968,44,12,C.cyan,700);text(c,'LATEST SIGNALS',968,62,9,C.muted,700);line(c,968,73,1240,73);w.log.slice(0,5).forEach((b,i)=>{text(c,b.name.toUpperCase(),968,96+i*32,11,C.white,700);text(c,b.resource.toUpperCase(),1177,96+i*32,9,C.amber,700);});if(!w.log.length) text(c,'No signals charted yet.',968,102,11,C.muted);
  panel(c,20,516,246,184);text(c,'SECTOR MAP',36,539,10,C.cyan,700);const mx=36,my=552,mw=212,mh=132;c.fillStyle='#0b2130';c.fillRect(mx,my,mw,mh);c.strokeStyle='#2e535c';c.strokeRect(mx,my,mw,mh);for(const b of w.bodies)circle(c,mx+b.x/WORLD_W*mw,my+b.y/WORLD_H*mh,b.found?3:2,b.found?b.color:'#55747b');circle(c,mx+w.ship.x/WORLD_W*mw,my+w.ship.y/WORLD_H*mh,4,C.amber);
  text(c,muted?'AUDIO OFF':'M  AUDIO',1120,698,10,C.muted,700);
}
