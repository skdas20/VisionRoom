import * as T from 'three';

export function makeM4Materials() {
  const texture=(width,height,paint)=>{
    const canvas=document.createElement('canvas');
    canvas.width=width;
    canvas.height=height;
    paint(canvas.getContext('2d'));
    const map=new T.CanvasTexture(canvas);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.anisotropy=4;
    return map;
  };
  let state=83041;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const leather=texture(128,128,ctx=>{
    ctx.fillStyle='#a5a5a5';
    ctx.fillRect(0,0,128,128);
    for(let i=0;i<8300;i++){
      const tone=145+Math.round(random()*51);
      ctx.fillStyle='rgb('+tone+','+tone+','+tone+')';
      ctx.fillRect(random()*128,random()*128,.4+random()*1.5,.4+random()*1.15);
    }
  });
  const perforated=texture(128,128,ctx=>{
    ctx.drawImage(leather.image,0,0);
    for(let y=8;y<128;y+=12) for(let x=6;x<128;x+=11){
      const xx=x+((y-8)/12%2)*5.5;
      ctx.fillStyle='#535353';
      ctx.beginPath();
      ctx.ellipse(xx,y,1.45,1.14,.14,0,Math.PI*2);
      ctx.fill();
    }
  });
  const weave=texture(128,128,ctx=>{
    ctx.fillStyle='#25282b';ctx.fillRect(0,0,128,128);
    for(let y=0;y<16;y++) for(let x=0;x<16;x++){
      const horizontal=(x+y)%4<2;
      const x0=x*8,y0=y*8;
      const g=horizontal?ctx.createLinearGradient(x0,y0,x0,y0+8):ctx.createLinearGradient(x0,y0,x0+8,y0);
      g.addColorStop(0,'#222528');g.addColorStop(.28,'#555b61');g.addColorStop(.57,'#41454c');g.addColorStop(1,'#242629');
      ctx.fillStyle=g;
      ctx.fillRect(x0+.23,y0+.23,7.54,7.54);
    }
  });
  weave.colorSpace=T.SRGBColorSpace;
  weave.repeat.set(7,4.5);
  const stitch=new T.MeshStandardMaterial({color:0x913e45,roughness:.94});
  return {
    dash:new T.MeshStandardMaterial({color:0x343036,bumpMap:leather,bumpScale:.018,roughness:.80}),
    carbon:new T.MeshPhysicalMaterial({color:0x7d7d84,map:weave,metalness:.39,roughness:.32,clearcoat:.80,clearcoatRoughness:.25}),
    oxblood:new T.MeshStandardMaterial({color:0x642825,roughness:.67,bumpMap:leather,bumpScale:.020}),
    redPerforated:new T.MeshStandardMaterial({color:0x542225,roughness:.84,bumpMap:perforated,bumpScale:.034}),
    stitch,
  };
}

export function curvedPanel(x,y,z,w,h,depth) {
  const pos=[],uv=[],idx=[];
  const n=32;
  for(let i=0;i<=n;i++){
    const u=i/n, curve=Math.pow((u-.80)*1.24,2);
    for(const v of [0,1]){
      pos.push(x+(u-.5)*w,y+(v-.5)*h,z+depth*curve-(v-.5)*.031);
      uv.push(u,v);
    }
    if(i>0) idx.push(i*2-2,i*2,i*2-1,i*2,i*2+1,i*2-1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(idx);
  geometry.computeVertexNormals();
  return geometry;
}

export function badgeMaterial(text,color='#e0e3e4',background='rgba(0,0,0,0)') {
  const canvas=document.createElement('canvas');
  canvas.width=112;canvas.height=48;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=background;ctx.fillRect(0,0,112,48);
  ctx.fillStyle=color;ctx.font='bold 33px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,56,25);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
}

export function beveledTrim(points, thickness, radius=.014) {
  const shape=new T.Shape();
  for(const [i,[x,y]] of points.entries()) {
    if(i===0) shape.moveTo(x,y);
    else shape.lineTo(x,y);
  }
  shape.closePath();
  const geometry=new T.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:radius>0,
    bevelThickness:radius*.76,bevelSize:radius,bevelSegments:3,curveSegments:12,steps:1});
  geometry.computeVertexNormals();
  return geometry;
}

export function consoleSurface(rows) {
  const positions=[],uv=[],indices=[];
  for(const [i,[z,y,x,width]] of rows.entries()){
    positions.push(x-width/2,y,z,x+width/2,y,z);
    const v=i/(rows.length-1);
    uv.push(0,v,1,v);
    if(i>0) indices.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1);
  }
  const surface=new T.BufferGeometry();
  surface.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  surface.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  surface.setIndex(indices);
  surface.computeVertexNormals();
  return surface;
}
