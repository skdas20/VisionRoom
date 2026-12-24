import * as T from 'three';
import { leafCards, photoMaps, textureAsset } from './surface-detail.js';

export function addRainGarden(scene, { x, z, lampX, lampZ, lookX, lookZ, seed, groundY=.05, registerLight }) {
  const group=new T.Group();
  group.position.set(x,groundY,z);
  scene.add(group);
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const bark=new T.MeshStandardMaterial({color:0x766455,vertexColors:true,roughness:.91,...photoMaps('oxide',{repeatX:1.8,repeatY:3.7,bump:.14})});
  const leaves=new T.MeshStandardMaterial({color:0x8fa480,map:textureAsset('banyan'),
    alphaTest:.43,side:T.DoubleSide,roughness:.83});
  function shape(geometry, material, at, parent=group) {
    const mesh=new T.Mesh(geometry,material);
    mesh.position.fromArray(at);
    mesh.receiveShadow=true;
    parent.add(mesh);
    return mesh;
  }

  function limb(points, widths, sides=8) {
    const curve=new T.CatmullRomCurve3(points);
    const rings=points.length*4;
    const frames=curve.computeFrenetFrames(rings,false);
    const positions=[],uv=[],indices=[],shades=[];
    for(let i=0;i<=rings;i++){
      const p=curve.getPointAt(i/rings);
      const n=frames.normals[i],b=frames.binormals[i];
      const j=i/rings*(widths.length-1);
      const radius=T.MathUtils.lerp(widths[Math.floor(j)],widths[Math.ceil(j)],j%1);
      for(let side=0;side<=sides;side++){
        const angle=side/sides*Math.PI*2;
        const ridges=1+.10*Math.sin(angle*3+i*.24)+.065*Math.cos(angle*5);
        const vertex=p.clone().addScaledVector(n,Math.cos(angle)*radius*ridges).addScaledVector(b,Math.sin(angle)*radius*ridges);
        positions.push(...vertex.toArray());
        uv.push(side/sides,i/rings);
        const gray=.72+.17*Math.sin(angle*3+i*.24)+.09*Math.cos(angle*5-i*.13);
        shades.push(gray,gray*.97,gray*.92);
        if(i && side){
          const end=i*(sides+1)+side, start=end-sides-1;
          indices.push(start-1,start,end-1,start,end,end-1);
        }
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setAttribute('color',new T.Float32BufferAttribute(shades,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return shape(geometry,bark,[0,0,0]);
  }
  const p=(x,y,z)=>new T.Vector3(x,y,z);
  const trunk=limb([p(0,-.14,0),p(.14,1.12,-.08),p(-.15,2.86,.06),p(.27,4.75,-.13),p(.84,6.34,-.39)],
    [.63,.47,.37,.24,.052],15);
  trunk.userData={part:'rain-tree',title:'Stand under the banyan'};
  for(let i=0;i<7;i++){
    const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a);
    limb([p(dx*.25,.69,dz*.25),p(dx*.74,.18,dz*.74),p(dx*(1.12+rng()*.52),.027,dz*1.32)], [.18,.12,.024]);
  }

  const foliage=new T.InstancedMesh(leafCards,leaves,7*5*9+26);
  foliage.receiveShadow=true;
  group.add(foliage);
  const transform=new T.Object3D();
  let index=0;
  for(let i=0;i<7;i++){
    const a=i*2.399+rng()*.32, dx=Math.cos(a),dz=Math.sin(a);
    const fork=p(dx*.87,3.52+i*.19,dz*.87);
    const elbow=p(dx*2.32,4.42+i*.23,dz*2.06);
    const end=p(dx*(3.35+rng()*.8),4.81+i*.22,dz*3.33);
    limb([p(-.04,2.33+i*.255,0),fork,elbow,end],[.27,.22,.132,.017]);
    for(let j=0;j<5;j++){
      const root=elbow.clone().lerp(end,j*.195);
      const side=(j%2?1:-1)*(.52+rng()*.76);
      const tip=root.clone().add(p(dx*.36-dz*side,.59+rng()*.63,dz*.36+dx*side));
      limb([root,root.clone().lerp(tip,.51).add(p(0,.26,0)),tip],[.072,.041,.009],5);
      for(let k=0;k<9;k++){
        const angle=rng()*Math.PI*2, spread=.19+rng()*.97;
        transform.position.set(tip.x+Math.cos(angle)*spread,tip.y+rng()*.61-.39,tip.z+Math.sin(angle)*spread);
        transform.rotation.set((rng()-.5)*1.6,angle,(rng()-.5)*1.3);
        const scale=.66+rng()*.72;
        transform.scale.set(scale,scale*.81,scale);
        transform.updateMatrix();
        foliage.setMatrixAt(index,transform.matrix);
        foliage.setColorAt(index++,new T.Color().setHSL(.23+rng()*.068,.12+rng()*.17,.46+rng()*.34));
      }
    }
    if(i%2===0){
      const root=elbow.clone().lerp(end,.49);
      const length=.78+rng()*1.15;
      limb([root,root.clone().add(p(.07,-length*.52,.035)),root.clone().add(p(.025,-length,.11))],[.037,.023,.009],5);
    }
  }
  const towardView=(d,h,side)=>p(lookX*d-lookZ*side,h,lookZ*d+lookX*side);
  const lowBough=towardView(4.4,3.35,-.94);
  limb([p(.03,2.85,.02),towardView(1.46,3.68,-.26),towardView(3.22,3.84,-.91),lowBough], [.245,.151,.093,.026]);
  for(let i=0;i<26;i++){
    const scale=.89+rng()*.71;
    transform.position.copy(lowBough).add(towardView((rng()-.5)*2.12,(rng()-.39)*.96,(rng()-.5)*2.25));
    transform.rotation.set((rng()-.5)*1.24,rng()*6.28,(rng()-.5)*1.07);
    transform.scale.set(scale,scale*.64,scale);
    transform.updateMatrix();
    foliage.setMatrixAt(index,transform.matrix);
    foliage.setColorAt(index++,new T.Color().setHSL(.23+rng()*.068,.12+rng()*.17,.52+rng()*.27));
  }

  const metal=new T.MeshStandardMaterial({color:0x73634a,metalness:.7,roughness:.47});
  const gilded=new T.MeshStandardMaterial({color:0xad8047,metalness:.66,roughness:.39});
  const slats=new T.MeshStandardMaterial({color:0x705338,roughness:.69,...photoMaps('oxide',{bump:.036})});
  const bench=new T.Group();
  bench.position.set(lookX*1.18,0,lookZ*1.18);
  bench.rotation.y=Math.atan2(lookX,lookZ);
  group.add(bench);
  for(let i=0;i<5;i++){
    const board=shape(new T.BoxGeometry(1.91,.063,.096),slats,[0,.49,i*.10-.18],bench);
    board.userData={part:'rain-bench',title:'Sit and watch the rain'};
    shape(new T.BoxGeometry(1.91,.102,.052),slats,[0,.69+i*.103,-.24],bench).userData=board.userData;
  }
  for(const sign of [-1,1]){
    for(const depth of [-.18,.18]) shape(new T.CylinderGeometry(.045,.058,.47,9),metal,[sign*.72,.24,depth],bench);
    shape(new T.BoxGeometry(.068,.75,.063),metal,[sign*.77,.71,-.245],bench);
    shape(new T.BoxGeometry(.052,.06,.44),gilded,[sign*.93,.73,-.01],bench);
  }
  const lamp=new T.Group();
  lamp.position.set(lampX-x,0,lampZ-z);
  group.add(lamp);
  function turn(material,y,lower,upper,height,sides=18){
    return shape(new T.CylinderGeometry(upper,lower,height,sides),material,[0,y,0],lamp);
  }
  turn(metal,.13,.29,.23,.26);
  turn(metal,.45,.16,.105,.47);
  turn(metal,1.95,.073,.042,2.64);
  for(const y of [.19,.58,.69,2.52,3.16,3.32]) turn(gilded,y,.088,.088,.052);
  turn(metal,3.38,.11,.23,.20,6);
  turn(gilded,3.49,.229,.221,.055,6);
  turn(metal,3.95,.278,.12,.23,6);
  turn(gilded,4.12,.12,.023,.15,12);
  const glass=new T.MeshStandardMaterial({color:0xe7bb76,transparent:true,opacity:.34,depthWrite:false,
    emissive:0xc17a35,emissiveIntensity:.72,roughness:.22});
  turn(glass,3.68,.185,.247,.36,6);
  for(let i=0;i<6;i++){
    const angle=i/6*Math.PI*2;
    const bar=shape(new T.CylinderGeometry(.013,.015,.39,7),gilded,
      [Math.sin(angle)*.218,3.68,Math.cos(angle)*.218],lamp);
    bar.quaternion.setFromUnitVectors(p(0,1,0),p(Math.sin(angle)*.15,1,Math.cos(angle)*.15).normalize());
  }
  turn(new T.MeshBasicMaterial({color:0xffdf9a,toneMapped:false}),3.67,.064,.053,.18,12);
  const glowCanvas=document.createElement('canvas');
  glowCanvas.width=glowCanvas.height=64;
  const ctx=glowCanvas.getContext('2d');
  const halo=ctx.createRadialGradient(32,32,1,32,32,32);
  halo.addColorStop(0,'rgba(255,241,214,.77)');
  halo.addColorStop(.28,'rgba(255,194,112,.34)');
  halo.addColorStop(1,'rgba(255,163,84,0)');
  ctx.fillStyle=halo;
  ctx.fillRect(0,0,64,64);
  const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(glowCanvas),opacity:.52,depthWrite:false,blending:T.AdditiveBlending}));
  glow.position.set(0,3.71,0);
  glow.scale.set(1.17,1.17,1);
  lamp.add(glow);
  const lightY=groundY+3.68;
  if(registerLight) registerLight(lampX,lightY,lampZ,53,0xffc078);
  else {
    const light=new T.PointLight(0xffc078,47,14,1.6);
    light.position.set(lampX,lightY,lampZ);
    scene.add(light);
  }
  group.updateMatrixWorld(true);
  const position=(distance,y)=>[x+lookX*distance,groundY+y,z+lookZ*distance,lookX,lookZ,.10];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  return {
    parts:[trunk,...bench.children.filter(piece=>piece.userData.part)],
    sit:position(1.28,1.10),
    stand:position(1.84,1.67),
    groundY,
    canopy:new T.Vector4(x,groundY+4.35,z,3.95),
    lantern:new T.Vector3(lampX,lightY,lampZ),
    covers(px,py,pz){ return Math.hypot(px-x,pz-z)<3.67 && py<groundY+4.08; },
    animate(t,wetness) {
      if(!reduced) {
        foliage.rotation.x=Math.sin(t*.78)*(.006+wetness*.012);
        foliage.rotation.z=Math.sin(t*1.13+.5)*(.008+wetness*.014);
      }
      leaves.roughness=.83-wetness*.35;
      bark.roughness=.91-wetness*.39;
      slats.roughness=.69-wetness*.20;
      glow.material.opacity=.48+wetness*.20;
    },
  };
}
