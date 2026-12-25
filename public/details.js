import * as T from 'three';

export function addWaterfront(details) {
  const { box, beam, cylinder, sphere, column, lamp, label, arch, windowFrame, material,
    stone, trim, brass, iron, timber, rust, concrete, warmGlass, glass, bulb, walls, rng } = details;
  const bricks=material(0x785a4b,{map:details.brickMap,bumpMap:details.brickBump,bumpScale:.13});
  const algae=material(0x383e2c,{map:details.stoneMap,bumpMap:details.stoneBump,bumpScale:.046});
  const cap=material(0x4e514e,{map:details.stoneMap,bumpMap:details.stoneBump,bumpScale:.051});
  const enamel=material(0x9b8a6d,{map:details.stoneMap});
  const roof=material(0x514949,{map:details.stoneMap,bumpMap:details.stoneBump,bumpScale:.07});
  const red=material(0x7d3f35,{map:details.stoneMap,bumpMap:details.stoneBump,bumpScale:.07});

  // Rough stonework and masonry joints follow the water instead of floating on the terrain.
  for (let z=-159;z<=202;z+=2) {
    if (z>=-16 && z<32) continue;
    const top=.21+rng()*.08;
    box(stone,-4.42,-.21,z,2.66,.71,1.97);
    box(algae,-5.77,-.36,z,.14,.25+rng()*.20,1.93);
    box(cap,-4.66,top,z,2.77,.12,1.97);
    if (z%6===1) {
      cylinder(iron,-5.1,.45,z,.19,.45);
      cylinder(cap,-5.1,.68,z,.27,.09);
    }
  }
  for(let row=0;row<6;row++) for(let z=-15+row%2;z<32;z+=2) {
    const x=-5.7-row*.83, y=.228-row*.09;
    box(rng()>.72?cap:stone,x,y,z,.76,.028,1.975);
    if(rng()>.82) box(algae,x-.38,y+.009,z-.15,.15,.034,.3+rng()*.37);
  }

  function jetty(x,z,name,kind) {
    for(let i=0;i<7;i++) box(i%2?stone:concrete,-3.7-i*.65,.15-i*.056,z,1.1,.16,7.8);
    box(timber,x-3.25,.04,z,6.7,.21,3.95);
    for(let i=0;i<22;i++) box(i%6?timber:rust,x-6.4+i*.30,.16,z,.28,.055,3.96);
    for(const dz of [-1.9,1.9]) {
      for(const dx of [-6.55,-3.7,-.2]) {
        cylinder(cap,x+dx,-.04,z+dz,.33,1.4);
        cylinder(brass,x+dx,.69,z+dz,.23,.09);
      }
      beam(iron,[x-.2,.58,z+dz],[x-6.55,.58,z+dz],.04);
    }
    lamp(-.65,z-4.25,0,kind==='arrival');
    lamp(-.65,z+4.25);
    // Babu Ghat has its own open Doric pavilion in ghat-architecture.js.
    if(kind==='arrival')return;
    const cottage=bricks;
    box(cottage,5.8,1.82,z,7.7,3.64,10.6);
    box(roof,5.8,3.72,z,8.25,.23,11.08);
    box(timber,1.05,3.17,z,2.05,.19,10.75);
    for(const dz of [-4.9,-2.45,0,2.45,4.9]) {
      column(.38,.05,z+dz,3.12,.31,iron);
      box(warmGlass,1.89,2.0,z+dz,.08,1.16,.87);
      box(iron,1.81,2.0,z+dz,.14,1.16,.055);
    }
    label(name,.30,3.32,z,6.1,.56,-Math.PI/2);
  }
  jetty(-5.2,174,'BUDGE BUDGE','start');
  jetty(-5.2,119,'CALCUTTA RIVERSIDE','landing');
  jetty(-2.3,-53,'BABU GHAT','arrival');

  // Riverside flats, shuttered workshops and a sawtooth dock roof.
  for(const [x,z,w,d,h] of [[9,153,8,14,6.5],[12,138,10,12,8.1],[12,102,9,14,7.1],[12,79,9,11,5.2],[12,64,8,11,5.5],[10,-42,8.5,8,6.2]]) {
    const front=z+d/2;
    box(bricks,x,h*.5,z,w,h,d);
    box(cap,x,h+.13,z,w+.38,.25,d+.4);
    for(let y=1.6;y<h-1;y+=2.35) {
      box(trim,x,y-.85,front,w+.20,.14,.34);
      for(let xx=x-w/2+1.1;xx<x+w/2-.55;xx+=1.8) {
        windowFrame(xx,y,front,rng()>.66,true,.84,1.13);
        box(rng()>.63?warmGlass:glass,x-w/2-.067,y,z+(xx-x)*1.2,.11,1.05,.9);
        box(iron,x-w/2-.137,y,z+(xx-x)*1.2,.10,1.05,.056);
      }
    }
    for (const dx of [-.31,.30]) box(bricks,x+dx*w,h+.65,z-d*.28,.66,1.1,.72);
    box(red,x,h+.29,z+d*.43,w-.28,.38,.35);
  }

  for (const x of [1.3,4.3]) box(bricks,x,1.85,125,.54,3.7,.58);
  beam(iron,[1.3,2.68,125],[4.3,2.68,125],.16);
  beam(iron,[1.3,1.24,125],[4.3,1.24,125],.11);
  for(let x=1.45;x<4.32;x+=.20) cylinder(iron,x,1.86,125,.046,2.43);
  label('RIVERSIDE GATE',2.8,3,125.33,3.14,.45);

  // Setu local coordinates along the diagonal river crossing and across its deck.
  const angle=.51,c=Math.cos(angle),s=Math.sin(angle);
  const point=(u,y,v)=>[-28+c*u-s*v,y,-10+s*u+c*v];
  const block=(m,u,y,v,w,h,d)=>box(m,...point(u,y,v),w,h,d,-angle);
  const stays=material(0x343643,{metalness:.39,roughness:.5});
  const pier=material(0x91867b,{roughness:.77});
  for(const u of [-99,0]){
    block(pier,u,1,0,6,4,21);
    for(const v of [-8,8]){
      block(pier,u,35,v,2.8,70,2.2);
      block(cap,u,70,v,2.9,.55,2.35);
      for(let i=0;i<17;i++)for(const sign of [-1,1]){
        const length=(sign>0&&u===0)?104:49;
        beam(stays,point(u,69-i*1.3,v),point(u+sign*length*(1-i*.05),18,v),.159);
      }
    }
    for(const h of [15,56])block(pier,u,h,0,2.6,3,17);
  }
  block(cap,-14,16.8,0,272,2.4,17);
  for(const v of [-8.5,8.5]){
    block(trim,-14,18,v,272,.26,.2);
    block(iron,-14,19,v,272,.1,.1);
    for(let u=-150;u<122;u+=2)block(iron,u,18.5,v,.08,1,.08);
    for(let u=-149;u<122;u+=9){
      cylinder(iron,...point(u,20,v),.13,4);
      for(const side of [-1,1]){
        const tip=point(u+side,22.5,v);
        beam(iron,point(u,21.5,v),tip,.1);
        sphere(bulb,...tip,.22,.13,.22);
        const glow=new T.Sprite(details.glowMat);
        glow.position.set(...tip);glow.scale.setScalar(4);details.glows.add(glow);
      }
    }
  }

  // Corrugated platform roof, waiting room, fixtures and catenary.
  const zStart=-47, zEnd=3;
  for(const [a,b] of [[-46.9,-12],[-8,.9]]){
    box(bricks,30.04,1.89,(a+b)/2,.24,2.65,b-a);
    box(trim,29.86,.71,(a+b)/2,.31,.25,b-a);
  }
  for(let z=zStart+.55;z<zEnd;z+=.37) box(roof,26.84,4.79-(z%4===0?.012:0),z,6.9,.042,.105);
  for(let z=zStart+3;z<zEnd;z+=6.65) {
    box(trim,29.88,2.05,z,.26,3.02,.27);
    if(Math.abs(z+1.63+10)<2.9)continue;
    box(warmGlass,29.9,2.15,z+1.63,.12,1.17,1.67);
    for (const f of [-.51,0,.51]) box(iron,29.77,2.15,z+1.63+f,.105,1.17,.055);
    beam(iron,[28.98,3.71,z],[24.01,4.59,z],.11);
    beam(iron,[29.09,4.57,z],[24.01,4.59,z],.10);
    box(iron,26.1,4.45,z,.58,.08,.17);
    box(bulb,26.1,4.38,z,.54,.041,.12);
  }
  for(let z=zStart+.5;z<4;z+=.78) box(enamel,22.83,.648,z,.26,.033,.73);
  for(let z=zStart;z<6;z+=2.08) box(cap,23.58,.621,z,.80,.033,.028);
  label('PRINSEP GHAT  /  PLATFORM 1',26.8,3.77,2.04,5.1,.62);
  for(const z of [-40,-18,-5]) {
    box(iron,29.53,1.18,z,.34,.88,.53);
    box(trim,29.53,1.64,z,.37,.1,.57);
    box(enamel,29.54,2.52,z,.18,.46,1.11);
  }


  // Worn frontage details facing the river on the opposite bank.
  for(let z=-143;z<205;z+=4.16) {
    const x=-127-rng()*1.5;
    if (Math.abs(z+78)<9 || Math.abs(z-54)<9) continue;
    const h=3.9+rng()*5.5;
    const d=2.9+rng()*.95;
    box(walls[Math.floor(rng()*walls.length)],x-3,h*.5,z,5.7,h,d);
    box(trim,x-3,h+.06,z,5.92,.15,d+.2);
    for(let y=1.72;y<h-.75;y+=2.41) {
      for(const offset of [-.84,.84]) {
        const lit=rng()>.69;
        box(lit?warmGlass:glass,x-.067,y,z+offset,.09,1.01,1.01);
        box(iron,x+.006,y,z+offset,.085,1.01,.056);
        box(trim,x+.026,y-.57,z+offset,.19,.11,1.13);
      }
    }
    if (rng()>.65) box(cap,x-3,h+.53,z,2.65,.87,d-1.08);
  }
}


export function bridgeTraffic(scene, roadZ) {
  const geometry=new T.BoxGeometry();
  const body=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({
    color:0xffffff,metalness:.33,roughness:.53,
  }),8);
  const windshield=new T.InstancedMesh(geometry,new T.MeshStandardMaterial({
    color:0x4c5962,metalness:.42,roughness:.34,
  }),8);
  const lights=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({toneMapped:false}),32);
  const carColors=[0xa5743b,0x4f5949,0x7d7770,0x52484d,0xa59773];
  const transform=new T.Object3D();
  for(let i=0;i<8;i++) body.setColorAt(i,new T.Color(carColors[i%carColors.length]));
  for(let i=0;i<32;i++) lights.setColorAt(i,new T.Color(i%4<2 ? 0xffe0a7 : 0xc32922));
  for (const group of [body,windshield,lights]) {
    group.frustumCulled=false;
    group.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(group);
  }
  function place(group,i,x,y,z,w,h,d){
    transform.position.set(x,y,z);
    transform.scale.set(w,h,d);
    transform.updateMatrix();
    group.setMatrixAt(i,transform.matrix);
  }
  return seconds=>{
    for(let i=0;i<8;i++){
      const direction=i<4 ? -1 : 1;
      const x=-129+T.MathUtils.euclideanModulo((4.3+i%3*.32)*seconds*direction+i*31.2,134);
      const z=roadZ+direction*(1.65+i%2*.89);
      place(body,i,x,7.88,z,2.48,.44,1.02);
      place(windshield,i,x-direction*.14,8.20,z,1.43,.28,.88);
      for(let j=0;j<4;j++){
        const end=j<2?1:-1;
        place(lights,i*4+j,x+direction*end*1.253,7.95,z+(j%2-.5)*.77,.046,.12,.14);
      }
    }
    body.instanceMatrix.needsUpdate=true;
    windshield.instanceMatrix.needsUpdate=true;
    lights.instanceMatrix.needsUpdate=true;
  };
}
