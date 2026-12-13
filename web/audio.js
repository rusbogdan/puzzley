// Puzzley's five original miniature scores: 16 bars each, with an independent
// counterline, harmony, bass and percussion. No samples, downloads or clock timers
// for individual notes: the audio clock queues only the next 170 ms.
const Sound = (() => {
  const songs=[
    {
      name:['Aru’s music box','Cutia muzicală a lui Aru'],bpm:92,key:60,lead:'celesta',pattern:'harp',swing:0,
      harmony:'C Em F G Am Em F G Dm G Em Am F G C C',
      notes:[
        'E5 G5 C6 - B5 G5 E5 -','D5 E5 G5 - B4 - D5 -','C5 A4 C5 F5 A5 G5 F5 -','D5 G5 A5 - G5 . D5 .',
        'E5 A5 C6 - B5 A5 E5 C5','B4 E5 G5 - E5 D5 B4 -','C5 F5 A5 G5 F5 E5 D5 C5','D5 . G5 . B5 - - .',
        'A5 F5 D5 - F5 A5 C6 -','B5 A5 G5 - D5 . B4 .','E5 G5 B5 D6 B5 - G5 E5','C5 E5 A5 - C6 B5 A5 -',
        'A5 G5 F5 . E5 F5 A5 -','B5 A5 G5 D5 F5 - D5 -','E5 G5 C6 - G5 E5 D5 G4','C5 - - - . . G4 C5'
      ],
      answer:['. . . . C4 E4 G4 -','. . B3 - . . G4 D4','. . . C4 F4 - E4 C4','D4 - . B3 . . D4 G4']
    },{
      name:['Mac’s little parade','Parada lui Mac'],bpm:124,key:65,lead:'marimba',pattern:'skip',swing:.19,
      harmony:'C G Am F C G F C Dm Am Dm G C Am G C',
      notes:[
        'C5 . E5 G5 A5 . G5 E5','D5 B4 . D5 G5 . . G4','A4 C5 . E5 G5 E5 C5 A4','F4 . A4 C5 F5 - . .',
        'G5 . E5 C5 G4 . E5 .','D5 B4 D5 . G5 A5 G5 D5','F5 . E5 C5 A4 . C5 .','E5 G5 . E5 C5 - . .',
        'D5 . F5 A5 F5 . D5 C5','A4 . C5 E5 A5 . E5 C5','F5 A5 . F5 D5 F5 . A4','B4 . D5 . G5 - A5 B5',
        'C6 . G5 E5 C5 E5 . G5','A5 E5 C5 . A4 . C5 E5','D5 . G5 . D5 B4 G4 .','C5 E5 G5 . C6 - . .'
      ],
      answer:['. . G4 . . . C4 .','. . . B3 . D4 . .','. E4 . . . A3 C4 .','. A3 . . C4 . F4 .']
    },{
      name:['Nox at dusk','Amurg cu Nox'],bpm:74,key:62,lead:'flute',pattern:'tide',swing:0,
      harmony:'Am F C G Am F Dm Em F C G Am Dm Em Am Am',
      notes:[
        'E5 - - D5 C5 - A4 -','C5 - A4 - F4 - G4 A4','G4 - C5 - E5 - - .','D5 - - B4 G4 - D4 -',
        'A4 - E5 - A5 - G5 E5','F5 - - E5 C5 - A4 -','D5 E5 F5 - A5 - - G5','E5 - - - . . B4 C5',
        'A4 - C5 - F5 - E5 D5','E5 - G5 - C6 - G5 -','B5 - A5 - G5 D5 B4 -','C5 - E5 - A5 - - .',
        'F5 - E5 D5 A4 - F4 -','G4 - B4 - E5 - D5 B4','C5 - A4 - E4 - - .','A4 - - - - . . .'
      ],
      answer:['. . E4 G4 A4 - . .','F4 - . . C4 - . .','. G3 . C4 . E4 G4 -','B3 - D4 - . . G4 -']
    },{
      name:['Bip’s workshop','Atelierul lui Bip'],bpm:112,key:62,lead:'reed',pattern:'steps',swing:.09,
      harmony:'C C F G Em Am Dm G F C Dm Am F G C C',
      notes:[
        'C5 D5 E5 . G5 - E5 .','C5 D5 E5 G5 C6 . G5 .','A5 G5 F5 . A4 C5 D5 F5','G5 . D5 B4 G4 - . .',
        'E5 . B4 E5 G5 B5 . G5','A5 . E5 C5 A4 . C5 .','A4 D5 F5 . A5 G5 F5 .','G5 - D5 . B4 D5 G5 .',
        'F5 . A5 C6 A5 F5 . C5','E5 . C5 E5 G5 - . .','D5 C5 A4 D5 F5 . D5 .','C5 . E5 . A5 . E5 G5',
        'A5 . F5 . C5 F5 . A4','B4 D5 . G5 B5 D6 . G5','C6 - G5 E5 C5 . E5 G5','C5 - . G4 C5 - . .'
      ],
      answer:['. . . C4 E4 . G4 .','G4 . . E4 C4 . . G3','A3 . C4 . F4 . C4 .','. D4 . G4 . . D4 G3']
    },{
      name:['Forest fireflies','Licurici în pădure'],bpm:99,key:63,lead:'harp',pattern:'waltz',swing:0,
      harmony:'F G Em Am Dm G C C F G Em Am Dm G C C',
      notes:[
        'A4 C5 F5 - A5 -','G5 - D5 B4 G4 -','B4 D5 E5 - G5 -','A5 - E5 C5 A4 -',
        'D5 F5 A5 - F5 D5','G5 - B5 - D6 -','C6 - G5 E5 G5 -','C5 - . . E5 G5',
        'A5 - C6 A5 F5 -','B5 - A5 G5 D5 -','E5 G5 B5 G5 E5 D5','C5 E5 A5 - E5 -',
        'F5 - D5 A4 D5 F5','G5 D5 B4 - D5 G5','C6 - G5 E5 C5 -','C5 - - - . .'
      ],
      answer:['F4 - . C4 . A3','G3 B3 D4 . G4 -','. . E4 . B3 -','A3 . E4 . A4 .']
    }
  ];
  const chords={C:[0,4,7],Dm:[2,5,9],Em:[4,7,11],F:[5,9,12],G:[7,11,14],Am:[9,12,16]};
  const scale={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const pitch=token=>scale[token[0]]+(Number(token[1])+1)*12;
  const hz=n=>440*Math.pow(2,(n-69)/12);
  for(const s of songs){
    s.changes=s.harmony.split(' ');
    s.bars=s.notes.map(bar=>bar.split(' '));s.counter=s.answer.map(bar=>bar.split(' '));
    s.beats=s.bars[0].length;
  }

  // Distinct overtone recipes. Bell ratios are intentionally inharmonic;
  // the flute and bowed pad use slight beating and a longer attack.
  const tone={
    celesta:[.009,1.43,[[1,1],[2.012,.29],[3.96,.14]]],
    marimba:[.006,.49,[[1,1],[3.99,.18],[2,.19]]],
    flute:[.061,.61,[[1,1],[2,.11],[1.003,.24]]],
    reed:[.019,.58,[[1,1],[2,.25],[3,.12],[4,.05]]],
    harp:[.009,1.05,[[1,1],[2,.24],[3,.11]]],
    pad:[.18,.77,[[.998,1],[1.002,.7]]],
    bass:[.021,.69,[[1,1],[2,.42],[3,.1]]],
    pluck:[.009,.61,[[1,1],[2,.16]]]
  };
  function voice(ctx,bus,timbre,n,at,len,gain){
    const [rise,tail,partials]=tone[timbre];
    const sustained=['flute','reed','pad'].includes(timbre);
    const length=sustained?Math.max(.24,len):Math.min(tail*1.7,tail*.7+len*.49);
    for(let i=0;i<partials.length;i++){
      const [ratio,amp]=partials[i];
      const osc=ctx.createOscillator(),env=ctx.createGain();
      const f=hz(n)*ratio;
      if(f>=ctx.sampleRate*.45)continue;
      osc.frequency.value=f;
      const peak=amp*gain;
      env.gain.setValueAtTime(.00001,at);
      env.gain.linearRampToValueAtTime(peak,at+rise);
      if(sustained)env.gain.exponentialRampToValueAtTime(peak*.68,at+length);
      const end=at+(sustained?length+tail*.54:length/(1+.38*i));
      env.gain.exponentialRampToValueAtTime(.00001,end);
      osc.connect(env);env.connect(bus);osc.start(at);osc.stop(end+.008);
    }
  }
  function stage(ctx,destination){
    const mix=ctx.createGain();mix.connect(destination);
    // A quiet, filtered stereo reflection adds space without a long reverb tail.
    const echo=ctx.createDelay(.4),filter=ctx.createBiquadFilter(),wet=ctx.createGain();
    echo.delayTime.value=.173;filter.frequency.value=2950;wet.gain.value=.105;
    mix.connect(echo);echo.connect(filter);filter.connect(wet);wet.connect(destination);
    const pan=value=>{
      if(!ctx.createStereoPanner)return mix;
      const lane=ctx.createStereoPanner();lane.pan.value=value;lane.connect(mix);return lane;
    };
    return [pan(.07),pan(-.34),pan(.32),pan(0),pan(-.15)];
  }
  function step(ctx,lanes,s,i,at){
    const k=i%s.beats,b=Math.floor(i/s.beats)%s.bars.length,d=30/s.bpm;
    const chord=chords[s.changes[b]].map(n=>n+s.key);
    const line=(notes,lane,kind,gain)=>{
      const token=notes[k]; if(token==='.'||token==='-')return;
      let end=k+1;
      while(notes[end]==='-')end++;
      voice(ctx,lanes[lane],kind,pitch(token)+s.key-60,at,(end-k)*d*.89,gain*(k===0?1.09:k%2?.84:.99));
    };
    line(s.bars[b],0,s.lead,.063);
    if(b>=2&&b!==15)line(s.counter[b%4],1,s.lead==='celesta'?'harp':'celesta',.023);
    if(k===0){
      voice(ctx,lanes[3],'bass',chord[0]-24,at,d*3,.054);
      if(b!==15||s.pattern==='tide')for(const pitch of chord)voice(ctx,lanes[4],'pad',pitch-12,at,d*(s.beats-.4),.012);
    }else if(k===Math.floor(s.beats/2)){
      voice(ctx,lanes[3],'bass',chord[2]-24,at,d*2,.034);
    }
    const patterns={
      harp:[0,2,1,2,0,1,2,1],skip:[null,1,null,2,null,1,null,2],
      tide:[0,null,2,null,1,null,2,null],steps:[null,2,1,null,null,2,1,null],
      waltz:[0,null,1,2,1,null]
    };
    const t=patterns[s.pattern][k];
    if(t!==null&&b!==15)voice(ctx,lanes[2],'pluck',chord[t]-(t===0?12:0),at,d*2,.029);
    return d*(1+(k%2?-1:1)*s.swing);
  }
  let ctx,master,mix,lanes,timer,track=0,next=0,index=0,muted=false,music=true,enabled=false;
  function enable(){
    if(!window.AudioContext||document.hidden)return;
    if(!ctx){
      try{
        ctx=new AudioContext();
        master=ctx.createGain();mix=ctx.createGain();
        master.connect(ctx.destination);mix.connect(master);lanes=stage(ctx,mix);
      }catch{ctx=null;return;}
    }
    master.gain.value=muted?0:.87;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  }
  function tick(){
    if(!ctx||muted||!music||!enabled||document.hidden)return;
    if(next<ctx.currentTime)next=ctx.currentTime+.035;
    while(next<ctx.currentTime+.17){
      next+=step(ctx,lanes,songs[track],index++,next);
    }
  }
  function sync(){
    if(!ctx)return;
    clearInterval(timer);
    const audible=enabled&&music&&!muted&&!document.hidden;
    mix.gain.cancelScheduledValues(ctx.currentTime);
    mix.gain.setTargetAtTime(audible?.76:0,ctx.currentTime,.025);
    if(audible){tick();timer=setInterval(tick,70);}
  }
  function play(on){
    if(on)enable();enabled=on;sync();
  }
  // Start once after a gesture in the gallery, never on a cold page load.
  // Advancing to the board or replaying does not rewind the music.
  function unlock(){if(!enabled||ctx?.state==='suspended')play(true);}
  document.addEventListener('pointerup',unlock,{passive:true});
  document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',()=>{
    if(!ctx)return;
    if(document.hidden){clearInterval(timer);ctx.suspend().catch(()=>{});}
    else if(enabled){enable();sync();}
  });
  return {
    songs,play,
    get track(){return track;},
    select(i){
      if(!Number.isInteger(i)||!songs[i])return;
      track=i;index=next=0;music=true;enable();
      if(ctx){
        // Isolate old note tails so changing tracks never stacks two ensembles.
        mix.disconnect();mix=ctx.createGain();mix.connect(master);lanes=stage(ctx,mix);
      }
      play(true);
    },
    get muted(){return muted;},get music(){return music;},
    toggle(){muted=!muted;enable();sync();},
    tune(){music=!music;if(music)muted=false;enable();sync();},
    snap(joined){
      if(!ctx||muted)return;
      const t=ctx.currentTime;
      voice(ctx,master,'marimba',64,t,.1,.10);
      if(joined){
        voice(ctx,master,'celesta',79,t+.018,.25,.085);
        voice(ctx,master,'celesta',84,t+.078,.44,.066);
      }
    },
    win(){
      if(!ctx||muted)return;
      const t=ctx.currentTime;
      mix.gain.cancelScheduledValues(t);
      mix.gain.setTargetAtTime(.18,t,.04);
      mix.gain.setTargetAtTime(music?.76:0,t+1.35,.24);
      [72,76,79,84,88,91,96].forEach((n,i)=>voice(ctx,master,'celesta',n,t+.11*i,.91,.082));
      [48,55,64].forEach(n=>voice(ctx,master,'pad',n,t+.45,.94,.06));
    },
    // The test suite renders the same sequencer and timbres offline.
    render(ctx,which,bars=4){
      const s=songs[which],lanes=stage(ctx,ctx.destination);
      let at=.04;
      for(let i=0;i<bars*s.beats;i++)at+=step(ctx,lanes,s,i,at);
      return ctx.startRendering();
    }
  };
})();
