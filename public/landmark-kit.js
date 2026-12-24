import * as T from 'three';
import { branchMaterials,leafCards } from './surface-detail.js';
import { contactShadows, weatherSurfaces } from './city-finish.js';

const cube = new T.BoxGeometry();
const sphere = new T.SphereGeometry(1, 14, 10);
const cylinder = new T.CylinderGeometry(.5, .5, 1, 14);
const cone = new T.CylinderGeometry(.28, .5, 1, 13);
const yAxis = new T.Vector3(0, 1, 0);

export function landmarkKit(style, seed) {
  let state = seed;
  const rng = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const scene = new T.Scene();
  const background = new T.Color(style.sky);
  scene.fog = new T.FogExp2(style.fog,style.density);
  const skyMaterial = new T.ShaderMaterial({
    uniforms: {
      zenith: { value:background },
      horizon: { value:new T.Color(style.fog) },
      dusk: { value:new T.Color(0x896d71) },
    },
    vertexShader: 'varying vec3 s; void main(){s=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `
      uniform vec3 zenith,horizon,dusk;
      varying vec3 s;
      void main(){
        vec3 n=normalize(s);
        float y=max(0.,n.y);
        vec3 rgb=mix(horizon,zenith,pow(clamp(y*1.86,0.,1.),.57));
        float warm=pow(max(0.,dot(n,normalize(vec3(-.75,.08,-.64)))),7.);
        rgb=mix(rgb,dusk,warm*.22*exp(-y*9.));
        vec2 p=n.xz/(.35+y);
        float w=sin(dot(p,vec2(16.,11.))+sin(p.x*5.7))*sin(dot(p,vec2(-2.5,19.)));
        float f=sin(dot(p,vec2(8.,12.))+sin(p.y*7.)*.7)*.28+w*.12;
        rgb+=vec3(.034,.039,.053)*smoothstep(.09,.32,f)*exp(-abs(y-.22)*4.);
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }
    `,
    side:T.BackSide,depthWrite:false,
  });
  const sky=new T.Mesh(new T.SphereGeometry(style.skyRadius ?? 240,24,16),skyMaterial);
  sky.position.z=style.skyZ ?? 0;
  scene.add(sky);
  scene.add(new T.HemisphereLight(style.fill ?? 0xb6c7ed,style.ground ?? 0x53433c,style.ambient ?? 1.4));
  const duskLight = new T.DirectionalLight(style.sun ?? 0xffd5ae, style.intensity ?? 1.1);
  duskLight.position.set(-30,28,23);
  duskLight.target.position.set(0,0,4);
  duskLight.castShadow = style.shadow === true;
  duskLight.shadow.mapSize.set(1024,1024);
  Object.assign(duskLight.shadow.camera,{left:-55,right:55,top:81,bottom:-81,near:1,far:155});
  duskLight.shadow.bias=-.0002;
  duskLight.shadow.normalBias=.08;
  scene.add(duskLight,duskLight.target);

  const batches=new Map();
  const transform=new T.Object3D();
  const solid=[];
  const weather=weatherSurfaces();
  const groundContact=contactShadows();
  const glow=[];
  const animations=[];
  const textures=new Map();
  const haloMaterial = new T.MeshBasicMaterial({
    map: radialTexture(), color:0xf1ac57, opacity:.30, transparent:true,
    depthWrite:false, blending:T.AdditiveBlending,
  });
  const steel = material(0x343739,'metal',{metalness:.4,roughness:.55});
  const plaster = material(0x9b856c,'stone');
  const glass = material(0x1c343c,null,{roughness:.29,metalness:.28});
  const panes = [0x695041,0x8b6940,0xa36536].map(color=>material(color,null,{
    emissive:color,emissiveIntensity:.48,roughness:.38,
  }));
  const warm = new T.MeshBasicMaterial({color:0xffd7a0});
  const leaves=branchMaterials();
  const wood=material(0x514234,'wood');
  const trim=material(0xb4a188,'stone');

  function material(color, kind, options={}) {
    let maps;
    if (kind) {
      maps = textures.get(kind);
      if (!maps) {
        const map=texture(kind,rng);
        const bumpMap=map.clone();
        bumpMap.colorSpace=T.NoColorSpace;
        bumpMap.needsUpdate=true;
        maps={ map,bumpMap,bumpScale: kind==='marble'?.038:.066 };
        textures.set(kind,maps);
      }
    }
    return new T.MeshStandardMaterial({color,roughness:.81,...maps,...options});
  }

  function stamp(geo,mat,x,y,z,sx,sy,sz,rotation=0,tilt=0,quaternion=null) {
    let group=batches.get(geo);
    if(!group){group=new Map();batches.set(geo,group);}
    let matrices=group.get(mat);
    if(!matrices){matrices=[];group.set(mat,matrices);}
    transform.position.set(x,y,z);
    transform.scale.set(sx,sy,sz);
    if(quaternion) transform.quaternion.copy(quaternion);
    else transform.rotation.set(0,rotation,tilt);
    transform.updateMatrix();
    matrices.push(transform.matrix.clone());
  }
  function box(mat,x,y,z,w,h,d,rotation=0,tilt=0) { stamp(cube,mat,x,y,z,w,h,d,rotation,tilt); }
  function round(mat,x,y,z,w,h,taper=false) { stamp(taper?cone:cylinder,mat,x,y,z,w,h,w); }
  function ball(mat,x,y,z,w,h,d,rotation=0,tilt=0) { stamp(sphere,mat,x,y,z,w,h,d,rotation,tilt); }
  function beam(mat,[x,y,z],[xx,yy,zz],width,depth=width) {
    const delta=new T.Vector3(xx-x,yy-y,zz-z);
    const length=delta.length();
    if (length===0) return;
    const q=new T.Quaternion().setFromUnitVectors(yAxis,delta.multiplyScalar(1/length));
    stamp(cube,mat,(x+xx)/2,(y+yy)/2,(z+zz)/2,width,length,depth,0,0,q);
  }
  function add(geo,mat,x,y,z,receiveShadow=true) {
    const obj=new T.Mesh(geo,mat);
    obj.position.set(x,y,z);
    obj.receiveShadow=receiveShadow;
    scene.add(obj);
    return obj;
  }
  function plane(mat,x,z,w,d,y=0,tile=0) {
    let surface=mat;
    if(tile && mat.map) {
      surface=mat.clone();
      surface.map=mat.map.clone();
      surface.map.repeat.set(w/tile,d/tile);
      if(mat.bumpMap){
        surface.bumpMap=mat.bumpMap.clone();
        surface.bumpMap.repeat.copy(surface.map.repeat);
      }
    }
    if(y<.07 && w>=1.7 && d>=1.7 && surface.map)
      weather.add(surface,surface.roughness>.87?.62:.94);
    const obj=add(new T.PlaneGeometry(w,d),surface,x,y,z);
    obj.rotation.x=-Math.PI/2;
    return obj;
  }
  function bounds(x,z,w,d) { solid.push([x-w/2,x+w/2,z-d/2,z+d/2]); }
  function arch(mat,x,y,z,r,w,depth,height=r,side=1) {
    const divisions = Math.max(12,Math.min(24,Math.ceil(r*5)));
    for(let i=0;i<divisions;i++) {
      const a=i*Math.PI/divisions,b=(i+1)*Math.PI/divisions;
      const p=[x+side*Math.cos(a)*r,y+Math.sin(a)*height,z];
      const q=[x+side*Math.cos(b)*r,y+Math.sin(b)*height,z];
      beam(mat,p,q,w,depth);
    }
  }
  function column(mat,x,y,z,w,h) {
    box(mat,x,y+.12,z,w*1.53,.24,w*1.53);
    round(mat,x,y+.31,z,w*1.17,.18);
    round(mat,x,y+h*.51,z,w,h-.48,true);
    round(mat,x,y+h-.25,z,w*1.11,.19);
    box(mat,x,y+h-.11,z,w*1.34,.20,w*1.34);
  }

  function shine(x,y,z,hex=0xffc675,size=.24) { glow.push({x,y,z,color:new T.Color(hex),size,phase:rng()*Math.PI*2}); }
  function poolOfLight(x,z,w,d,y=.04,color=0xf1ac57,opacity=.30) {
    const mat=haloMaterial.clone();
    mat.color.setHex(color);
    mat.opacity=opacity;
    return plane(mat,x,z,w,d,y);
  }
  function lantern(x,z,y=0,{height=3.15,color=0xffc778,ground=true}={}) {
    round(steel,x,y+.25,z,.29,.50);
    round(steel,x,y+height*.45,z,.09,height*.90,true);
    round(steel,x,y+height-.18,z,.27,.16);
    ball(warm,x,y+height,z,.114,.17,.114);
    round(steel,x,y+height+.19,z,.26,.13,true);
    shine(x,y+height,z,color,1.1);
    if(ground) poolOfLight(x,z,4.2,4.2,y+.04,color,.27);
  }
  function lamp(x,y,z,color,strength,distance=16) {
    const light=new T.PointLight(color,strength,distance,1.55);
    light.position.set(x,y,z);
    scene.add(light);
    return light;
  }

  function label(text,x,y,z,w,h,{angle=0, background='#292622', ink='#f6dfb4',family='Georgia',border='#b28f58'}={}) {
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=128;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=background;
    ctx.fillRect(0,0,512,128);
    ctx.lineWidth=4;
    ctx.strokeStyle=border;
    ctx.strokeRect(9,9,494,110);
    ctx.font='bold 49px '+family;
    ctx.fillStyle=ink;
    ctx.textBaseline='middle';
    ctx.textAlign='center';
    ctx.fillText(text,256,67,450);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const sign=add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}),x,y,z,false);
    sign.rotation.y=angle;
    return sign;
  }

  function tree(x,z,scale=1) {
    groundContact.add(x,z,2.65*scale,2.55*scale);
    round(wood,x,scale*1.67,z,.47*scale,3.34*scale,true);
    for(let i=0;i<6;i++) {
      const a=i*2.399+rng()*.35, r=(1+rng()*1.8)*scale;
      const xx=x+Math.cos(a)*r, zz=z+Math.sin(a)*r, y=(3.5+rng()*2.05)*scale;
      beam(wood,[x,1.95*scale,z],[xx,y,zz],.15*scale);
      for(let j=0;j<6;j++){
        const s=(.39+rng()*.57)*scale;
        stamp(leafCards,leaves[(i+j)%leaves.length],xx+(rng()-.5)*1.72*scale,y+rng()*1.2*scale,
          zz+(rng()-.5)*1.65*scale,s*3.36,s*2.43,s*2.95,rng()*6,rng()*.86-.43);
      }
    }
  }
  function hedge(x,z,w,d,h=.87) {
    const count=Math.ceil(Math.max(w,d)/.95);
    for(let i=0;i<count;i++){
      const ratio=(i+.5)/count-.5;
      stamp(leafCards,leaves[i%leaves.length],x+ratio*w,h*.40,z+ratio*d,h*1.81,h*1.45,h*1.75,rng()*6,rng()*.3);
    }
  }
  function bench(x,z,angle=0) {
    const end=Math.abs(Math.cos(angle));
    groundContact.add(x,z,1.04+end*1.40,2.44-end*1.40);
    box(wood,x,.57,z,2.3,.115,.52,angle);
    const dx=Math.sin(angle)*.22,dz=Math.cos(angle)*.22;
    box(wood,x+dx,.96,z+dz,2.3,.28,.10,angle);
    for(const sign of [-1,1]) box(steel,x+sign*Math.cos(angle)*.8,.31,z-sign*Math.sin(angle)*.8,.105,.57,.42,angle);
  }

  function finish(limits) {
    const chunkSpan=style.batchSpan;
    const chunks=new Map();
    for(const [geo,byMaterial] of batches) for(const [mat,matrices] of byMaterial) {
      const subsets=new Map();
      for(const matrix of matrices) {
        const key=chunkSpan ? Math.floor(matrix.elements[14]/chunkSpan) : 0;
        if(!subsets.has(key)) subsets.set(key,[]);
        subsets.get(key).push(matrix);
      }
      for(const [key,list] of subsets) {
        const instances=new T.InstancedMesh(geo,mat,list.length);
        for(const [index,matrix] of list.entries()) instances.setMatrixAt(index,matrix);
        instances.castShadow = duskLight.castShadow && mat.isMeshStandardMaterial && (geo===cube || geo===cylinder || geo===leafCards);
        instances.receiveShadow=duskLight.castShadow && mat.isMeshStandardMaterial;
        if(!chunkSpan) {
          scene.add(instances);
        } else {
          if(!chunks.has(key)){
            const group=new T.Group();
            chunks.set(key,group);
            scene.add(group);
          }
          chunks.get(key).add(instances);
        }
      }
    }

    groundContact.attach(scene);
    if(glow.length) {
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(glow.flatMap(p=>[p.x,p.y,p.z]),3));
      geometry.setAttribute('hue',new T.Float32BufferAttribute(glow.flatMap(p=>[p.color.r,p.color.g,p.color.b]),3));
      geometry.setAttribute('size',new T.Float32BufferAttribute(glow.map(p=>p.size),1));
      geometry.setAttribute('phase',new T.Float32BufferAttribute(glow.map(p=>p.phase),1));
      const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const lightMaterial=new T.ShaderMaterial({
        uniforms: { time:{value:0}, pixels:{value:360} },
        vertexShader: `
          uniform float time,pixels;
          attribute vec3 hue;
          attribute float size,phase;
          varying vec3 color;
          varying float glow;
          void main(){
            vec4 mv=modelViewMatrix*vec4(position,1.);
            color=hue;
            glow=(.78+.12*sin(time*.65+phase)+.08*sin(time*1.09+phase*4.3))*exp(-max(0.,-mv.z-24.)*.009);
            gl_PointSize=clamp(size*pixels/max(1.,-mv.z),2.,106.);
            gl_Position=projectionMatrix*mv;
          }`,
        fragmentShader: `
          varying vec3 color;
          varying float glow;
          void main(){float r=length(2.*gl_PointCoord-1.);
            float alpha=(exp(-r*r*5.2)*.30+exp(-r*r*82.)*.95)*(1.-smoothstep(.78,1.,r));
            gl_FragColor=vec4(color,alpha*glow);
            #include <colorspace_fragment>
          }`,
        transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      });
      const bulbs=new T.Points(geometry,lightMaterial);
      const renderSize=new T.Vector2();
      bulbs.onBeforeRender=renderer=>{
        const height=renderer.getDrawingBufferSize(renderSize).y;
        lightMaterial.uniforms.pixels.value=height*.86;
      };
      scene.add(bulbs);
      if (!reduceMotion) animations.push(time=>{lightMaterial.uniforms.time.value=time;});
    }
    return {
      scene,solid,limits,weather,
      animate(time){for(const fn of animations) fn(time);},
      updateVisibility(z) {
        for(const [key,group] of chunks)
          group.visible=Math.abs(z-(key+.5)*chunkSpan)<style.batchRange+chunkSpan*.5;
      },
    };
  }

  return {scene,rng,material,stamp,box,round,ball,beam,add,plane,bounds,arch,column,shine,poolOfLight,
    lantern,lamp,label,tree,hedge,bench,animations,finish,weatherSurface:weather.add,steel,plaster,glass,panes,wood,trim,warm};
}

function texture(kind,rng) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d');
  const img=ctx.createImageData(192,192);
  for(let y=0;y<192;y++) for(let x=0;x<192;x++) {
    const n=(x+y*192)*4;
    const noise=rng()-.5;
    const lumps=Math.sin(x*.11 + Math.sin(y*.045)*2)*Math.cos(y*.06)*17;
    const weather=Math.sin(x*.031-y*.115+Math.sin(y*.067)*4)*Math.cos(y*.043+x*.036);
    const grain=kind==='wood' ? Math.sin(y*.83+Math.sin(x*.057)*2)*18 : 0;
    const vein=kind==='marble' ? Math.pow(Math.abs(Math.sin(x*.079-y*.104+2.3*weather)),14)*38 : 0;
    const joint=kind==='brick' && (y%22<2 || (x+Math.floor(y/22)*22)%44<2);
    const base=kind==='marble'?228:206;
    const gray=joint?139:T.MathUtils.clamp(base+lumps*.63+weather*17+grain-vein+noise*31,0,255);
    img.data[n]=gray;
    img.data[n+1]=gray*(kind==='wood'?.94:1);
    img.data[n+2]=gray*(kind==='wood'||kind==='plants'?.90:1);
    img.data[n+3]=255;
  }
  ctx.putImageData(img,0,0);
  const tex=new T.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.colorSpace=T.SRGBColorSpace;
  tex.anisotropy=4;
  return tex;
}

function radialTexture() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#ffefc8');
  gradient.addColorStop(.25,'#fff1b989');
  gradient.addColorStop(.64,'#ffe8b328');
  gradient.addColorStop(1,'#ffe7b000');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,64,64);
  return new T.CanvasTexture(canvas);
}
