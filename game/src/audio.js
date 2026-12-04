// Short synthesized cues are created only after a player gesture.
export function createAudio() {
  let ctx, muted=false, lastBoost=0;
  function tone(freq, duration, type='sine', delay=0, volume=.055) {
    if(!ctx || muted) return;
    const t=ctx.currentTime+delay, osc=ctx.createOscillator(), gain=ctx.createGain();
    osc.type=type; osc.frequency.setValueAtTime(freq,t); gain.gain.setValueAtTime(volume,t); gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(t); osc.stop(t+duration);
  }
  return { unlock(){ if(!ctx) ctx=new AudioContext(); if(ctx.state==='suspended') ctx.resume(); }, toggle(){muted=!muted;}, play(name){ if(name==='discovery') [440,554,659,880].forEach((f,i)=>tone(f,.3,'sine',i*.09)); else if(name==='harvest') tone(720,.12,'triangle'); else if(name==='warning') tone(115,.22,'sawtooth',0,.035); else tone(530,.18); }, boost(){ if(ctx && ctx.currentTime-lastBoost>.22) {lastBoost=ctx.currentTime;tone(75,.23,'triangle',0,.018);} }, get muted(){return muted;} };
}
