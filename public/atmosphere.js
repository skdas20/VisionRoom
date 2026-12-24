import * as T from 'three';

// Shared solar state keeps the sky, water, foliage and lights in phase.
export const sunset={value:.48}, storm={value:0}, clock={value:0};
const profiles=new WeakMap();
const amber=new T.Color(0xffbc83), blue=new T.Color(0x8daff4);
const haze=new T.Color(0xc89379), night=new T.Color(0x303e5c);
export function illuminate(scene,seconds,wet,target,dt){
  clock.value=seconds;
  storm.value=wet;
  sunset.value+=(target-sunset.value)*(1-Math.exp(-dt*1.45));
  const phase=sunset.value;
  let profile=profiles.get(scene);
  if(!profile){
    const lights=scene.children.filter(o=>o.isDirectionalLight||o.isHemisphereLight)
      .map(light=>({light,color:light.color.clone(),power:light.intensity}));
    profile={lights,fog:scene.fog.color.clone(),environment:scene.environmentIntensity};
    profiles.set(scene,profile);
  }
  const gold=Math.max(0,1-phase*2)*(1-wet*.8), dark=Math.max(0,phase*2-1);
  for(const {light,color,power} of profile.lights){
    const direct=light.isDirectionalLight;
    light.color.copy(color).lerp(amber,gold*(direct?.7:.24)).lerp(blue,dark*.64);
    light.intensity=power*(1+gold*(direct?.64:.14)-dark*(direct?.74:.51))*(1-wet*(direct?.48:.09));
  }
  scene.environmentIntensity=profile.environment*(1+.25*gold-.51*dark);
  scene.fog.color.copy(profile.fog).lerp(haze,gold*.61).lerp(night,dark*.88);
}

export function movingSky(zenith,horizon){
  return new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{zenith:{value:zenith},horizon:{value:horizon},clock,storm,sunset},
    vertexShader:`
      varying vec3 sight;
      void main(){
        sight=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 sight;
      uniform vec3 zenith,horizon;
      uniform float clock,storm,sunset;
      float hash(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
        v+=dot(v,v.yzx+33.33);
        return fract((v.x+v.y)*v.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      float clouds(vec2 p){
        mat2 spin=mat2(1.63,1.19,-1.19,1.63);
        float sum=0.,w=.53;
        for(int i=0;i<5;i++){sum+=noise(p)*w;p=spin*p+13.7;w*=.5;}
        return sum;
      }
      void main(){
        vec3 n=normalize(sight);
        float y=max(n.y,0.),gold=max(1.-sunset*2.,0.),dark=max(sunset*2.-1.,0.);
        vec3 sun=normalize(vec3(-1.,.145-.235*sunset,-.42));
        float r=length(n-sun);
        vec3 low=mix(horizon,vec3(.68,.32,.155),gold*.66);
        vec3 high=mix(zenith,vec3(.085,.19,.34),gold*.62);
        vec3 c=mix(low,high,1.-exp(-y*4.5));
        c=mix(c,mix(vec3(.036,.054,.113),vec3(.004,.009,.033),1.-exp(-y*5.)),dark);
        float glow=exp(-r*3.8)*(1.-dark);
        c+=vec3(1.,.36,.105)*(glow*.62+exp(-r*19.)*.8+2.*(1.-smoothstep(.013,.016,r)))*(1.-storm);
        vec2 p=n.xz/(y+.135)*1.74+vec2(clock*.006,-clock*.002);
        float field=clouds(p)+storm*.21;
        float veil=smoothstep(.40,.71,field)*smoothstep(.0,.115,y);
        vec3 billow=mix(vec3(.42,.415,.44),vec3(.087,.108,.16),smoothstep(.42,.76,field));
        billow+=vec3(1.,.44,.22)*glow*(1.-smoothstep(.46,.65,field));
        c=mix(c,billow*(1.-dark*.84),veil*.84);
        c=mix(c,vec3(.075,.104,.146)*(1.-dark*.67),storm*.53);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`
  });
}

// Each clump bends around its root. Nearby plants share the moving gust front.
export function wind(material){
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{clock,storm});
    shader.vertexShader='uniform float clock,storm;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 root=(modelMatrix*instanceMatrix[3]).xyz;
        float gust=sin(root.x*.31+root.z*.19-clock*1.65);
        float flutter=sin(clock*3.8+root.x*1.7+root.z);
        float flex=clamp(position.y+.25,0.,1.);
        transformed.x+=flex*(gust+.28*flutter)*(.074+.083*storm);
        transformed.z+=flex*.041*flutter;
      #endif
    `);
  };
  return material;
}

// A single dynamic mesh for a loose flock of black kites. Wing tips lag
// the shoulders on each downstroke and settle into a shallow V when gliding.
export function kites(scene){
  const geometry=new T.BufferGeometry();
  const count=9;
  const positions=new T.BufferAttribute(new Float32Array(count*18*3),3);
  positions.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',positions);
  const flock=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x24222a,side:T.DoubleSide}));
  flock.frustumCulled=false;
  scene.add(flock);
  return t=>{
    let cursor=0;
    for(let i=0;i<count;i++){
      const a=t*.146+i*.34;
      const radius=27+8*Math.sin(i*4.1);
      const x=-36+radius*Math.cos(a), z=-36+radius*Math.sin(a);
      const y=14+i*.98+2.6*Math.sin(a*1.8+i);
      const beat=t*8.7+i*3;
      const flap=T.MathUtils.smoothstep(Math.sin(t*.72+i),.27,.96);
      const bank=.23+.12*Math.sin(a);
      for(const s of [-1,1]){
        const point=(span,lift,forward)=>positions.setXYZ(cursor++,
          x+s*span*Math.cos(a)-forward*Math.sin(a),y+lift-s*span*bank,
          z+s*span*Math.sin(a)+forward*Math.cos(a));
        const elbow=.065+flap*.18*Math.sin(beat);
        const tip=.12+flap*.48*Math.sin(beat-.62);
        point(0,0,.29);point(0,0,-.30);point(.39,elbow,.12);
        point(0,0,-.30);point(.39,elbow,-.12);point(.39,elbow,.12);
        point(.39,elbow,-.12);point(.76,tip,-.20);point(.39,elbow,.12);
      }
    }
    positions.needsUpdate=true;
  };
}
