import * as T from 'three';

export function weatherSurfaces() {
  const uniforms={surfaceWetness:{value:0},surfaceTime:{value:0}};
  const registered=new WeakSet();
  return {
    add(material,strength=1) {
      if(!material.isMeshStandardMaterial||material.transparent||registered.has(material))return;
      registered.add(material);
      const compile=material.onBeforeCompile;
      const program=material.customProgramCacheKey();
      material.customProgramCacheKey=()=>program+'-surface-'+strength;
      material.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        Object.assign(shader.uniforms,uniforms);
        const layer='varying vec3 surfacePoint;\n';
        shader.vertexShader=layer+shader.vertexShader.replace('#include <worldpos_vertex>',`
          #include <worldpos_vertex>
          vec4 surfaceOrigin=vec4(transformed,1.);
          #ifdef USE_INSTANCING
            surfaceOrigin=instanceMatrix*surfaceOrigin;
          #endif
          surfacePoint=(modelMatrix*surfaceOrigin).xyz;
        `);
        shader.fragmentShader=layer+`
          uniform float surfaceWetness;
          uniform float surfaceTime;
          float groundHash(vec2 grid) {
            return fract(sin(dot(grid,vec2(71.49,39.64)))*14298.126);
          }
        `+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec2 ground=surfacePoint.xz;
          float edge=sin(ground.x*1.39+sin(ground.y*.75)*1.1)*sin(ground.y*.84-ground.x*.52);
          float streak=sin(ground.x*9.4+sin(ground.y*4.8)*2.2)*cos(ground.y*2.33);
          float wear=smoothstep(-.27,.81,edge*.73+streak*.19);
          float damp=surfaceWetness*${strength.toFixed(2)}*(.15+.85*wear);
          diffuseColor.rgb*=.93+.11*wear;
          diffuseColor.rgb*=1.-damp*.28;
        `).replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor=mix(roughnessFactor,max(.13,roughnessFactor*.36),damp);
        `).replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          if(damp>.22) {
            vec2 wetGrid=ground*3.3;
            vec2 cell=floor(wetGrid);
            float seed=groundHash(cell);
            float phase=fract(surfaceTime*(1.12+seed*.43)+seed*7.8);
            vec2 offset=fract(wetGrid)-vec2(.21+seed*.57,.20+groundHash(cell+9.)*.54);
            float ripple=1.-smoothstep(.012,.033,abs(length(offset)-phase*.28));
            float nearSurface=1.-smoothstep(3.5,15.,distance(surfacePoint,cameraPosition));
            totalEmissiveRadiance+=vec3(.026,.039,.052)*ripple*(1.-phase)*nearSurface*damp*step(.6,seed);
          }
        `);
      };
    },
    update(wet,time) {
      uniforms.surfaceWetness.value=wet;
      uniforms.surfaceTime.value=time;
    },
  };
}

let contactMaterial;
function makeContactMaterial(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createRadialGradient(32,32,1,32,32,32);
  gradient.addColorStop(0,'rgba(12,15,19,0.50)');
  gradient.addColorStop(.32,'rgba(17,22,24,0.37)');
  gradient.addColorStop(.66,'rgba(27,29,31,0.14)');
  gradient.addColorStop(1,'rgba(28,31,34,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.77,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
}

export function contactShadows(){
  const entries=[];
  return {
    add(x,z,width,depth,y=.061){entries.push([x,z,width,depth,y]);},
    attach(scene){
      if(!entries.length)return;
      contactMaterial??=makeContactMaterial();
      const geometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
      const mesh=new T.InstancedMesh(geometry,contactMaterial,entries.length);
      const stamp=new T.Object3D();
      for(const [index,[x,z,w,d,y]] of entries.entries()){
        stamp.position.set(x,y,z);
        stamp.scale.set(w,1,d);
        stamp.updateMatrix();
        mesh.setMatrixAt(index,stamp.matrix);
      }
      scene.add(mesh);
    },
  };
}
