// Boot the interactive loop or a reproducible capture.
import { DT } from './config.js';
import { createWorld, step } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stage } from './shots.js';
const canvas=document.querySelector('#game'), ctx=canvas.getContext('2d'), params=new URLSearchParams(location.search), seed=Number(params.get('seed'))||1;
let world=createWorld(seed), last=0, accumulator=0;
const audio=createAudio(), input=createInput(canvas,()=>world,audio);
window.restartGame=()=>{world=createWorld(seed);world.mode='play';};
function paint(){render(ctx,world,audio.muted);}
function loop(now){ if(!last) last=now; accumulator+=Math.min(.1,(now-last)/1000); last=now; while(accumulator>=DT){const c=input.read();step(world,c,DT);if(c.boost&&(c.x||c.y)) audio.boost();while(world.events.length) audio.play(world.events.shift());accumulator-=DT;} paint();requestAnimationFrame(loop); }
function runShot(name){world=stage(name,seed);paint();requestAnimationFrame(()=>{paint();window.__shotReady=true;});}
if(params.has('shot')) runShot(params.get('shot')); else requestAnimationFrame(loop);
