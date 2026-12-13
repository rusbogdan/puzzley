// Tiny original music-box loop. Schedules only a few notes ahead, starting on
// a gesture. A hidden tab suspends audio, and mute cancels ringing notes too.
const Sound = (() => {
  let ctx, bus, timer, beat=0, next=0, playing=false;
  let muted=false, music=true;
  // Original miniature scores. Every loop has an independent tempo,
  // instrument, bass progression, and four phrases. Zero means a rest.
  const songs=[
    {name:['Music box','Cutia muzicală'],pace:.36,voice:'sine',bass:[48,55,45,52,50,57,55,48],
      notes:[76,79,81,0,79,76,74,0, 72,76,79,0,76,74,72,0, 74,77,81,0,84,81,79,0, 77,76,74,0,72,0,0,0]},
    {name:['Bubble pop','Baloane'],pace:.235,voice:'triangle',bass:[53,60,55,60,53,57,58,60],
      notes:[77,0,81,84,0,81,0,77, 79,0,82,86,0,84,81,0, 77,79,81,0,84,0,81,84, 86,82,79,77,0,0,0,0]},
    {name:['Sleepy moon','Somn ușor'],pace:.49,voice:'sine',bass:[45,52,41,48,43,50,48,45],
      notes:[69,76,0,72,0,71,0,0, 69,72,0,77,0,76,0,0, 67,71,0,74,76,0,74,0, 72,0,71,0,69,0,0,0]},
    {name:['Sunny steps','Pași de soare'],pace:.295,voice:'triangle',bass:[50,57,55,50,47,52,45,50],
      notes:[74,78,81,78,86,0,81,0, 83,81,79,78,74,0,0,0, 71,74,78,81,79,0,76,0, 73,76,81,78,74,0,0,0]},
    {name:['Fireflies','Licurici'],pace:.32,voice:'sine',bass:[51,55,58,53,48,55,56,51],
      notes:[75,82,0,87,0,82,79,0, 77,0,82,84,0,80,0,0, 72,79,0,84,0,82,79,0, 80,0,79,77,75,0,0,0]}
  ];
  let track=0;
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
    const song=songs[track];
    if(next<ctx.currentTime) next=ctx.currentTime+.02;
    while(next<ctx.currentTime+.15){
      if(song.notes[beat]) note(song.notes[beat],next,song.pace*2.9,.039,song.voice);
      if(beat%4===0) note(song.bass[beat/4],next,song.pace*4,.047,'triangle');
      beat=(beat+1)%song.notes.length;next+=song.pace;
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
    play,songs,
    get track(){return track;},
    select(i){
      if(!Number.isInteger(i)||!songs[i])return;
      track=i;beat=next=0;music=true;
      tick();
    },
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
