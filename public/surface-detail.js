import { wind } from './atmosphere.js';
import * as T from 'three';

const textures = new Map();
const manager=new T.LoadingManager();
const loader = new T.TextureLoader(manager);

export function onSurfaceReady(callback) {
  manager.onLoad=callback;
}

export function textureAsset(name) {
  if (!textures.has(name)) {
    const texture=loader.load('/art/materials/'+name+'.webp');
    texture.colorSpace=T.SRGBColorSpace;
    texture.anisotropy=4;
    textures.set(name,texture);
  }
  return textures.get(name);
}

export function photoMaps(name, { repeatX=1, repeatY=1, bump=.06 } = {}) {
  const map=textureAsset(name).clone();
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  map.repeat.set(repeatX,repeatY);
  map.needsUpdate=true;
  const bumpMap=map.clone();
  bumpMap.colorSpace=T.NoColorSpace;
  bumpMap.needsUpdate=true;
  return {map,bumpMap,bumpScale:bump};
}

function foliageCards() {
  const positions=[], normals=[], uv=[], index=[];
  for(const angle of [0, Math.PI/3, 2*Math.PI/3]) {
    const x=Math.cos(angle),z=Math.sin(angle);
    const first=positions.length/3;
    positions.push(-.5*x,-.5,-.5*z, .5*x,-.5,.5*z, .5*x,.5,.5*z, -.5*x,.5,-.5*z);
    for(let i=0;i<4;i++) normals.push(-z,.18,x);
    uv.push(0,0,1,0,1,1,0,1);
    index.push(first,first+1,first+2,first,first+2,first+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.normalizeNormals();
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(index);
  return geometry;
}

export const leafCards=foliageCards();

const leafPalettes = {
  banyan:[0xc4c5aa,0xb8c5b0,0xa4b69f,0xb7ad80],
  spruce:[0x9cae99,0x849e91,0xa4b69e,0xacbd9c],
};
const leafMaterials=new Map();

export function branchMaterials(species='banyan') {
  if (!leafMaterials.has(species)) {
    const map=textureAsset(species);
    leafMaterials.set(species,leafPalettes[species].map(color=>wind(new T.MeshStandardMaterial({
      color,map,alphaTest:.46,side:T.DoubleSide,roughness:.82,metalness:0,
    }))));
  }
  return leafMaterials.get(species);
}

export function makeDuskEnvironment(renderer) {
  const width=192, height=96;
  const pixels=new Float32Array(width*height*4);
  for(let y=0;y<height;y++) {
    const elevation=(y+.5)/height*Math.PI-Math.PI/2;
    const h=Math.sin(elevation);
    const haze=Math.exp(-Math.abs(h)*4.2);
    for(let x=0;x<width;x++){
      const a=((x+.5)/width-.5)*Math.PI*2;
      const cool=.20+.66*Math.max(0,h)+.28*haze;
      const warm=Math.exp(-Math.pow((a-.82)*2.5,2)-Math.pow((h-.32)*4.4,2));
      const windowLight=Math.exp(-Math.pow((a+2.10)*12,2)-Math.pow((h-.13)*13,2))*2.4;
      const t=(y*width+x)*4;
      pixels[t]=cool*.55+warm*.92+windowLight;
      pixels[t+1]=cool*.73+warm*.53+windowLight*.59;
      pixels[t+2]=cool+warm*.31+windowLight*.31;
      pixels[t+3]=1;
    }
  }
  const sky=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.FloatType);
  sky.mapping=T.EquirectangularReflectionMapping;
  sky.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer);
  const result=pmrem.fromEquirectangular(sky);
  pmrem.dispose();
  sky.dispose();
  return result.texture;
}

export function sculptedFace() {
  const geometry=new T.SphereGeometry(1,48,32);
  const positions=geometry.attributes.position;
  const uv=geometry.attributes.uv;
  const bump=(x,y,cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2));
  for(let i=0;i<positions.count;i++) {
    const y=positions.getY(i),x=positions.getX(i),z=positions.getZ(i);
    const shape=1+.071*bump(0,y,0,.19,1,.39)-.105*bump(0,y,0,-.73,1,.22);
    const front=Math.max(0,z);
    const noseline=.31*bump(x,y,0,-.12,.16,.38)+.22*bump(x,y,0,-.27,.24,.105);
    const cheeks=.17*(bump(x,y,-.51,-.22,.32,.28)+bump(x,y,.51,-.22,.32,.28));
    const eyelids=-.13*(bump(x,y,-.39,.2,.30,.14)+bump(x,y,.39,.2,.30,.14));
    const lips=.13*bump(x,y,0,-.45,.36,.15);
    positions.setXYZ(i,x*shape,y,z*.82+front*(noseline+cheeks+eyelids+lips));
    uv.setXY(i,.5+x*shape*.472,.49+y*.49);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function drapedSkirt() {
  const shape=[[.03,.72],[.11,.77],[.28,.69],[.49,.57],[.65,.45],[.83,.36],[1.04,.29],[1.16,.26]];
  const geometry=new T.LatheGeometry(shape.map(([y,r])=>new T.Vector2(r,y)),64);
  const points=geometry.attributes.position;
  for(let i=0;i<points.count;i++){
    const [x,y,z]=[points.getX(i),points.getY(i),points.getZ(i)];
    const a=Math.atan2(z,x);
    const fold=Math.sin(a*12+y*2.3)*.062+Math.sin(a*27-y*1.4)*.020;
    const scale=1+fold*(1-y*.52);
    points.setXYZ(i,x*scale+.034*Math.sin(y*4),y,z*scale*.70);
  }
  geometry.computeVertexNormals();
  return geometry;
}
