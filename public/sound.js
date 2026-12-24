const outdoorMix = {
  overview: [.15, .13, 0],
  ghats: [.22, .36, 0],
  babughat: [.19, .32, 0],
  boat: [.24, .58, 0],
  ferry: [.31, .55, 0],
  trainRide: [.06, 0, 0],
  cockpit: [.018, 0, 0],
  bypass: [.22, 0, 0],
  bridge: [.10, .44, 0],
  mansion: [.19, 0, 0],
  courtyard: [.09, 0, .56],
  railway: [.25, 0, 0],
  maidan: [.48, 0, 0],
  tower: [.14, 0, 0],
  floatel: [.10, .25, 0],
  museum: [.15, 0, 0],
  gallery: [.035, 0, 0],
  victoria: [.14, .105, 0],
  redroad: [.30, 0, 0],
  kumartuli: [.105, 0, 0],
  parkstreet: [.10, 0, 0],
  puja: [.08, 0, 0],
  pujaHall: [.046, 0, 0],
};

export function createCitySound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const context = new Audio();
  const output = context.createGain();
  output.gain.value = .76;
  output.connect(context.destination);

  const echoes = [ .10, .19 ].map((seconds, index) => {
    const delay = context.createDelay(.25);
    delay.delayTime.value = seconds;
    const volume = context.createGain();
    volume.gain.value = index ? .16 : .28;
    delay.connect(volume).connect(output);
    return delay;
  });

  function noise(duration, sample) {
    const buffer = context.createBuffer(1, Math.round(context.sampleRate * duration), context.sampleRate);
    const data = buffer.getChannelData(0);
    let body = 0;
    for (let i = 0; i < data.length; i++) {
      const raw = Math.random() * 2 - 1;
      body = body * .965 + raw * .035;
      data[i] = sample(i / context.sampleRate, raw, body);
    }
    return buffer;
  }

  function loop(buffer, frequency, type, pan = null) {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.value = 0;
    source.connect(filter).connect(gain).connect(pan ?? output);
    source.start();
    return { gain: gain.gain, frequency: filter.frequency };
  }

  const wind = loop(noise(8, (t, raw, body) =>
    (.57 + .28 * Math.cos(t * Math.PI / 4) + .13 * Math.sin(t * Math.PI / 2)) * (4 * body + .19 * raw)), 340, 'lowpass');
  const water = loop(noise(8, (t, raw, body) => {
    const wave = Math.pow(.5 + .5 * Math.sin(t * Math.PI * 1.25 + .48 * Math.cos(t * Math.PI / 2)), 3);
    return (.16 + .32 * wave) * (raw + 1.2 * body);
  }), 830, 'bandpass');
  const rain = loop(noise(8,(t,raw,body)=>{
    const swell=.64+.18*Math.sin(t*Math.PI/2)+.15*Math.cos(t*Math.PI*.75);
    return swell*(.66*raw+1.6*body);
  }),1530,'lowpass');
  const rainGlass = loop(noise(4,(t,raw,body)=>{
    const pulse=Math.pow(.5+.5*Math.sin(t*18*Math.PI+.85*Math.sin(t*3*Math.PI)),23);
    return (.15+.49*pulse)*raw+.45*body;
  }),2010,'bandpass');
  const cabinRain=loop(noise(8,(t,raw,body)=>{
    const tap=Math.pow(.5+.5*Math.cos(t*Math.PI*13+.64*Math.sin(t*Math.PI*2.25)),18);
    const wash=.58+.13*Math.sin(t*Math.PI*.5)+.12*Math.sin(t*Math.PI*1.5);
    return wash*(.20*raw+3.35*body)+tap*body*.72;
  }),395,'lowpass');
  const roofRain=loop(noise(8,(t,raw,body)=>{
    const ripple=.65+.16*Math.cos(t*Math.PI*.75);
    return ripple*(2.1*body+.12*raw);
  }),1050,'bandpass');
  const leafDrips=loop(noise(6,(t,raw,body)=>{
    const drop=Math.pow(.5+.5*Math.cos(t*Math.PI*7+.87*Math.sin(t*Math.PI*5/3)),34);
    return .42*body+drop*(.29*raw+1.17*body);
  }),1280,'lowpass');
  const thunder=noise(6,(t,raw,body)=>{
    const envelope=(1-Math.exp(-t*2.4))*Math.exp(-t*.66)*(1-t/6)**2;
    const rolls=.59+.29*Math.cos(t*9.1+.5)+.12*Math.sin(t*22);
    return envelope*rolls*(4.7*body+.28*Math.sin(2*Math.PI*(42*t-1.1*t*t)));
  });
  const blade= noise(.76,(t,raw,body)=>{
    const flap=.66+.34*Math.cos(t*12);
    return (.16*raw+3.15*body)*flap*Math.sin(Math.PI*t/.76)**3;
  });
  const fountain = loop(noise(4, (t, raw, body) =>
    raw * (.18 + .11 * Math.sin(t * Math.PI * 2.5)) + body * .14), 1500, 'bandpass');
  const engine = loop(noise(4, (t, raw, body) => {
    const pulse = .46 + .39 * Math.cos(t * Math.PI * 13) + .15 * Math.cos(t * Math.PI * 26);
    return pulse * (3.8 * body + .45 * Math.sin(t * Math.PI * 128) + .12 * raw);
  }), 280, 'lowpass');
  const tires=loop(noise(4,(t,raw,body)=>{
    const asphalt=.65+.15*Math.sin(Math.PI*t*1.5)+.13*Math.sin(Math.PI*t*2.5);
    return asphalt*(body*2.1+raw*.16);
  }),450,'lowpass');
  const motor=context.createOscillator();
  motor.type='triangle';
  const motorVolume=context.createGain();
  motorVolume.gain.value=0;
  motor.frequency.value=46;
  motor.connect(motorVolume).connect(output);
  motor.start();
  const drumNotes=[91,137,163,111,89,149,171,120];
  const drums=loop(noise(8,(t,raw,body)=>{
    const beat=Math.floor(t*4), phase=t-beat*.25;
    const pitch=drumNotes[beat%drumNotes.length];
    const tap=(1-Math.exp(-phase*290))*Math.exp(-phase*(beat%4===0?14:21));
    return tap * (.60*Math.sin(2*Math.PI*(pitch*phase+1.5*(1-Math.exp(-phase*13)))) + .30*body + .12*raw);
  }), 890,'lowpass');
  const bellNotes=[659,784,880,784,523,659,587,784];
  const chimes=loop(noise(12,t=>{
    const beat=Math.floor(t/1.5), phase=t-beat*1.5, note=bellNotes[beat];
    const bell=(1-Math.exp(-phase*130))*Math.exp(-phase*5.8);
    return bell*(.35*Math.sin(2*Math.PI*note*phase)+.11*Math.sin(2*Math.PI*note*2.31*phase));
  }), 2450,'lowpass');
  const railPan = context.createStereoPanner();
  railPan.connect(output);
  const rail = loop(noise(4, (t, raw, body) => {
    const wheel = Math.pow(.5 + .5 * Math.cos(t * 8 * Math.PI), 21);
    const joints = Math.pow(.5 + .5 * Math.cos(t * 5 * Math.PI + .5), 22);
    return body * (2.3 + wheel * .9) + raw * (.12 + .38 * wheel + .22 * joints);
  }), 650, 'lowpass', railPan);
  const splash = noise(.96, (t, raw, body) => {
    const swell = (1 - Math.exp(-t * 95)) * Math.exp(-t * 5.5);
    const drops = Math.pow(.5 + .5 * Math.sin(t * 76), 4) * Math.exp(-t * 3.8);
    return (raw * .68 + body * 1.7) * (swell * .72 + drops * .14);
  });

  let enabled = false;
  let scene;
  let raining=false;
  let rainCover='open';
  let thunderTimer;
  let lastHorn = -15;
  let nextSide = 1;
  let approaching = false;

  function target(param, value, fade = .18) {
    param.setTargetAtTime(value, context.currentTime, fade);
  }

  function setScene(value) {
    if (value === scene) return;
    scene = value;
    const [windLevel, waterLevel, fountainLevel] = outdoorMix[value];
    target(wind.gain, windLevel);
    target(water.gain, waterLevel);
    target(fountain.gain, fountainLevel);
    target(engine.gain, value === 'ferry' ? .10 : 0);
    target(tires.gain,0,.14);
    target(motorVolume.gain,value==='cockpit'?.015:0,.17);
    target(chimes.gain,value === 'parkstreet' ? .09 : 0,.33);
    target(drums.gain,value === 'pujaHall' ? .17 : value === 'puja' ? .09 : 0,.33);
    target(water.frequency, value === 'bridge' ? 565 : 970);
    mixRain();
    scheduleThunder();
    if (value === 'overview' || ['victoria','redroad','kumartuli','parkstreet','puja','pujaHall','bypass','cockpit'].includes(value)) {
      target(rail.gain, 0);
      approaching = false;
    }
  }

  function mixRain() {
    const cockpit=scene==='cockpit';
    const train=scene==='trainRide';
    const canopy=scene!=='overview'&&rainCover==='canopy';
    const tree=scene!=='overview'&&rainCover==='tree';
    const room=scene!=='overview'&&rainCover==='room';
    const boat=scene==='boat'||scene==='ferry'||scene==='bridge';
    const level = cockpit ? 0 : train ? .16 : room ? .13 : canopy ? .38 : tree ? .33 : boat ? .82 : .62;
    target(rain.gain,raining ? level : 0,.37);
    target(cabinRain.gain,raining&&cockpit?.147:0,.47);
    target(rainGlass.gain,raining&&train?.24:0,.28);
    target(roofRain.gain,raining&&canopy?.16:0,.34);
    target(leafDrips.gain,raining&&tree?.14:0,.38);
    target(rain.frequency,room?370:train?520:canopy?890:tree?1060:1530,.29);
  }

  function scheduleThunder(afterRoll=false) {
    if(!enabled || !raining || scene==='overview') {
      clearTimeout(thunderTimer);
      thunderTimer=undefined;
      return;
    }
    if(thunderTimer!==undefined) return;
    const seconds=afterRoll ? 24+Math.random()*24 : 11+Math.random()*11;
    thunderTimer=setTimeout(()=>{
      thunderTimer=undefined;
      const enclosed=scene==='cockpit'||scene==='trainRide'||rainCover==='room';
      burst(thunder,{level:enclosed?.09:.20,frequency:enclosed?110:195,rate:.88+Math.random()*.22,pan:(Math.random()-.5)*.5});
      scheduleThunder(true);
    },seconds*1000);
  }

  function burst(buffer, { level, frequency, rate, pan, echo = false }) {
    if (!enabled || context.state !== 'running') return;
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.value = level;
    const panner = context.createStereoPanner();
    panner.pan.value = pan;
    source.connect(filter).connect(gain).connect(panner).connect(output);
    if (echo) for (const delay of echoes) panner.connect(delay);
    source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); panner.disconnect(); };
    source.start();
  }

  function horn(strength) {
    const start = context.currentTime;
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(.045 * strength, start + .12);
    envelope.gain.setValueAtTime(.036 * strength, start + .52);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + 1.35);
    envelope.connect(railPan);
    for (const frequency of [151, 221]) {
      const voice = context.createOscillator();
      voice.type = 'triangle';
      voice.frequency.setValueAtTime(frequency, start);
      voice.frequency.linearRampToValueAtTime(frequency * .96, start + 1.35);
      voice.connect(envelope);
      voice.onended = () => {
        voice.disconnect();
        if (frequency === 221) envelope.disconnect();
      };
      voice.start();
      voice.stop(start + 1.37);
    }
  }

  setScene('overview');

  return {
    setScene,
    setRain(enabled) {
      raining=enabled;
      mixRain();
      scheduleThunder();
    },
    setRainCover(value) {
      if (value===rainCover) return;
      rainCover=value;
      mixRain();
    },
    async setEnabled(value) {
      if (value) await context.resume();
      else await context.suspend();
      enabled = value;
      scheduleThunder();
    },
    drive(kmh) {
      if(scene!=='cockpit') return;
      const speed=Math.max(0,kmh)/85;
      target(tires.gain,speed*.115,.18);
      target(tires.frequency,290+speed*318,.15);
      target(motor.frequency,46+speed*79,.14);
      target(motorVolume.gain,.015+speed*.027,.16);
    },
    wiper(){
      if(scene==='cockpit') burst(blade,{level:.042,frequency:760,rate:1,pan:-.09});
    },
    ferryPower(power) {
      if (scene === 'ferry') target(engine.gain,.09+power*.23,.14);
    },
    train(strength, pan) {
      const enclosed = scene === 'gallery' || scene === 'courtyard';
      const onboard = scene === 'trainRide';
      target(rail.gain, strength * (onboard ? .69 : enclosed ? .15 : .53), .12);
      target(rail.frequency, enclosed ? 325 : 550 + strength * 560, .12);
      target(railPan.pan, pan, .12);
      if (enabled && context.state === 'running' && !onboard && !approaching && strength > .49 && context.currentTime - lastHorn > 12) {
        horn(strength);
        lastHorn = context.currentTime;
        approaching = true;
      } else if (strength < .27) {
        approaching = false;
      }
    },
    paddle() {
      nextSide *= -1;
      burst(splash, { level: .61, frequency: scene === 'bridge' ? 920 : 1900, rate: .86 + Math.random() * .28,
        pan: nextSide * .37, echo: scene === 'bridge' });
    },
  };
}
