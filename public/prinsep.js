import * as T from 'three';
import { leafCards, branchMaterials, photoMaps } from './surface-detail.js';
import { hullGeometry } from './river.js';

// Interlocking concrete blocks, with a continuous joint around each curved tab.
function pathSurface(material,random){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  c.fillStyle='#584e48';c.fillRect(0,0,1024,1024);
  const tile=new Path2D();
  tile.moveTo(0,0);
  for(let side=0;side<4;side++){
    const p=(x,y)=>[[x,y],[128-y,x],[128-x,128-y],[y,128-x]][side];
    const bend=side<2?17:-17;
    tile.lineTo(...p(39,0));
    tile.bezierCurveTo(...p(52,0),...p(44,bend),...p(64,bend));
    tile.bezierCurveTo(...p(84,bend),...p(76,0),...p(89,0));
    tile.lineTo(...p(128,0));
  }
  for(let i=-1;i<9;i++)for(let j=-1;j<9;j++){
    c.save();c.translate(128*i,128*j);
    c.fillStyle=(i+j)%2?'#a87e68':'#bbb29e';
    c.fill(tile);c.lineWidth=3;c.strokeStyle='#65574c';c.stroke(tile);
    c.clip(tile);
    for(let k=0;k<2800;k++){
      c.fillStyle=random()<.5?'#37291d26':'#fdf6d62a';
      c.fillRect(random()*160-16,random()*160-16,2,2);
    }
    c.restore();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(3,20);
  map.anisotropy=8;
  const bumpMap=map.clone();bumpMap.colorSpace=T.NoColorSpace;
  const path=material(0xc8c6c2,{map,bumpMap,bumpScale:.018,roughness:.82});
  // Broad, soft shade below the trees, broken up by small gaps in the canopy.
  path.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 q=vMapUv*2.4;
      float shade=.5+.5*sin(q.x*1.9+sin(q.y*2.1))*cos(q.y*1.6+q.x*.7);
      float light=sin(q.x*11.+sin(q.y*9.))+cos(q.y*24.+sin(q.x*16.));
      diffuseColor.rgb*=.58+.28*shade+.22*smoothstep(1.,1.95,light)*shade;
    `);
  };
  return path;
}

export function buildPromenade(k){
  const {box,cylinder,beam,stamp,mesh,sphere,ground,material,registerLight,contact,bounds,glowMat,scene}=k;
  let seed=438;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const stone=material(0xe0dbca,{...photoMaps('plaster',{bump:.025})});
  const blue=material(0x487899,{roughness:.61});
  const dark=material(0x292f32,{roughness:.62});
  const teak=material(0x7b5940,{bumpMap:photoMaps('oxide',{repeatX:3,repeatY:1}).bumpMap,bumpScale:.018});
  const paint=material(0xe1e8de,{metalness:.16,roughness:.53});
  const lampGlass=new T.MeshBasicMaterial({color:0xffe7b5,toneMapped:false});
  const leaves=branchMaterials();
  const parts=[];
  ground(pathSurface(material,random),1.59,6.5,7.2,48,.041);

  // Turned balusters alternate with square piers. Leave access to the landing.
  const spindle=new T.LatheGeometry([[.073,0],[.073,.06],[.05,.1],[.084,.19],[.077,.26],[.043,.43],[.043,.5],[.068,.54],[.068,.59]].map(a=>new T.Vector2(...a)),12);
  for(let bay=0;bay<23;bay++){
    if(bay===4||bay===5||bay===12||bay===13)continue;
    const z=-16.4+bay*2;
    box(blue,-1.82,.14,z,.28,.198,2);
    box(stone,-1.82,.877,z,.275,.117,2);
    box(blue,-1.82,.949,z,.29,.042,2);
    for(let j=-3;j<=3;j++)stamp(spindle,stone,-1.82,.234,z+j*.254,1,1,1);
    box(stone,-1.82,.52,z-1,.26,.90,.23);
    box(blue,-1.82,1,z-1,.35,.115,.35);
    bounds(-1.82,z,.26,2);
  }
  // White three-arm lamps along the bank, with the arms bent into a shallow J.
  for(const z of [-16,-5,4,14,23,29]){
    const x=-1.28;
    cylinder(blue,x,.32,z,.21,.57,true);
    cylinder(paint,x,1.94,z,.078,3.28,true);
    for(const s of [-1,0,1]){
      const h=s?3.27:3.81;
      if(s){
        const arc=t=>[x,2.67-.42*Math.cos(t),z+s*.49*Math.sin(t)];
        for(let j=0;j<8;j++)beam(paint,arc(j*Math.PI/16),arc((j+1)*Math.PI/16),.05);
        cylinder(paint,x,2.87,z+s*.49,.052,.42);
      }
      const zz=z+s*.49;
      cylinder(blue,x,h-.18,zz,.16,.105,true);
      cylinder(lampGlass,x,h,zz,.225,.29,true);
      cylinder(paint,x,h+.154,zz,.264,.075,true);
      const halo=new T.Sprite(glowMat);
      halo.position.set(x,h,zz);halo.scale.setScalar(.93);scene.add(halo);
    }
    registerLight(x,3.15,z,27,0xffdb9e);
    bounds(x,z,.15,.15);
  }
  // Cast animal ends support the slats of the benches along the garden path.
  const ivory=material(0xbeb7a8,{roughness:.84,bumpMap:photoMaps('plaster').bumpMap,bumpScale:.017});
  const soot=material(0x37312a,{roughness:.83});
  const pick=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  const seatGeo=new T.BoxGeometry(.79,1.02,2.02);
  for(const [x,z,panda] of [[3.92,-10.6,true],[3.92,.2,false],[3.92,8.4,true],[3.92,17,false],[3.92,25,true]]){
    const slats=panda?teak:blue;
    for(let i=0;i<5;i++){
      box(slats,x+.10*i-.2,.505,z,.091,.067,1.94);
      box(slats,x+.22+i*.018,.63+i*.103,z,.063,.091,1.94);
    }
    for(const side of [-1,1]){
      const zz=z+side*.976;
      box(stone,x,.157,zz,.66,.22,.20);
      if(panda){
        sphere(soot,x+.078,.515,zz,.28,.43,.153);
        sphere(ivory,x-.012,.55,zz,.246,.275,.162);
        sphere(ivory,x+.14,.974,zz,.226,.223,.202);
        for(const s of [-1,1]){
          sphere(soot,x+.16,1.14,zz+s*.14,.084,.084,.069);
          sphere(soot,x-.05,.993,zz+s*.086,.048,.066,.047);
          sphere(ivory,x-.093,1.005,zz+s*.085,.011,.011,.011);
          sphere(soot,x-.183,.26,zz+s*.058,.148,.096,.076);
        }
        sphere(ivory,x-.062,.913,zz,.087,.071,.088);
        sphere(soot,x-.145,.934,zz,.031,.022,.041);
        sphere(soot,x-.084,.716,zz,.225,.084,.093);
      }else{
        box(stone,x,.417,zz,.57,.507,.134);
        box(stone,x+.24,.814,zz,.143,.59,.133);
        box(stone,x,.71,zz,.62,.08,.162);
      }
    }
    const target=mesh(seatGeo,pick,x,.573,z);
    target.userData={part:'promenade-seat',title:'Sit facing the Hooghly',
      sit:[x-.17,1.21,z,-.91,.42,.055],stand:[x-.92,1.72,z,-.91,.42,.015]};
    parts.push(target);
    bounds(x,z,.56,2.12);
    contact.add(x,z,1.8,3.51,.051);
  }

  const sign=document.createElement('canvas');
  sign.width=768;sign.height=240;
  const ctx=sign.getContext('2d');
  ctx.fillStyle='#14493d';ctx.fillRect(0,0,768,240);
  ctx.strokeStyle=ctx.fillStyle='#f6f4dd';ctx.lineWidth=6;ctx.strokeRect(9,9,750,222);
  ctx.textAlign='center';ctx.font='bold 44px sans-serif';
  ctx.fillText('TOURIST JETTY & VIEWING DECK',384,90,704);
  ctx.font='bold 60px sans-serif';ctx.fillText('PRINSEP GHAT   →',384,173);
  const signMap=new T.CanvasTexture(sign);signMap.colorSpace=T.SRGBColorSpace;
  mesh(new T.PlaneGeometry(2.21,.69),new T.MeshStandardMaterial({map:signMap}),.28,1.79,5.25).rotation.y=Math.PI;
  box(dark,.28,1.79,5.3,2.24,.72,.075);
  for(const x of [-.55,1.11]){
    cylinder(dark,x,.87,5.31,.048,1.67);
    bounds(x,5.31,.063,.063);
  }

  // Short planted beds and openings between the path, river and memorial.
  const hedge=material(0x38532c);
  for(const [x,a,b] of [[4.85,-16,-7],[4.85,-3,3],[4.85,7.55,28],[-.88,-17,-12],[-.88,1,6],[-.88,12,21],[-.88,24,29]]){
    box(hedge,x,.31,(a+b)/2,.71,.53,b-a);
    box(stone,x+(x>0?-.45:.45),.095,(a+b)/2,.096,.115,b-a);
    bounds(x,(a+b)/2,.69,b-a);
    for(let z=a;z<b;z+=.08){
      stamp(leafCards,leaves[Math.floor(random()*4)],x+(random()-.5)*.56,.52+random()*.11,z,.73,.49,.71,.3,random()*6,.16);
    }
  }
  const bark=material(0x5a5147,{...photoMaps('plaster',{repeatX:1.8,repeatY:2.1,bump:.105})});
  // Furrows run up each trunk, including the taper where the roots spread.
  const trunk=new T.CylinderGeometry(.365,.51,1,32,10);
  const points=trunk.attributes.position;
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),z=points.getZ(i),h=points.getY(i)+.5;
    const a=Math.atan2(z,x);
    const f=1+.061*Math.cos(11*a+h)+.039*Math.sin(5*a-h*3)+.31*Math.exp(-h*11);
    points.setX(i,x*f+.046*Math.sin(h*Math.PI));points.setZ(i,z*f);
  }
  trunk.computeVertexNormals();
  function branch(a,b,w){
    const start=new T.Vector3(...a),end=new T.Vector3(...b);
    const mid=start.clone().lerp(end,.5),v=end.sub(start);
    stamp(trunk,bark,mid.x,mid.y,mid.z,w,v.length(),w,0,0,0,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  }
  for(const [x,z] of [[4.96,-14],[-.9,-12.98],[5,2.8],[-.91,5.5],[5,12],[-.98,18.8],[4.95,22.8],[-.9,26.5]]){
    const sign=x>0?-1:1;
    const fork=[x+sign*.27,2.59,z+.08];
    branch([x,.024,z],fork,.59);
    for(let j=0;j<7;j++){
      const a=j*2.4;
      branch([x,.41,z],[x+.66*Math.cos(a),.029,z+.57*Math.sin(a)],.143);
    }
    bounds(x,z,.48,.48);
    contact.add(x,z,2.9,2.9,.058);
    for(let i=0;i<6;i++){
      const a=i*2.4;
      const elbow=[fork[0]+Math.cos(a)*1.32,3.73+random(),z+Math.sin(a)*1.28];
      const tip=[elbow[0]+Math.cos(a)*2.46,elbow[1]+.55+random(),elbow[2]+Math.sin(a)*2.36];
      branch(fork,elbow,.24);branch(elbow,tip,.13);
      for(let j=0;j<18;j++){
        const scale=1.25+random()*1.21;
        stamp(leafCards,leaves[j%4],tip[0]+random()*2.7-1.35,tip[1]+random()*1.44-.67,tip[2]+random()*2.7-1.35,scale,scale*.77,scale,random(),random()*6,random());
      }
    }
  }
  // Split leaflets of the palms catch the backlight between the broad canopies.
  const frond=new T.BufferGeometry(),blades=[];
  const spine=u=>[2.58*u,.76*Math.sin(u*Math.PI)-.83*u*u,0];
  for(let j=0;j<28;j++)for(const s of [-1,1]){
    const u=j/28;
    const [a,b]=spine(u),width=.52*Math.sin(Math.PI*(u*.83+.16));
    blades.push(...spine(u),...spine(u+.036),a+.23,b-width*.71,s*width);
  }
  frond.setAttribute('position',new T.Float32BufferAttribute(blades,3));
  frond.computeVertexNormals();
  const palm=material(0x59703b,{side:T.DoubleSide,roughness:.8});
  for(const [x,z,h] of [[-.76,-2.55,5.27],[4.83,9.95,5.84],[-.82,14.07,5.09],[4.91,19,5.25]]){
    branch([x,.03,z],[x-.51,h*.58,z],.29);
    branch([x-.51,h*.58,z],[x-.83,h,z+.18],.25);
    for(let i=0;i<19;i++)stamp(frond,palm,x-.83,h,z+.18,1,1,1,0,i*2.4,(i%6)*.24-.45);
    bounds(x,z,.34,.34);
  }
  return {parts,animate:mooredBoats(scene)};
}

function mooredBoats(scene){
  const boats=[];
  const hull=hullGeometry(7.4,1.65,.56);
  const plank=new T.BoxGeometry();
  const canvas=new T.CylinderGeometry(.78,.78,3.5,22,1,true,0,Math.PI);
  const rib=new T.TorusGeometry(.785,.023,6,24,Math.PI);
  const wood=new T.MeshStandardMaterial({color:0x35271c,roughness:.73,side:T.DoubleSide});
  const rope=new T.MeshStandardMaterial({color:0xbc9966});
  const oar=new T.CylinderGeometry(.021,.024,3.85,9);
  const canvasBump=photoMaps('plaster',{repeatX:3,repeatY:2}).bumpMap;
  for(let i=0;i<5;i++){
    const boat=new T.Group();
    const color=new T.MeshStandardMaterial({color:[0xb24530,0x246f83,0xd0603e,0x34778b,0xaa4630][i],side:T.DoubleSide,bumpMap:canvasBump,bumpScale:.044,roughness:.79});
    function piece(geo,mat,x,y,z){
      const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);boat.add(obj);return obj;
    }
    piece(hull,wood,0,0,0);
    for(let j=-9;j<=9;j++){
      const w=1.47*Math.sqrt(1-(j/10)**2);
      piece(plank,j%4?wood:color,j*.35,-.03,0).scale.set(.336,.044,w);
    }
    const hood=piece(canvas,color,-.46,.02,0);
    const mat=new T.MeshStandardMaterial({color:i%2?0xc8a96a:0x6b807d,roughness:.87});
    piece(plank,mat,-.45,.026,0).scale.set(3.48,.056,1.4);
    for(const dx of [-1.69,.81]){
      piece(plank,color,dx,.114,0).scale.set(.36,.105,1.28);
    }
    hood.rotation.z=Math.PI/2;
    for(let j=0;j<5;j++)piece(rib,rope,-2.21+j*.875,.02,0).rotation.y=Math.PI/2;
    for(const side of [-1,1])piece(plank,color,0,.013,side*.777).scale.set(3.91,.061,.074);
    for(const side of [-1,1]){
      const shaft=piece(oar,rope,1.76,.117,side*.58);
      shaft.rotation.z=Math.PI/2;shaft.rotation.y=side*.18;
      const blade=piece(plank,wood,3.46,.12,side*.27);
      blade.rotation.y=side*.18;blade.scale.set(.59,.055,.189);
    }
    boat.position.set(-13.83-.43*Math.sin(i*4),0,-3+i*2.93);
    scene.add(boat);boats.push(boat);
  }
  return t=>boats.forEach((boat,i)=>{
    boat.position.y=-.155+.038*Math.sin(t*1.36+i);
    boat.rotation.set(.04*Math.sin(t*1.1+i),.28+.083*Math.sin(i*4+t*.27),.019*Math.cos(t+i));
  });
}
