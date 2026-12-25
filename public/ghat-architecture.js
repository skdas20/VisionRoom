import * as T from 'three';
import { photoMaps } from './surface-detail.js';

export function addGhatArchitecture(k) {
  const {box,cylinder,sphere,beam,mesh,ground,label,material,registerLight,tree,bounds,
    iron,trim,stone,brass,bulb,timber}=k;
  const creamy=material(0xfaf8ee,{bumpMap:photoMaps('plaster',{repeatX:1.37,repeatY:2.4}).bumpMap,bumpScale:.019,roughness:.72});
  const aged=material(0xc6c3b9,{bumpMap:photoMaps('plaster',{repeatX:2.8,repeatY:1.2}).bumpMap,bumpScale:.026,roughness:.83});
  const flagstone=material(0xa69b88,{...photoMaps('pavers',{repeatX:5,repeatY:18,bump:.063}),roughness:.69});
  const carved=material(0xe6e0d2,{bumpMap:photoMaps('plaster').bumpMap,bumpScale:.015,roughness:.75});
  const stoneDark=material(0x6b6559,{...photoMaps('pavers',{bump:.077}),roughness:.84});
  const fence=material(0x38433e,{roughness:.65,metalness:.24});
  const marblePolish=material(0xc4b791,{roughness:.47,metalness:.10});
  const cx=52,cz=-10;
  function pavilionBox(mat,along,y,depth,w,h,d){box(mat,cx+depth,y,cz+along,d,h,w);}

  const shaft=new T.CylinderGeometry(.39,.48,1,42);
  const vertices=shaft.attributes.position;
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),z=vertices.getZ(i);
    const fluting=1-.095*(.5+.5*Math.cos(Math.atan2(z,x)*14));
    vertices.setX(i,x*fluting);vertices.setZ(i,z*fluting);
  }
  shaft.computeVertexNormals();
  const scroll=new T.TorusGeometry(.101,.025,8,19,Math.PI*1.82);
  function ionic(x,z,height=4.95,finish=creamy){
    box(aged,x,.219,z,.81,.191,.81);
    cylinder(creamy,x,.333,z,.71,.112);
    const column=mesh(shaft,finish,x,(height-.77)*.5+.36,z);
    column.scale.set(.61,height-.77,.61);
    column.castShadow=true;
    cylinder(creamy,x,height-.44,z,.61,.13);
    box(carved,x,height-.31,z,.71,.17,.77);
    for(const side of [-1,1])for(const offset of [-.241,.241]){
      const volute=mesh(scroll,marblePolish,x+side*.348,height-.32,z+offset);
      volute.rotation.y=Math.PI*.5;
    }
    box(creamy,x,height-.17,z,.77,.16,.82);
    bounds(x,z,.68,.68);
  }
  function archAcross(depth,along,radius,spring,facade) {
    const x=cx+depth;
    for(let i=0;i<23;i++){
      const a=i*Math.PI/23,b=(i+1)*Math.PI/23;
      beam(facade,[x,spring+radius*Math.sin(a),cz+along+radius*Math.cos(a)],
        [x,spring+radius*Math.sin(b),cz+along+radius*Math.cos(b)],.207,.32);
    }
  }
  ground(flagstone,cx,cz,12.4,29.2,.047);
  pavilionBox(aged,0,.085,0,27.0,.17,9.34);
  pavilionBox(creamy,0,.234,0,26.6,.16,8.95);
  fromCourtyardSteps();
  function fromCourtyardSteps(){
    for(let i=0;i<4;i++){
      pavilionBox(i%2?creamy:aged,0,.048+i*.041,-5.78+i*.343,25.94-i*.18,.088+i*.049,.48);
    }
  }
  for(const side of [-1,1]){
    const along=side*10.96;
    for(const depth of [-3.85,3.85]){
      for(const offset of [-1.53,1.53]){
        pavilionBox(creamy,along+offset,2.26,depth,.70,3.98,.57);
        pavilionBox(carved,along+offset,4.38,depth,.85,.24,.74);
        bounds(cx+depth,cz+along+offset,.59,.54);
      }
      // A solid spandrel above each opening, with the arch mouldings proud of it.
      const profile=new T.Shape();
      profile.moveTo(-1.2,2.4);
      profile.absarc(0,2.4,1.2,Math.PI,0,true);
      profile.lineTo(1.2,4.14);profile.lineTo(-1.2,4.14);profile.closePath();
      const wall=mesh(new T.ExtrudeGeometry(profile,{depth:.47,bevelEnabled:false}),creamy,cx+depth-.235,0,cz+along);
      wall.rotation.y=Math.PI/2;wall.castShadow=true;
      archAcross(depth+Math.sign(depth)*.23,along,1.19,2.40,creamy);
      archAcross(depth+Math.sign(depth)*.25,along,1.32,2.43,carved);
      pavilionBox(creamy,along,4.42,depth,3.58,1.11,.65);
    }
    pavilionBox(creamy,side*12.68,4.99,0,.84,.45,8.44);
    pavilionBox(carved,side*12.68,5.24,0,1.05,.13,8.73);
    pavilionBox(creamy,side*12.68,5.45,0,1.21,.26,8.96);
    for(const toward of [-2.32,0,2.32]) ionic(cx+toward,cz+side*12.74,4.96);
  }
  for(const depth of [-3.87,3.87]){
    for(const dx of [-8.05,-5.76,-3.46,-1.15,1.15,3.46,5.76,8.05]) ionic(cx+depth,cz+dx);
    pavilionBox(creamy,0,4.981,depth,25.45,.429,.81);
    pavilionBox(carved,0,5.191,depth,26.0,.117,1.04);
    pavilionBox(creamy,0,5.487,depth,26.8,.24,1.12);
    for(let dx=-12.6;dx<12.7;dx+=.42) pavilionBox(carved,dx,5.386,depth,.125,.17,1.07);
  }
  pavilionBox(creamy,0,5.46,0,26.5,.28,8.47);
  for(const [along,w] of [[-10.92,4.24],[10.92,4.24],[0,17.77]]){
    pavilionBox(carved,along,5.66,0,w,.21,8.69);
    pavilionBox(creamy,along,5.91,0,w,.25,8.51);
  }
  for(const depth of [-4.0,4.0]){
    pavilionBox(creamy,0,5.99,depth,26.5,.21,.345);
    for(let dx=-12.4;dx<=12.43;dx+=1.86){
      pavilionBox(aged,dx,6.15,depth,.48,.29,.43);
      sphere(marblePolish,cx+depth,6.37,cz+dx,.26,.143,.25);
    }
  }
  function inscription(text,y,w,h){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=92;
    const ctx=canvas.getContext('2d');
    ctx.font='bold 53px Georgia';
    ctx.fillStyle='#584e3f';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    ctx.fillText(text,512,46,1012);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const type=new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.81});
    for(const side of [-1,1])
      mesh(new T.PlaneGeometry(w,h),type,cx+side*4.41,y,cz).rotation.y=side*Math.PI/2;
  }
  inscription('J A M E S   P R I N S E P',5.035,10.14,.323);
  inscription('ERECTED TO THE HONOUR OF JAMES PRINSEP BY HIS FELLOW CITIZENS',5.298,11.8,.219);
  // Warm reflected uplight on the inner row remains visible beyond the local light pool.
  const litMarble=creamy.clone();
  litMarble.emissive.setHex(0xff901e);
  litMarble.emissiveIntensity=1.45;
  for(const dz of [-8.05,-5.76,-3.46,-1.15,1.15,3.46,5.76,8.05]){
    ionic(cx,cz+dz,4.95,litMarble);
    pavilionBox(litMarble,dz,4.81,0,1,.1,7);
  }
  for(const dz of [-7,-3,3,7]){
    const x=cx+2,z=cz+dz;
    box(iron,x,.37,z,.37,.1,.4);
    box(bulb,x,.43,z,.18,.041,.21);
    registerLight(x,1.2,z,52,0xffa241);
  }
  for(const [x,z] of [[57,4],[67,3],[61,-26],[80,-27]]){
    cylinder(iron,x,3.4,z,.116,6.8);
    cylinder(iron,x,.52,z,.29,1);
    cylinder(brass,x,6.83,z,.6,.12);
    sphere(bulb,x,6.94,z,.4,.12,.4);
    const halo=new T.Sprite(k.glowMat);
    halo.position.set(x,7,z);halo.scale.setScalar(4);k.glows.add(halo);
    bounds(x,z,.26,.26);
  }
  for(const z of [-29,6])for(const x of [42,46])tree(x,z,1.24);
  for(const x of [60,66,72,78,84])tree(x,5.8,1.06);
  for(const x of [41,47,53])tree(x,-25.8,1.55);
  // White ironwork on a low masonry plinth. Leave both axial gates open.
  const white=material(0xfafafa,{roughness:.48,metalness:.12});
  function grille(x,z,dx,dz){
    const length=Math.hypot(dx,dz),n=Math.ceil(length/2.1);
    const at=(t,y)=>[x+dx*t,y,z+dz*t];
    bounds(x+dx/2,z+dz/2,Math.abs(dx)+.16,Math.abs(dz)+.16);
    for(const y of [.13,.36,1.02,1.14])
      beam(y===.13?carved:white,at(0,y),at(1,y),y===.13?.23:.044);
    for(let i=0;i<=n;i++){
      cylinder(white,...at(i/n,.68),.104,1.26);
      sphere(white,...at(i/n,1.33),.087,.106,.087);
      if(i===n)break;
      for(let j=1;j<11;j++){
        const t=(i+j/11)/n;
        cylinder(white,...at(t,.72),.032,1.02);
        sphere(white,...at(t,1.24),.036,.066,.036);
      }
    }
  }
  for(const side of [-1,1]){
    grille(cx-7,cz+side*15,14,0);
    for(const end of [-1,1]){
      const x=cx+side*7,z=cz+end*1.95;
      grille(x,z,0,end*13.05);
      box(creamy,x,.81,z,.45,1.58,.45);
      box(carved,x,1.61,z,.55,.13,.55);
      sphere(white,x,1.82,z,.17,.18,.17);
    }
  }
  ground(flagstone,64,cz,15,3.55,.055);
  ground(flagstone,38.2,cz,15,3.55,.056);
  // Station arch, platform steps and the south exit.
  for(const [a,b] of [[-46.9,-12],[-8,.9]])bounds(30,(a+b)/2,.25,b-a);
  for(const z of [-12,-8]){
    box(creamy,30,1.98,z,.58,3.94,.46);
    box(carved,30,3.98,z,.76,.18,.64);
  }
  box(iron,30,3.52,-10,.64,.82,4.5);
  label('PRINSEP GHAT   •   PPGT',30.33,3.52,-10,4.4,.72,Math.PI/2);
  label('←  RIVER WALK',29.66,3.52,-10,4.2,.68,-Math.PI/2);
  for(let i=0;i<4;i++){
    const h=.61-i*.15;
    box(stoneDark,30.1+i*.38,h/2,cz,.39,h,3.56);
    box(stoneDark,26,h/2,4.68+i*.35,3.4,h,.36);
  }
  ground(flagstone,15.35,6.2,20.9,2.24,.056);
  for(const x of [24.3,27.7])cylinder(iron,x,1.52,4.42,.09,3);
  label('HOOGHLY   •   RIVER WALK   →',26,2.82,4.4,3.55,.53,Math.PI);
  const crossing=railCrossing(k,white);
  for(let zz=-48;zz<1.1;zz+=4.85){
    for(const xx of [3.37,18.35]){
      if(Math.abs(zz-cz)<14.8) continue;
      box(stoneDark,xx,.294,zz,.385,.588,.40);
      box(creamy,xx,.592,zz,.63,.15,.63);
      if(xx<5){
        box(fence,xx,.461,zz+2.43,.055,.078,4.72);
        for(let j=0;j<13;j++)cylinder(fence,xx,.267,zz+.24+j*.354,.025,.53);
      }
    }
  }
  for(const [x,z] of [[2.75,-31.9],[6.6,-37],[14.3,-3.2]]){
    box(timber,x,.547,z,1.86,.09,.48);
    for(const side of [-1,1])box(iron,x+side*.72,.31,z,.088,.51,.39);
    for(const height of [.89,1.04])box(timber,x,height,z-.205,1.85,.104,.065);
  }
  tree(15.6,-35.58,1.25);
  tree(17.48,-3.28,1.04);

  // A second landing and the Doric-facing ghat on the northern stroll.
  const gateX=8.25,gateZ=-54.75;
  ground(flagstone,gateX,gateZ,14.26,15.95,.039);
  box(aged,gateX,.16,gateZ,12.98,.32,7.45);
  for(const dz of [-3.03,3.03]) {
    for(let i=0;i<6;i++){
      const x=gateX-5.42+i*2.161;
      box(stone,x,.381,gateZ+dz,.86,.24,.91);
      cylinder(creamy,x,2.38,gateZ+dz,.68,3.82,true);
      box(carved,x,4.28,gateZ+dz,.93,.147,.91);
      bounds(x,gateZ+dz,.67,.67);
    }
  }
  box(creamy,gateX,4.61,gateZ,12.36,.61,7.0);
  box(carved,gateX,4.96,gateZ,12.78,.18,7.33);
  for(let i=-6;i<=6;i++)box(creamy,gateX+i*.923,4.69,gateZ+3.54,.127,.31,.09);
  for(let i=0;i<6;i++){
    const xx=gateX-5.42+i*2.161;
    for(const h of [.65,.78,3.94,4.06])cylinder(carved,xx,h,gateZ+3.03,h<1?.77:.54,.078);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      beam(creamy,[xx+.337*Math.sin(a),.79,gateZ+3.03+.337*Math.cos(a)],
        [xx+.217*Math.sin(a),3.94,gateZ+3.03+.217*Math.cos(a)],.036);
    }
    box(iron,xx,.211,gateZ+3.97,.31,.32,.32);
    box(bulb,xx,.389,gateZ+3.97,.264,.053,.264);
    registerLight(xx,.62,gateZ+3.97,9,0xffcb8d);
  }
  for(let i=0;i<3;i++)box(stoneDark,gateX,.044+i*.054,gateZ+4.87-i*.43,11.51-i*.26,.09+i*.11,.46);
  label('BABU GHAT',gateX,4.72,gateZ+3.65,4.0,.378);
  for(let i=0;i<6;i++)
    box(i%2?creamy:stoneDark,-3.19-i*.46,-i*.081,gateZ,.74,.16,8.07);
  for(const dz of [-3.8,3.8]){
    cylinder(iron,-2.95,.47,gateZ+dz,.09,.94);
    cylinder(iron,-5.7,.18,gateZ+dz,.09,.89);
    beam(iron,[-2.95,.925,gateZ+dz],[-5.7,.60,gateZ+dz],.050);
    registerLight(gateX-4.0,2.04,gateZ+dz,24,0xffbf7a);
  }
  const ghatCovered=(x,z,y)=>(y<5.32 && Math.abs(x-cx)<4.23 && Math.abs(z-cz)<13.25) ||
    (y<4.3 && Math.abs(x-gateX)<6.18 && Math.abs(z-gateZ)<3.50);
  return {ghatCovered,crossing};
}

// The crossing lies beyond the stopping train's leading coach.
function railCrossing({box,iron,timber,cylinder,mesh,bounds},white){
  const center=new T.Vector3(21,0,6.2);
  const signal=new T.MeshBasicMaterial({color:0x65ff9b});
  const red=new T.MeshStandardMaterial({color:0xb72923});
  const gates=[];
  for(const side of [-1,1]){
    const x=21+side*2.35;
    for(const offset of [-1.27,1.27]){
      cylinder(iron,x,.8,6.2+offset,.12,1.6);
      bounds(x,6.2+offset,.15,.15);
    }
    mesh(new T.SphereGeometry(.13,10,8),signal,x,1.62,4.93);
    const pivot=mesh(new T.BoxGeometry(.2,.2,.2),iron,x,1,4.93);
    for(let i=0;i<8;i++)mesh(new T.BoxGeometry(.08,.1,.30),i%2?red:white,0,0,.15+i*.3,pivot);
    gates.push(pivot);
    box(timber,21+side*1.48,.17,6.2,1.16,.18,2.24);
  }
  box(timber,21,.17,6.2,1.46,.18,2.24);
  let closed=false;
  return {
    update(train,dt){
      const coach=train.nearest(center);
      closed=Math.abs(coach.x-21)<3 && coach.z>-4 && coach.z<15;
      signal.color.setHex(closed?0xff2415:0x65ff9b);
      for(const gate of gates)gate.rotation.x=T.MathUtils.damp(gate.rotation.x,closed?0:-1.5,8,dt);
    },
    blocked(from,x,z){
      if(Math.abs(z-6.2)>1.3 || (!closed && gates[0].rotation.x<-1.2))return false;
      return Math.abs(x-21)<2.55 && Math.abs(from-21)>=2.55;
    },
    height(x,z){
      if(x>=22.65 && x<=29.94 && z>=-48.5 && z<=4.5)return .61;
      if(Math.abs(z+10)<1.8 && x>29.94 && x<31.5)return .61*(31.5-x)/1.56;
      if(Math.abs(x-26)<1.7 && z>4.5 && z<5.9)return .61*(5.9-z)/1.4;
      if(Math.abs(z-6.2)<1.12 && Math.abs(x-21)<2.06)return .26;
    }
  };
}
