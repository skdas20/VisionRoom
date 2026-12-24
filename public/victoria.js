import { flowerBorders } from './street-life.js';
import { storm, sunset } from './atmosphere.js';
import * as T from 'three';
import { addRainGarden } from './rain-garden.js';
import { Reflector } from '/vendor/Reflector.js';
import { landmarkKit } from './landmark-kit.js';
import { photoMaps } from './surface-detail.js';

let reflectionInProgress = false;

function waterReflection(k,w,d,z,x=0,quality=448) {
  const shader=Reflector.ReflectorShader;
  const water=new Reflector(new T.PlaneGeometry(w,d),{
    color:0x718892,
    clipBias:.0025,
    textureWidth:quality,textureHeight:quality,multisample:0,
    shader:{
      uniforms:{...shader.uniforms,uTime:{value:0}},
      vertexShader:shader.vertexShader,
      fragmentShader:shader.fragmentShader.replace('uniform vec3 color;','uniform vec3 color; uniform float uTime;')
        .replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
          vec2 uv=vUv.xy/vUv.w;
          float r=sin(uv.y*241.+sin(uv.x*74.)*1.8+uTime*.92);
          r+=sin(uv.x*113.+uv.y*169.-uTime*.69)*.43;
          vec2 ripple=vec2(r*.00063,sin(uv.x*89.+uv.y*212.+uTime*.77)*.00105);
          vec4 base=texture2D(tDiffuse,uv+ripple);
          base.rgb=mix(base.rgb,vec3(.052,.076,.101),.33)+vec3(.0018,.004,.006)*r;
        `),
    },
  });
  water.rotation.x=-Math.PI/2;
  water.position.set(x,.043,z);
  let reflectedPhase=-1,reflectedRain=-1,lastRefresh=-1;
  const reflect=water.onBeforeRender.bind(water);
  const position=new T.Vector3().setScalar(Infinity);
  const rotation=new T.Quaternion();
  water.onBeforeRender=(renderer,scene,camera)=>{
    if (reflectionInProgress) return;
    const time=water.material.uniforms.uTime.value;
    const changed=Math.abs(reflectedPhase-sunset.value)+Math.abs(reflectedRain-storm.value)>.035;
    if (time-lastRefresh<(changed?.16:2) && camera.position.distanceToSquared(position)<.003 &&
        Math.abs(camera.quaternion.dot(rotation))>.999998) return;
    reflectedPhase=sunset.value;reflectedRain=storm.value;lastRefresh=time;
    position.copy(camera.position);
    rotation.copy(camera.quaternion);
    reflectionInProgress=true;
    try { reflect(renderer,scene,camera); } finally { reflectionInProgress=false; }
  };
  k.scene.add(water);
  k.animations.push(t=>{ water.material.uniforms.uTime.value=t; });
}

export function victoria() {
  const k=landmarkKit({sky:0x1a2840,fog:0x636c83,density:.0082,ambient:1.47,intensity:1.39,shadow:true},1246);
  const {box,round,ball,beam,plane,column,arch,material,bounds,lantern,tree,hedge,poolOfLight,lamp,label,rng,steel}=k;
  const marble=material(0xd6cbb5,'marble',{roughness:.68,bumpScale:.053});
  const marbleShade=material(0xa49c8c,'marble');
  const carved=material(0xb1a391,'marble');
  const plinth=material(0x8c8175,'stone');
  const walkStone=material(0xc0b6a8,null,{...photoMaps('pavers',{repeatX:3.1,repeatY:17,bump:.064}),roughness:.73});
  const bronze=material(0x444643,'metal',{roughness:.54,metalness:.47});
  const grass=material(0x565947,'plants');
  const amber=material(0xa16a35,null,{emissive:0xca842d,emissiveIntensity:.38});
  const dark=material(0x384047,'stone');
  const swales=[[-36,40],[36,40],[-32,13],[32,13]];
  plane(grass,0,-10,133,223,-.006,2.7);
  plane(walkStone,0,14,8.1,102,.023,1.35);
  for(const x of [-19.5,19.5]) plane(walkStone,x,39,5.15,69,.026,1.34);
  for(const z of [24.0,60.45]) plane(walkStone,0,z,47.5,4.33,.028,1.50);
  for(const x of [-29,29]) plane(walkStone,x,-1,12.5,49,.021,1.55);
  for(let z=18;z<=73;z+=1.21) for(const x of [-21.86,-17.14,17.14,21.86]){
    box(plinth,x,.061,z,.265,.125,1.18);
  }
  for(let x=-23.5;x<24;x+=1.16) {
    box(carved,x,.081,58.9,1.14,.142,.29);
    box(carved,x,.078,26.0,1.14,.136,.28);
  }
  bounds(0,42.4,33,30.6);
  flowerBorders(k);
  waterReflection(k,32.75,30.45,42.4);
  for(const x of [-16.7,16.7]) for(let z=27.3;z<57.7;z+=1.05) box(marbleShade,x,.132,z,.72,.29,1.02);
  for(const z of [27.0,57.87]) for(let x=-16.35;x<16.6;x+=1.01) box(marbleShade,x,.132,z,1,.29,.66);
  for(const z of [31.1,54]) for(const x of [-17.5,17.5]){
    box(marbleShade,x,.23,z,.72,.46,.72);
    round(carved,x,.59,z,.38,.3,true);
    ball(marbleShade,x,.83,z,.25,.24,.25);
  }
  for(const x of [-25,25]) {
    hedge(x,43,0,28,1.04);
    for(const z of [23,35,50,62]) lantern(x*.87,z,0,{height:3.26});
    for(const z of [37,54]) k.bench(x*.88,z, Math.PI/2);
  }
  for(const [x,z] of swales){
    hedge(x,z,16,0,1.15);
    for(let i=-2;i<=2;i++) tree(x+i*4.4,z-6,1.02+rng()*.62);
  }
  for (let i=0;i<15;i++) {
    const x=(i<7?-1:1)*(26+rng()*36), z=-48+rng()*45;
    tree(x,z,.96+rng()*.68);
  }
  for(const z of [5,16]) for(const x of [-6.4,6.4]) lantern(x,z,0,{height:3.15});

  // Symmetrical marble body, entrance portico, central drum and smaller corner domes.
  box(plinth,0,.35,-23,68.3,.70,36.8);
  box(carved,0,.80,-23,66.9,.28,35.7);
  const hallWidth=24.4;
  const wingWidth=(62-hallWidth)/2;
  for(const sign of [-1,1]){
    const x=sign*(hallWidth/2+wingWidth/2);
    box(marble,x,5.83,-24,wingWidth,10.0,31.8);
    bounds(x,-24,wingWidth,31.8);
  }
  for(const end of [-39.88,-8.12]) {
    for(const sign of [-1,1]){
      const span=(hallWidth-4.26)/2;
      const x=sign*(2.13+span/2);
      box(carved,x,5.79,end,span,9.74,.62);
      bounds(x,end,span,.65);
    }
    box(marble,0,8.08,end,4.27,5.16,.66);
  }
  box(marbleShade,0,10.88,-24,64.11,.5,32.35);
  box(marble,0,11.35,-24,62.86,.43,32.07);
  for(const z of [-39.94,-8.06]) for(let x=-30;x<31;x+=1.49){
    box(carved,x,11.75,z,.23,.53,.29);
    box(marble,x,12.05,z,1.52,.16,.31);
  }
  for(const x of [-31.1,31.1]) for(let z=-38.7;z<-9;z+=1.50){
    box(carved,x,11.75,z,.27,.53,.23);
    box(marble,x,12.05,z,.32,.16,1.55);
  }
  for (const side of [-1,1]) {
    for(let i=0;i<5;i++){
      const x=side*(10.35+i*4.0);
      box(marbleShade,x,4.65,-7.98,2.18,4.6,.19);
      box(dark,x,4.48,-7.85,1.65,3.12,.12);
      box(i%3===1?amber:k.glass,x,4.72,-7.76,1.24,2.80,.07);
      box(steel,x,4.72,-7.70,.05,2.8,.06);
      for(const y of [4.12,5.44]) box(steel,x,y,-7.69,1.32,.078,.08);
      arch(carved,x,6.19,-7.71,1.12,.22,.18,.91);
      arch(marble,x,6.18,-7.63,.94,.15,.20,.77);
      box(marble,x,2.83,-7.61,2.57,.18,.48);
      box(carved,x,8.58,-7.92,1.64,.52,.33);
      column(marble,x+side*1.98,1.01,-7.89,.67,9.1);
    }
  }
  for(const sign of [-1,1]){
    box(carved,sign*5.5,6.60,-6,6.10,10.80,5.6);
    bounds(sign*5.5,-6,6.12,5.62);
  }
  box(carved,0,9.19,-6,4.89,5.62,5.6);
  box(marble,0,11.81,-6,17.9,.45,6.24);
  box(plinth,0,.635,-5.31,16.2,.59,6.62);
  arch(marble,0,6.30,-2.91,2.52,.38,.43,2.25);
  for(const xx of [-7.5,-5.3,-3.4,3.4,5.3,7.5]) column(marble,xx,.95,-2.94,.84,9.54);
  for(let i=0;i<7;i++) box(i%2===0?plinth:marbleShade,0,.06+i*.077,1.15-i*.51,16.9-i*.35,.12+i*.088,.61);
  box(marble,0,10.72,-2.65,17.88,.42,.56);
  for(let x=-8.2;x<=8.3;x+=.44) box(carved,x,11.02,-2.65,.17,.20,.51);
  const gable=new T.Shape();
  gable.moveTo(-8.9,0);
  gable.lineTo(0,2.32);
  gable.lineTo(8.9,0);
  gable.closePath();
  k.add(new T.ExtrudeGeometry(gable,{depth:.63,bevelEnabled:false}),marble,0,11.82,-3.14);
  beam(carved,[-8.92,11.83,-2.48],[0,14.12,-2.48],.22);
  beam(carved,[0,14.12,-2.48],[8.92,11.83,-2.48],.22);

  function dome(x,base,z,r,h,mat,ribs=16) {
    const shape=[[0,1.04],[.099,1.05],[.16,1],[.32,.91],[.51,.75],[.69,.55],[.82,.35],[.92,.22],[1,.11],[1.025,0]];
    const geom=new T.LatheGeometry(shape.map(([y,rr])=>new T.Vector2(rr*r,y*h)),48);
    k.add(geom,mat,x,base,z);
    for(let i=0;i<ribs;i++) {
      const a=i*2*Math.PI/ribs;
      for(let j=1;j<shape.length-2;j++) {
        const [y,d]=shape[j], [yy,dd]=shape[j+1];
        beam(carved,[x+Math.cos(a)*d*r,base+y*h,z+Math.sin(a)*d*r],
          [x+Math.cos(a)*dd*r,base+yy*h,z+Math.sin(a)*dd*r],.11,.13);
      }
    }
  }
  for(const x of [-27.4,27.4]) for(const z of [-36.5,-11.0]){
    box(marble,x,12.53,z,7.23,2.0,7.21);
    round(carved,x,13.55,z,7.22,.26);
    round(marbleShade,x,15.09,z,5.47,2.72);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      column(marble,x+Math.cos(a)*2.84,13.73,z+Math.sin(a)*2.84,.49,2.65);
    }
    round(marble,x,16.38,z,6.75,.41);
    dome(x,16.55,z,3.28,3.20,marble,10);
    round(carved,x,19.94,z,.63,.67,true);
    ball(marble,x,20.38,z,.18,.29,.18);
  }
  round(marbleShade,0,12.19,-23,21.1,2.57);
  round(marble,0,13.51,-23,22,.52);
  round(marble,0,15.38,-23,18.9,3.47);
  for(let i=0;i<22;i++){
    const a=i*Math.PI*2/22;
    const x=Math.sin(a)*9.56,z=-23+Math.cos(a)*9.56;
    column(marble,x,13.75,z,.6,3.62);
    const mid=a+Math.PI/22;
    box(i%5===2?amber:dark,Math.sin(mid)*9.44,15.37,-23+Math.cos(mid)*9.44,.94,1.66,.12,mid);
  }
  round(marble,0,17.17,-23,21.1,.60);
  round(carved,0,17.58,-23,20.8,.32);
  dome(0,17.74,-23,9.8,9.7,marble,22);
  round(marbleShade,0,27.61,-23,2.96,.51);
  round(marble,0,28.34,-23,1.80,1.16,true);
  round(bronze,0,29.0,-23,.87,.31);
  ball(bronze,0,29.90,-23,.23,.86,.24,0,.18);
  ball(bronze,.08,30.63,-23,.19,.23,.18);
  for(const side of [-1,1]) {
    ball(bronze,side*.48,30.12,-23,.26,.63,.13,0,side*-.62);
    beam(bronze,[side*.12,30.26,-23],[side*.56,30.62,-22.98],.113);
  }
  for(const x of [-23,-9,9,23]) lamp(x,2.2,-5.7,0xffe2b8,89,21);
  for(const x of [-10,10]) poolOfLight(x,-2,12,6,.032,0xe9b983,.23);
  for(const x of [-5.8,5.8]) {
    box(plinth,x,.42,10,1.34,.84,1.24);
    box(carved,x,.94,10,1.10,.22,1.10);
    ball(bronze,x,1.53,10,.26,.59,.25);
    ball(bronze,x,2.10,10,.22,.24,.19);
  }
  label('VICTORIA MEMORIAL',0,2.16,67.5,6.06,.52);
  addRearGarden(k,{grass,walkStone,marble,marbleShade,carved,plinth,bronze,amber});
  const rainGarden=addRainGarden(k.scene,{x:-12.2,z:-75.1,lampX:-8.25,lampZ:-65.8,lookX:.297,lookZ:.955,seed:8713});
  bounds(-12.2,-75.1,.87,.90);
  const museum=addMuseum(k,{marble,marbleShade,carved,plinth,bronze,amber});
  return {
    ...k.finish([-64,64,-106,84]),museum,rainGarden,
    rainCover(x,z,y) {
      if(y>=8.5) return 'open';
      if(Math.abs(x)<11.6 && z>-40.22 && z<-3.10) return 'room';
      if(Math.abs(x)<8.95 && ((z>=-3.10 && z<-2.88) || (z<=-40.22 && z>-44))) return 'canopy';
      return 'open';
    },
  };
}

function addRearGarden(k,{grass,walkStone,marble,marbleShade,carved,plinth,bronze,amber}) {
  const {box,plane,bounds,tree,hedge,bench,lantern,column,arch,lamp,label,rng}=k;
  plane(walkStone,0,-74,6.4,62,.023,1.3);
  for(const z of [-48,-78,-100]) plane(walkStone,0,z,98,4.1,.026,1.3);
  for(const x of [-36,36]) {
    plane(walkStone,x,-71,3.4,58,.026,1.3);
    for(let z=-52;z>=-100;z-=8.6) {
      tree(x+Math.sign(x)*(3.5+rng()*1.9),z,1.03+rng()*.44);
      bounds(x+Math.sign(x)*4.5,z,.7,.7);
    }
    for(const z of [-51,-77,-94]) {
      lantern(x*.96,z);
      bench(x*.88,z,Math.sign(x)*Math.PI/2);
    }
  }
  for(const x of [-18.8,18.8]) {
    plane(grass,x,-65,24,23,.029,2.2);
    box(plinth,x,.42,-45.15,25,.84,5.2);
    for(let i=0;i<6;i++) box(i%2?marbleShade:plinth,x,.065+i*.07,-50+i*.53,25-i*.65,.13+i*.14,.62);
    for(const z of [-59,-71]) {
      box(carved,x,.065,z,19,.13,.26);
      hedge(x,z+Math.sign(z+65)*.26,18.8,0,.50);
    }
    for(const dx of [-9.4,9.4]) {
      box(carved,x+dx,.065,-65,.26,.13,12);
      hedge(x+dx,-65,0,11.8,.53);
    }
    bounds(x,-65,18.6,11.7);
    waterReflection(k,18.5,11.7,-65,x,224);
    for(const z of [-83,-91]) for(const dx of [-6.8,6.8]) {
      tree(x+dx,z,.75+rng()*.34);
      bounds(x+dx,z,.6,.6);
    }
  }
  box(plinth,0,.46,-44,19,.92,6.8);
  for(let i=0;i<6;i++) box(i%2?marbleShade:plinth,0,.071+i*.072,-50+i*.54,20-i*.18,.142+i*.144,.63);
  for(const x of [-8,-5.5,-3.15,3.15,5.5,8]) {
    column(marble,x,.93,-43.3,.87,8.58);
    bounds(x,-43.3,1.15,1.15);
  }
  box(carved,0,9.59,-42,19.2,.52,6.2);
  box(marble,0,10.01,-42,19.7,.32,6.6);
  arch(marble,0,4.56,-43.53,2.37,.48,.56,1.48);
  for(const x of [-26,-18,-10,10,18,26]) {
    box(amber,x,4.23,-40.27,1.34,2.33,.11);
    arch(carved,x,5.42,-40.31,.75,.21,.21);
    box(marble,x,3.08,-40.45,1.70,.21,.44);
    box(bronze,x,4.38,-40.37,.07,2.49,.087);
  }
  for(const x of [-5.1,5.1]) {
    lantern(x,-51);
    lantern(x,-78);
    lamp(x,3.4,-45,0xffdbaf,44,16);
  }
  label('SOUTH GARDEN',0,7.69,-43.54,4.8,.43);
}

function addMuseum(k,{marble,marbleShade,carved,plinth,bronze}) {
  const {box,round,ball,beam,bounds,column,arch,material,plane,label,lamp,scene,animations}=k;
  const darkFloor=material(0x5c5955,'marble',{roughness:.37});
  const lightFloor=material(0xbab4a6,'marble',{roughness:.39});
  const walnut=material(0x594031,'wood',{roughness:.52});
  const darkWood=material(0x2e201d,'wood',{roughness:.66});
  const gold=material(0x9b774d,'metal',{metalness:.65,roughness:.34});
  const cloth=material(0x4b2927,'stone',{roughness:.92});
  const paper=material(0xcbaf81,'stone');
  const ceiling=material(0xb8a58d,'marble');
  const warm=new T.MeshBasicMaterial({color:0xffdfb5});
  const glass=new T.MeshStandardMaterial({color:0xb5d5d3,roughness:.18,metalness:.14,opacity:.15,transparent:true,depthWrite:false});
  const parts=[];
  const doors=[];
  function detail(mesh,part) {
    mesh.userData.part=part;
    parts.push(mesh);
    return mesh;
  }

  for(let i=-5;i<=5;i++) for(let j=0;j<18;j++)
    box((i+j)%2===0?darkFloor:lightFloor,i*2.02,.949,-6.5-j*1.98,1.998,.033,1.958);
  for(const x of [-11.6,11.6]) {
    box(carved,x,1.17,-24,.52,.41,30.7);
    box(walnut,x,1.50,-24,.31,.72,30.8);
    for(const z of [-10,-17,-24,-31,-38]) {
      column(marble,x,.96,z,.79,6.9);
      box(carved,x,8.04,z,.95,.48,1.04);
    }
  }
  box(ceiling,0,8.84,-24,24.2,.51,30.9);
  for(const z of [-11,-17.5,-24,-30.5,-37]) {
    arch(carved,0,6.04,z,11.75,.25,.48,2.83);
    box(marbleShade,0,8.53,z,23.4,.19,.2);
  }
  for(const x of [-7.2,-3.6,0,3.6,7.2]) box(carved,x,8.54,-24,.25,.20,30.7);
  for(const z of [-11.7,-24,-36.5]) {
    beam(gold,[0,8.6,z],[0,5.85,z],.045);
    round(gold,0,5.86,z,.52,.11);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      const x=Math.sin(a)*.68, zz=z+Math.cos(a)*.68;
      beam(gold,[0,5.86,z],[x,5.97,zz],.068);
      ball(warm,x,6.04,zz,.104,.15,.104);
    }
    lamp(0,5.91,z,0xffd7af,88,17);
  }
  for(const [i,z] of [-13.4,-20.5,-27.5,-34.5].entries()) for(const side of [-1,1]) {
    const x=side*8.4;
    const captions=['Arms and armour','City and river','Maps and manuscripts','Sculpture and decorative arts'];
    box(walnut,x,1.30,z,2.64,.67,1.46);
    box(cloth,x,1.66,z,2.48,.12,1.27);
    bounds(x,z,2.64,1.46);
    for(const dx of [-1.30,1.30]) for(const dz of [-.71,.71]) box(gold,x+dx,1.94,z+dz,.055,.62,.055);
    for(const dz of [-.71,.71]) box(gold,x,2.23,z+dz,2.62,.047,.048);
    for(const dx of [-1.30,1.30]) box(gold,x+dx,2.23,z,.057,.046,1.44);
    detail(k.add(new T.BoxGeometry(2.60,.54,1.40),glass,x,1.947,z),captions[i]);
    label(captions[i].toUpperCase(),x-side*1.334,1.40,z,1.22,.212,{angle:-side*Math.PI/2});
    if(i===0 && side<0) {
      const shape=new T.Shape();
      shape.moveTo(-1.01,.07); shape.lineTo(-.75,-.035); shape.lineTo(-.35,.075);
      shape.lineTo(.75,.075); shape.lineTo(1.03,.16); shape.lineTo(-.65,.19);
      shape.lineTo(-.98,.28); shape.closePath();
      k.add(new T.ExtrudeGeometry(shape,{depth:.082,bevelEnabled:false}),darkWood,x,1.76,z);
      box(bronze,x+.43,1.948,z+.044,1.25,.065,.089);
    } else if(i<3) {
      for(const n of [-1,1]){
        box(paper,x+n*.52,1.76,z,.73,.085,.89,n*.08);
        for(let line=0;line<8;line++) box(walnut,x+n*.52,1.804,z-.31+line*.078,.49-line%3*.05,.008,.013);
      }
    } else {
      round(bronze,x,1.83,z,.51,.25,true);
      ball(gold,x,1.96,z,.24,.205,.24);
      round(gold,x,2.12,z,.24,.072);
    }
  }
  for(const [z,labelText] of [[-8.58,'VICTORIA MEMORIAL HALL'],[-39.33,'SOUTH GARDEN']])
    label(labelText,0,5.95,z,5.6,.50,{angle:z<-20?0:Math.PI});
  for(const [z,sign] of [[-3.10,1],[-40.22,-1]]) {
    const door={z,open:false,leaves:[]};
    doors.push(door);
    for(const side of [-1,1]) {
      const hinge=new T.Group();
      hinge.position.set(side*2.06,.96,z);
      scene.add(hinge);
      const leaf=detail(new T.Mesh(new T.BoxGeometry(2.055,3.68,.22),walnut),'museum-door');
      leaf.position.set(-side*1.03,1.84,0);
      hinge.add(leaf);
      for(const [y,h] of [[.83,1.19],[2.59,1.64]]) for(const s of [-1,1]) {
        const panel=new T.Mesh(new T.BoxGeometry(1.55,h,.078),darkWood);
        panel.position.set(leaf.position.x,y,s*.116);
        hinge.add(panel);
      }
      for(const s of [-1,1]){
        const knob=new T.Mesh(new T.SphereGeometry(.082,12,8),gold);
        knob.position.set(-side*1.83,1.18,s*.20);
        hinge.add(knob);
      }
      door.leaves.push({hinge,angle:-sign*side*1.55});
    }
    box(marbleShade,0,4.88,z,4.34,.51,.53);
    for(const x of [-2.15,2.15]) box(carved,x,2.88,z,.18,3.91,.45);
  }
  let lastTime=0;
  animations.push(time=>{
    const ease=1-Math.exp(-8*Math.min(time-lastTime,.075));
    lastTime=time;
    for(const {open,leaves} of doors) for(const {hinge,angle} of leaves)
      hinge.rotation.y=T.MathUtils.lerp(hinge.rotation.y,open?angle:0,ease);
  });
  function nearDoor({x,z}) {
    return Math.abs(x)<3.3 ? doors.find(door=>Math.abs(door.z-z)<4.9) : null;
  }
  return {
    parts,nearDoor,
    toggle(pos) {
      const door=nearDoor(pos);
      if(!door) return '';
      if(door.open && Math.abs(pos.z-door.z)<.95) return 'Step clear of the doorway to close it.';
      door.open=!door.open;
      return door.open?'The doors are open. Walk through the arch.':'The doors are closed.';
    },
    blocked(x,z) {
      return Math.abs(x)<2.25 && doors.some(door=>
        Math.abs(z-door.z)<.39 && (!door.open || Math.abs(door.leaves[0].hinge.rotation.y)<1.08));
    },
    height(x,z) {
      if (Math.abs(x)>10 && (z>-4.6 || z<-41.4)) return 1.72;
      if (z<=-2 && z>=-46.4 && Math.abs(x)<=31) return 2.69;
      if (Math.abs(x)<9.8 && z>-2 && z<1.6) return 1.72+.97*T.MathUtils.clamp((1.6-z)/3.6,0,1);
      if (Math.abs(x)<10.1 && z<-46.4 && z>-50.4) return 1.72+.97*T.MathUtils.clamp((z+50.4)/4,0,1);
      return 1.72;
    },
  };
}
