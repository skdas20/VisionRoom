import { sunset } from './atmosphere.js';
import * as T from 'three';
import { branchMaterials, leafCards, photoMaps } from './surface-detail.js';

const balcony = { x:133.2, z:-4, y:114.1 };
export const cityPlaceViews = {
  tower: {
    eye:[113,7,42],target:[143,39,-4],walk:[132,1.72,16,.45,-1,.92],
    inside:{eye:[146.3,116.6,3.3],target:[150.5,115.9,-7.4],walk:[146.3,115.82,3.3,.35,-.94,-.08]},
    terrace:{eye:[143,122.3,-8.4],target:[80,95,-65],walk:[141.4,120.12,-7.45,-1,.17,-.12]},
  },
  floatel: {
    eye:[1,2.9,-29],target:[-8,3.9,-38],walk:[1,2.12,-32,-1,-.07,.08],
    inside:{eye:[-6,3.2,-35],target:[-11,3.2,-44],walk:[-5.4,3.02,-36.5,-.9,-.29,.045]},
    deck:{eye:[-8,6.3,-35],target:[-55,5,-76],walk:[-8,6.19,-34,-.75,-.6,.014]},
  },
};

export function addChowringhee(k) {
  const {box,stamp,sphere,cylinder,beam,mesh,ground,bounds,material,registerLight,label,scene,rng}=k;
  const concrete=material(0x9ca5a4,{roughness:.71,...photoMaps('plaster',{repeatX:1.4,repeatY:4,bump:.07})});
  const floor=material(0xbbac98,{roughness:.48,...photoMaps('pavers',{repeatX:7,repeatY:6,bump:.037})});
  const roof=material(0x856f5e,{roughness:.63,...photoMaps('pavers',{repeatX:4,repeatY:6,bump:.048})});
  const oak=material(0x6b4e39,{roughness:.52,...photoMaps('oxide',{bump:.032})});
  const velvet=material(0x8f9a9a,{roughness:.94});
  const linen=material(0xcbbca3,{roughness:.96});
  const brass=material(0xb9955e,{metalness:.7,roughness:.36});
  const rails=material(0x536468,{metalness:.64,roughness:.29});
  const black=material(0x282f37,{metalness:.28,roughness:.66});
  const glass=material(0x7cabc0,{metalness:.25,roughness:.13,transparent:true,opacity:.165,depthWrite:false});
  const façade=[0x2b4858,0x385866,0x42616c,0x546b77].map(color=>material(color,{metalness:.35,roughness:.25}));
  const lit=[0x797b72,0xb49775,0xa2a197].map(color=>material(color,{emissive:color,emissiveIntensity:.34,roughness:.51}));
  [...lit,...façade].forEach(windowFinish);
  const light=new T.MeshBasicMaterial({color:0xffd7ad});
  const {z,y}=balcony;
  box(concrete,147,3,z,20,6,23);
  bounds(147,z,20,23);
  // Recessed lobby glazing, brass fins and the porte-cochère.
  for(let i=-5;i<=5;i++){
    const x=145+i*1.92;
    box(i%3===0?lit[1]:façade[2],x,2.65,z+11.58,1.86,4.98,.095);
    box(brass,x-.95,2.74,z+11.7,.074,5.24,.31);
    box(rails,x,3.84,z+11.73,1.92,.083,.09);
    box(light,x,5.29,z+11.91,1.79,.035,.04);
  }
  box(rails,145,4.33,z+13.25,10.7,.22,3.35);
  for(const x of [140.1,149.9]){
    cylinder(brass,x,2.12,z+14.57,.17,4.24);
    registerLight(x,3.95,z+14,19,0xffcd8d);
  }
  label('THE 42',145,4.38,z+14.96,2.55,.52);
  box(façade[0],145,58,z,21,112,22.5);
  for(let storey=0;storey<37;storey++) {
    const yy=6.5+storey*2.87;
    for(const front of [-1,1]) {
      const zz=z+front*11.28;
      box(concrete,145,yy,zz,21.32,.135,.14);
      for(let i=-4;i<=4;i++) box(rng()<.105?lit[(i+6)%3]:façade[(i+storey+4)%4],145+i*2.27,yy+1.29,zz,2.16,2.43,.085);
    }
    for(const side of [-1,1]) {
      const xx=145+side*10.56;
      box(concrete,xx,yy,z,.16,.121,22.68);
      for(let i=-4;i<=4;i++) {
        const zz=z+i*2.47;
        box(rng()<.115?lit[(i+5)%3]:façade[(i+storey+4)%4],xx,yy+1.27,zz,.094,2.48,2.36);
        if(side<0 && i%4===0) {
          box(rails,xx-.47,yy,zz,.87,.13,2.13);
          box(glass,xx-.86,yy+.43,zz,.035,.74,2.08);
        }
      }
    }
  }
  for(const xx of [134.32,155.67]) for(const zz of [-15.38,7.36]) box(rails,xx,60.2,zz,.32,108.3,.32);
  addSkyline();

  const volume=[132.5,155.14,-14.72,6.95];
  box(floor,144,y-.09,z,23.1,.18,22.4);
  box(roof,144,y+.006,z,22.99,.046,22.31);
  box(floor,146,y+.034,z+.3,17.8,.045,21.2);
  const solid=[];
  function block(xx,zz,w,d) { solid.push([xx-w/2,xx+w/2,zz-d/2,zz+d/2]); }
  for(const zz of [-14.75,6.9]) {
    box(glass,143.8,y+2.11,zz,21.76,4.25,.055);
    for(let xx=133.5;xx<155;xx+=2.22) box(rails,xx,y+2.12,zz,.08,4.24,.103);
    box(rails,143.8,y+1.02,zz,21.78,.052,.082);
  }
  for(const zz of [-11.73,-9.27,-6.81,-4.35,3.24,5.70]) {
    box(glass,137.15,y+2.13,zz,.063,4.29,2.38);
    box(rails,137.17,y+2.13,zz+1.21,.08,4.29,.071);
    block(137.15,zz,.085,2.38);
  }
  box(concrete,154.8,y+2.14,-1.9,.32,4.28,17.7);
  block(154.8,-1.9,.32,17.7);
  for(const zz of [-12.16,-9.9,-7.64,-5.38,-3.12,-.86,1.40,3.66,5.92]) {
    box(glass,132.72,y+.57,zz,.047,1.11,2.20);
    box(rails,132.72,y+.55,zz+1.13,.061,1.11,.06);
    box(rails,132.72,y+1.12,zz,.083,.067,2.26);
  }
  const stairX=142.55, stairTop=-3.65, stairFoot=5.47, stairHalf=1.14;
  const upper=y+4.30;
  box(roof,144.02,upper-.095,-9.48,23.1,.19,11.66);
  box(floor,144.02,upper-.095,6.19,23.1,.19,1.44);
  for(const [xx,w] of [[136.96,8.90],[149.73,12.07]])
    box(floor,xx,upper-.095,(stairTop+stairFoot)/2,w,.19,stairFoot-stairTop);
  for(const zz of [-14.65,6.81]) for(let xx=133.5;xx<155;xx+=2.35) {
    box(glass,xx,upper+.57,zz,2.29,1.09,.045);
    box(rails,xx+1.16,upper+.57,zz,.07,1.15,.07);
    box(rails,xx,upper+1.14,zz,2.35,.06,.074);
  }
  for(const xx of [132.8,154.75]) for(let zz=-13.5;zz<6.7;zz+=2.35) {
    box(glass,xx,upper+.57,zz,.043,1.09,2.29);
    box(rails,xx,upper+.57,zz+1.15,.07,1.11,.068);
    box(rails,xx,upper+1.14,zz,.078,.06,2.35);
  }
  const steps=23;
  const run=(stairFoot-stairTop)/steps;
  const rise=(upper-y)/steps;
  for(let n=0;n<steps;n++) {
    const zz=stairFoot-(n+.5)*run;
    const yy=y+(n+1)*rise;
    box(oak,stairX,yy-.057,zz,2.23,.114,run+.055);
    box(black,stairX,yy-.122,zz,2.02,.064,run-.055);
    if(n%3===1) for(const sx of [-1,1]) box(rails,stairX+sx*1.055,yy+.46,zz,.034,.92,.045);
  }
  for(const sx of [-1,1]) {
    const xx=stairX+sx*1.057;
    beam(black,[xx,y+.05,stairFoot],[xx,upper-.13,stairTop],.115);
    beam(brass,[xx,y+.94,stairFoot],[xx,upper+.94,stairTop],.061);
    const edge=stairX+sx*1.163;
    for(let zz=stairTop+.44;zz<stairFoot-.20;zz+=1.12) {
      box(glass,edge,upper+.50,zz,.041,.98,1.087);
      box(rails,edge,upper+.51,zz+.54,.055,1.045,.05);
    }
    box(brass,edge,upper+1.04,(stairFoot+stairTop)*.50,.070,.046,stairFoot-stairTop);
  }
  function sofa(xx,zz,yy,side=1) {
    box(oak,xx,yy+.20,zz,1.11,.19,4.75);
    box(velvet,xx+side*.41,yy+.71,zz,.29,.83,4.68);
    for(const dz of [-1.50,0,1.50]) {
      box(linen,xx,yy+.43,zz+dz,.99,.30,1.45);
      sphere(velvet,xx+side*.25,yy+.76,zz+dz,.26,.35,.51);
    }
    for(const dz of [-2.2,2.2]) box(velvet,xx,yy+.59,zz+dz,1.08,.47,.29);
  }
  const mediaStone=material(0x938b80,{...photoMaps('plaster',{repeatX:2.2,repeatY:3,bump:.071}),roughness:.46});
  const porcelain=material(0xc5bda6,{roughness:.22,metalness:.06});
  const smokeGlass=new T.MeshPhysicalMaterial({color:0x60878e,roughness:.19,metalness:.19,clearcoat:.76,transparent:true,opacity:.71});
  const ceramicForm=[[0,.19],[.03,.21],[.12,.24],[.24,.25],[.47,.21],[.58,.13],[.71,.075],[.82,.105],[.86,.104],[.83,.074],[.70,.059],[.47,.182],[.16,.21],[.08,0]];
  function vase(xx,yy,zz,size,mat,stems=false) {
    const profile=ceramicForm.map(([height,radius])=>new T.Vector2(radius*size,height*size));
    mesh(new T.LatheGeometry(profile,25),mat,xx,yy,zz);
    if(stems) for(let i=0;i<6;i++) {
      const a=i*2.399, lean=.08+i*.041;
      const tip=[xx+Math.cos(a)*lean,yy+size*.83+.27+i*.065,zz+Math.sin(a)*lean];
      beam(brass,[xx,yy+size*.73,zz],tip,.008);
      stamp(leafCards,leaves[i%leaves.length],...tip,.20,.17,.20,.20,a,.34);
    }
  }
  const leaves=branchMaterials();
  sofa(147.04,-7.45,y,-1);
  box(mediaStone,154.35,y+1.82,-7.45,.31,3.63,7.25);
  for(let i=0;i<19;i++) box(oak,154.15,y+1.79,-12.46+i*.16,.087,3.52,.092);
  box(black,154.08,y+1.87,-7.58,.13,1.69,2.99);
  const tvMap=new T.TextureLoader().load('/art/river.png');
  tvMap.colorSpace=T.SRGBColorSpace;
  const tvGlass=new T.MeshStandardMaterial({color:0x111b22,roughness:.16,metalness:.53});
  const tvPicture=new T.MeshBasicMaterial({map:tvMap,color:0xb9c9d5});
  const tv=mesh(new T.PlaneGeometry(2.92,1.62),tvGlass,153.997,y+1.87,-7.58);
  tv.rotation.y=-Math.PI/2;
  tv.userData.part='duplex-tv';
  const remote=mesh(new T.BoxGeometry(.079,.026,.234),black,150.09,y+.53,-6.98);
  remote.rotation.y=.23;
  Object.assign(remote.userData,{part:'duplex-tv',title:'TV remote'});
  for(let i=0;i<5;i++)box(i===0?brass:linen,150.09,y+.545,-7.056+i*.023,.046,.011,.010,.23);
  let tvOn=false;
  box(oak,153.94,y+.33,-7.42,.91,.48,7.21);
  box(mediaStone,153.92,y+.59,-7.42,.98,.095,7.29);
  box(brass,153.476,y+.26,-7.42,.026,.041,6.89);
  for(const zz of [-10.54,-4.33]) {
    box(black,153.53,y+.74,zz,.22,.22,.51);
    box(brass,153.47,y+.83,zz,.045,.034,.41);
  }
  vase(153.81,y+.65,-9.82,1.18,porcelain,true);
  vase(153.93,y+.65,-4.90,.62,smokeGlass);
  vase(153.72,y+.65,-5.31,.47,porcelain);
  box(brass,153.87,y+.91,-7.58,.19,.074,1.34);
  registerLight(153.16,y+.84,-10.0,14,0xffd6af);
  registerLight(153.08,y+2.80,-6.16,19,0xffd0a3);
  box(mediaStone,150.33,y+.41,-7.21,1.33,.18,2.28);
  for(const zz of [-7.88,-6.54]) box(black,150.33,y+.22,zz,1.10,.36,.10);
  vase(150.42,y+.51,-7.86,.52,smokeGlass,true);
  box(oak,150.34,y+.55,-6.74,.47,.067,.60,.16);
  box(porcelain,150.28,y+.60,-6.71,.35,.04,.49,-.13);
  block(147.04,-7.45,1.12,4.73);
  block(150.33,-7.21,1.33,2.27);
  block(153.94,-7.42,.91,7.21);
  box(oak,147.78,y+.37,-.65,2.05,.12,1.03);
  for(const xx of [147.1,148.46]) box(brass,xx,y+.17,-.65,.068,.34,.73);
  box(linen,147.59,y+.46,-.67,.39,.052,.51,.19);
  box(black,147.66,y+.50,-.61,.32,.037,.43,-.22);
  for(const spec of [[152.8,-12.95,y],[149,-10.8,y+4.31],[136.5,3.8,y+4.31]]) {
    const [xx,zz,yy]=spec;
    cylinder(oak,xx,yy+.28,zz,.53,.56,true);
    for(let i=0;i<7;i++) sphere(velvet,xx+Math.sin(i*2.4)*.31,yy+.68+i%3*.14,zz+Math.cos(i*2.4)*.31,.22,.40,.29);
  }
  const rug=material(0x74584b,{roughness:.96,...photoMaps('zari',{repeatX:2.1,repeatY:2.85,bump:.03})});
  box(rug,146.74,y+.08,-5.19,5.94,.03,7.85);
  box(brass,141.16,y+3.63,-2.1,.075,1.24,.075);
  cylinder(brass,141.16,y+2.89,-2.1,.91,.09);
  const pendantGlass=new T.MeshStandardMaterial({color:0xeadaca,emissive:0xffbd74,emissiveIntensity:2,roughness:.29});
  const pendants=[];
  const shade=new T.SphereGeometry(1,20,12);
  for(const dx of [-.57,-.29,0,.29,.57]) {
    const yy=y+2.78-Math.cos(dx*4.5)*.28;
    beam(brass,[141.16,y+2.91,-2.1],[141.16+dx,yy,-2.1],.017);
    const bulb=mesh(shade,pendantGlass,141.16+dx,yy,-2.1);
    bulb.scale.set(.106,.186,.106);
    bulb.userData={part:'pendant',title:'Adjust pendant lighting'};
    pendants.push(bulb);
  }
  let brightness=0;
  const pendant=registerLight(141.16,y+2.55,-2.1,56,0xffd4a8);
  registerLight(149.39,y+2.91,2.45,45,0xffe1c2);
  registerLight(149.77,y+2.92,-5.05,43,0xffd3aa);
  for(const xx of [145.5,149.8,153.3]) {
    box(light,xx,y+3.98,-10.9,1.8,.045,.055);
    registerLight(xx,y+3.80,-10.9,28,0xffdcbb);
  }
  for(const zz of [-11.93,-10.14,-8.35]) {
    box(oak,153.73,y+.83,zz,1.98,1.65,1.65);
    box(floor,153.73,y+1.69,zz,2.1,.082,1.73);
    box(brass,152.71,y+1.23,zz,.039,.034,.73);
  }
  const planter=material(0x5f605b,{...photoMaps('plaster',{bump:.062}),roughness:.82});
  const bark=material(0x4b3e30,{roughness:.91,...photoMaps('oxide',{bump:.038})});
  const soil=material(0x393029,{roughness:.99});
  const outsideFabric=material(0x8d8f82,{...photoMaps('zari',{repeatX:2.7,repeatY:2.7,bump:.053}),roughness:.88});
  const roofLamp=new T.MeshBasicMaterial({color:0xeeb385});
  const furniture=[];
  // Brass viewing scope aimed downriver from the upper terrace.
  const sx=136.1,sz=-6.6;
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    const foot=[sx+.51*Math.cos(a),upper+.023,sz+.51*Math.sin(a)];
    beam(oak,foot,[sx,upper+1.24,sz],.062);
    cylinder(brass,foot[0],upper+.05,foot[2],.087,.093);
  }
  cylinder(brass,sx,upper+1.22,sz,.21,.16);
  cylinder(black,sx,upper+1.36,sz,.084,.23);
  const scope=new T.Group();
  scope.position.set(sx,upper+1.49,sz);
  scope.rotation.set(0,1.2,0);
  scope.rotateX(-.48);
  scene.add(scope);
  const lens=material(0x254763,{roughness:.08,metalness:.64});
  for(const [z,r,h,finish] of [[0,.118,1.12,brass],[-.49,.15,.22,black],[-.603,.133,.012,lens],[.56,.089,.21,black],[.698,.058,.10,brass],[.765,.063,.05,lens],[-.24,.128,.04,black],[.29,.128,.04,black]]){
    const ring=mesh(new T.CylinderGeometry(r,r,h,32),finish,0,0,z,scope);
    ring.rotation.x=Math.PI/2;
  }
  const scopeTarget=mesh(new T.BoxGeometry(.68,1.16,1.54),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),0,-.21,0,scope);
  scopeTarget.userData={part:'scope',title:'Look through the telescope'};
  furniture.push([sx,sz,.45,.45]);
  for(const [xx,zz,size] of [[153.0,-12.7,1.19],[151.48,-11.45,.83],[153.53,-2.85,1.13],[136.52,-12.38,1.04],[135.85,4.24,.94]]) {
    const profile=[[.42,0],[.52,.06],[.56,.67],[.58,.75],[.54,.79],[.48,.77],[.44,.64]]
      .map(([r,h])=>new T.Vector2(r*size,h*size));
    mesh(new T.LatheGeometry(profile,28),planter,xx,upper,zz);
    cylinder(soil,xx,upper+.70*size,zz,1.04*size,.03);
    for(let branch=0;branch<7;branch++){
      const angle=branch*2.399, dx=Math.cos(angle)*size*.48,dz=Math.sin(angle)*size*.47;
      const yy=upper+size*(1.56+rng()*.7);
      beam(bark,[xx,upper+.62*size,zz],[xx+dx,yy,zz+dz],.029*size);
      for(let leaf=0;leaf<5;leaf++) stamp(leafCards,leaves[(branch+leaf)%leaves.length],
        xx+dx+(rng()-.5)*.63*size,yy+(rng()-.35)*.38*size,zz+dz+(rng()-.5)*.65*size,
        .78*size,.58*size,.73*size,rng(),rng()*6.28,rng()*.9);
    }
    furniture.push([xx,zz,.55*size,.55*size]);
  }
  for(const zz of [-13.8,-8.4,-2.65,5.42]) {
    box(rails,133.07,upper+.23,zz,.20,.45,.20);
    box(roofLamp,133.08,upper+.45,zz,.17,.064,.17);
  }
  for(const [xx,zz,angle] of [[138.48,-9.65,-.12],[139.63,-11.12,.27]]) {
    box(oak,xx,upper+.29,zz,1.36,.13,1.46,angle);
    box(outsideFabric,xx,upper+.43,zz,1.19,.19,1.23,angle);
    box(outsideFabric,xx+.55,upper+.76,zz,.23,.62,1.27,angle);
    for(const dz of [-.59,.59]) {
      box(oak,xx,upper+.59,zz+dz,1.31,.075,.09,angle);
      for(const dx of [-.54,.54]) box(black,xx+dx,upper+.16,zz+dz,.065,.32,.067);
    }
    furniture.push([xx,zz,.68,.73]);
  }
  cylinder(mediaStone,138.15,upper+.43,-11.33,1.06,.105);
  cylinder(black,138.15,upper+.19,-11.33,.19,.37,true);
  vase(138.15,upper+.49,-11.33,.46,porcelain);
  furniture.push([138.15,-11.33,.53,.53]);
  label('THE 42',143.98,4,7.55,4.55,.72);
  label('ROOF TERRACE',146.3,y+5.13,-11.15,2.23,.32);
  const swing=new T.Group();
  const swingX=134.67,swingZ=-.25;
  swing.position.set(swingX,y+3.70,swingZ);
  scene.add(swing);
  const cube=new T.BoxGeometry();
  const attach=(mat,xx,yy,zz,w,h,d)=>{
    const obj=mesh(cube,mat,xx,yy,zz,swing);
    obj.scale.set(w,h,d);
    return obj;
  };
  box(rails,swingX,y+3.72,swingZ,.79,.073,2.22);
  for(const dz of [-.87,.87]) {
    box(rails,swingX,y+1.86,swingZ+dz,.088,3.72,.095);
    attach(brass,0,-1.5,dz,.029,3.00,.028);
  }
  attach(oak,0,-3.0,0,.72,.14,1.88);
  const seat=attach(linen,0,-2.87,0,.70,.21,1.85);
  seat.userData.part='balcony-swing';
  attach(velvet,.32,-2.59,0,.14,.67,1.84);

  return {
    parts:[seat,tv,remote,scopeTarget,...pendants],
    togglePendant(){
      brightness=(brightness+1)%3;
      pendant.intensity=[56,14,0][brightness];
      pendantGlass.emissiveIntensity=[2,.55,0][brightness];
      return ['Pendant lights on.','Pendant lights dimmed.','Pendant lights off.'][brightness];
    },
    toggleTV() {
      tvOn=!tvOn;
      tv.material=tvOn?tvPicture:tvGlass;
      return tvOn;
    },
    stand:[136.03,y+1.72,swingZ,-.95,-.2,-.32],
    sit:[swingX,y+1.30,swingZ,-.92,-.39,-.53],
    animate(t,seated){
      swing.rotation.z=Math.sin(t*1.25)*(seated?.087:.029);
      lit.forEach((mat,i)=>{
        mat.emissiveIntensity=.13+sunset.value*(.48+i*.16);
      });
    },
    walk(nx,nz,level) {
      if(nx<volume[0]||nx>volume[1]||nz<volume[2]||nz>volume[3]) return false;
      const inStairwell=nz>stairTop && nz<stairFoot;
      const gap=Math.abs(nx-stairX);
      if(inStairwell && gap>=stairHalf-.12 && gap<stairHalf+.26) return false;
      const high=level>upper-.23;
      if(high) return !furniture.some(([x,z,w,d])=>Math.abs(nx-x)<w+.21&&Math.abs(nz-z)<d+.21);
      return !solid.some(b=>nx>b[0]-.22&&nx<b[1]+.22&&nz>b[2]-.2&&nz<b[3]+.2);
    },
    height(nx,nz,level) {
      if(Math.abs(nx-stairX)<stairHalf && nz>=stairTop-.12 && nz<=stairFoot+.13)
        return y+1.72+(upper-y)*T.MathUtils.clamp((stairFoot-nz)/(stairFoot-stairTop),0,1);
      return (level>upper-.28?upper:y)+1.72;
    },
  };

  function addSkyline() {
    const walls=[0x5e6269,0x777270,0x626b75,0x6f716b].map(color=>material(color,{roughness:.8}));
    for(let i=0;i<59;i++) {
      const xx=42+rng()*220;
      const zz=-173-rng()*165;
      const w=6+rng()*9, d=7+rng()*13, h=6+rng()*25+(i%12===0?14:0);
      box(walls[i%4],xx,h/2,zz,w,h,d);
      box(concrete,xx,h+.24,zz,w+.52,.48,d+.48);
      if(i%4===1) box(walls[(i+1)%4],xx,h+1.32,zz,w*.43,2.24,d*.36);
      for(let level=2.8;level<h-1;level+=2.85) {
        for(let dx=-w/2+1;dx<w/2-1;dx+=2) box(rng()<.27?lit[i%3]:façade[0],xx+dx,level,zz+d/2,.93,1.1,.10);
        for(let dz=-d/2+1;dz<d/2-1;dz+=2) box(rng()<.22?lit[(i+1)%3]:façade[1],xx-w/2,level,zz+dz,.10,1.1,1);
      }
    }
    // Layer the western bank behind the bridge, leaving a corridor for the road.
    for(let row=0;row<5;row++)for(let i=0;i<38;i++){
      const xx=-170-row*21,zz=-291+i*14.5+4*Math.sin(row*8+i*17);
      if(Math.abs(zz+78)<12)continue;
      const h=7+12*Math.sin(i*37+row)**2+((i+row*7)%11===0?22:0);
      const w=11+3*Math.cos(i*2);
      box(walls[(row+i)%4],xx,h*.5,zz,w,h,11.8);
      box(concrete,xx,h+.15,zz,w+.33,.3,12.16);
      box(walls[1],xx-2,h+1.13,zz+2,3,2.1,4);
      if(row<2)for(let level=2;level<h-1;level+=3.1){
        for(let j=-2;j<=2;j++){
          const glow=Math.cos(i*13+level*9+j*7)>.53;
          box(glow?lit[i%3]:façade[0],xx+w/2,level,zz+j*2.13,.1,1.24,1.06);
        }
      }
    }
    ground(walls[1],132,-257,268,174,-.04);
    const marble=material(0xa9a9a0,{roughness:.72});
    const memorialX=91, memorialZ=-101;
    box(marble,memorialX,3.7,memorialZ,21.5,7.4,11.5);
    box(concrete,memorialX,7.52,memorialZ,22.5,.33,12.15);
    for(const [xx,zz,scale] of [[91,-101,1],[81,-96.5,.42],[101,-96.5,.42],[81,-105.5,.42],[101,-105.5,.42]]) {
      cylinder(marble,xx,7.58+scale*1.25,zz,scale*7.4,scale*2.5);
      sphere(marble,xx,7.58+scale*2.92,zz,scale*4.0,scale*3.4,scale*4.0);
      cylinder(concrete,xx,7.58+scale*6.05,zz,scale*.57,scale*.52,true);
    }
    for(let i=0;i<7;i++) box(lit[i%3],82+i*3,4.27,-95.22,.66,1.43,.075);
    for(let i=0;i<21;i++) {
      const xx=22+rng()*104, zz=-82-rng()*49;
      if(Math.abs(xx-memorialX)<15 && Math.abs(zz-memorialZ)<11) continue;
      box(walls[i%4],xx,3+rng()*1.2,zz,4+rng()*5,6+rng()*3,5+rng()*3);
    }
  }
}

export function addFloatel(k) {
  const {box,sphere,cylinder,beam,mesh,material,registerLight,label}=k;
  const hull=material(0x293c42,{metalness:.44,roughness:.58});
  const cream=material(0xdad2bc,{roughness:.69,...photoMaps('plaster',{repeatX:1.7,repeatY:1.08,bump:.029})});
  const red=material(0x6c3d31,{roughness:.68});
  const trim=material(0x59696a,{metalness:.53,roughness:.40});
  const deck=material(0x796653,{...photoMaps('oxide',{repeatX:3.01,repeatY:5.7,bump:.036}),roughness:.72});
  const caulk=material(0x403832,{roughness:.88});
  const charcoal=material(0x353c3c,{roughness:.62,metalness:.28});
  const fabric=material(0x9b856d,{...photoMaps('zari',{repeatX:1.21,repeatY:1.1,bump:.023}),roughness:.94});
  const cap=material(0x93775b,{roughness:.55,...photoMaps('oxide',{bump:.027})});
  const cloth=material(0xdfcaad,{roughness:.97});
  const china=material(0xdad3bb,{roughness:.31});
  const glass=material(0x6a929f,{transparent:true,opacity:.14,depthWrite:false,roughness:.21,metalness:.2});
  const bulb=new T.MeshBasicMaterial({color:0xffd1a0});
  const x=-8.2,z=-40,y=1.3;
  const port=[[-15.7,1.14],[-14.2,2.50],[-12.4,3.31],[-8.8,3.61],[-4.0,3.73],
    [4.0,3.73],[8.8,3.61],[12.4,3.31],[14.2,2.50],[15.7,1.14]];
  const shellPoints=[],indices=[];
  for(const [i,[zz,span]] of port.entries()){
    for(const [yy,s] of [[-.58,.82],[.18,.94],[1.10,1]]) shellPoints.push(x-span*s,yy,z+zz,x+span*s,yy,z+zz);
    if(i===0)continue;
    for(const side of [0,1])for(let tier=0;tier<2;tier++){
      const previous=(i-1)*6+side+tier*2,current=i*6+side+tier*2;
      indices.push(previous,previous+2,current,previous+2,current+2,current);
    }
  }
  const hullMesh=new T.BufferGeometry();
  hullMesh.setAttribute('position',new T.Float32BufferAttribute(shellPoints,3));
  hullMesh.setIndex(indices);hullMesh.computeVertexNormals();
  hull.side=T.DoubleSide;
  mesh(hullMesh,hull,0,0,0);
  for(const side of [-1,1])for(let i=1;i<port.length;i++){
    const [a,r]=port[i-1],[b,q]=port[i];
    beam(red,[x+side*r*.901,-.17,z+a],[x+side*q*.901,-.17,z+b],.14,.067);
    beam(trim,[x+side*r*.99,1.14,z+a],[x+side*q*.99,1.14,z+b],.045,.067);
  }
  box(hull,x,.22,z,5.5,1.40,29.10);
  for(const sign of [-1,1]) {
    box(hull,x,.21,z+sign*15.52,2.43,1.45,.23);
    box(cream,x,y+.48,z+sign*14.36,5.1,1.10,.19);
    box(trim,x,y+1.01,z+sign*14.36,5.2,.069,.26);
  }
  box(deck,x,1.22,z,7.23,.22,28.5);
  const stairX=-5.43,stairFoot=-29.23,stairTop=-35.19;
  for(const [xx,zz,w,d] of [[-8.20,-44.45,7.29,18.57],[-8.66,-31.99,6.37,6.44],[-4.655,-31.99,.20,6.44]]){
    box(cream,xx,4.33,zz,w,.23,d);
    box(deck,xx,4.464,zz,w-.05,.084,d-.02);
    box(cream,xx,4.064,zz,w-.08,.225,d-.02);
  }
  for(let i=0;i<20;i++){
    const yy=1.34+(i+1)*.157,zz=stairFoot-(i+.5)*.298;
    box(deck,stairX,yy-.047,zz,.935,.097,.31);
    box(charcoal,stairX,yy-.088,zz,.895,.041,.27);
    if(i%3===0)for(const edge of [-1,1])box(trim,stairX+edge*.455,yy+.46,zz,.046,.925,.046);
  }
  for(const side of [-1,1])beam(cap,[stairX+side*.453,2.23,stairFoot],[stairX+side*.453,5.39,stairTop],.07,.056);
  for(let i=-7;i<=7;i++){
    box(caulk,x+i*.45,1.335,z,.014,.006,27.82);
    box(caulk,x+i*.453,4.512,-44.38,.012,.006,18.53);
  }
  for(const xx of [-11.68,-4.68]) {
    for(let zz=-53;zz<-28;zz+=2.4) {
      box(trim,xx,y+.49,zz,.081,.99,.077);
      box(trim,xx,5.01,zz,.071,1.12,.071);
      box(glass,xx,4.99,zz+1.20,.043,.96,2.35);
    }
    box(trim,xx,5.57,-41.3,.068,.072,24.64);
    box(cream,xx,1.63,xx<-8?-41.2:-43.7,.11,.59,xx<-8?23.6:18.5);
    for(let zz=-51.65;zz<-30;zz+=2.09) {
      if(xx>-8 && zz>-34.6 && zz<-30.7) continue;
      box(cream,xx,2.90,zz,.12,2.46,.102);
      box(glass,xx,2.99,zz+1.04,.038,1.88,2.02);
      box(trim,xx,3.77,zz+1.04,.06,.06,2.06);
      box(bulb,xx,4.195,zz,.108,.100,.108);
    }
  }
  box(cream,x,2.78,-53.03,6.88,2.89,.17);
  box(deck,-.88,.57,-32.25,8.42,.13,2.18);
  beam(trim,[-4.6,1.34,-32.25],[2.91,.34,-32.25],.16,2.03);
  for(const zz of [-33.34,-31.19]) beam(trim,[-4.65,2.25,zz],[3.1,1.16,zz],.071);
  // Wooden slats follow the gangway slope between the bank and the deck.
  for(let i=0;i<42;i++){
    const f=i/41,xx=2.86-7.41*f,yy=.437+f*.996;
    box(i%6===0?cap:deck,xx,yy,-32.25,.174,.042,2.06);
    if(i%6===0)for(const zz of [-33.34,-31.19]){
      cylinder(trim,xx,yy+.39,zz,.062,.89);
      cylinder(bulb,xx,yy+.846,zz,.09,.09);
    }
  }
  for(const zz of [-33.54,-30.96]){
    cylinder(cap,-4.54,2.69,zz,.115,2.75);
    cylinder(trim,-4.54,3.99,zz,.22,.14);
    registerLight(-4.26,3.42,zz,8,0xffc78a);
  }
  box(charcoal,-4.54,3.64,-32.25,.12,.69,2.98);
  label('POLO FLOATEL',-4.465,3.64,-32.25,2.93,.65,Math.PI/2);
  for(let i=0;i<34;i++){
    const f=i/33,zz=-52.8+f*23.8;
    const height=5.5-.38*Math.abs(Math.sin(f*Math.PI*4));
    sphere(bulb,-4.51,height,zz,.051,.071,.051);
    if(i>0)beam(charcoal,[-4.51,height,zz],[-4.51,5.5-.38*Math.abs(Math.sin((i-1)/33*Math.PI*4)),zz-23.8/33],.014);
  }
  const seats=[];
  for(const zz of [-49.15,-44.2,-39.2]) {
    registerLight(x,3.61,zz,22,0xffc786);
    cylinder(cream,x,3.78,zz,.57,.14);
    sphere(bulb,x,3.64,zz,.19,.10,.19);
    for(const xx of [-10.26,-6.71]) {
      cylinder(cloth,xx,2.09,zz,1.10,.097);
      cylinder(trim,xx,1.67,zz,.095,.78);
      for(const dz of [-.88,.88]) {
        const chairZ=zz+dz;
        box(charcoal,xx,1.735,chairZ,.47,.059,.45);
        sphere(fabric,xx,1.779,chairZ,.229,.064,.220);
        for(const dx of [-.212,.212]){
          beam(charcoal,[xx+dx,1.74,chairZ+dz*.14],[xx+dx*.93,2.30,chairZ+dz*.33],.041);
          beam(charcoal,[xx+dx,2.30,chairZ+dz*.33],[xx-dx,2.30,chairZ+dz*.33],.041);
        }
        for(let i=0;i<6;i++)box(cap,xx,1.86+i*.064,chairZ+dz*(.22+i*.018),.39,.032,.029);
        for(const dx of [-.17,.17]) box(trim,xx+dx,1.52,zz+dz,.045,.43,.34);
      }
      for(const dz of [-.25,.25]) {
        cylinder(china,xx+.085,2.15,zz+dz,.26,.025);
        cylinder(glass,xx-.23,2.21,zz+dz,.104,.14,true);
      }
      const vase=mesh(new T.LatheGeometry([
        new T.Vector2(.065,0),new T.Vector2(.079,.042),new T.Vector2(.062,.118),new T.Vector2(.033,.159),
        new T.Vector2(.038,.202),new T.Vector2(.024,.208),new T.Vector2(.019,.170),
      ],23),china,xx,2.14,zz);
      vase.rotation.y=.18;
      for(let j=0;j<5;j++){
        const dx=.078*Math.cos(j*2.4),dz=.078*Math.sin(j*2.4);
        beam(trim,[xx,2.33,zz],[xx+dx,2.49,zz+dz],.006);
        sphere(j%2?red:cloth,xx+dx,2.49,zz+dz,.044,.049,.045);
      }
      for(const side of [-1,1]){
        box(fabric,xx+.232,2.177,zz+side*.25,.116,.037,.161,.15);
        for(const offset of [-.16,.17])cylinder(china,xx+.032,2.156,zz+side*.25+offset,.082,.030);
      }
      const hit=mesh(new T.BoxGeometry(1.16,.11,1.19),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),xx,2.15,zz);
      hit.userData.part='floatel-seat';
      seats.push(hit);
    }
  }
  for(const zz of [-48.9,-43.5,-38.1]) {
    for(const dx of [-2.94,0,2.94]) box(charcoal,x+dx,6.868,zz,.089,.104,4.71);
    for(let i=-6;i<=6;i++)box(cap,x,6.91,zz+i*.34,6.08,.056,.121);
    for(const xx of [-11.1,-5.3]) for(const dz of [-2,2]) box(trim,xx,5.68,zz+dz,.106,2.4,.108);
    box(cap,x,5.31,zz,1.62,.11,.71);
    for(const dx of [-.66,.66]) for(const dz of [-.96,.96]){
      cylinder(charcoal,x+dx,4.855,zz+dz,.095,.70);
      cylinder(deck,x+dx,5.21,zz+dz,.39,.080);
    }
    box(deck,x,4.91,zz,.15,.78,.39);
    box(bulb,x,6.71,zz,.28,.16,.28);
  }
  for(const zz of [-51.7,-46.7,-41.7,-36.7,-31.7]) {
    const buoy=mesh(new T.TorusGeometry(.32,.075,8,22),cloth,-11.83,2.2,zz);
    buoy.rotation.y=Math.PI/2;
    box(red,-11.83,2.45,zz,.11,.085,.24);
  }
  label('POLO FLOATEL',-11.94,4.08,-41.64,6,.57,-Math.PI/2);
  label('RIVERSIDE DINING',-5.1,3.5,-31.42,3.55,.41);
  return {
    seats,
    sheltered(x,z,y){return x>-11.5&&x<-4.8&&z>-52.95&&z<-29.10&&y<5.04;},
    sit:[-10.27,2.53,-38.31,-1,0,.015],
    stand:[-9.22,3.02,-36.8,-1,0,.03],
    walk(nx,nz,level) {
      const stair=Math.abs(nx-stairX)<.42;
      const stepArea=nz>stairTop&&nz<stairFoot;
      if(stepArea&&Math.abs(nx-stairX)>.42&&Math.abs(nx-stairX)<.67)return false;
      if(level>5 && !stair) return nx>-11.43&&nx<-5.12&&nz>-53.35&&nz<-28.98;
      const onPier=nz>-33.18&&nz<-31.32&&nx>-5&&nx<3.55;
      const onShip=nx>-11.42&&nx<-4.96&&nz>-53&&nz<-28.2;
      if(onPier) return true;
      return onShip&&!seats.some(seat=>Math.hypot(nx-seat.position.x,nz-seat.position.z)<.66);
    },
    height(nx,nz,level) {
      if(Math.abs(nx-stairX)<.44&&nz<=stairFoot+.14&&nz>=stairTop-.19)
        return 3.02+3.17*T.MathUtils.clamp((stairFoot-nz)/(stairFoot-stairTop),0,1);
      if(level>5) return 6.19;
      return 3.02-.96*T.MathUtils.clamp((nx+4.86)/7.65,0,1);
    },
  };
}

// Project a recessed room onto each pane. The reveal moves with the
// viewer, while curtains and frames stay attached to the glass.
function windowFinish(mat){
  mat.onBeforeCompile=shader=>{
    const vary='varying vec2 paneUV; varying vec3 paneEye; varying float unitSeed;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      paneUV=uv;
      paneEye=vec3(0.,0.,1.);
      unitSeed=.5;
      #ifdef USE_INSTANCING
        vec3 center=instanceMatrix[3].xyz;
        vec3 eye=cameraPosition-center;
        paneEye=length(instanceMatrix[0].xyz)>length(instanceMatrix[2].xyz)?eye:eye.zyx;
        unitSeed=fract(dot(center,vec3(.173,.317,.712)));
      #endif
    `);
    shader.fragmentShader=vary+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 q=paneUV-.5;
      vec2 depth=q-.18*paneEye.xy/max(abs(paneEye.z),1.);
      float rear=1.-smoothstep(.43,.46,max(abs(depth.x),abs(depth.y)));
      float curtain=smoothstep(.24+.18*unitSeed,.27+.18*unitSeed,abs(q.x));
      float pleat=.57+.18*sin(q.x*119.);
      float rail=1.-smoothstep(.003,.014,abs(q.x-.12));
      float shade=mix(.44+.28*unitSeed,.94,rear);
      shade=mix(shade,pleat,curtain);
      shade*=1.-.86*max(rail,smoothstep(.467,.492,max(abs(q.x),abs(q.y))));
      shade*=1.-.28*smoothstep(.16,.23,-q.y);
      diffuseColor.rgb*=shade;
      totalEmissiveRadiance*=shade;
      float glint=pow(1.-abs(normalize(paneEye).z),3.);
      totalEmissiveRadiance+=vec3(.045,.074,.118)*glint*shade;
    `);
  };
}
