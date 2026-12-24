import * as T from 'three';

export function makeRain() {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count=reduced?640:2650;
  const seed=new Float32Array(count*6);
  const tips=new Float32Array(count*2);
  let state=34987;
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<count;i++) {
    const coord=[random()*32,random()*22,random()*32];
    seed.set(coord,i*6);
    seed.set(coord,i*6+3);
    tips[i*2+1]=1;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.BufferAttribute(seed,3));
  geometry.setAttribute('tip',new T.BufferAttribute(tips,1));
  const inverse=new T.Matrix4();
  const uniforms={
    time:{value:0}, strength:{value:0}, inside:{value:0},
    shelter:{value:inverse}, cabin:{value:new T.Vector4(4.68,1.22,.67,2.96)}, motion:{value:reduced?.67:1},
    canopy:{value:new T.Vector4()}, lantern:{value:new T.Vector4()},
  };
  const material=new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      uniform mat4 shelter;
      uniform vec4 cabin;
      uniform vec4 canopy,lantern;
      uniform float time,strength,inside,motion;
      attribute float tip;
      varying float alpha;
      varying float glint;
      varying float amber;
      void main(){
        float seed=fract(sin(dot(position,vec3(17.7,48.,13.3)))*5454.57);
        float wind=(.49+.23*sin(time*.39)+.32*seed)*motion;
        float fallSpeed=(6.8+7.2*seed)*motion;
        vec3 origin=cameraPosition+vec3(
          mod(position.x+time*wind-cameraPosition.x+16.,32.)-16.,
          mod(position.y-time*fallSpeed-cameraPosition.y+11.,22.)-11.,
          mod(position.z-time*.37-cameraPosition.z+16.,32.)-16.);
        if(origin.y<.18) origin.y+=11.;
        vec3 world=origin+vec3(-wind,fallSpeed,.37)*tip*(.024+seed*.032);
        vec3 body=(shelter*vec4(world,1.)).xyz;
        float covered=inside*step(abs(body.x),cabin.x)*step(abs(body.z),cabin.y)*step(cabin.z,body.y)*step(body.y,cabin.w);
        float below=1.-smoothstep(canopy.y-.32,canopy.y+.22,origin.y);
        float crown=step(.1,canopy.w)*below*(1.-smoothstep(canopy.w*.56,canopy.w,length(origin.xz-canopy.xz)));
        float throughLeaves=mix(1.,step(.79,seed)*.78,crown*.92);
        vec3 toLamp=origin-lantern.xyz;
        amber=lantern.w*exp(-dot(toLamp,toLamp)*.16)*(.65+.35*step(origin.y,lantern.y));
        float d=distance(origin,cameraPosition);
        alpha=strength*(1.-covered)*throughLeaves*smoothstep(.43,1.35,d)*(1.-smoothstep(13.,21.,d))
          *(.17+.49*seed+amber*.49)*mix(1.,.22,tip)*smoothstep(-.14,.33,world.y);
        glint=seed;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying float alpha;
      varying float glint;
      varying float amber;
      void main(){
        vec3 color=mix(vec3(.34,.47,.62),vec3(.70,.78,.87),glint);
        gl_FragColor=vec4(mix(color,vec3(1.,.72,.38),amber),alpha*.71);
        #include <colorspace_fragment>
      }`,
    depthWrite:false,transparent:true,blending:T.NormalBlending,
  });
  const drops=new T.LineSegments(geometry,material);
  drops.visible=false;
  drops.frustumCulled=false;
  const splashes=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShaderMaterial({
    uniforms:{time:uniforms.time,strength:uniforms.strength,canopy:uniforms.canopy,lantern:uniforms.lantern},
    vertexShader:`varying vec2 floorPoint; void main(){
      vec4 p=modelMatrix*vec4(position,1.); floorPoint=p.xz;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`uniform float time,strength; uniform vec4 canopy,lantern; varying vec2 floorPoint;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        vec2 grid=floorPoint*3.8;
        vec2 cell=floor(grid);
        float seed=hash(cell);
        float age=fract(time*(1.25+seed*.6)+seed*19.);
        float radius=length(fract(grid)-mix(vec2(.32),vec2(.68),vec2(seed,hash(cell+19.))));
        float ring=1.-smoothstep(.009,.039,abs(radius-(.018+age*.32)));
        float cover=1.-smoothstep(canopy.w*.48,canopy.w,length(floorPoint-canopy.xz));
        float light=exp(-length(floorPoint-lantern.xz)*.40);
        float alpha=ring*(1.-age)*(1.-age)*strength*mix(.08,.39,light)*mix(1.,step(.79,seed),cover*.84);
        alpha*=1.-smoothstep(4.5,6.6,length(floorPoint-(canopy.xz+lantern.xz)*.5));
        vec2 viewRay=cameraPosition.xz-lantern.xz;
        vec2 viewDir=normalize(viewRay+vec2(.0001));
        vec2 reflected=lantern.xz+viewRay*(3.68/(3.68+max(.25,cameraPosition.y)));
        vec2 offset=floorPoint-reflected;
        float across=dot(offset,vec2(-viewDir.y,viewDir.x));
        float along=dot(offset,viewDir);
        float glimmer=exp(-8.*across*across-1.55*along*along);
        float grain=.3+.7*hash(floor(grid*vec2(6.,19.)));
        glimmer*=strength*grain*(.17+.05*sin(along*26.-time*4.1));
        glimmer*=1.-smoothstep(4.2,6.65,length(floorPoint-(canopy.xz+lantern.xz)*.5));
        gl_FragColor=vec4(mix(vec3(.42,.52,.63),vec3(1.,.70,.35),light+glimmer*(1.-light)),alpha+glimmer);
        #include <colorspace_fragment>
      }`,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
  }));
  splashes.rotation.x=-Math.PI/2;
  splashes.visible=false;
  let amount=0;
  return {
    update(scene,enabled,time,dt,coach=null,garden=null){
      amount+=((enabled?1:0)-amount)*(1-Math.exp(-dt*3.6));
      if(drops.parent!==scene) scene.add(drops);
      drops.visible=amount>.009;
      splashes.visible=drops.visible && Boolean(garden) && !reduced;
      if(splashes.visible){
        if(splashes.parent!==scene) scene.add(splashes);
        splashes.position.set((garden.canopy.x+garden.lantern.x)*.5,garden.groundY+.026,(garden.canopy.z+garden.lantern.z)*.5);
      }
      if(!drops.visible) return 0;
      if(coach){
        coach.updateMatrixWorld();
        inverse.copy(coach.matrixWorld).invert();
        uniforms.cabin.value.fromArray(coach.userData.rainBounds ?? [4.68,1.22,.67,2.96]);
      }
      const shower = amount*(.77+.15*Math.sin(time*.18)+.08*Math.sin(time*.43+1.1));
      uniforms.time.value=time;
      uniforms.strength.value=shower;
      uniforms.inside.value=coach?1:0;
      if(garden){
        uniforms.canopy.value.copy(garden.canopy);
        const {x,y,z}=garden.lantern;
        uniforms.lantern.value.set(x,y,z,1);
      } else {
        uniforms.canopy.value.w=0;
        uniforms.lantern.value.w=0;
      }
      return shower;
    },
  };
}
