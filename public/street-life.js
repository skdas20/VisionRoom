import * as T from 'three';
import { storm } from './atmosphere.js';

// Painted rice-paste motifs. The tiny variations keep successive petals distinct.
let ricePaste;
export function alpana(scene,x,y,z,width){
  if(!ricePaste){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=768;
    const c=canvas.getContext('2d');
    c.translate(384,384);
    c.strokeStyle=c.fillStyle='#fff1cc';
    c.lineCap='round';
    function circle(radius,weight){
      c.lineWidth=weight;
      c.beginPath();c.arc(0,0,radius,0,2*Math.PI);c.stroke();
    }
    for(const r of [23,112,125,246,258,319,326])circle(r, r===246?8:4);
    for(const [n,start,length,half] of [[12,26,81,17],[20,131,109,25],[40,265,47,12]]){
      for(let i=0;i<n;i++){
        c.rotate(2*Math.PI/n);
        const tip=start+length+3*Math.sin(4*i);
        c.beginPath();c.moveTo(start,0);
        for(const s of [1,-1]){
          const a=s===1?start:tip,b=s===1?tip:start;
          c.bezierCurveTo(a,s*half,(a+b)/2,s*half*1.45,b,0);
        }
        c.lineWidth=3.6+Math.sin(i);c.stroke();
        c.beginPath();c.ellipse(start+length*.38,0,length*.24,half*.26,0,0,Math.PI*2);c.fill();
      }
    }
    for(let i=0;i<80;i++){
      c.rotate(Math.PI/40);
      c.beginPath();c.arc(342,0,i%2?4:8,0,Math.PI*2);c.fill();
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    ricePaste=new T.MeshStandardMaterial({map,transparent:true,opacity:.81,depthWrite:false,roughness:1});
  }
  const motif=new T.Mesh(new T.PlaneGeometry(width,width),ricePaste);
  motif.rotation.x=-Math.PI/2;
  motif.position.set(x,y,z);
  motif.receiveShadow=true;
  scene.add(motif);
}

// One cloth mesh per length of fabric, fixed along the folded top seam.
function dryingCloth(k,x,y,z,w,h,color){
  const geo=new T.PlaneGeometry(w,h,20,10);
  const pos=geo.attributes.position;
  const cloth=k.add(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.9}),x,y-h/2,z);
  cloth.rotation.y=Math.PI/2;
  k.animations.push(t=>{
    for(let i=0;i<pos.count;i++){
      const u=geo.attributes.uv.getX(i),v=1-geo.attributes.uv.getY(i);
      const billow=Math.sin(t*1.8+u*3+z)*(.12+.12*storm.value);
      pos.setZ(i,.042*Math.sin(u*27)+v*v*(billow+.047*Math.sin(t*3+u*9)));
    }
    pos.needsUpdate=true;
    geo.computeVertexNormals();
  });
}

export function potteryLane(k){
  const {box,beam,round,ball,steel,wood,material,bounds}=k;
  const clay=material(0xbb744c,'stone'),slip=material(0xd19c6a,'stone');
  const black=material(0x39261f,'wood'),bamboo=material(0xb18c53,'wood');
  const pot=new T.LatheGeometry([[.09,0],[.13,.04],[.175,.15],[.17,.2],[.112,.265],[.11,.29],[.135,.305],[.134,.32],[.105,.32],[.092,.27],[.14,.19],[.09,.025]].map(p=>new T.Vector2(...p)),18);
  for(const side of [-1,1]){
    for(const z of [23,12,3,-9,-20]){
      const x=side*3.05;
      for(const dz of [-1.04,1.04])for(const dx of [-.31,.31])box(wood,x+dx,.40,z+dz,.075,.8,.085);
      for(let j=0;j<5;j++)box(wood,x+(j-2)*.18,.81,z,.172,.082,2.33);
      bounds(x,z,.91,2.32);
      k.shadow(x,z,1.92,3.56,.036);
      for(let j=0;j<10;j++){
        const s=.72+.47*Math.abs(Math.sin(j*34+z));
        k.stamp(pot,j%3?clay:slip,x+(j%2-.5)*.42,.852,z- .93+Math.floor(j/2)*.45,s,s,s);
      }
      for(let i=0;i<7;i++){
        const a=i*2.4;
        beam(bamboo,[x+.14*Math.cos(a),.03,z+1.56+.14*Math.sin(a)],
          [side*3.86,2.4+.62*Math.sin(a),z+1.56+.27*Math.sin(a)],.043);
      }
      for(const h of [.41,1.56])round(black,x+side*h*.32,h,z+1.56,.39,.045);
      for(const dz of [-1.5,1.5])beam(steel,[side*4,5.31,z+dz],[x,5.31,z+dz],.047);
      beam(steel,[x,5.31,z-1.5],[x,5.31,z+1.5],.019);
      dryingCloth(k,x,5.31,z-.54,1.19,1.54,z%2?0x984136:0x34666f);
      dryingCloth(k,x,5.31,z+.6,.78,1.12,0xc3a782);
    }
    // Bundled service lines between brackets along the lane.
    for(let j=0;j<3;j++)for(let i=0;i<72;i++){
      const at=n=>[side*(3.14+j*.074),4.08+j*.11-.43*Math.sin((n%12)*Math.PI/12),29-n*.79];
      beam(black,at(i),at(i+1),.021);
    }
  }
  // A kick wheel at the workshop entrance. Spin decays after each tap.
  const wheel=new T.Group();
  wheel.position.set(-2.42,.52,17.25);
  k.scene.add(wheel);
  round(wood,-2.42,.26,17.25,.32,.52);
  const disk=new T.Mesh(new T.CylinderGeometry(.59,.56,.12,48),wood);
  const vessel=new T.Mesh(pot,clay);
  vessel.position.y=.06;vessel.scale.setScalar(1.9);
  wheel.add(disk,vessel);
  const mark=new T.Mesh(new T.BoxGeometry(.17,.009,.034),slip);
  mark.position.set(.45,.063,0);wheel.add(mark);
  bounds(-2.42,17.25,1.18,1.18);
  k.shadow(-2.42,17.25,1.82,1.82,.035);
  let speed=0,last=0;
  for(const item of [disk,vessel])item.userData={part:'pottery',title:'Spin the potter’s wheel',activate(){
    speed=10;
    return 'The clay turns on the wheel and slowly comes to rest.';
  }};
  k.animations.push(t=>{
    const dt=Math.min(.1,t-last);last=t;
    wheel.rotation.y+=speed*dt;speed*=Math.exp(-dt*.56);
  });
  return [disk,vessel];
}

export function festiveWalk(k){
  const saffron=k.material(0xe98923,'plants');
  const red=k.material(0x9e3023,'plants');
  const leaves=k.material(0x41622f,'plants');
  const stem=k.material(0x936938,'wood');
  for(let row=0;row<6;row++){
    const z=23-row*7.45;
    alpana(k.scene,0,.042,z,3.45);
    for(const s of [-1,1]){
      const x=3.54*s;
      k.round(stem,x,2.51,z,.118,5);
      k.round(red,x,.33,z,.48,.64,true);
      k.round(saffron,x,.61,z,.45,.072);
      k.bounds(x,z,.39,.39);
      k.shadow(x,z,1.26,1.24,.04);
      for(let j=0;j<19;j++){
        const a=j*2.4;
        k.ball(j%4?saffron:red,x+.16*Math.cos(a),.75+.066*Math.sin(a*4),z+.16*Math.sin(a),.092,.097,.091);
      }
      for(let j=0;j<9;j++)k.ball(leaves,x+.22*Math.cos(j*2.4),1,z+.22*Math.sin(j*2.4),.072,.36,.074,0,.51*Math.cos(j*2.4));
      k.shine(x,1.28,z,0xffad47,.85);
      k.poolOfLight(x,z,2.9,2.9,.051,0xff982b,.46);
    }
    for(let j=0;j<=88;j++){
      const u=j/88;
      const x=(u-.5)*7.08,y=4.89-.71*Math.abs(Math.sin(3*Math.PI*u));
      k.ball(j%11<3?red:saffron,x,y,z,.059,.067,.06);
      if(j%4===0)k.ball(leaves,x,y-.14,z,.055,.134,.032,0,.2);
      if(j%11===0)k.shine(x,y-.24,z,0xff9631,.63);
    }
  }
}

export function market(k){
  const {box,round,ball,label,steel,wood,trim,shine,poolOfLight,bounds}=k;
  const awning=k.material(0x922834,'wood'),fir=k.material(0x225243,'plants');
  const paper=k.material(0xe1bf90,'stone');
  const cake=k.material(0x87492f,'stone');
  for(let i=0;i<6;i++){
    const side=i%2?1:-1,x=side*5.74,z=27-i*13;
    const paint=i%3?awning:fir;
    bounds(x,z,1.42,3.35);
    k.shadow(x,z,3.35,5,.035);
    for(const dx of [-.65,.65])for(const dz of [-1.56,1.56])box(wood,x+dx,1.28,z+dz,.083,2.56,.083);
    box(paint,x,.55,z,1.35,1.05,3.17);
    box(wood,x,1.08,z,1.49,.11,3.36);
    for(let j=-7;j<=7;j++){
      box(j%2?trim:paint,x,2.44,z+j*.23,1.92,.09,.233,0,side*.19);
      box(j%2?trim:paint,x-side*.93,2.16,z+j*.23,.05,.23,.23);
      shine(x-side*.93,2.01,z+j*.23,0xffbe63,.38);
      if(j%2===0){
        round(paper,x-side*.4,1.21,z+j*.19,.11,.175,true);
        ball(cake,x+.09,1.21,z+j*.19,.19,.114,.155);
      }
    }
    label(i%2?'PLUM CAKE':'HOT TEA',x-side*.71,.64,z,2.18,.46,{angle:-side*Math.PI/2,background:'#4b3025'});
    label(i%2?'CAKES':'TEA',x,1.8,z+1.62,1.22,.37);
    for(let j=0;j<15;j++)ball(fir,x+(j-7)*.09,2.24-.13*Math.sin(j*.22),z+1.65,.091,.11,.093);
    poolOfLight(x-side*.95,z,3.8,5,.055,0xffb050,.52);
    if(i<2)k.lamp(x-side*.62,1.95,z,0xffc88e,6,5);
  }
}

export function flowerBorders(k){
  const stem=k.material(0x405337,'plants');
  const petals=[0xf5bb47,0xb54f37,0xffeee0].map(c=>k.material(c,null));
  for(const side of [-1,1]){
    for(let i=0;i<380;i++){
      const z=27+i*.08;
      const x=side*(22.95+.59*Math.sin(i*7.18));
      const h=.25+.18*Math.sin(i*.61)**2;
      k.ball(stem,x,h*.51,z,.17,h*.61,.16);
      k.ball(petals[Math.floor(i/22)%3],x,h,z,.07,.061,.072);
    }
    for(let i=0;i<26;i++){
      const x=side*(16.02-.61*Math.sin(i*3.8)**2),z=30+i*.98;
      k.round(stem,x,.056,z,.38,.019);
      if(i%3===0)for(let j=0;j<7;j++){
        const a=j*Math.PI*2/7;
        k.ball(petals[2],x+.054*Math.cos(a),.128,z+.054*Math.sin(a),.033,.075,.031,0,.47*Math.cos(a));
      }
    }
  }
}
