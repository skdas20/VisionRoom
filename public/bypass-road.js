import * as T from 'three';

export const startZ=355;
export const endZ=-1760;
export const stops=[
  {id:'atmosphere',name:'Forum Atmosphere',z:-343,lane:-9.44,target:[-68,76,-464]},
  {id:'science',name:'Science City',z:-769,lane:-9.44,target:[58,14,-847]},
  {id:'itc',name:'ITC Royal Bengal',z:-1008,lane:-9.44,target:[-59,36,-1090]},
  {id:'jw',name:'JW Marriott',z:-1164,lane:-9.44,target:[75,40,-1225]},
  {id:'chingrighata',name:'Chingrighata',z:-1707,lane:-9.44,target:[22,7,-1775]},
];
export const hotel={x:-59,z:-1090,entry:-1067};

const chapters=[
  [startZ,'Rabindra Sadan · AJC Bose Road'],
  [268,'AJC Bose Road · climbing the ramp'],
  [78,'Park Circus · seven-point crossing'],
  [-200,'Park Circus No. 4 Bridge'],
  [-324,'East Topsia · Forum Atmosphere'],
  [-596,'Milan Mela · Biswa Bangla Mela Prangan'],
  [-746,'Parama Island · Science City'],
  [-940,'EM Bypass · ITC Royal Bengal'],
  [-1098,'EM Bypass · JW Marriott'],
  [-1265,'Metropolitan · northbound descent'],
  [-1510,'EM Bypass · approaching Chingrighata'],
  [-1692,'Chingrighata · street level'],
];
export function roadChapter(z) {
  return chapters.findLast(([limit])=>z<=limit)?.[1] ?? chapters[0][1];
}

export function roadX(z) {
  const distance=83-z;
  return 14*Math.sin(distance*.0045)+32*Math.sin(distance*.0027)-4+
    12*T.MathUtils.smoothstep(z,-55,159)-15*T.MathUtils.smoothstep(z,162,355);
}

export function roadY(z) {
  const distance=startZ-z;
  const ajc=8.8*T.MathUtils.smoothstep(distance,52,255);
  const flyover=2.6*T.MathUtils.smoothstep(distance,318,515);
  return .16+(ajc+flyover)*(1-T.MathUtils.smoothstep(distance,1623,1952));
}

export function roadAngle(z) {
  return -Math.atan2(roadX(z-.5)-roadX(z+.5),1);
}

export function roadPosition(z, lane, y=0) {
  return [roadX(z)+lane, roadY(z)+y, z];
}

export const roadLights=[];
for(let index=0,z=startZ+22;z>endZ-20;z-=34,index++){
  const side=index%2===0?-1:1;
  roadLights.push({z,side,x:roadX(z)+side*7.98,y:roadY(z)+6.46});
}

export function addMaaRoad(k,{asphalt,concrete,white,blue,line,steel,gold,lantern}) {
  const {box,beam,add,label,round,stamp}=k;
  function strip(mat,a,b,y,end=startZ+36,bottom=endZ-36) {
    const positions=[],uv=[],indices=[];
    for(let z=end,i=0;z>=bottom;z-=3,i++) {
      const x=roadX(z),height=roadY(z)+y;
      positions.push(x+a,height,z,x+b,height,z);
      uv.push(a/8,(startZ-z)/12,b/8,(startZ-z)/12);
      if(i>0) indices.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2);
    }
    const surface=new T.BufferGeometry();
    surface.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    surface.setIndex(indices);
    surface.computeVertexNormals();
    add(surface,mat,0,0,0);
  }
  strip(asphalt,-10.9,10.9,0);
  for(const lane of [-10.12,-.67,.67,10.12]) strip(line,lane-.039,lane+.039,.018);
  const diamond=new T.BufferGeometry();
  diamond.setAttribute('position',new T.Float32BufferAttribute([0,-.30,0,0,0,.50,0,.30,0,0,0,-.50],3));
  diamond.setIndex([0,1,2,0,2,3]);
  diamond.computeVertexNormals();
  for(const lane of [-11.14,0,11.14]) {
    for(let z=startZ+26;z>endZ-25;z-=3.65) {
      if(z>302 || z<-1667) continue;
      const angle=roadAngle(z),height=roadY(z);
      const w=lane===0?.78:.74;
      box(white,roadX(z)+lane,height+.34,z,w,.71,3.70,angle);
      box(blue,roadX(z)+lane,height+.733,z,w+.064,.072,3.70,angle);
      if(lane && roadY(z)>1.05) box(concrete,roadX(z)+lane*.95,height-.55,z,.46,1.02,3.73,angle);
      if(z%14<3.7) box(line,roadX(z)+lane-(lane<0?-1:1)*.415,height+.41,z,.054,.10,.25,angle);
    }
    for(let z=300;z>-1660;z-=1.09){
      if(lane===0 && Math.floor(z)%3===0) continue;
      const offset=lane===0?.407:-Math.sign(lane)*.393;
      stamp(diamond,blue,roadX(z)+lane+offset,roadY(z)+.365,z,1,1,1,roadAngle(z));
    }
  }
  for(let z=startZ+21;z>endZ-25;z-=11.4) for(const lane of [-5.40,5.40])
    box(line,...roadPosition(z,lane,.018),.083,.025,4.85,roadAngle(z));
  // Recessed road studs and transverse joints on the raised deck.
  const reflector=new T.MeshStandardMaterial({color:0xffdd8e,emissive:0xf9b941,emissiveIntensity:.45,roughness:.23});
  for(let z=351;z>endZ;z-=11.4){
    for(const lane of [-10.12,-5.4,-.67,.67,5.4,10.12]){
      box(steel,...roadPosition(z,lane,.026),.14,.035,.145,roadAngle(z));
      box(reflector,...roadPosition(z,lane,.041),.105,.029,.092,roadAngle(z));
    }
  }
  for(let z=285;z>-1640;z-=48){
    for(const side of [-1,1]){
      box(steel,...roadPosition(z,side*5.58,.009),10.22,.015,.083);
      for(const dz of [-.11,.11])box(concrete,...roadPosition(z+dz,side*5.58,.006),10.22,.011,.052);
    }
  }
  for(let z=236;z>-1602;z-=32) {
    const y=roadY(z);
    if(y<1.60) continue;
    box(concrete,...roadPosition(z,0,-.61),22.68,1.16,3.25,roadAngle(z));
    for(const lane of [-4.2,4.2]) {
      box(concrete,roadX(z)+lane,(y-.49)/2,z,1.23,y-.45,1.92,roadAngle(z));
      box(steel,roadX(z)+lane,.30,z,1.42,.60,2.01);
    }
  }
  for(const {x,y,z,side} of roadLights) {
    const xx=x+side*2.60,base=y-6.46;
    round(blue,xx,base+.27,z,.39,.55);
    round(white,xx,base+1.20,z,.19,1.54,true);
    round(gold,xx,base+4.02,z,.122,4.07,true);
    const arm=[[xx,base+5.90,z],[xx-side*.23,base+6.26,z],[xx-side*.74,base+6.43,z],[x,base+6.49,z]];
    for(let i=0;i<arm.length-1;i++) beam(gold,arm[i],arm[i+1],.081);
    lantern(x,z,y);
  }
  for(const [z,name] of [
    [344,'RABINDRA SADAN  /  AJC BOSE ROAD'],[180,'PARK CIRCUS  ↑  MAA FLYOVER'],[-214,'PARK CIRCUS NO. 4 BRIDGE'],
    [-618,'SCIENCE CITY  ↑  E M BYPASS'],[-946,'CHINGRIGHATA  ↑  SALT LAKE'],[-1420,'METROPOLITAN  /  CHINGRIGHATA'],
  ]) {
    const x=roadX(z),y=roadY(z);
    for(const side of [-1,1]) box(steel,x+side*10.82,y+3.24,z,.18,6.49,.23);
    box(steel,x,y+6.14,z,21.75,.22,.3);
    box(steel,x-4.90,y+5.64,z+.12,9.92,1.24,.14);
    for(let i=0;i<16;i++){
      const a=x-10.8+i*1.35;
      beam(steel,[a,y+6.19,z],[a+.675,y+6.77,z],.061);
      beam(steel,[a+.675,y+6.77,z],[a+1.35,y+6.19,z],.061);
    }
    box(steel,x,y+6.79,z,21.75,.12,.14);
    for(const lane of [-8.1,-4.9,-1.7]){
      box(steel,x+lane,y+6.27,z+.41,.073,.063,.75);
      box(line,x+lane,y+6.22,z+.75,.67,.081,.154);
      k.shine(x+lane,y+6.16,z+.78,0xffe6be,.38);
    }
    label(name,x-4.90,y+5.64,z+.20,9.75,1.12,{background:'#224978',ink:'#f3f0e5',border:'#a6b6c8'});
  }
  for(const stop of stops) {
    const y=roadY(stop.z),x=roadX(stop.z)+stop.lane;
    box(concrete,roadX(stop.z)-13.18,y-.14,stop.z,3.59,.37,19.8,roadAngle(stop.z));
    box(blue,roadX(stop.z)-14.79,y+.46,stop.z,.19,1.12,19.6,roadAngle(stop.z));
    for(const dz of [-7,-3.5,0,3.5,7]) box(steel,roadX(stop.z)-14.66,y+.42,stop.z+dz,.09,.87,.09);
    box(line,x-.40,y+.023,stop.z,1.16,.023,12.9,roadAngle(stop.z));
    box(asphalt,x-.40,y+.042,stop.z,.98,.027,12.5,roadAngle(stop.z));
  }
}
