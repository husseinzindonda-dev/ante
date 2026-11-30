// Tiny Web Audio synth. Audio starts on the player's first tap or key press.
let AC=null,muted=false;
export const au=()=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(_){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
const tone=(f,d=.08,type='sine',v=.08,at=0,f2)=>{if(muted)return;const a=au();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),gn=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(v,t+.01);gn.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(gn).connect(a.destination);o.start(t);o.stop(t+d+.03)};
export const SFX={
 key:()=>tone(720,.035,'square',.025),
 chip:()=>{tone(260,.14,'triangle',.14,0,140);tone(1400,.04,'square',.03,.03);tone(1100,.04,'square',.025,.09)},
 miss:()=>{tone(190,.2,'sawtooth',.05,0,110)},
 tile:i=>tone(500+i*45,.06,'triangle',.05,i*.07),
 right:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.16,'triangle',.09,i*.075)),
 tick:()=>tone(1250,.04,'square',.035),
 out:()=>{tone(420,.5,'triangle',.1,0,110)},
 fan:()=>[392,523,659,784,1047].forEach((f,i)=>tone(f,.22,'square',.04,i*.09))};
export const toggleMuted=()=>(muted=!muted);
