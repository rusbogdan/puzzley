// Tiny original music-box loop. Schedules only a few notes ahead, starting on
// a gesture. A hidden tab suspends audio, and mute cancels ringing notes too.
const Sound = (() => {
  let ctx, bus, timer, beat=0, next=0, playing=false;
  let muted=false, music=true;
  const melody=[76,79,81,0,79,76,74,0, 72,76,79,0,76,74,72,0,
    74,77,81,0,84,81,79,0, 77,76,74,0,72,0,0,0];
  const hz=n=>440*Math.pow(2,(n-69)/12);
  function enable(){
    if(!window.AudioContext) return;
    if(!ctx) {
      ctx=new AudioContext();
      bus=ctx.createGain(); bus.connect(ctx.destination);
    }
    bus.gain.value=muted?0:1;
    if(ctx.state==='suspended'&&!document.hidden) ctx.resume().catch(()=>{});
  }
  function note(pitch,at,length,volume,wave='sine') {
    if(!ctx||muted||document.hidden) return;
    const oscillator=ctx.createOscillator(), envelope=ctx.createGain();
    oscillator.type=wave; oscillator.frequency.value=hz(pitch);
    envelope.gain.setValueAtTime(.0001,at);
    envelope.gain.exponentialRampToValueAtTime(volume,at+.012);
    envelope.gain.exponentialRampToValueAtTime(.0001,at+length);
    oscillator.connect(envelope); envelope.connect(bus);
    oscillator.start(at); oscillator.stop(at+length+.02);
  }
  function tick(){
    if(!ctx||muted||!music||!playing||document.hidden) return;
    if(next<ctx.currentTime) next=ctx.currentTime+.02;
    while(next<ctx.currentTime+.15){
      if(melody[beat]) note(melody[beat],next,1.05,.039);
      if(beat%4===0) note([48,55,45,52,50,57,55,48][beat/4],next,1.8,.047,'triangle');
      beat=(beat+1)%melody.length;next+=.36;
    }
  }
  function play(on) {
    clearInterval(timer); playing=on;
    if(on) {enable();tick();timer=setInterval(tick,100);}
  }
  document.addEventListener('visibilitychange',()=>{
    if(!ctx) return;
    if(document.hidden) ctx.suspend().catch(()=>{});
    else if(playing) enable();
  });
  return {
    play,
    get muted(){return muted;}, get music(){return music;},
    toggle(){muted=!muted;enable();tick();},
    tune(){music=!music;if(music) muted=false;enable();tick();},
    snap(joined) {
      if(!ctx) return;
      const t=ctx.currentTime;
      note(64,t,.1,.11,'triangle');
      if(joined) {note(79,t+.018,.25,.12); note(84,t+.078,.44,.085);}
    },
    win() {
      play(false);
      if(ctx) [72,76,79,84,88,91,96].forEach((n,i)=>note(n,ctx.currentTime+.11*i,.91,.095,'triangle'));
    }
  };
})();
