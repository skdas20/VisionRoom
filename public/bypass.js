import * as T from 'three';
import { landmarkKit } from './landmark-kit.js';
import { photoMaps } from './surface-detail.js';
import { addMaaRoad, hotel, roadX, roadY, startZ, endZ, roadLights } from './bypass-road.js';
import { addBypassFrontages } from './bypass-frontages.js';
import { createDrive } from './driving.js';

const hotelApproach=[hotel.x,1.75,hotel.entry+10,0,-1,.055];
export const bypassViews={
  eye:[-43,12,350],target:[-31,5,255],walk:[roadX(startZ)-6.7,2,startZ,0,-1],
  forecourt:{eye:[hotel.x+5,3,hotel.entry+9],target:[hotel.x,5,hotel.entry-4],walk:hotelApproach},
  inside:{eye:[hotel.x,2.4,hotel.entry-4.2],target:[hotel.x,4.2,hotel.entry-32],walk:[hotel.x,2.05,hotel.entry-4.2,0,-1,.035]},
};

export function buildBypass() {
  const k=landmarkKit({sky:0x132b49,fog:0x637b9b,density:.0027,ambient:1.54,fill:0xc6dcfb,sun:0xffddbb,intensity:1.38,skyRadius:2220,skyZ:-710,batchSpan:158,batchRange:780},88640);
  const {scene,rng,material,box,round,ball,beam,arch,column,tree,hedge,bench,plane,label,lamp,shine,bounds,add}=k;
  const asphalt=material(0x4a535f,'stone',{roughness:.84,metalness:.035,bumpScale:.022});
  const concrete=material(0x9a9890,null,{...photoMaps('plaster',{repeatX:1.72,repeatY:1.31,bump:.075}),roughness:.83});
  const gray=material(0x626a71,'stone');
  const stripe=material(0xd4d3c4,null,{roughness:.78});
  const white=material(0xc3ccd1,null,{...photoMaps('plaster',{repeatX:1.91,repeatY:1.10,bump:.037}),roughness:.77});
  const blue=material(0x33558d,null,{...photoMaps('plaster',{bump:.020}),roughness:.65,side:T.DoubleSide});
  const gold=material(0x827251,null,{metalness:.56,roughness:.43});
  const dark=material(0x272f32,'metal',{metalness:.42,roughness:.58});
  const cream=material(0xc5b49a,null,{...photoMaps('plaster',{repeatX:1.29,repeatY:2.38,bump:.07}),roughness:.74});
  const pale=material(0xdfcba8,'marble',{roughness:.59});
  const sand=material(0x857762,'stone');
  const glass=[0x2b4556,0x476275,0x586d78,0x6c6b65].map(c=>material(c,null,{metalness:.39,roughness:.28}));
  const rooms=[0x9a7760,0xa48d65,0x92907c].map(c=>material(c,null,{emissive:c,emissiveIntensity:.40,roughness:.45}));
  const moss=material(0x555950,'plants');
  const frontage=material(0x7f6e5a,null,photoMaps('pavers',{bump:.057}));
  const accent=material(0x419da4,null,{emissive:0x34838e,emissiveIntensity:.68,roughness:.39});
  const bulb=new T.MeshBasicMaterial({color:0xffd69b});
  plane(moss,0,-725,571,2350,-.034,11);
  plane(frontage,hotel.x,hotel.entry+14,54,67,.031,2.45);
  const wetRoad={value:0};
  asphalt.onBeforeCompile=shader=>{
    shader.uniforms.wetRoad=wetRoad;
    shader.vertexShader='varying vec3 roadPoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n roadPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 roadPoint; uniform float wetRoad;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      float grid=(377.-roadPoint.z)/34.;
      float cell=floor(grid+.5);
      float lampZ=377.-cell*34.;
      float dz=abs(roadPoint.z-lampZ);
      float distance=83.-lampZ;
      float middle=14.*sin(distance*.0045)+32.*sin(distance*.0027)-4.
        +12.*smoothstep(-55.,159.,lampZ)-15.*smoothstep(162.,355.,lampZ);
      // Two worn tyre tracks in each lane, following the actual roadway.
      float along=83.-roadPoint.z;
      float center=14.*sin(along*.0045)+32.*sin(along*.0027)-4.
        +12.*smoothstep(-55.,159.,roadPoint.z)-15.*smoothstep(162.,355.,roadPoint.z);
      float lateral=abs(roadPoint.x-center);
      float laneDist=min(abs(lateral-3.06),abs(lateral-7.41));
      float polish=1.-smoothstep(.11,.45,abs(laneDist-.8+.047*sin(along*.18)));
      float grain=fract(sin(dot(floor(roadPoint.xz*42.),vec2(37.3,98.1)))*7538.2);
      float localDetail=1.-smoothstep(15.,65.,length(roadPoint-cameraPosition));
      diffuseColor.rgb*=1.-.16*polish+localDetail*(grain-.5)*.21;
      float lampX=middle+mix(-7.98,7.98,mod(cell,2.));
      vec2 delta=vec2((roadPoint.x-lampX)*.39,dz*.115);
      float mottling=.64+.36*sin(roadPoint.z*7.8+sin(roadPoint.x*18.6)*3.3)*cos(roadPoint.x*95.);
      float reflection=exp(-dot(delta,delta)*1.35)*mottling;
      totalEmissiveRadiance+=vec3(.151,.085,.030)*reflection*(.17+.90*wetRoad);
    `);
  };
  k.weatherSurface(asphalt,.76);
  addMaaRoad(k,{asphalt,concrete,white,blue,line:stripe,steel:dark,gold,lantern(x,z,y){
    box(gold,x,y+.052,z,.73,.112,.35);
    box(bulb,x,y-.016,z,.58,.035,.25);
    shine(x,y-.016,z,0xffba6a,.95);
  }});
  addBypassFrontages(k,{concrete,white,blue,gray,dark,glass,rooms,frontage,bulb});

  for(let n=0;n<86;n++) {
    const z=371-n*25.6;
    for(const side of [-1,1]) {
      const x=roadX(z)+side*(21+rng()*13);
      if(Math.abs(x-hotel.x)<34 && z<hotel.entry+35 && z>hotel.entry-49) continue;
      if(rng()>.24) tree(x,z,.61+rng()*.67);
      if(n%3===0) {
        box(concrete,x,.13,z,4.20,.22,12.5);
        if(n%2) bench(x,z,Math.PI*.5);
      }
      if(n%4===0) {
        const h=2.42+rng()*1.28;
        k.lantern(x+side*3.7,z-4.4,0,{height:h,ground:false});
      }
    }
  }

  const painted=[0x7b7772,0x9b8e82,0x817b77,0x8b8880,0x7d8d89,0x9d8980].map(c=>material(c,null,photoMaps('plaster',{bump:.043})));
  for(let i=0;i<100;i++) {
    const z=376-i*22.1;
    for(const side of [-1,1]) {
      const x=roadX(z)+side*(39+rng()*105);
      const nearApproach=(z>237&&z<352&&Math.abs(x-roadX(z))<69)||(z>-46&&z<75&&Math.abs(x-roadX(z))<67);
      if (nearApproach || (x<0 && ((z<-380&&z>-562)||(z<-1030&&z>-1162))) ||
          (x>0 && ((z<-593&&z>-689)||(z<-787&&z>-929)||(z<-1143&&z>-1298))) ||
          (z<-1620&&Math.abs(x-roadX(z))<48)) continue;
      const h=9+rng()*22+(i%6===0?19:0),w=8+rng()*11,d=9+rng()*12;
      box(painted[(i+side+1)%painted.length],x,h*.5,z,w,h,d);
      box(concrete,x,h+.26,z,w+.57,.52,d+.55);
      box(gray,x,h+1.51,z,w*.43,2.17,d*.49);
      for(let y=2.85;y<h-1.2;y+=3.22) {
        for(let dx=-w*.5+1.43;dx<w*.5-1;dx+=2.7) {
          const g=rng()<.19?rooms[i%3]:glass[(i+3)%4];
          box(g,x+dx,y,z+d*.5+.024,1.15,1.45,.074);
        }
        for(let zz=z-d*.5+1.25;zz<z+d*.5-.52;zz+=3.02) {
          box(rng()<.14?rooms[i%3]:glass[i%4],x-side*(w*.5+.03),y,zz,.071,1.32,1.2);
          if(i%5===0) box(concrete,x-side*(w*.5+.21),y-.80,zz,.40,.12,1.52);
        }
      }
    }
  }
  addAtmosphere();
  addScienceCity();
  addMarriott();
  const atrium=addRoyalBengal();
  const lighting=Array.from({length:4},()=>{
    const light=new T.PointLight(0xffce94,0,21,1.65);
    scene.add(light);
    return light;
  });
  const sources=roadLights.map(({x,y,z})=>new T.Vector3(x,y,z));
  const drive=createDrive(scene);
  const result=k.finish([-180,180,endZ-14,startZ+55]);
  return {
    ...result,drive,
    height(x,z,mode) {return mode==='viewpoint'?1.72+roadY(z):1.75+atrium.floor(x,z);},
    walk(x,z,mode,stop) {
      if(mode==='viewpoint') {
        if(!stop) return false;
        const offset=roadX(stop.z)-x;
        return offset>11.54&&offset<14.66&&Math.abs(z-stop.z)<8.9;
      }
      return Math.abs(x-hotel.x)<29.65&&z<hotel.entry+35&&z>hotel.entry-53;
    },
    sheltered(x,z) {return Math.abs(x-hotel.x)<18.3&&z<hotel.entry-.30&&z>hotel.entry-43;},
    rainCover(x,z,y) {
      const across=Math.abs(x-hotel.x), fromDoor=z-hotel.entry;
      if(y<9.5 && across<18.1 && fromDoor<0 && fromDoor>-43) return 'room';
      return y<7 && across<8.2 && fromDoor>=0 && fromDoor<8.32 ? 'canopy' : 'open';
    },
    display(camera,wet){
      wetRoad.value=wet;
      asphalt.roughness=.87-.55*wet;
      asphalt.metalness=.025+.14*wet;
      const pos=camera.position;
      result.updateVisibility(pos.z);
      const nearest=Math.round((roadLights[0].z-pos.z)/34);
      for(const [i,light] of lighting.entries()){
        const source=sources[nearest+i-1];
        light.intensity=source && pos.distanceToSquared(source)<49**2 ? 58 : 0;
        if(source) light.position.copy(source);
      }
      atrium.animate(pos);
    },
  };

  function addAtmosphere() {
    const z=-468;
    const bldgX=[-97,-53];
    for(const [index,x] of bldgX.entries()) {
      const h=108+index*3;
      box(gray,x,3,z,26,6,31);
      box(glass[0],x,h*.5,z,20.4,h,24.2);
      for(let n=0;n<33;n++){
        const y=6+n*3.09;
        for(const s of [-1,1]) {
          box(concrete,x,y,z+s*12.20,20.55,.20,.27);
          box(concrete,x+s*10.28,y,z,.27,.20,24.38);
          for(let j=-3;j<=3;j++) {
            const lit=rng()<.12;
            box(lit?rooms[n%3]:glass[(n+j+4)%3],x+j*2.81,y+1.52,z+s*12.15,2.67,2.62,.069);
            box(lit?rooms[(n+1)%3]:glass[(n+j+4)%3],x+s*10.22,y+1.52,z+j*3.29,.069,2.62,3.13);
          }
        }
      }
      for(const dx of [-10.3,-5.85,5.85,10.3]) for(const s of [-1,1])
        box(concrete,x+dx,h*.50,z+s*12.21,.34,h,.32);
      const mullion=material(0x8c96a1,null,{metalness:.43,roughness:.47});
      for(const offset of [-9.91,9.91]) {
        box(mullion,x+offset,h*.52,z+12.36,.26,h*.96,.19);
        box(mullion,x+offset,h*.52,z-12.36,.26,h*.96,.19);
      }
      box(gray,x,h+.28,z,22,.55,25.38);
      for(const dx of [-9.5,9.5]) box(pale,x+dx,h+1.36,z,.49,2.58,24.08);
    }
    const rings=[];
    const bridgeGeometry=new T.BufferGeometry();
    const pos=[],idx=[];
    for(let i=0;i<=28;i++){
      const t=i/28, mid=Math.sin(Math.PI*t), x=-103+56*t;
      const cy=94+4.2*mid+2.15*Math.sin(t*6.43), cz=z+1.47*Math.sin(Math.PI*2*t);
      const ry=3.15+4.52*mid+.64*Math.sin(t*12.6), rz=8.85+4.2*mid;
      rings.push([]);
      for(let j=0;j<=18;j++){
        const a=j*Math.PI/9;
        const p=[x,cy+Math.sin(a)*ry,cz+Math.cos(a)*rz];
        pos.push(...p);
        rings[i].push(p);
        if(i>0&&j>0){
          const b=i*19+j;
          idx.push(b,b-19,b-1,b-1,b-19,b-20);
        }
      }
      if(i%3===0) box(glass[1],x,cy-1.16,z,2.4,2.18,19.2);
    }
    bridgeGeometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    bridgeGeometry.setIndex(idx);
    bridgeGeometry.computeVertexNormals();
    add(bridgeGeometry,new T.MeshStandardMaterial({color:0x84949d,metalness:.43,roughness:.41,transparent:true,opacity:.24,side:T.DoubleSide,depthWrite:false}),0,0,0);
    const steel=material(0x9da3a3,null,{metalness:.56,roughness:.36});
    for(let i=0;i<rings.length-1;i++){
      for(let j=0;j<18;j++){
        if(i%2===0) beam(steel,rings[i][j],rings[i][j+1],.09);
        beam(j%6===0?accent:steel,rings[i][j],rings[i+1][j],j%6===0?.10:.052);
        if(i%2===0) beam(steel,rings[i][j],rings[i+1][j+1],.053);
      }
    }
    for(let i=0;i<rings.length-1;i++){
      for(const j of [1,2,4,5,8,9,13,15]) {
        const a=rings[i][j], b=rings[i+1][j];
        if(i%7<6) beam(steel,a,b,.118,.054);
      }
    }
    label('FORUM ATMOSPHERE',-75,6,z+17,12.0,.93);
  }

  function addScienceCity() {
    const x=63,z=-851;
    const blue=material(0x4b777e,'metal',{roughness:.57,metalness:.22});
    const ribs=material(0x638083,'metal',{roughness:.46,metalness:.29});
    round(concrete,x,2.86,z,43.6,5.72);
    round(glass[1],x,6.06,z,43.3,.65);
    const dome=add(new T.SphereGeometry(1,54,23,0,Math.PI*2,0,Math.PI*.55),blue,x,6.64,z);
    dome.scale.set(21.6,16.4,21.1);
    for(let i=0;i<30;i++){
      const a=i*Math.PI/15;
      for(let j=0;j<15;j++) {
        const polar=j*Math.PI*.50/15, next=(j+1)*Math.PI*.50/15;
        beam(ribs,[x+21.62*Math.cos(a)*Math.sin(polar),6.66+16.44*Math.cos(polar),z+21.13*Math.sin(a)*Math.sin(polar)],
          [x+21.62*Math.cos(a)*Math.sin(next),6.66+16.44*Math.cos(next),z+21.13*Math.sin(a)*Math.sin(next)],.069);
      }
    }
    const globeX=x-27,globeZ=z+17;
    const ocean=material(0x4a878b,'metal',{roughness:.54,metalness:.16});
    const relief=material(0x7e9b8b,'stone',{roughness:.74});
    round(concrete,globeX,1.18,globeZ,20.2,2.31);
    const globe=add(new T.SphereGeometry(9.8,42,25,0,Math.PI*2,0,Math.PI*.67),ocean,globeX,4.02,globeZ);
    globe.scale.y=.84;
    const continents=[
      [[-.96,.59],[-.77,.84],[-.42,.81],[-.29,.63],[-.49,.38],[-.46,.24],[-.78,.38],[-.81,.56]],
      [[-.47,.43],[-.23,.43],[-.09,.25],[-.28,.11],[-.32,-.21],[-.44,-.06],[-.58,.20]],
      [[.03,.70],[.24,.81],[.48,.78],[.66,.62],[.92,.62],[.88,.50],[.64,.42],[.53,.19],[.41,.33],[.30,.47],[.14,.44]],
      [[.14,.49],[.39,.43],[.43,.30],[.27,.04],[.12,.10],[-.01,.29],[.02,.45]],
      [[.64,.19],[.80,.26],[.96,.17],[.94,.03],[.76,.01],[.62,.11]],
    ];
    function globePoint([u,v]){
      const a=u*1.41-.12, b=Math.PI*(.59-v*.42);
      return new T.Vector3(globeX+9.84*Math.sin(a)*Math.sin(b),4.02+8.28*Math.cos(b),globeZ+9.84*Math.cos(a)*Math.sin(b));
    }
    for(const coast of continents){
      const center=coast.reduce(([u,v],[p,q])=>[u+p/coast.length,v+q/coast.length],[0,0]);
      const verts=[...coast,center].map(globePoint);
      const geo=new T.BufferGeometry();
      geo.setFromPoints(verts);
      geo.setIndex(coast.flatMap((_,i)=>[coast.length,i,(i+1)%coast.length]));
      geo.computeVertexNormals();
      relief.side=T.DoubleSide;
      add(geo,relief,0,0,0);
      for(let i=0;i<coast.length;i++) beam(relief,verts[i].toArray(),verts[(i+1)%coast.length].toArray(),.093);
    }
    box(material(0x982f31,'stone'),globeX,2.28,globeZ+9.27,4.22,4.38,1.12);
    box(glass[0],globeX,1.85,globeZ+9.867,3.47,3.46,.072);
    label('EARTH EXPLORATION',globeX,4.15,globeZ+9.89,3.8,.43,{background:'#225054'});
    const annex=z+17;
    box(gray,x,3.12,annex,26,6.12,13.5);
    box(concrete,x,6.35,annex,27,.43,14.6);
    for(let dx=-12;dx<13;dx+=2.21) box(glass[0],x+dx,2.99,annex+6.79,1.95,4.01,.10);
    label('SCIENCE CITY',x,5.39,annex+7.38,11.2,.99,{background:'#294751'});
    for(const side of [-1,1]) {
      k.lantern(x+side*13.6,annex+9.28,0,{height:3.37});
      tree(x+side*17.4,annex+10.5,.92);
    }
    box(cream,x-24,4.54,z-7,3.0,8.9,3.2);
    const dish=add(new T.SphereGeometry(1,24,9,0,Math.PI*2,Math.PI*.63,Math.PI*.37),pale,x-24,9.8,z-7);
    dish.scale.set(4.4,1.15,4.4);
    dish.rotation.z=-.44;
  }

  function addMarriott() {
    const x=73,z=-1223,h=80.1,w=40,d=27.7;
    box(gray,x,3.9,z,56,7.8,37);
    box(glass[0],x,h*.5,z,w,h,d);
    box(concrete,x,46,z+13.99,w+.42,.58,.39);
    for(const side of [-1,1]){
      box(concrete,x+side*20.04,42.1,z,.46,83.9,d+.41);
      box(pale,x+side*12.55,42.1,z+d*.5+.09,.59,83.9,.32);
    }
    for(let floor=0;floor<24;floor++){
      const y=8.72+floor*2.97;
      box(gray,x,y,z+d*.5+.15,w,.158,.17);
      for(let i=-7;i<=7;i++){
        const xx=x+i*2.62;
        box(rng()<.20?rooms[floor%3]:glass[(i+8)%3],xx,y+1.34,z+d*.5+.08,2.49,2.72,.11);
        box(concrete,xx+1.309,y+1.34,z+d*.5+.14,.063,2.86,.115);
      }
      for(const side of [-1,1]) for(let i=-4;i<=4;i++)
        box(rng()<.13?rooms[(i+4)%3]:glass[(floor+i+4)%4],x+side*20.315,y+1.34,z+i*2.99,.075,2.71,2.83);
    }
    const lattice=material(0x678399,null,{metalness:.57,roughness:.36});
    const glowGlazing=material(0x7a7970,null,{emissive:0xc8a975,emissiveIntensity:.39,roughness:.30,metalness:.30});
    box(glass[0],x,h+.87,z,41.28,1.75,29.1);
    box(glass[1],x,h+3.26,z,39.89,2.98,28.8);
    for(let i=-9;i<9;i++){
      const xx=x+i*2.24;
      for(const zz of [z+14.47,z-14.47]){
        beam(lattice,[xx,h+1.40,zz],[xx+2.24,h+4.72,zz],.091);
        beam(lattice,[xx,h+4.72,zz],[xx+2.24,h+1.40,zz],.091);
      }
    }
    box(concrete,x,h+4.78,z,40.88,.24,29.15);
    box(glass[0],x,43.9,z+d*.5+.185,4.5,67.8,.06);
    for(let i=0;i<20;i++){
      box(rng()<.27?rooms[i%3]:glass[1],x,10.51+i*3.13,z+d*.5+.23,1.25,.84,.028);
    }
    const front=z+19.01;
    box(glowGlazing,x,4.83,front-.1,55.99,6.51,.42);
    for(let i=-12;i<12;i++){
      const xx=x+i*2.34;
      for(let n=0;n<3;n++){
        const y=1.60+n*2.18;
        beam(lattice,[xx,y,front+.18],[xx+2.34,y+2.18,front+.18],.095);
        beam(lattice,[xx,y+2.18,front+.18],[xx+2.34,y,front+.18],.095);
      }
    }
    for(const side of [-1,1]){
      for(let i=0;i<13;i++){
        const zz=z-17.6+i*2.73;
        beam(lattice,[x+side*28.11,1.62,zz],[x+side*28.11,8.12,zz+2.74],.095);
        beam(lattice,[x+side*28.11,8.12,zz],[x+side*28.11,1.62,zz+2.74],.095);
      }
      for(const dx of [21,26]) tree(x+side*dx,front+5.52,.81);
    }
    label('JW MARRIOTT',x-9.2,h+3.52,z+14.56,16.39,1.12,{background:'#263c56'});
    label('JW MARRIOTT',x,5.70,z+19.29,13.39,1.0);
  }

  function addRoyalBengal() {
    const {x,z,entry}=hotel;
    const lobbyDepth=43.6, rear=entry-lobbyDepth;
    const columns=[-13.1,-6.8,6.8,13.1];
    for(const [w,h,d,bottom] of [[56,8.4,41,9.76],[49.5,14.1,37,18.15],[41.6,19.9,32.5,32.25],[33.9,19.4,28.9,52.15],[27.8,7.5,24.0,71.55]]) {
      box(cream,x,bottom+h*.5,z-5,w,h,d);
      box(pale,x,bottom+h,z-5,w+1.12,.42,d+1.07);
      const front=z-5+d*.5;
      for(let yy=bottom+2.06;yy<bottom+h-.56;yy+=3.22){
        for(let dx=-w*.5+2.12;dx<w*.5-1.15;dx+=3.09) {
          box(sand,x+dx,yy,front+.068,1.77,2.22,.16);
          box(rng()<.3?rooms[Math.ceil(yy)%3]:glass[Math.ceil(dx+70)%4],x+dx,yy,front+.168,1.42,1.91,.044);
          if(Math.floor(yy/3)%4===0) arch(pale,x+dx,yy+.81,front+.19,.72,.087,.092,.49);
        }
        for(const side of [-1,1]) for(let zz=z-3-d*.5;zz<z-5+d*.5-1;zz+=3.41)
          box(rng()<.26?rooms[1]:glass[1],x+side*(w*.5+.068),yy,zz,.13,1.98,1.58);
      }
    }
    const crown=new T.Shape();
    crown.moveTo(-13.65,0);
    crown.lineTo(0,5.5); crown.lineTo(13.65,0); crown.closePath();
    add(new T.ExtrudeGeometry(crown,{depth:1.57,bevelEnabled:false}),pale,x,79.1,z+7.2);
    label('ITC ROYAL BENGAL',x,76.45,z+7.22,15.8,1.14);
    for(const side of [-1,1]) {
      box(cream,x+side*22.5,5.02,z-1,7.92,10.04,43);
      bounds(x+side*22.49,z-1,7.99,43);
      box(pale,x+side*22.6,9.92,entry-1,8.1,.49,2.95);
      for(const dx of [19.73,24.83]) {
        column(pale,x+side*dx,.20,entry-1.0,.82,9.49);
        arch(pale,x+side*dx,5.82,entry-.56,1.48,.21,.18,1.37);
        box(glass[0],x+side*dx,4.15,entry-.62,2.87,3.42,.10);
      }
      box(cream,x+side*18.18,5.08,entry-21.61,.50,10.15,43.2);
      bounds(x+side*18.18,entry-21.61,.50,43.2);
      box(cream,x+side*10.59,3.66,entry,13.98,7.30,.49);
      bounds(x+side*10.59,entry,13.98,.55);
    }
    box(cream,x,5.22,rear,37,10.45,.54);
    bounds(x,rear,37,.54);
    box(cream,x,8.40,entry,36.5,2.41,1.17);
    box(pale,x,10.01,entry-.08,40.2,.62,2.16);
    box(pale,x,7.25,entry+4,16.42,.59,8.65);
    box(cream,x,7.69,entry+4,16.72,.28,8.31);
    arch(pale,x,5.94,entry+.33,3.60,.37,.59,1.22);
    label('ITC ROYAL BENGAL',x,7.69,entry+8.25,12.2,.68);
    for(const dx of [-7.2,-4.79,4.79,7.2]) {
      column(pale,x+dx,.32,entry+7.46,.89,6.68);
      bounds(x+dx,entry+7.46,1.34,1.34);
    }
    for(let i=0;i<4;i++)
      box(i%2===0?sand:cream,x,.040+i*.045,entry+10.5-i*.58,15.94,.08+i*.085,.68);
    for(const s of [-1,1]) {
      for(const xx of [x+s*10.18,x+s*14.1]) {
        round(sand,xx,.35,entry+6.83,1.0,.7,true);
        tree(xx,entry+6.82,.52);
        bounds(xx,entry+6.82,1.1,1.1);
      }
    }
    const lobbyFloor=material(0xbab19f,'marble',{roughness:.25,metalness:.10,bumpScale:.028});
    const floorDark=material(0x534b45,'marble',{roughness:.36});
    const gilt=material(0xa18756,'metal',{roughness:.39,metalness:.71});
    const amber=material(0xa18b6b,'wood',{roughness:.53});
    const jade=material(0x51605c,null,{roughness:.87,...photoMaps('zari',{bump:.029})});
    const throwMat=material(0xc8b79f,null,{roughness:.92,...photoMaps('zari',{bump:.027})});
    const galleryGlass=new T.MeshStandardMaterial({color:0xc2d4df,roughness:.19,metalness:.14,transparent:true,opacity:.17,depthWrite:false});
    plane(lobbyFloor,x,entry-20.0,36.2,44.8,.327,1.86);
    for(let j=0;j<19;j++){
      const zz=entry-1.25-j*2.22;
      for(let i=-7;i<=7;i++) box((Math.abs(i)===5||j%5===3)?floorDark:lobbyFloor,x+i*2.18,.331,zz,2.161,.035,2.199);
    }
    const wallMarble=material(0xb4a38a,'marble',{roughness:.57,bumpScale:.019});
    const decorativeStone=material(0x737766,'marble',{roughness:.49,bumpScale:.027});
    for(const side of [-1,1]) {
      const xx=x+side*17.9;
      box(wallMarble,xx,4.81,entry-21.76,.16,8.95,42.93);
      box(decorativeStone,xx-side*.145,.96,entry-21.88,.16,1.16,43.02);
      box(gilt,xx-side*.225,1.55,entry-21.88,.119,.038,43.04);
      box(pale,xx-side*.19,8.77,entry-21.88,.25,.15,43.04);
      for(const dz of [-7.7,-14.8,-21.9,-29.0,-36.1]){
        const zz=entry+dz;
        box(sand,xx-side*.117,4.19,zz,.16,4.46,4.74);
        box(wallMarble,xx-side*.214,4.18,zz,.079,4.18,4.46);
        for(const edge of [-1,1]){
          box(gilt,xx-side*.263,4.18,zz+edge*2.31,.039,4.37,.044);
          box(gilt,xx-side*.263,4.18+edge*2.19,zz,.039,.043,4.65);
        }
        const branch=xx-side*.40;
        beam(gilt,[branch,3.38,zz],[branch-side*.28,3.68,zz],.049);
        for(const f of [-1,1])
          ball(bulb,branch-side*.29,3.74,zz+f*.10,.063,.107,.068);
      }
    }
    box(wallMarble,x,4.86,rear+.317,36.5,8.98,.086);
    box(decorativeStone,x,.97,rear+.386,36.58,1.19,.088);
    for(const xx of [-8.2,8.2]) {
      const plant=x+xx, zz=entry-32.8;
      round(sand,plant,.60,zz,1.0,.57,true);
      tree(plant,zz,.46);
      bounds(plant,zz,1.16,1.16);
    }
    for(const [dx,dz] of [[-9.80,-8.24],[9.80,-8.24],[-9.80,-16.18],[9.8,-16.18]]) {
      const xx=x+dx, zz=entry+dz;
      box(amber,xx,.66,zz,.98,.37,1.10);
      box(throwMat,xx,.91,zz,.94,.22,1.00);
      box(jade,xx,1.18,zz-.39,.92,.57,.20);
      for(const sx of [-1,1]) box(gilt,xx+sx*.456,.98,zz,.046,.071,.94);
      bounds(xx,zz,1.04,1.14);
    }
    box(pale,x,9.54,entry-21.5,37,.40,42.9);
    for(const dx of [-15.6,-10.25,-4.42,4.42,10.25,15.6])
      box(cream,x+dx,9.3,entry-21.5,.31,.29,42.7);
    for(const dz of [-3.9,-10.9,-17.9,-24.9,-31.9,-38.9]) {
      box(pale,x,9.26,entry+dz,36.4,.33,.49);
      for(const dx of columns) column(pale,x+dx,.35,entry+dz,.48,8.81);
      for(const dx of [-6.8,6.8]) bounds(x+dx,entry+dz,.72,.72);
    }
    for(const dz of [-7.4,-18.9,-30.4]) {
      const zz=entry+dz;
      beam(gilt,[x,9.31,zz],[x,7.54,zz],.083);
      round(gilt,x,7.51,zz,.74,.19);
      const ring=add(new T.TorusGeometry(1.42,.083,9,42),gilt,x,7.18,zz);
      ring.rotation.x=Math.PI/2;
      for(let i=0;i<22;i++) {
        const angle=i*2*Math.PI/22;
        const dx=Math.cos(angle)*1.43, dzz=Math.sin(angle)*1.43;
        beam(gilt,[x,7.53,zz],[x+dx,7.21,zz+dzz],.019);
        beam(gilt,[x+dx,7.19,zz+dzz],[x+dx*.90,6.93-i%3*.105,zz+dzz*.90],.022);
        ball(bulb,x+dx*.90,6.88-i%3*.105,zz+dzz*.90,.062,.13,.062);
      }
      lamp(x,7.03,zz,0xffd7a3,118,24);
    }
    for(const dx of [-15,15]) for(const dz of [-12.1,-30.8]) {
      const xx=x+dx,zz=entry+dz;
      box(jade,xx,.85,zz,1.20,.51,4.03);
      box(throwMat,xx-Math.sign(dx)*.40,1.19,zz,.33,.67,4.07);
      for(const edge of [-1,1]) ball(throwMat,xx-.14,1.28,zz+edge*1.10,.36,.38,.46);
      box(amber,xx-Math.sign(dx)*2.31,.79,zz,1.24,.18,1.76);
      box(pale,xx-Math.sign(dx)*2.31,.91,zz,1.31,.09,1.81);
      round(gilt,xx-Math.sign(dx)*2.31,1.25,zz,.27,.63,true);
      for(let n=0;n<5;n++) ball(throwMat,xx-Math.sign(dx)*2.31+(rng()-.5)*.22,1.60+rng()*.18,zz+(rng()-.5)*.22,.12,.15,.12);
      bounds(xx,zz,1.24,4.03);
      bounds(xx-Math.sign(dx)*2.31,zz,1.27,1.79);
    }
    box(amber,x,1.05,entry-39.2,11.66,1.37,2.02);
    box(pale,x,1.79,entry-39.2,11.79,.15,2.18);
    bounds(x,entry-39.2,11.76,2.16);
    for(let i=-6;i<=6;i++) box(gilt,x+i*.85,1.07,entry-38.17,.044,1.07,.036);
    label('RECEPTION',x,4.65,rear+.43,6.52,.61,{background:'#4e4339'});
    for(const dx of [-3.48,3.48]) {
      box(gilt,x+dx,2.25,entry+.12,.12,4.1,.13);
      box(gilt,x+dx*.5,4.27,entry+.12,3.48,.095,.13);
    }
    const door=[];
    for(const side of [-1,1]){
      const panel=new T.Group();
      scene.add(panel);
      const glassPanel=new T.Mesh(new T.BoxGeometry(1.74,3.77,.07),galleryGlass);
      glassPanel.position.y=2.34;
      panel.add(glassPanel);
      for(const dx of [-.866,.866]){
        const frame=new T.Mesh(new T.BoxGeometry(.054,3.82,.10),gilt);
        frame.position.set(dx,2.34,0);
        panel.add(frame);
      }
      for(const yy of [.43,4.24]){
        const frame=new T.Mesh(new T.BoxGeometry(1.73,.053,.10),gilt);
        frame.position.y=yy;
        panel.add(frame);
      }
      panel.position.set(x+side*.89,0,entry+.13);
      door.push(panel);
    }
    bounds(x-2.67,entry,1.65,.18);
    bounds(x+2.67,entry,1.65,.18);
    const fountainZ=entry+19;
    for(const side of [-1,1]) {
      const xx=x+side*11;
      round(sand,xx,.25,fountainZ,3.66,.50);
      round(glass[2],xx,.508,fountainZ,3.32,.042);
      round(gilt,xx,.74,fountainZ,.38,.45,true);
      bounds(xx,fountainZ,3.62,3.62);
      hedge(xx,fountainZ+4.5,7,0,.68);
      k.lantern(xx+side*2.6,fountainZ-1.68,0,{height:3.39});
    }
    for(const dx of [-2.8,2.8]) lamp(x+dx,4.3,entry+4.7,0xffd19b,83,15);
    return {
      floor(wx,wz){
        if(Math.abs(wx-x)>8.2&&wz>entry) return 0;
        return .33*T.MathUtils.clamp((entry+11-wz)/2.28,0,1);
      },
      animate(pos){
        const open=Math.abs(pos.x-x)<3.12&&Math.abs(pos.z-entry)<3.62;
        for(const [i,panel] of door.entries()) {
          const side=i*2-1;
          panel.position.x=T.MathUtils.lerp(panel.position.x,x+side*(open?2.61:.89),.19);
        }
      },
    };
  }
}
