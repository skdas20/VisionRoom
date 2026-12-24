import * as T from 'three';
import { coachSpacing } from './rail-route.js';

const boxGeometry = new T.BoxGeometry();
const wheelGeometry = new T.CylinderGeometry(.42, .42, .16, 20);
const tubeGeometry = new T.CylinderGeometry(.026, .026, 1, 10);
const head = new T.Vector3();
const tangent = new T.Vector3();

export function makeTrain(scene, {curve,length,stops,crossing}, textures) {
  const steel = new T.MeshStandardMaterial({ color: 0x3f4649, metalness: .54, roughness: .47, ...textures });
  const aluminium = new T.MeshStandardMaterial({ color: 0x9a9d93, metalness: .39, roughness: .49 });
  const lowerPaint = new T.MeshStandardMaterial({ color: 0x38594b, metalness: .24, roughness: .53, ...textures });
  const enamel = new T.MeshStandardMaterial({ color: 0xd2bc89, metalness: .14, roughness: .62, ...textures });
  const floor = new T.MeshStandardMaterial({ color: 0x454744, roughness: .92, ...textures });
  const vinyl = new T.MeshStandardMaterial({ color: 0x65747a, roughness: .82, ...textures });
  const rubber = new T.MeshStandardMaterial({ color: 0x28292c, roughness: .94 });
  const lamp = new T.MeshBasicMaterial({ color: 0xf5efd6 });
  const tail = new T.MeshBasicMaterial({ color: 0xdf472b });
  const glass = new T.MeshStandardMaterial({
    color: 0x9ab3bd, transparent: true, opacity: .09, depthWrite: false, side: T.DoubleSide, forceSinglePass:true,
    emissive: 0xffbd7c, emissiveIntensity: .25, roughness: .19, metalness: .42,
  });

  const placardCanvas=document.createElement('canvas');
  placardCanvas.width=384;
  placardCanvas.height=68;
  const placard=placardCanvas.getContext('2d');
  placard.fillStyle='#282624';
  placard.fillRect(0,0,384,68);
  placard.fillStyle='#e5b575';
  placard.font='bold 30px sans-serif';
  placard.textAlign='center';
  placard.textBaseline='middle';
  placard.fillText('CIRCULAR LOCAL',192,34);
  const placardMap=new T.CanvasTexture(placardCanvas);
  placardMap.colorSpace=T.SRGBColorSpace;
  const placardMaterial=new T.MeshBasicMaterial({map:placardMap});
  const coaches = [];
  const shellProfile=[],roofUV=[];
  const roofRadius=(n)=>Math.sin(n*Math.PI);
  for(let i=0;i<=22;i++){
    const u=i/22;
    roofUV.push(0,u,1,u);
    shellProfile.push(new T.Vector3(-4.774,2.729+.366*roofRadius(u),-1.238+2.476*u));
    shellProfile.push(new T.Vector3(4.774,2.729+.366*roofRadius(u),-1.238+2.476*u));
  }
  const roofGeometry=new T.BufferGeometry().setFromPoints(shellProfile);
  roofGeometry.setIndex(Array.from({length:22},(_,i)=>[i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3]).flat());
  roofGeometry.setAttribute('uv',new T.Float32BufferAttribute(roofUV,2));
  roofGeometry.computeVertexNormals();
  const roofMaterial=new T.MeshStandardMaterial({color:0x777a77,roughness:.75,side:T.DoubleSide,...textures});
  const wallInside=new T.MeshStandardMaterial({color:0x788e91,roughness:.72,...textures});
  const ivory=new T.MeshStandardMaterial({color:0xb1b5a7,roughness:.63});
  const brassRed=new T.MeshStandardMaterial({color:0x7f3e36,roughness:.67});
  const headLens=new T.MeshBasicMaterial({color:0xffedbc});
  const platformTouch=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});
  const fanRing=new T.TorusGeometry(.181,.012,7,24);
  const fanMotors=[];
  const fanTarget=new T.CircleGeometry(.185,20);
  const fanHit=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});

  const stopById = new Map(stops.map(stop=>[stop.id,stop]));
  const maxSpeed = 18.4;
  const braking = 4.8;
  let stopIndex = stops.findIndex(stop=>stop.id==='prinsep');
  let distance = aheadOf(stops[stopIndex].distance,-25);
  let speed = 10.8;
  let stopped = false, dwelling = 0, doorRatio = 0;
  const rain = {value:0}, rainTime = {value:0};
  glass.onBeforeCompile = shader=>{
    shader.uniforms.rain=rain;
    shader.uniforms.rainTime=rainTime;
    shader.vertexShader='varying vec2 vRainGlass;\n'+shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\n vRainGlass=uv;');
    shader.fragmentShader='uniform float rain,rainTime; varying vec2 vRainGlass;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 drops=vRainGlass*vec2(30.,13.);
        float col=floor(drops.x);
        drops.y+=rainTime*(1.25+fract(sin(col*28.33)*8138.27)*1.4);
        vec2 cell=floor(drops);
        float s=fract(sin(dot(cell,vec2(21.7,79.5)))*15381.37);
        vec2 f=fract(drops)-vec2(.19+.62*s,.65);
        float bead=(1.-smoothstep(.09,.20,length(f*vec2(1.03,1.74))))*step(.72,s);
        float trail=exp(-abs(f.x)*38.)*smoothstep(-.62,-.52,f.y)*(1.-smoothstep(-.1,.06,f.y))*step(.78,s);
        diffuseColor.a = max(diffuseColor.a,rain*(bead*.32+trail*.23));
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.68,.79,.91),rain*(bead*.38+trail*.36));
      `);
  };

  const fleetLabels=Array.from({length:4},(_,i)=>{
    const canvas=document.createElement('canvas');
    canvas.width=448;
    canvas.height=70;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#3c5447';
    ctx.fillRect(0,0,448,70);
    ctx.strokeStyle='#ba9274';
    ctx.strokeRect(4,4,440,62);
    ctx.fillStyle='#e2c5a1';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.font='bold 29px sans-serif';
    ctx.fillText('EASTERN RAILWAY   ·   ER '+(13021+i),224,35);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    return new T.MeshBasicMaterial({map});
  });
  const gasket=new T.MeshStandardMaterial({color:0x343435,metalness:.26,roughness:.76});
  const enamelShade=new T.MeshStandardMaterial({color:0x8c795f,roughness:.72,...textures});

  function aheadOf(value,delta) {
    return T.MathUtils.euclideanModulo(value+delta,length);
  }

  function box(group, mat, x, y, z, w, h, d) {
    const model = new T.Mesh(boxGeometry, mat);
    model.position.set(x, y, z);
    model.scale.set(w, h, d);
    group.add(model);
    return model;
  }

  function buildCoach(index) {
    const coach = new T.Group();
    const interior = new T.Group();
    const movingDoors = [];
    const furnishings = [], boardingParts=[];
    coach.scale.set(1.34,1,1.06);
    const batches = new Map();
    const transform = new T.Object3D();

    function shell(mat, x, y, z, w, h, d) {
      if (!batches.has(mat)) batches.set(mat, []);
      transform.position.set(x,y,z);
      transform.scale.set(w,h,d);
      transform.updateMatrix();
      batches.get(mat).push(transform.matrix.clone());
    }

    function hotspot(type, model) {
      model.userData.part = type;
      furnishings.push(model);
      return model;
    }

    shell(steel,0,.49,0,9.7,.26,1.92);
    shell(floor,0,.77,0,9.4,.17,2.36);
    coach.add(new T.Mesh(roofGeometry,roofMaterial));
    shell(roofMaterial,0,2.767,-1.20,9.61,.085,.137);
    shell(roofMaterial,0,2.767,1.20,9.61,.085,.137);
    for(const x of [-3.55,-2.3,-1.06,.18,1.42,2.66,3.90]){
      shell(roofMaterial,x,3.142,0,.61,.11,1.27);
      for(const side of [-1,1])shell(steel,x,3.093,side*.614,.55,.071,.074);
    }
    for (const x of [-4.7,4.7]) {
      shell(lowerPaint,x,1.14,0,.18,.75,2.39);
      shell(enamel,x,2.67,0,.18,.38,2.39);
      for (const side of [-1,1]) shell(enamel,x,2.02,side*.87,.18,1.14,.57);
      shell(steel,x*1.004,2.05,0,.12,.69,1.06);
      shell(glass,x*1.013,2.05,0,.055,.61,.94);
    }
    for (const side of [-1,1]) {
      const z=side*1.20;
      shell(lowerPaint,0,1.10,z,4.58,.57,.12);
      shell(enamel,0,2.67,z,9.45,.43,.12);
      shell(steel,0,2.49,z,9.42,.053,.14);
      shell(brassRed,0,1.425,z+side*.067,9.42,.055,.027);
      shell(enamel,0,1.49,z+side*.067,9.42,.038,.027);
      shell(enamelShade,0,2.95,z,9.53,.052,.031);
      const placard=new T.Mesh(new T.PlaneGeometry(2.1,.31),fleetLabels[index]);
      placard.position.set(0,1.10,z+side*.065);
      placard.rotation.y=side<0?Math.PI:0;
      coach.add(placard);
      for(const x of [-1.57,-.02,1.57]) shell(gasket,x,1.11,z+side*.067,.024,.53,.015);
      for (const x of [-4.38,-2.31,2.31,4.38]) shell(lowerPaint,x,1.12,z,.63,.62,.12);
      for (const x of [-4.5,-2.35,-1.49,0,1.49,2.35,4.5]) shell(enamel,x,1.94,z,.17,1.17,.113);
      for (const x of [-.75,.75]) {
        shell(aluminium,x,2.03,z,1.31,.047,.135);
        shell(aluminium,x,1.5,z,1.35,.05,.14);
        shell(aluminium,x,2.47,z,1.35,.05,.14);
        if (index === 1) hotspot('window', box(coach,glass,x,2.004,z,1.30,.9,.026));
        else shell(glass,x,2.004,z,1.3,.9,.026);
        for(let j=0;j<5;j++)shell(steel,x,1.625+j*.159,z+side*.080,1.28,.022,.040);
        for(const n of [-1,1])shell(aluminium,x+n*.43,1.99,z+side*.099,.028,.76,.027);
        if(index===1){
          shell(wallInside,x,1.209,z-side*.080,1.46,.39,.06);
          shell(ivory,x,1.490,z-side*.101,1.354,.040,.103);
        }
        for(const offset of [-.65,.65]) shell(gasket,x+offset,1.98,z+side*.065,.039,.99,.027);
        shell(enamelShade,x,2.45,z+side*.081,1.37,.045,.093);
      }

      for (const doorX of [-3.43,3.43]) {
        const door = new T.Group();
        door.position.set(doorX,0,z);
        coach.add(door);
        box(door,lowerPaint,0,1.09,0,1.88,.47,.10);
        box(door,enamel,0,2.19,0,1.88,.60,.10);
        for (const x of [-.9,0,.9]) box(door,enamel,x,1.77,0,.095,.91,.086);
        box(door,glass,0,1.74,0,1.78,.71,.026);
        box(door,aluminium,0,1.40,0,1.84,.066,.125);
        if (index === 1) hotspot('door', box(door,aluminium,-.2,1.65,-side*.09,.05,.31,.037));
        if(side<0){
          movingDoors.push({door,x:doorX});
          if(index===1){
            const board=box(coach,platformTouch,doorX,1.65,z-.12,1.89,1.62,.014);
            Object.assign(board.userData,{part:'board-train-door',title:'Board through the open door'});
            boardingParts.push(board);
          }
        }
        for(const dx of [-.974,.974]){
          shell(aluminium,doorX+dx,1.60,z+side*.115,.049,1.31,.055);
          shell(brassRed,doorX+dx,2.19,z+side*.086,.043,.43,.025);
        }
        shell(gasket,doorX,2.507,z+side*.075,1.91,.056,.038);
        shell(steel,doorX,.71,z+side*.1,1.83,.11,.31);
      }
      for (const x of [-3.08,-2.32,2.32,3.08]) {
        const wheel = new T.Mesh(wheelGeometry, steel);
        wheel.rotation.x = Math.PI/2;
        wheel.position.set(x,.40,side*.89);
        coach.add(wheel);
        shell(rubber,x,.53,side*.75,.69,.17,.53);
        shell(steel,x,.52,side*1.02,.25,.22,.26);
        shell(aluminium,x,.51,side*1.16,.13,.12,.07);
        for(let j=0;j<5;j++) shell(gasket,x,.61+j*.021,side*.94,.31,.011,.22);
      }
      for(const x of [-2.7,2.7]) {
        shell(steel,x,.48,side*.81,1.75,.17,.21);
        shell(aluminium,x,.49,side*.931,1.16,.048,.064);
      }
      for(const x of [-1.6,1.6]) {
        shell(gasket,x,.34,side*.64,.87,.255,.33);
        for(let j=-2;j<=2;j++) shell(steel,x+j*.13,.36,side*.82,.043,.18,.02);
      }
      if (index === 1) {
        const seat = hotspot('seat', box(interior,vinyl,0,1.15,side*.85,3.31,.15,.57));
        seat.userData.side = side;
        box(interior,vinyl,0,1.44,side*1.06,3.31,.48,.14);
        for(const xx of [-1.53,0,1.53]){
          box(interior,aluminium,xx,1.18,side*.76,.036,.11,.60);
          box(interior,aluminium,xx,1.47,side*1.014,.039,.43,.06);
        }
        for(const xx of [-1.97,1.97]){
          const bench=hotspot('seat',box(interior,vinyl,xx,1.16,side*.92,.54,.115,.59));
          bench.userData.side=side;
          box(interior,vinyl,xx-Math.sign(xx)*.21,1.43,side*.92,.115,.49,.58);
        }
        for (const x of [-1.5,0,1.5]) {
          box(interior,aluminium,x,.99,side*.86,.065,.36,.44);
          box(interior,aluminium,x,2.53,side*.82,.04,.05,.46);
        }
        box(interior,aluminium,0,2.53,side*.68,3.3,.04,.045);
      }
    }
    for (const x of [-4.86,4.86]) {
      shell(rubber,x,.65,0,.24,.27,.45);
      if (index !== 1) for (const z of [-.84,.84]) shell(index===0 ? lamp : tail,x,1.32,z,.06,.16,.23);
    }
    if (index === 0 || index === 3) {
      const leading=index===0?1:-1;
      const name=new T.Mesh(new T.PlaneGeometry(1.38,.29),placardMaterial);
      name.position.set(leading*4.809,2.63,0);
      name.rotation.y=leading*Math.PI/2;
      coach.add(name);
      shell(aluminium,leading*4.81,1.76,0,.066,.058,1.1);
      shell(aluminium,leading*4.76,2.45,0,.17,.047,1.1);
      const warning=new T.Shape();
      warning.moveTo(-.51,.43);warning.lineTo(.51,.43);warning.lineTo(.125,-.48);
      warning.lineTo(-.125,-.48);warning.closePath();
      const chevron=new T.Mesh(new T.ShapeGeometry(warning),enamel);
      chevron.position.set(leading*4.835,1.692,0);
      chevron.rotation.y=leading*Math.PI/2;
      coach.add(chevron);
      const crash=new T.Group();
      crash.position.x=leading*4.906;
      coach.add(crash);
      for(let i=0;i<5;i++)box(crash,aluminium,0,.458+i*.051,0,.037,.024,1.71);
      for(let i=-5;i<=5;i++)box(crash,steel,.004,.57,i*.154,.036,.274,.021);
      for(const side of [-1,1]){
        const buffer=new T.Mesh(new T.CylinderGeometry(.101,.112,.071,24),aluminium);
        buffer.rotation.z=Math.PI/2;
        buffer.position.set(leading*4.924,.78,side*.681);
        coach.add(buffer);
      }
      const headlight=new T.Mesh(new T.CylinderGeometry(.132,.145,.08,32),headLens);
      headlight.rotation.z=Math.PI*.5;
      headlight.position.set(leading*4.846,2.77,0);
      coach.add(headlight);
      for(const side of [-1,1]){
        for(let bar=0;bar<4;bar++)shell(steel,leading*4.817,1.85+bar*.132,side*.525,.050,.018,.67);
        shell(lowerPaint,leading*4.826,1.09,side*.65,.057,.156,1.02);
      }
      for (const side of [-1,1]) {
        shell(steel,leading*4.8,1.30,side*.84,.091,.27,.33);
        shell(index===0?lamp:tail,leading*4.858,1.32,side*.84,.061,.136,.21);
        shell(steel,leading*4.82,2.47,side*1.05,.12,.11,.21);
      }
    }
    if (index === 2) {
      const arm=new T.Group();
      arm.position.set(0,3.21,0);
      coach.add(arm);
      for (const z of [-.44,.44]) {
        for (const x of [-.36,.36]) box(arm,steel,x,.045,z,.25,.09,.28);
        box(arm,aluminium,-.09,.36,z,.09,.74,.057).rotation.z=.52;
        box(arm,aluminium,.19,.70,z,.083,.53,.057).rotation.z=-.58;
      }
      box(arm,steel,.37,1,.0,.58,.07,1.71);
    }
    if (index === 1) {
      for (const x of [-3.38,3.38]) {
        const pole = new T.Mesh(tubeGeometry,aluminium);
        pole.scale.y=1.96;
        pole.position.set(x,1.80,0);
        interior.add(pole);
        hotspot('rail',pole);
      }
      for (const x of [-2.5,0,2.5]) {
        box(interior,enamel,x,2.835,0,1.39,.075,.22);
        box(interior,lamp,x,2.79,0,1.29,.047,.17);
      }
      for(const side of [-1,1]) {
        for(const x of [-1.44,-.95,-.47,0,.47,.95,1.44]) for(const step of [.69,.79,.89,.99])
          box(interior,aluminium,x,2.50,side*step,.036,.026,.09);
        for(const x of [-3.66,3.66]) box(interior,enamelShade,x,2.38,side*1.04,.68,.21,.059);
      }
      for(const xx of [-2.58,-.84,.84,2.58]){
        const cage=new T.Mesh(fanRing,steel);
        const target=hotspot('fan',new T.Mesh(fanTarget,fanHit));
        target.position.set(xx,2.66,0);
        target.rotation.x=Math.PI/2;
        interior.add(target);
        cage.rotation.x=Math.PI/2;
        cage.position.set(xx,2.713,0);
        interior.add(cage);
        const guard=new T.Mesh(fanRing,aluminium);
        guard.rotation.x=Math.PI/2;
        guard.position.set(xx,2.674,0);
        guard.scale.setScalar(.86);
        interior.add(guard);
        const rotor=new T.Group();
        rotor.position.set(xx,2.699,0);
        for(let blade=0;blade<3;blade++){
          const a=blade*Math.PI*2/3;
          box(rotor,vinyl,Math.cos(a)*.091,0,Math.sin(a)*.091,.143,.015,.056).rotation.y=-a;
        }
        interior.add(rotor);
        const motor={rotor,speed:17.6,on:true};
        target.userData.title='Switch ceiling fan';
        target.userData.activate=()=>{
          motor.on=!motor.on;
          return motor.on?'Ceiling fan switched on.':'Ceiling fan switched off.';
        };
        fanMotors.push(motor);
      }
      for(const side of [-1,1]){
        const overhead=new T.Mesh(new T.CylinderGeometry(.021,.021,6.05,10),aluminium);
        overhead.rotation.z=Math.PI/2;
        overhead.position.set(0,2.53,side*.459);
        interior.add(overhead);
        for(const xx of [-2.1,-1.05,0,1.05,2.1]){
          box(interior,gasket,xx,2.46,side*.464,.038,.128,.028);
          const grip=new T.Mesh(new T.TorusGeometry(.064,.012,7,16),steel);
          grip.position.set(xx,2.36,side*.464);
          grip.rotation.y=Math.PI/2;
          interior.add(grip);
        }
      }
      const light = new T.PointLight(0xe1e8d6, 8.2, 6.5, 1.45);
      light.position.set(0,2.48,0);
      interior.add(light);
    }
    for (const [mat, matrices] of batches) {
      const parts = new T.InstancedMesh(boxGeometry, mat, matrices.length);
      matrices.forEach((matrix, i) => parts.setMatrixAt(i,matrix));
      parts.receiveShadow = mat !== glass;
      coach.add(parts);
    }
    coach.add(interior);
    scene.add(coach);
    return { coach, movingDoors, furnishings,boardingParts };
  }

  for (let i=0;i<4;i++) coaches.push(buildCoach(i));

  function animate(dt,seconds) {
    const stop = stops[stopIndex];
    rainTime.value=seconds;
    for(const motor of fanMotors){
      motor.speed=T.MathUtils.lerp(motor.speed,motor.on?17.6:0,1-Math.exp(-dt*1.6));
      motor.rotor.rotation.y+=motor.speed*dt;
    }
    if (stopped) {
      dwelling += dt;
      const wait=stop.id==='prinsep'?8.8:6.0;
      doorRatio = T.MathUtils.clamp(Math.min(dwelling*1.8,(wait-dwelling)*1.7),0,1);
      if (dwelling >= wait) {
        stopped=false;
        stopIndex=(stopIndex+1)%stops.length;
      }
    } else {
      const remaining=aheadOf(stop.distance,-distance);
      const entrance=crossing.start+coachSpacing;
      const crossingActive=distance>=entrance && distance<=crossing.end+coachSpacing;
      const toCrossing=aheadOf(entrance,-distance);
      const crossingLimit=crossingActive ? 8.2 : Math.sqrt(8.2**2+2*3.35*toCrossing);
      const desired=Math.min(maxSpeed,crossingLimit,Math.sqrt(2*braking*remaining));
      speed += T.MathUtils.clamp(desired-speed,-braking*dt,3.65*dt);
      if (remaining<=Math.max(.067,speed*dt)) {
        distance=stop.distance;
        speed=0;
        stopped=true;
        dwelling=doorRatio=0;
      } else distance=aheadOf(distance,speed*dt);
    }

    for (const [i,{coach,movingDoors}] of coaches.entries()) {
      const u=aheadOf(distance,-i*coachSpacing)/length;
      curve.getPointAt(u,head);
      curve.getTangentAt(u,tangent);
      coach.position.set(head.x,head.y+.13,head.z);
      coach.rotation.set(0,Math.atan2(-tangent.z,tangent.x),Math.asin(tangent.y),'YXZ');
      for (const {door,x} of movingDoors) door.position.x=x-Math.sign(x)*1.78*doorRatio;
    }
  }

  const passenger = coaches[1];
  return {
    animate,
    get doorsOpen() { return stopped && doorRatio > .86; },
    get currentStop() { return stopped ? stops[stopIndex] : null; },
    get nextStop() { return stops[(stopIndex+Number(stopped))%stops.length]; },
    get onBridge() {
      const rider=aheadOf(distance,-coachSpacing);
      return rider>=crossing.start && rider<=crossing.end;
    },
    platform(id){return stopById.get(id);},
    approach(id) {
      stopIndex=stops.findIndex(stop=>stop.id===id);
      distance=aheadOf(stops[stopIndex].distance,-27);
      speed=10.8;
      stopped=false;
      dwelling=doorRatio=0;
    },
    platformHeight(x,z) {
      for(const stop of stops) {
        const dx=x-stop.platform.x,dz=z-stop.platform.z;
        const along=dx*stop.heading.x+dz*stop.heading.z;
        const across=dx*stop.heading.z-dz*stop.heading.x;
        if(Math.abs(along)<17.2 && Math.abs(across)<3.15) return stop.point.y+.62;
      }
      return 0;
    },
    setRain(amount){rain.value=amount;},
    speed: () => speed,
    passenger: passenger.coach,
    parts: passenger.furnishings,
    boardingParts:passenger.boardingParts,
    nearest(listener) {
      let nearest = coaches[0].coach.position, closest = nearest.distanceToSquared(listener);
      for (let i=1;i<coaches.length;i++) {
        const candidate = coaches[i].coach.position;
        const distance = candidate.distanceToSquared(listener);
        if (distance < closest) {
          nearest = candidate;
          closest = distance;
        }
      }
      return nearest;
    },
  };
}
