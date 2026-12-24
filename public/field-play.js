import * as T from 'three';

// The playing strip sits east of the footpath. Keep the same outline when
// scattering the grass so that blades never poke through the clay.
const x=125, near=51, far=near-20.12;
export function onPitch(px,pz){
  return Math.abs(px-x)<1.57 && pz>=far-1.4 && pz<=near+1.4;
}

export function cricket({scene,ground,box,cylinder,material,mesh,soil,iron,contact}){
  const chalk=material(0xeee1bc,{roughness:.93});
  const leather=material(0xb22217,{roughness:.42});
  const willow=material(0xd5ac70,{roughness:.72});
  const base=.052;
  ground(soil,x,(near+far)/2,3.14,near-far+2.8,base);
  const bails=[];
  for(const z of [near,far]){
    const sign=z===near?-1:1;
    box(chalk,x,base+.006,z,2.64,.009,.041);
    box(chalk,x,base+.006,z+sign*1.22,3.1,.009,.043);
    for(const dx of [-1.32,1.32])box(chalk,x+dx,base+.006,z,.04,.009,2.45);
    for(const dx of [-.103,0,.103]){
      cylinder(willow,x+dx,base+.355,z,.039,.71);
      for(const y of [.49,.55])cylinder(leather,x+dx,base+y,z,.041,.036);
    }
    for(const dx of [-.052,.052]){
      const bail=mesh(new T.CylinderGeometry(.014,.014,.105,8),willow,x+dx,base+.722,z);
      bail.rotation.z=Math.PI/2;
      if(z===far)bails.push(bail);
    }
    contact.add(x,z,.65,.24,base+.01);
  }
  const ball=mesh(new T.SphereGeometry(.052,20,14),leather,x+.4,base+.052,near);
  const seam=new T.Mesh(new T.TorusGeometry(.052,.002,5,24),chalk);
  ball.add(seam);
  const shadow=mesh(new T.CircleGeometry(.081,12),new T.MeshBasicMaterial({color:0x211713,transparent:true,opacity:.47}),x+.4,base+.012,near);
  shadow.rotation.x=-Math.PI/2;
  // A grounded bat and leather wrap beside the bowler's wicket.
  box(willow,x+.83,base+.036,near+.37,.12,.059,.63,.14);
  box(iron,x+.76,base+.036,near-.085,.041,.041,.32,.14);
  const target=mesh(new T.BoxGeometry(2.82,.93,1.85),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),x,base+.45,near);
  let age=-1;
  target.userData={part:'cricket',title:'Bowl at the far wicket',activate(){
    if(age>=0)return 'Ball in play.';
    age=0;
    return 'Watch the bounce at the far crease.';
  }};
  function animate(dt){
    if(age<0)return;
    age+=dt;
    // At 14 m/s, the ball lands short and rebounds before striking the stumps.
    const t=Math.min(age,1.44),bounce=1.14;
    const h=t<bounce?1.65+4.14*t-4.905*t*t:.052+3.58*(t-bounce)-4.905*(t-bounce)**2;
    ball.position.set(x+.4*(1-t/1.44),base+Math.max(.052,h),near-(near-far)*t/1.44);
    ball.rotation.x=-t*29;
    const hit=Math.max(0,age-1.44);
    if(hit>0){
      ball.position.y=base+Math.max(.052,h-1.4*hit-4.905*hit*hit);
      ball.position.z-=Math.min(1.05,hit*3);
      for(const [i,bail] of bails.entries()){
        const f=Math.min(hit,.69);
        bail.position.set(x+(i?1:-1)*(.052+f*.67),base+Math.max(.014,.722+2.2*f-4.905*f*f),far-f*1.1);
        bail.rotation.z=Math.PI/2+f*(i?12:-9);
      }
    }
    if(age>3.3){
      ball.position.set(x+.4,base+.052,near);
      bails.forEach((b,i)=>{b.position.set(x+(i?.052:-.052),base+.722,far);b.rotation.z=Math.PI/2;});
      age=-1;
    }
    shadow.position.x=ball.position.x;
    shadow.position.z=ball.position.z;
    shadow.material.opacity=.5/(1+ball.position.y*2);
  }
  return {target,animate};
}

// Pool the lamps so repeated taps never grow the scene graph.
export function riverLamps(scene,glowMat){
  const bowl=new T.LatheGeometry([[0,0],[.09,.01],[.14,.075],[.126,.087],[.09,.053],[0,.045]].map(p=>new T.Vector2(...p)),20);
  const clay=new T.MeshStandardMaterial({color:0xb45c33,side:T.DoubleSide});
  const wick=new T.SphereGeometry(1,10,8);
  const fire=new T.MeshBasicMaterial({color:0xffda73,toneMapped:false});
  const lamps=[];
  let next=0;
  function launch(x,z){
    let lamp=lamps[next];
    if(!lamp){
      const body=new T.Mesh(bowl,clay),flame=new T.Mesh(wick,fire);
      flame.position.y=.145;
      const halo=new T.Sprite(glowMat);
      halo.position.y=.16;
      halo.scale.set(1.32,1.32,1);
      const glint=new T.Mesh(new T.PlaneGeometry(.21,1.23),new T.MeshBasicMaterial({
        map:glowMat.map,color:0xffa848,transparent:true,depthWrite:false,blending:T.AdditiveBlending
      }));
      glint.rotation.x=-Math.PI/2;
      body.add(flame,halo,glint);
      scene.add(body);
      lamp={body,flame,glint};
      lamps.push(lamp);
    }
    Object.assign(lamp,{x,z,age:0});
    lamp.body.visible=true;
    next=(next+1)%12;
  }
  function animate(t,dt){
    for(const [i,l] of lamps.entries()){
      if(!l.body.visible)continue;
      l.age+=dt;
      const phase=t*2+i*3.1;
      l.body.position.set(l.x-l.age*.105,-.399+.012*Math.sin(phase),l.z+l.age*.27);
      l.glint.position.set(.32,.044,.19);
      l.glint.rotation.z=-1.04;
      l.glint.material.opacity=.59+.21*Math.sin(phase*4);
      l.body.rotation.z=.045*Math.sin(phase);
      l.flame.scale.set(.033,.078+.014*Math.sin(7*phase),.033);
      l.body.scale.setScalar(Math.min(1,Math.max(0,(36-l.age)/3)));
      if(l.age>=36)l.body.visible=false;
    }
  }
  return {launch,animate};
}
