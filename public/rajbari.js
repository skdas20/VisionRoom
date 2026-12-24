import { alpana } from './street-life.js';
import * as T from 'three';
import { photoMaps, textureAsset } from './surface-detail.js';

function archWall(width,height,radius,spring,depth) {
  const shape=new T.Shape();
  shape.moveTo(-width/2,0);
  shape.lineTo(-width/2,height);
  shape.lineTo(width/2,height);
  shape.lineTo(width/2,0);
  shape.lineTo(radius,0);
  shape.lineTo(radius,spring);
  shape.absarc(0,spring,radius,0,Math.PI,false);
  shape.lineTo(-radius,0);
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth,steps:1,curveSegments:26,bevelEnabled:false});
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/6.8,uv.getY(i)/5.35);
  return geometry;
}

export function addRajbari(k) {
  const {box,sphere,cylinder,beam,mesh,ground,bounds,arch,lamp,label,material,scene,
    iron,trim,stone,warmGlass,brass,bulb,glowMat,glows,registerLight}=k;
  const x=65,z=20.4,front=33.1,back=8.25,left=46.25,right=83.75;
  const ochre=material(0xb99672,{...photoMaps('plaster',{repeatX:2.1,repeatY:1.7,bump:.077}),roughness:.90});
  const pale=material(0xc4b49c,{...photoMaps('plaster',{repeatX:1.15,repeatY:1.04,bump:.054}),roughness:.78});
  const red=material(0x9c6560,{...photoMaps('plaster',{repeatX:1.5,repeatY:1.45,bump:.083}),roughness:.87});
  const damp=material(0x766a59,{...photoMaps('plaster',{repeatX:2.28,repeatY:.45,bump:.092}),roughness:.91});
  const cinder=material(0x56535b,{...photoMaps('pavers',{repeatX:3.1,repeatY:1.7,bump:.041}),roughness:.64});
  const oxide=material(0xb6887a,{...photoMaps('oxide',{repeatX:11,repeatY:12,bump:.062}),roughness:.66});
  const roomFloor=material(0xc39c86,{...photoMaps('oxide',{repeatX:4,repeatY:10,bump:.037}),roughness:.57});
  const ivory=material(0xb7aa94,{...photoMaps('plaster',{repeatX:.8,repeatY:.8,bump:.036}),roughness:.69});
  const checker=material(0x53585b,{metalness:.03,roughness:.65});
  const shutter=material(0x384b43,{roughness:.71});
  const shutterEdge=material(0x556353,{roughness:.81});
  const lacquer=material(0x4d3529,{roughness:.54});
  const shadowPane=material(0x332c32,{metalness:.24,roughness:.58});
  const curtain=material(0x793f39,{...photoMaps('zari',{repeatX:1.4,repeatY:1.8,bump:.018}),roughness:.66});
  const velvet=material(0x745353,{...photoMaps('zari',{repeatX:.83,repeatY:1.22,bump:.017}),roughness:.81});
  const plinth=.27;

  ground(oxide,x,z,36.3,25.5,plinth);
  ground(roomFloor,49.55,z,6.5,24.7,plinth+.005);
  ground(cinder,x,43.9,13.9,23.0,.028);
  alpana(scene,x,.037,43.35,4.12);
  alpana(scene,x,plinth+.009,30.11,3.63);
  const terracotta=material(0x994935,{roughness:.82});
  const fronds=[0x424c29,0x58683c,0x788446].map(color=>material(color,{side:T.DoubleSide}));
  const leaf=new T.PlaneGeometry(.20,1,2,8);
  const v=leaf.attributes.position;
  for(let i=0;i<v.count;i++){
    const t=v.getY(i)+.5;
    v.setXYZ(i,v.getX(i)*Math.sin(t*Math.PI),t-.61*t*t,t*t*.61+(i%3===1?.038:0));
  }
  leaf.computeVertexNormals();
  for(const side of [-1,1])for(const dz of [5.57,9.56,12.39]){
    const xx=x+side*(dz<6?4.51:2.84),zz=front+dz;
    cylinder(terracotta,xx,.32,zz,.67,.57);
    cylinder(red,xx,.59,zz,.74,.115);
    cylinder(lacquer,xx,.653,zz,.64,.018);
    for(let j=0;j<16;j++){
      const blade=mesh(leaf,fronds[j%3],xx,.65,zz);
      blade.scale.set(1,1.1+.49*Math.sin(j*2),.6+.6*(j%5)/5);
      blade.rotation.set(-.17-(j%4)*.24,j*2.4,0,'YXZ');
    }
    bounds(xx,zz,.62,.62);
  }
  for(let i=0;i<5;i++) {
    const stepWidth=12.1-i*.34, y=.018+i*.045;
    box(i%2?ivory:trim,x,y,front+4.8-i*.74,stepWidth,.08+i*.075,.89);
    box(stone,x,y+.04+i*.04,front+5.2-i*.74,stepWidth+.15,.054,.139);
  }
  for(let i=0;i<10;i++) for(const side of [-1,1]) {
    const xx=x+side*(3.33+i*.31);
    box(cinder,xx,.061,43.95,.22,.134,22.7);
  }

  const shaftGeo=new T.CylinderGeometry(.43,.53,1,48,1);
  const points=shaftGeo.attributes.position;
  for(let j=0;j<points.count;j++){
    const px=points.getX(j),pz=points.getZ(j);
    const theta=Math.atan2(pz,px);
    const relief=1-.067*Math.pow(.5+.5*Math.cos(theta*15),2);
    points.setX(j,px*relief);points.setZ(j,pz*relief);
  }
  shaftGeo.computeVertexNormals();

  function capital(xx,y,zz,w) {
    box(pale,xx,y-.083,zz,w*1.40,.19,w*1.40);
    cylinder(trim,xx,y-.313,zz,w*1.29,.21);
    for(let j=0;j<8;j++) {
      const a=j*Math.PI/4;
      sphere(ivory,xx+Math.sin(a)*w*.47,y-.22,zz+Math.cos(a)*w*.47,w*.108,w*.16,w*.10);
    }
  }
  function fluted(xx,y,zz,w,h) {
    box(pale,xx,y+.13,zz,w*1.48,.262,w*1.48);
    cylinder(ivory,xx,y+.32,zz,w*1.17,.16);
    const shaft=mesh(shaftGeo,pale,xx,y+h*.51,zz);
    shaft.scale.set(w,h-.63,w);
    shaft.castShadow=true;
    shaft.receiveShadow=true;
    capital(xx,y+h,zz,w);
  }

  const frontFace=mesh(archWall(37.5,10.42,2.46,2.82,.76),ochre,x,0,front-.38);
  frontFace.castShadow=true;
  frontFace.receiveShadow=true;
  for(const side of [-1,1]){
    const wing=(37.5-4.94)/2;
    bounds(x+side*(2.47+wing/2),front,wing,.8);
    box(damp,x+side*(2.47+wing/2),.62,front+.40,wing,1.24,.18);
  }
  for(const xx of [left+.24,right-.24]) {
    box(ochre,xx,5.1,z,.70,10.2,25.3);
    box(damp,xx,.91,z,.72,1.37,25.4);
    bounds(xx,z,.72,25.4);
    box(trim,xx,10.33,z,1.03,.27,25.65);
  }
  box(red,x,5.1,back,37.0,10.2,.80);
  bounds(x,back,37,.83);
  const westDivision=52.54,eastWall=77.67,doors=[],parts=[];
  function feature(object,part,title) {
    Object.assign(object.userData,{part,title});
    parts.push(object);
    return object;
  }
  function roomWall(xx,openings,mat,side) {
    let edge=8.80;
    function wall(end){
      box(mat,xx,2.23,(edge+end)/2,.54,3.95,end-edge);
      bounds(xx,(edge+end)/2,.54,end-edge);
    }
    for(const [middle,width,name] of openings) {
      const start=middle-width*.5,end=middle+width*.5;
      wall(start);
      box(pale,xx,3.83,middle,.63,.74,width+.13);
      for(const zz of [start,end]) box(lacquer,xx,1.78,zz,.69,3.05,.13);
      box(lacquer,xx,3.31,middle,.69,.16,width+.13);
      const door={x:xx,z:middle,width,name,open:false,leaves:[]};
      const part='raj-door-'+doors.length;
      for(const sign of [-1,1]){
        const hinge=new T.Group();
        hinge.position.set(xx,.27,middle+sign*(width*.5-.044));
        scene.add(hinge);
        const depth=width*.5-.075;
        feature(mesh(new T.BoxGeometry(.088,2.88,depth),lacquer,0,1.446,-sign*depth*.50,hinge),part,name);
        for(const surface of [-1,1]){
          for(const [yy,h] of [[.78,.97],[2.15,1.06]]){
            mesh(new T.BoxGeometry(.035,h,depth*.77),shutterEdge,surface*.057,yy,-sign*depth*.5,hinge);
            for(let j=0;j<9;j++)
              mesh(new T.BoxGeometry(.018,.022,depth*.69),shutter,surface*.078,yy-h*.38+j*h*.095,-sign*depth*.50,hinge);
          }
          feature(mesh(new T.SphereGeometry(.061,12,8),brass,surface*.10,1.21,-sign*depth*.87,hinge),part,name);
        }
        door.leaves.push({hinge,angle:side*sign*-1.48});
      }
      doors.push(door);
      label(name.toUpperCase(),xx-side*.374,3.63,middle,width*.95,.31,side===1?-Math.PI/2:Math.PI/2);
      edge=end;
    }
    wall(32.89);
  }
  roomWall(westDivision,[[22.69,2.35,'Drawing room']],ochre,-1);
  roomWall(eastWall,[[14.17,2.49,'Library'],[25.59,2.49,'Music room']],red,1);
  box(red,80.72,2.24,20.43,5.83,3.95,.49);
  bounds(80.72,20.43,5.83,.49);
  for(const zz of [14.35,26.78]) {
    ground(roomFloor,80.63,zz,5.48,11.88,plinth+.008);
    box(ivory,80.63,4.46,zz,5.73,.25,11.94);
    for(const yy of [.48,3.67])for(const xx of [77.99,83.38])
      box(lacquer,xx,yy,zz,.086,.16,11.72);
    for(let i=0;i<5;i++) box(lacquer,80.69,4.303,zz-4.55+i*2.26,5.83,.14,.107);
    registerLight(80.51,3.47,zz,38,0xffc895);
  }
  const bookTexture=photoMaps('zari',{repeatX:1.45,repeatY:1.17,bump:.012});
  const books=[0x4a3024,0x534132,0x394a40,0x552b32,0x6f5738].map(color=>material(color,{...bookTexture,roughness:.89}));
  const pages=material(0xb2a48a,{...photoMaps('oxide',{bump:.015}),roughness:.91});
  for(const zz of [10.69,13.38,16.11]) {
    box(lacquer,82.81,1.76,zz,.52,2.93,2.52);
    for(const dz of [-1.15,1.15]) box(ivory,82.44,1.78,zz+dz,.18,2.94,.119);
    for(let shelf=0;shelf<5;shelf++){
      const y=.46+shelf*.524;
      box(lacquer,82.42,y,zz,.85,.095,2.43);
      for(let j=0;j<12;j++){
        const h=.195+(j*11%(10+shelf))*.013,pz=zz-1.02+j*.18;
        const width=.126+(j%3)*.026;
        box(books[(j+shelf)%5],82.19,y+.071+h*.5,pz,.265,h,width);
        box(pages,82.205,y+.076+h*.5,pz,.206,h-.018,width+.006);
        box(books[(j+shelf)%5],82.065,y+.071+h*.5,pz,.022,h,width+.007);
        for(const offset of [.16,.81])box(damp,82.052,y+.071+h*offset,pz,.008,.007,width*.80);
        if(j%3===0)box(brass,82.050,y+.071+h*.67,pz,.008,.018,width*.65);
      }
    }
    bounds(82.66,zz,.97,2.5);
  }
  box(lacquer,80.18,1.07,18.30,1.46,.16,1.19);
  for(const dx of [-.58,.58])for(const dz of [-.46,.46]) cylinder(lacquer,80.18+dx,.64,18.30+dz,.113,.75,true);
  bounds(80.18,18.30,1.45,1.18);
  const paper=material(0xbca78b,{roughness:.79});
  feature(mesh(new T.BoxGeometry(.62,.06,.44),paper,80.18,1.181,18.30),'raj-ledger','Household ledger');
  for(let j=0;j<6;j++)box(damp,80.18,1.215,18.15+j*.055,.53,.006,.009);
  ground(velvet,80.78,27.01,3.28,6.81,plinth+.023);
  box(lacquer,82.05,.96,29.57,1.48,.82,.84);
  box(lacquer,82.05,1.41,29.57,1.57,.14,.94);
  bounds(82.05,29.57,1.49,.88);
  feature(mesh(new T.BoxGeometry(1.28,.064,.27),ivory,82.05,1.438,29.14),'raj-music','Harmonium');
  for(let i=0;i<18;i++){
    box(lacquer,81.47+i*.068,1.476,29.17,.012,.016,.21);
    if(i%3!==0) box(lacquer,81.49+i*.068,1.493,29.27,.028,.022,.099);
  }
  for(const [xx,zz,w] of [[81.81,23.45,.49],[82.41,23.38,.61]]){
    cylinder(ivory,xx,.482,zz,w,.399,true);
    cylinder(lacquer,xx,.686,zz,w*.93,.066);
    cylinder(damp,xx,.723,zz,w*.30,.014);
    for(let i=0;i<10;i++) {
      const a=i*Math.PI/5;
      beam(lacquer,[xx+Math.sin(a)*w*.46,.68,zz+Math.cos(a)*w*.46],
        [xx+Math.sin(a)*w*.29,.34,zz+Math.cos(a)*w*.29],.013);
    }
  }

  box(ivory,x,10.57,front+.02,38.24,.39,1.37);
  for(const y of [1.18,4.88,5.17,9.15]) box(y===5.17?damp:ivory,x,y,front+.11,37.58,.14,.86);
  box(pale,x,10.94,front+.43,35.91,.38,.50);
  for(let xx=left+1.02;xx<right-1;xx+=.72) {
    box(ivory,xx,10.79,front+.46,.20,.46,.50);
    if(Math.round(xx*2)%3!==0) cylinder(pale,xx,11.22,front+.31,.21,.45,true);
  }

  function exteriorWindow(xx,y,zz,lit) {
    const w=1.46,h=2.06;
    box(ivory,xx,y,zz,w+.30,h+.22,.16);
    box(shadowPane,xx,y,zz+.095,w,h,.045);
    box(lit?warmGlass:shutter,xx,y,zz+.128,w-.20,h-.26,.040);
    for(const side of [-1,1]) {
      const wx=xx+side*.48;
      box(shutter,wx,y,zz+.17,.37,h*.91,.115);
      box(shutterEdge,xx+side*.275,y,zz+.23,.068,h*.93,.072);
      for(let l=-7;l<8;l++)
        box(shutterEdge,wx,y+l*.112,zz+.234,.35,.028,.060);
    }
    box(lacquer,xx,y,zz+.199,.053,h,.046);
    for(const yy of [-.42,.37]) box(lacquer,xx,y+yy,zz+.23,w-.39,.054,.051);
    arch(xx,y+h*.52,zz+.15,w*.58,ivory);
    box(pale,xx,y-h*.56,zz+.199,w+.39,.187,.48);
  }
  for(let i=-5;i<=5;i++) {
    const xx=x+i*3.22;
    if(i!==0) exteriorWindow(xx,2.55,front+.39,i===2||i===-3);
    exteriorWindow(xx,7.38,front+.39,i===0||i===-2||i===4);
    if(i!==0 && Math.abs(i)!==5){
      box(pale,xx,5.99,front+.62,2.24,.17,.88);
      for(const edge of [front+.99,front+.20]) box(iron,xx,6.68,edge,2.23,.061,.063);
      for(let j=-6;j<=6;j++){
        const bar=xx+j*.166;
        box(iron,bar,6.35,front+1.03,.042,.63,.046);
        if(j%2===0) sphere(iron,bar,6.44,front+1.03,.069,.095,.046);
      }
    }
    if(Math.abs(i)>1) fluted(xx+.88,.16,front+.56,.49,4.49);
  }
  arch(x,2.82,front+.84,2.48,ivory);
  arch(x,2.88,front+.74,2.67,pale);
  for(const side of [-1,1]) fluted(x+side*2.99,.31,front+1.00,.77,5.32);
  box(pale,x,5.52,front+.56,7.15,.31,1.58);
  box(trim,x,6.03,front+.54,7.34,.17,1.65);
  label('THE RAJBARI',x,5.79,front+1.41,3.17,.53);
  for(const side of [-1,1]) {
    const line=x+side*9.83;
    box(iron,line,1.65,front+8.14,13.4,.08,.11);
    box(iron,line,.43,front+8.14,13.4,.083,.11);
    for(let dx=-6.58;dx<=6.55;dx+=.342){
      cylinder(iron,line+dx,1.05,front+8.14,.045,1.91);
      sphere(brass,line+dx,2.00,front+8.14,.044,.106,.046);
    }
    const xx=x+side*3.06;
    box(pale,xx,1.24,front+8.19,.84,2.48,.84);
    box(damp,xx,2.49,front+8.19,1.05,.16,1.00);
    sphere(ivory,xx,2.72,front+8.19,.30,.27,.30);
    lamp(xx+side*1.30,front+4.8,0,true);
  }

  function balustrade(xx,yy,z0,z1) {
    beam(iron,[xx,yy+.79,z0],[xx,yy+.79,z1],.061);
    beam(iron,[xx,yy+.17,z0],[xx,yy+.17,z1],.055);
    for(let zz=z0+.16;zz<z1;zz+=.25){
      box(iron,xx,yy+.47,zz,.047,.65,.040);
      sphere(iron,xx,yy+.48,zz,.045,.11,.071);
    }
  }

  // An open central court, veranda on both floors, and a raised thakur dalan.
  const rear=12.45;
  for(const side of [-1,1]){
    const inner=x+side*10.55;
    const wallSide=x+side*12.3;
    box(ivory,wallSide,4.57,22.7,3.49,.28,19.19);
    box(pale,wallSide,8.78,22.7,3.49,.25,19.32);
    balustrade(inner-side*.18,4.69,12.82,32.15);
    for(let i=0;i<7;i++){
      const zz=13.37+i*3.01;
      fluted(inner,plinth,zz,.59,4.21);
      fluted(inner,4.69,zz,.47,3.98);
      for(let j=0;j<3;j++){
        const dx=10.94+j*.61;
        box((i+j)%2?ivory:checker,x+side*dx,.278,zz, .603,.031,3.007);
        box((i+j)%2?pale:checker,x+side*dx,4.724,zz,.603,.039,3.007);
      }
      if(i%2===1) {
        const xWall=side<0?52.76:77.31;
        box(lacquer,xWall,2.13,zz,.153,2.94,1.44);
        box(shutter,xWall-side*.109,2.15,zz,.086,2.69,1.20);
        for(let j=-8;j<=8;j++) box(shutterEdge,xWall-side*.158,2.06+j*.137,zz,.069,.031,1.15);
      }
    }
    for(const zz of [16.0,27.78]) {
      const xx=inner+side*.73;
      hangingLight(xx,3.56,zz);
    }
  }
  box(red,x,5.57,rear-.1,17.7,.44,3.23);
  box(ivory,x,5.29,rear+.28,18.10,.31,3.76);
  box(pale,x,8.65,rear-.2,18.15,.35,3.77);
  for(let i=-2;i<=2;i++){
    const bx=x+i*3.38;
    arch(bx,3.02,rear+1.18,1.52,ivory);
    arch(bx,3.04,rear+1.27,1.41,trim);
    box(pale,bx,4.68,rear+1.09,3.36,.28,.39);
    box(shadowPane,bx,1.88,back+.52,1.64,2.24,.12);
    box(warmGlass,bx,2.02,back+.60,1.23,1.77,.08);
    for(const off of [-.33,.33]) box(lacquer,bx+off,2.02,back+.67,.043,1.82,.055);
    box(lacquer,bx,2.03,back+.67,1.23,.055,.055);
    if(i!==2) fluted(bx+1.68,.72,rear+1.13,.56,4.47);
    if(i%2===0) hangingLight(bx,3.86,rear-.05);
    fluted(bx-1.65,5.65,rear+1.33,.41,2.86);
  }
  fluted(x-8.35,.72,rear+1.13,.56,4.47);
  for(let i=0;i<4;i++) box(ivory,x,.34+i*.064,rear+2.90-i*.42,17.53-i*.43,.137+i*.104,.48);
  for(let i=0;i<16;i++){
    const xx=x-8.86+i*1.10;
    box(i%2?ivory:checker,xx,.725,rear-.36,1.09,.030,3.10);
  }
  label('THAKUR DALAN',x,5.71,rear+1.77,3.49,.49);
  for (const xx of [x-6.4,x+6.4]){
    box(lacquer,xx,.91,rear+.21,1.32,.42,.79);
    for(const dx of [-.50,.50]) box(lacquer,xx+dx,.38,rear+.21,.074,.65,.68);
    for(let i=-1;i<=1;i++) {
      cylinder(brass,xx+i*.37,1.22,rear+.29,.166,.14,true);
      sphere(bulb,xx+i*.37,1.38,rear+.29,.033,.058,.034);
    }
  }
  function hangingLight(xx,yy,zz) {
    beam(iron,[xx,yy+.11,zz],[xx,yy+.94,zz],.039);
    cylinder(brass,xx,yy+.13,zz,.27,.096,true);
    sphere(bulb,xx,yy-.075,zz,.091,.125,.093);
    cylinder(brass,xx,yy-.24,zz,.267,.059);
    for(const dx of [-.108,.108]) for(const dz of [-.108,.108]){
      box(iron,xx+dx,yy-.052,zz+dz,.027,.38,.025);
    }
    const glow=new T.Sprite(glowMat);
    glow.position.set(xx,yy-.065,zz);
    glow.scale.set(1.32,1.32,1);
    glows.add(glow);
    registerLight(xx,yy-.12,zz,21,0xffba72);
  }

  const fountainX=68.54,fountainZ=22.35;
  const basinMat=material(0x778582,{roughness:.31,metalness:.3});
  cylinder(stone,fountainX,.41,fountainZ,3.14,.31);
  cylinder(ivory,fountainX,.572,fountainZ,2.95,.145);
  cylinder(basinMat,fountainX,.649,fountainZ,2.70,.022);
  cylinder(pale,fountainX,.808,fountainZ,.54,.34,true);
  sphere(ivory,fountainX,1.04,fountainZ,.26,.09,.26);
  bounds(fountainX,fountainZ,2.35,2.35);
  const rippleMaterial=new T.MeshBasicMaterial({color:0xd3ba9f,transparent:true,opacity:.25,depthWrite:false});
  const rings=[0,1,2].map(()=>{
    const ring=mesh(new T.RingGeometry(.91,1,40),rippleMaterial.clone(),fountainX,.667,fountainZ);
    ring.rotation.x=-Math.PI/2;
    return ring;
  });

  // A furnished drawing room, accessible through the west veranda.
  box(ivory,49.40,4.47,20.82,6.96,.27,23.15);
  box(lacquer,49.55,1.602,8.83,4.52,.158,.59);
  for(let i=0;i<5;i++) {
    const xx=47.72+i*.9;
    box(lacquer,xx,.87,8.96,.81,1.40,.66);
    box(pale,xx,.954,9.327,.64,1.10,.077);
    sphere(brass,xx+.233,.91,9.389,.042,.042,.035);
  }
  const curtainGeo=new T.PlaneGeometry(1.05,2.22,28,6);
  const cPos=curtainGeo.attributes.position;
  for(let i=0;i<cPos.count;i++) cPos.setZ(i,Math.sin(cPos.getX(i)*39)*.075+
    Math.sin(cPos.getY(i)*2.0)*.041);
  curtainGeo.computeVertexNormals();
  for(const xx of [47.52,51.51]){
    const fabric=mesh(curtainGeo,curtain,xx,2.68,9.16);
    fabric.castShadow=true;
  }
  const hangingRail=mesh(new T.CylinderGeometry(.057,.057,5.6,12),brass,49.55,3.89,9.19);
  hangingRail.rotation.z=Math.PI/2;
  hangingLight(80.52,3.31,14.35);
  hangingLight(80.52,3.31,26.78);
  hangingLight(49.58,3.47,14.61);
  hangingLight(49.58,3.42,25.32);
  ground(velvet,49.53,18.3,4.08,9.98,plinth+.017);
  const tableX=49.55,tableZ=15.00;
  cylinder(lacquer,tableX,.915,tableZ,1.72,.117);
  cylinder(lacquer,tableX,.59,tableZ,.18,.64,true);
  cylinder(brass,tableX,.303,tableZ,.92,.085);
  bounds(tableX,tableZ,1.19,1.18);
  for(const [dx,dz] of [[-1.34,0],[1.28,0],[0,-1.21]]) {
    box(velvet,tableX+dx,.56,tableZ+dz,.56,.16,.60);
    box(velvet,tableX+dx,.96,tableZ+dz-.281,.44,.56,.067);
    box(lacquer,tableX+dx,1.249,tableZ+dz-.294,.59,.089,.11);
    for (const side of [-1,1]) {
      const xx=tableX+dx+side*.247;
      box(lacquer,xx,.98,tableZ+dz-.30,.063,.67,.093);
      beam(lacquer,[xx,.80,tableZ+dz-.25],[xx,.786,tableZ+dz+.18],.063);
      for(const zz of [-.22,.22]) cylinder(lacquer,xx,.351,tableZ+dz+zz,.070,.44,true);
    }
  }
  cylinder(brass,tableX,1.025,tableZ,.53,.055);
  cylinder(ivory,tableX-.16,1.09,tableZ+.041,.15,.106,true);
  const handle=mesh(new T.TorusGeometry(.042,.008,9,22),ivory,tableX-.081,1.092,tableZ+.041);
  handle.rotation.y=Math.PI/2;
  sphere(ivory,tableX+.085,1.114,tableZ+.058,.106,.087,.099);
  cylinder(ivory,tableX+.085,1.212,tableZ+.056,.067,.052,true);
  beam(ivory,[tableX+.16,1.093,tableZ+.056],[tableX+.238,1.172,tableZ+.048],.029);
  const teaHandle=mesh(new T.TorusGeometry(.058,.011,10,22),ivory,tableX+.009,1.139,tableZ+.052);
  teaHandle.rotation.y=.13;
  box(lacquer,tableX+.30,1.02,tableZ,.30,.068,.43,.28);
  const fabric=material(0x624b45,{...photoMaps('zari',{repeatX:2.45,repeatY:2.9,bump:.024}),roughness:.95});
  const parchment=material(0xccb389,{roughness:.83});
  ground(fabric,49.54,19.92,3.31,5.13,plinth+.021);
  for(const xx of [47.89,51.19]) box(brass,xx,plinth+.023,19.92,.038,.009,5.10);
  for(const zz of [17.37,22.47]) box(brass,49.54,plinth+.023,zz,3.30,.009,.038);
  box(lacquer,51.72,1.24,27.7,1.23,.16,2.32);
  bounds(51.72,27.7,1.10,2.03);
  for(const dx of [-.43,.43]) for(const dz of [-.83,.83]) {
    cylinder(lacquer,51.72+dx,.76,27.7+dz,.094,.97,true);
    cylinder(brass,51.72+dx,.34,27.7+dz,.096,.15);
  }
  for(let i=0;i<4;i++) {
    box(lacquer,51.43,1.37+i*.054,27.41,.41,.065,.52,i*.11);
    box(parchment,51.45,1.37+i*.054,27.42,.408,.037,.48,i*.11);
  }
  cylinder(brass,51.94,1.39,28.37,.30,.12);
  cylinder(brass,51.94,1.65,28.37,.064,.47);
  cylinder(parchment,51.94,1.94,28.37,.53,.28,true);
  registerLight(51.85,1.88,28.25,11,0xffb776);
  label('DRAWING ROOM',52.23,3.32,23.24,2.51,.46,Math.PI/2);

  const portraits = [1,2,3].map(index=>new T.MeshStandardMaterial({
    map:textureAsset('portrait-'+index),color:0xd2b8a1,roughness:.76,
  }));
  for(const [i,portrait] of portraits.entries()){
    const zz=17.04+i*3.08;
    box(brass,left+.68,2.74,zz,.16,1.36,1.10);
    box(lacquer,left+.775,2.74,zz,.092,1.24,.98);
    for(const side of [-1,1]){
      box(brass,left+.821,2.74,zz+side*.493,.031,1.23,.046);
      box(brass,left+.821,2.74+side*.619,zz,.031,.045,.997);
    }
    const object=feature(mesh(new T.PlaneGeometry(.83,1.06),portrait,left+.841,2.742,zz),'raj-portrait','Family portrait');
    object.rotation.y=Math.PI/2;
  }
  // Brass gate lanterns with individual controls.
  for(const side of [-1,1]){
    const xx=x+side*3.06,zz=front+8.19;
    const amber=new T.MeshStandardMaterial({color:0xae7935,emissive:0xffae49,emissiveIntensity:2.3});
    const lamp=mesh(new T.CylinderGeometry(.203,.138,.49,8),amber,xx,3.13,zz);
    lamp.userData={part:'gate-lamp',title:'Switch gate lantern',activate(){
      const on=source.intensity===0;
      source.intensity=on?11:0;
      amber.emissiveIntensity=on?2.3:0;
      return on?'Gate lantern lit.':'Gate lantern off.';
    }};
    parts.push(lamp);
    const source=registerLight(xx,3.04,zz+.29,11,0xffb15d);
    cylinder(brass,xx,2.89,zz,.48,.093);
    cylinder(brass,xx,3.44,zz,.54,.18,true);
    sphere(brass,xx,3.58,zz,.069,.091,.069);
    for(const dx of [-.13,.13])for(const dz of [-.13,.13])
      beam(iron,[xx+dx*.81,2.88,zz+dz*.81],[xx+dx*1.14,3.39,zz+dz*1.14],.022);
  }
  function roomAt(x,z) {
    return z>8.81&&z<32.82&&((x>46.65&&x<52.5)||(x>77.92&&x<83.38));
  }
  return {
    parts,
    sheltered:roomAt,
    rainCover(x,z,y){
      if(y>=4.4) return 'open';
      if(roomAt(x,z)) return 'room';
      const across=Math.abs(x-65);
      if(Math.abs(z-22.7)<9.595 && Math.abs(across-12.3)<1.745) return 'canopy';
      if(across<9.05 && Math.abs(z-(rear+.28))<1.88) return 'canopy';
      return 'open';
    },
    blocked(x,z){
      return doors.some(door=>Math.abs(x-door.x)<.46 && Math.abs(z-door.z)<door.width/2+.07 &&
        (!door.open||Math.abs(door.leaves[0].hinge.rotation.y)<1.13));
    },
    touch(part,position) {
      if(part==='raj-ledger') return 'Household ledger · A handwritten account book on the library desk.';
      if(part==='raj-music') return 'Harmonium · A reed organ with a hand-pumped bellows.';
      if(part==='raj-portrait') return 'Family portrait · A painted likeness from the Rajbari drawing room.';
      const door=doors[Number(part.slice('raj-door-'.length))];
      if(!door||Math.hypot(position.x-door.x,position.z-door.z)>4.4)return 'Move closer to open the door.';
      if(door.open&&Math.abs(position.x-door.x)<.72&&Math.abs(position.z-door.z)<door.width/2) return 'Step clear of the doorway to close it.';
      door.open=!door.open;
      return door.name+(door.open?' · Open. Walk through the doorway.':' · Closed.');
    },
    animate(time,dt) {
      for(const door of doors)for(const {hinge,angle} of door.leaves)
        hinge.rotation.y=T.MathUtils.lerp(hinge.rotation.y,door.open?angle:0,1-Math.exp(-dt*7));
      for(const [i,ring] of rings.entries()){
        const phase=(time*.52+i/3)%1;
        ring.scale.setScalar(.15+phase*1.15);
        ring.material.opacity=.28*(1-phase);
      }
    },
  };
}
