import { sunset } from './atmosphere.js';
import * as T from 'three';
import { endZ, roadAngle, roadChapter, roadPosition, roadX, roadY, startZ, stops } from './bypass-road.js';
import { badgeMaterial, beveledTrim, consoleSurface, curvedPanel, makeM4Materials } from './m4-trim.js';

const cube=new T.BoxGeometry();
const wheelGeometry=new T.CylinderGeometry(.335,.335,.195,27);
const turn=new T.Vector3();
const normal=new T.Vector3();
const point=new T.Vector3();

function part(group,geometry,material,x,y,z,sx=1,sy=1,sz=1) {
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.scale.set(sx,sy,sz);
  group.add(mesh);
  return mesh;
}

function connect(group,mat,a,b,w,d=w) {
  const from=new T.Vector3(...a), to=new T.Vector3(...b);
  const mid=from.clone().lerp(to,.5);
  const mesh=part(group,cube,mat,mid.x,mid.y,mid.z,w,from.distanceTo(to),d);
  mesh.quaternion.setFromUnitVectors(normal.set(0,1,0),to.sub(from).normalize());
  return mesh;
}

function shell(group,mat,rings,sections=44) {
  const p=[],idx=[];
  for(const [j,[y,z,w,d]] of rings.entries()){
    for(let i=0;i<=sections;i++){
      const a=i*2*Math.PI/sections,s=Math.sin(a),c=Math.cos(a);
      p.push(Math.sign(s)*Math.pow(Math.abs(s),.52)*w,y,z+Math.sign(c)*Math.pow(Math.abs(c),.53)*d);
      if(i>0&&j>0){
        const q=j*(sections+1)+i;
        idx.push(q-1,q-sections-2,q,q,q-sections-2,q-sections-1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return part(group,g,mat,0,0,0);
}

function makeM4(scene) {
  const car=new T.Group();
  car.visible=false;
  car.userData.rainBounds=[.93,1.23,.36,1.54];
  scene.add(car);
  const inside=new T.Group(), exterior=new T.Group(), touchParts=[];
  function touch(mesh,id,title){
    Object.assign(mesh.userData,{part:id,title});
    touchParts.push(mesh);
    return mesh;
  }
  car.add(inside,exterior);
  const make=(color,props={})=>new T.MeshStandardMaterial({color,...props});
  const paint=new T.MeshPhysicalMaterial({color:0x29465f,metalness:.64,roughness:.29,clearcoat:1,clearcoatRoughness:.21,side:T.DoubleSide});
  const trim=make(0x181e20,{roughness:.53});
  const tire=make(0x1a1b1b,{roughness:.91});
  const metal=make(0x868580,{roughness:.32,metalness:.78});
  const {dash:soft,oxblood:tan,redPerforated:seats,carbon,stitch}=makeM4Materials();
  const piano=make(0x161b1c,{metalness:.37,roughness:.27});
  const thread=make(0x98817f,{roughness:.88});
  const sideGlass=make(0x95b3be,{roughness:.11,transparent:true,opacity:.11,depthWrite:false,side:T.DoubleSide});
  const climate=new T.MeshBasicMaterial({color:0xb69279});
  const satin=make(0x8b929a,{metalness:.73,roughness:.35});
  const alcantara=make(0x212326,{roughness:.95});
  const wheelLeather=make(0x15191e,{bumpMap:soft.bumpMap,bumpScale:.008,roughness:.76});
  const mirrorGlass=make(0x506069,{metalness:.93,roughness:.14,envMapIntensity:1.28});
  const bonnetTrim=make(0x172c38,{roughness:.29,metalness:.65});
  const mirrorProfile=[[-.133,-.031],[-.137,.017],[-.100,.063],[.115,.062],[.139,.017],[.115,-.040],[-.085,-.050]];
  const blue=new T.MeshBasicMaterial({color:0x5e8ab9});
  const red=new T.MeshBasicMaterial({color:0xcf453f,toneMapped:false});
  const mRed=make(0xb80f22,{roughness:.47,metalness:.09});
  const headlight=new T.MeshBasicMaterial({color:0xf2e8d6});
  const blackGlass=make(0x122029,{roughness:.28,metalness:.47,side:T.DoubleSide});
  const outerGlass=make(0x20333c,{roughness:.25,metalness:.48,transparent:true,opacity:.81,side:T.DoubleSide});
  const cabinCover=new T.Group();
  exterior.add(cabinCover);

  shell(exterior,paint,[[.25,.03,0,0],[.26,.02,.88,2.34],[.41,0,.94,2.45],[.67,.03,.975,2.43],[.79,-.09,.934,2.26],[.82,-.11,.89,2.19]]);
  shell(exterior,paint,[[.41,-1.75,.88,.66],[.61,-1.78,.92,.64],[.83,-1.77,.92,.59],[.905,-1.66,.82,.58],[.947,-1.56,.42,.37],[.952,-1.58,0,0]]);
  shell(exterior,paint,[[1.46,.26,.755,.87],[1.51,.28,.717,.854],[1.55,.28,.50,.72],[1.555,.28,0,0]]);
  const bonnet=consoleSurface([
    [-2.365,.839,0,1.44],[-2.210,.861,0,1.57],[-1.93,.892,0,1.66],
    [-1.66,.925,0,1.67],[-1.32,.923,0,1.59],[-1.198,.908,0,1.53],
  ]);
  part(exterior,bonnet,paint,0,0,0);
  for(const side of [-1,1]){
    connect(exterior,paint,[side*.494,.884,-2.21],[side*.361,.939,-1.31],.028,.020);
    connect(exterior,bonnetTrim,[side*.761,.863,-2.24],[side*.778,.912,-1.34],.009,.012);
  }
  shell(exterior,paint,[[.78,1.56,.88,.74],[.835,1.57,.86,.67],[.86,1.58,.72,.57],[.866,1.59,0,0]]);
  shell(cabinCover,outerGlass,[[.816,.11,.898,1.44],[1.17,.23,.82,1.22],[1.482,.29,.758,.89]]);
  for(const side of [-1,1]) {
    connect(cabinCover,trim,[side*.895,.825,-1.085],[side*.745,1.477,-.577],.065);
    connect(cabinCover,trim,[side*.896,.825,.39],[side*.746,1.486,.27],.044);
    connect(cabinCover,paint,[side*.893,.825,1.36],[side*.740,1.479,1.08],.071);
  }
  const wheels=[];
  for(const x of [-1.001,1.001]) for(const z of [-1.51,1.51]) {
    const pivot=new T.Group();
    pivot.position.set(x,.329,z);
    exterior.add(pivot);
    const wheel=new T.Group();
    pivot.add(wheel);
    wheels.push({pivot,wheel,front:z<0});
    const rubber=part(wheel,wheelGeometry,tire,0,0,0);
    rubber.rotation.z=Math.PI/2;
    const alloy=part(wheel,wheelGeometry,metal,Math.sign(x)*.1,0,0,.72,.12,.72);
    alloy.rotation.z=Math.PI/2;
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      const spoke=part(wheel,cube,trim,Math.sign(x)*.121,Math.sin(a)*.145,Math.cos(a)*.145,.013,.18,.056);
      spoke.rotation.x=-a+Math.PI/2;
    }
  }

  for(const s of [-1,1]){
    part(exterior,cube,blackGlass,s*.199,.584,-2.442,.36,.45,.057);
    for(const y of [.382,.778]) part(exterior,cube,carbon,s*.199,y,-2.469,.35,.035,.028);
    for(let i=-3;i<=3;i++) part(exterior,cube,metal,s*.199,.578+i*.047,-2.474,.303,.010,.019);
    part(exterior,cube,blackGlass,s*.68,.717,-2.41,.422,.164,.050);
    part(exterior,cube,headlight,s*.682,.755,-2.441,.414,.038,.039);
    part(exterior,cube,headlight,s*.815,.70,-2.438,.095,.031,.042);
    part(exterior,cube,red,s*.666,.700,2.433,.456,.065,.064);
    part(exterior,cube,trim,s*.63,.354,2.402,.319,.086,.077);
    part(exterior,cube,metal,s*.959,.803,.42,.042,.046,.225);
  }
  part(exterior,cube,trim,0,.38,-2.43,.81,.11,.05);

  // Driver's seating position and physical cabin are right-hand drive.
  part(inside,cube,trim,0,.32,.14,1.82,.13,3.12);
  const dashZ=-.93;
  shell(inside,soft,[[.50,dashZ,.89,.32],[.69,dashZ,.92,.37],[.82,dashZ-.04,.91,.385],
    [.89,dashZ-.07,.892,.35],[.927,dashZ-.082,.856,.278],[.936,dashZ-.082,.74,.245]]);
  part(inside,curvedPanel(-.045,.801,-.538,1.64,.127,.098),carbon,0,0,0);
  part(inside,curvedPanel(-.020,.739,-.531,1.65,.016,.096),satin,0,0,0);
  part(inside,curvedPanel(-.019,.730,-.531,1.62,.004,.096),blue,0,0,0);
  const vents=[[-.261,.058],[-.306,.022],[-.272,-.058],[.247,-.058],[.281,.018],[.240,.060]];
  const innerVents=vents.map(([x,y])=>[x*.936,y*.82]);
  part(inside,beveledTrim(vents,.023,.010),satin,-.063,.733,-.536);
  part(inside,beveledTrim(innerVents,.019,.006),piano,-.063,.733,-.515);
  for(const x of [-.211,.080]){
    for(let i=0;i<5;i++) part(inside,cube,trim,x,.700+i*.014,-.485,.218,.008,.034);
    for(let i=0;i<7;i++) part(inside,cube,carbon,x-.092+i*.026,.700,-.492,.009,.042,.027);
    part(inside,beveledTrim([[-.036,-.006],[.036,-.006],[.037,.006],[-.037,.006]],.012,.002),satin,x,.738,-.461);
  }
  for(const [x,s] of [[-.754,-1],[.769,1]]){
    const edge=vents.map(([xx,y])=>[xx*.38*s,y*.71]);
    part(inside,beveledTrim(edge,.030,.008),satin,x,.780,-.582);
    part(inside,beveledTrim(edge.map(([xx,y])=>[xx*.91,y*.84]),.026,.003),piano,x,.780,-.550);
    for(let i=0;i<4;i++) part(inside,cube,trim,x,.753+i*.015,-.516,.185,.006,.021);
  }
  const strip=[[-.235,.028],[.219,.028],[.247,.009],[.228,-.022],[-.223,-.022],[-.248,-.005]];
  part(inside,beveledTrim(strip,.018,.010),piano,-.056,.625,-.519);
  for(const x of [-.267,.135]){
    part(inside,new T.CircleGeometry(.017,24),satin,x,.623,-.487);
    part(inside,new T.CircleGeometry(.012,24),trim,x,.623,-.486);
  }
  for(let i=0;i<9;i++) part(inside,cube,climate,-.228+i*.037,.624,-.487,.015,.005,.003);
  part(inside,new T.PlaneGeometry(.027,.017),badgeMaterial('△','#e17161','#232329'),-.056,.638,-.477);
  connect(inside,stitch,[-.841,.884,-.697],[-.425,.891,-.668],.004);
  connect(inside,stitch,[-.425,.891,-.668],[-.080,.887,-.653],.004);
  for(const s of [-1,1]){
    const x=s*.88;
    shell(inside,soft,[[.46,.28,.074,1.04],[.67,.28,.102,1.075],[.81,.253,.101,1.04],[.888,.23,.079,.92]]).position.x=x;
    part(inside,cube,tan,x-s*.085,.58,.28,.091,.32,1.91);
    part(inside,cube,carbon,x-s*.090,.781,.17,.081,.053,1.80);
    connect(inside,satin,[x-s*.145,.813,-.659],[x-s*.157,.783,-.254],.013);
    connect(inside,satin,[x-s*.157,.783,-.254],[x-s*.158,.703,.108],.017);
    const doorPull=part(inside,new T.TorusGeometry(.065,.008,8,32,.86*Math.PI),satin,x-s*.156,.774,-.336,1,.48,1);
    doorPull.rotation.y=s*Math.PI/2;
    const doorSpeaker=new T.CircleGeometry(.106,32);
    part(inside,doorSpeaker,trim,x-s*.154,.624,-.544,1,.86,1).rotation.y=-s*Math.PI/2;
    for(let u=0;u<6;u++){
      for(let v=0;v<4;v++) part(inside,cube,metal,x-s*.155,.581+v*.023,-.607+u*.021,.003,.004,.004);
    }
    part(inside,cube,blue,x-s*.149,.799,.17,.013,.005,1.57);
    connect(inside,stitch,[x-s*.131,.680,-.61],[x-s*.131,.663,1.10],.009);
    for(const z of [.14,.47,.79]) part(inside,cube,thread,x-s*.141,.655,z,.012,.016,.28);
    part(inside,cube,metal,x-s*.161,.767,-.16,.093,.035,.239);
    part(inside,cube,soft,x-s*.147,.579,.29,.147,.105,.72);
    for(let i=0;i<4;i++) part(inside,cube,metal,x-s*.222,.629,.09-.053*i,.033,.012,.031);
    connect(inside,alcantara,[s*.912,.942,-1.20],[s*.771,1.497,-.552],.072,.094);
    connect(inside,alcantara,[s*.776,1.494,-.553],[s*.745,1.486,1.34],.055,.100);
    connect(inside,soft,[s*.755,1.48,.88],[s*.898,.913,.91],.105,.122);
    const sidePane=new T.BufferGeometry();
    sidePane.setAttribute('position',new T.Float32BufferAttribute([
      s*.88,.91,-1.14,s*.745,1.48,-.53,s*.753,1.48,.84,s*.922,.91,.84],3));
    sidePane.setIndex([0,1,2,0,2,3]);
    sidePane.computeVertexNormals();
    part(inside,sidePane,sideGlass,0,0,0);
    const baseX=s*.994;
    connect(inside,carbon,[s*.861,.930,-.892],[s*1.065,.958,-.929],.063,.097);
    connect(cabinCover,carbon,[s*.861,.930,-.892],[s*1.065,.958,-.929],.063,.097);
    for(const group of [inside,cabinCover]){
      part(group,beveledTrim(mirrorProfile,.086,.014),paint,baseX+s*.064,1.002,-.971).rotation.y=s*.19;
      part(group,beveledTrim(mirrorProfile.map(([x,y])=>[x*.91,y*.89]),.017,.007),piano,baseX+s*.058,1.002,-.885).rotation.y=s*.19;
      part(group,beveledTrim(mirrorProfile.map(([x,y])=>[x*.82,y*.75]),.004,.003),mirrorGlass,baseX+s*.056,1.001,-.865).rotation.y=s*.19;
    }
    const xx=s*.435;
    part(inside,new T.SphereGeometry(1,19,14),seats,xx,.487,.64,.30,.088,.402);
    const back=part(inside,new T.SphereGeometry(1,19,14),seats,xx,.85,.943,.292,.417,.14);
    back.rotation.x=-.14;
    part(inside,new T.SphereGeometry(1,24,15),tan,xx,1.242,1.001,.227,.161,.107);
    part(inside,new T.SphereGeometry(1,21,16),carbon,xx,1.115,1.054,.253,.244,.097);
    part(inside,new T.PlaneGeometry(.119,.044),badgeMaterial('M4','#f0d3cc','#3d3338'),xx,1.169,.869).rotation.y=Math.PI;
    for(const side of [-1,1]){
      connect(inside,stitch,[xx+side*.193,.67,.867],[xx+side*.198,1.142,.895],.010);
      const bolster=part(inside,new T.SphereGeometry(1,22,15),tan,xx+side*.231,.856,.871,.068,.354,.112);
      bolster.rotation.z=side*.194;
    }
    for(const dx of [-.24,.24]){
      part(inside,new T.SphereGeometry(1,14,10),tan,xx+dx,.535,.64,.084,.081,.367);
      connect(inside,thread,[xx+dx*.76,.572,.327],[xx+dx*.76,.575,.886],.007);
    }
  }
  part(inside,cube,alcantara,0,1.527,.47,1.44,.039,1.91);
  const visor=beveledTrim([[-.244,-.020],[.234,-.023],[.240,.011],[-.217,.018]],.098,.011);
  for(const x of [-.436,.427]) part(inside,visor,alcantara,x,1.497,-.459);
  part(inside,cube,trim,-.007,1.499,-.307,.188,.029,.201);
  for(const x of [-.073,.072]) part(inside,cube,blackGlass,x,1.479,-.280,.044,.004,.082);
  part(inside,cube,piano,-.014,1.415,-.516,.305,.071,.044);
  const rearTarget=new T.WebGLRenderTarget(224,76,{depthBuffer:true,stencilBuffer:false});
  rearTarget.texture.repeat.x=-1;
  rearTarget.texture.offset.x=1;
  const rearCamera=new T.PerspectiveCamera(35,224/76,.14,3600);
  const mirrorMaterial=new T.MeshBasicMaterial({map:rearTarget.texture,color:0x9caaba});
  touch(part(inside,new T.PlaneGeometry(.282,.053),mirrorMaterial,-.014,1.414,-.491),'m4-mirror','Rear-view mirror');
  connect(inside,soft,[-.015,1.433,-.534],[-.012,1.525,-.563],.036);
  const screenBounce=new T.PointLight(0x9db2d8,.83,1.85,1.6);
  screenBounce.position.set(.188,1.05,-.488);
  const lampBounce=new T.PointLight(0xffbf92,.83,2.18,1.65);
  lampBounce.position.set(.28,1.388,.43);
  inside.add(screenBounce,lampBounce);
  const mirrorPosition=new T.Vector3(),mirrorLook=new T.Vector3();
  let nextMirror=0;
  function renderMirror(renderer,time,frameTime) {
    if(time<nextMirror) return;
    nextMirror=time+(frameTime>.085?.91:.40);
    rearCamera.position.copy(car.localToWorld(mirrorPosition.set(0,1.49,2.13)));
    rearCamera.lookAt(car.localToWorld(mirrorLook.set(0,1.40,48)));
    const previous=renderer.getRenderTarget();
    const shadow=renderer.shadowMap.autoUpdate;
    car.visible=false;
    renderer.shadowMap.autoUpdate=false;
    try {
      renderer.setRenderTarget(rearTarget);
      renderer.render(scene,rearCamera);
    } finally {
      renderer.setRenderTarget(previous);
      renderer.shadowMap.autoUpdate=shadow;
      car.visible=true;
    }
  }
  const consoleRows=[[-.518,.594,-.061,.423],[-.381,.680,-.051,.383],[-.238,.734,-.016,.361],
    [.029,.729,.015,.372],[.359,.715,.035,.376],[.620,.721,.040,.334]];
  part(inside,cube,trim,.020,.494,.222,.379,.304,1.19);
  part(inside,consoleSurface(consoleRows),carbon,0,0,0);
  for(const sign of [-1,1]){
    for(let i=0;i<consoleRows.length-1;i++){
      const [za,ya,xa,wa]=consoleRows[i], [zb,yb,xb,wb]=consoleRows[i+1];
      connect(inside,satin,[xa+sign*wa*.5,ya+.008,za],[xb+sign*wb*.5,yb+.008,zb],.014);
    }
  }
  part(inside,consoleSurface([[-.186,.735,.011,.307],[.12,.728,.024,.321],[.371,.720,.033,.310]]),piano,0,0,0);
  part(inside,cube,tan,.040,.755,.589,.315,.109,.382);
  part(inside,cube,stitch,.040,.809,.589,.289,.005,.325);
  part(inside,new T.CylinderGeometry(.058,.064,.027,38),satin,-.067,.746,.226);
  touch(part(inside,new T.CylinderGeometry(.048,.048,.007,34),piano,-.067,.762,.226),'m4-idrive','iDrive controller');
  for(let i=0;i<26;i++){
    const a=i*Math.PI*2/26;
    part(inside,cube,piano,-.067+Math.cos(a)*.058,.745,.226+Math.sin(a)*.058,.004,.016,.004);
  }
  const gear=touch(part(inside,new T.SphereGeometry(1,40,25),wheelLeather,.021,.852,-.041,.035,.070,.043),'m4-selector','Gear selector');
  gear.rotation.x=-.30;
  connect(inside,satin,[.016,.749,-.001],[.018,.843,-.029],.035,.038);
  for(const side of [-1,1]){
    connect(inside,satin,[.019+side*.022,.818,-.004],[.019+side*.034,.896,-.039],.007);
    connect(inside,stitch,[.019+side*.030,.817,-.009],[.019+side*.038,.890,-.041],.003);
  }
  part(inside,beveledTrim([[-.019,-.022],[.019,-.022],[.021,.024],[-.020,.023]],.005,.004),piano,.019,.861,.004).rotation.x=-.29;
  part(inside,new T.PlaneGeometry(.027,.034),badgeMaterial('D','#c5dfe7'),.020,.861,.011).rotation.x=-.29;
  part(inside,new T.CylinderGeometry(.024,.025,.011,28),mRed,.137,.747,-.087);
  for(const z of [-.016,.043,.101,.159]) part(inside,cube,trim,.137,.744,z,.052,.011,.034);
  for(const z of [.087,.163,.290]) part(inside,cube,climate,.113,.749,z,.022,.003,.008);
  for(const z of [.021,.105,.294]) part(inside,cube,trim,-.116,.749,z,.042,.008,.041);
  for(const x of [.375,.547]) {
    const pedal=part(inside,cube,metal,x,.390,-.862,.060,.185,.038);
    pedal.rotation.x=-.36;
  }

  touch(connect(inside,piano,[.488,.920,-.424],[.682,.927,-.413],.025,.023),'m4-wipers','Wiper stalk');
  touch(part(inside,new T.CylinderGeometry(.017,.016,.068,24),trim,.666,.927,-.414),'m4-wipers','Wiper stalk').rotation.z=Math.PI/2;
  const wheel=new T.Group();
  wheel.position.set(.431,.929,-.351);
  wheel.rotation.x=-.19;
  inside.add(wheel);
  const rimPoints=[];
  const innerPoints=[];
  for(let i=0;i<64;i++){
    const angle=i*Math.PI/32;
    const sx=Math.cos(angle),sy=Math.sin(angle);
    const xx=sx*.177, yy=Math.max(-.145,sy*.171);
    rimPoints.push(new T.Vector3(xx,yy,0));
    innerPoints.push(new T.Vector3(xx*.934,yy*.935,.018));
  }
  part(wheel,new T.TubeGeometry(new T.CatmullRomCurve3(rimPoints,true),68,.023,12,true),wheelLeather,0,0,0);
  part(wheel,new T.TubeGeometry(new T.CatmullRomCurve3(innerPoints,true),66,.003,5,true),stitch,0,0,0);
  part(wheel,cube,mRed,0,.176,.019,.022,.021,.012).rotation.x=-.25;
  touch(part(wheel,new T.SphereGeometry(1,27,18),trim,0,-.011,.034,.082,.066,.037),'m4-wheel','M steering wheel');
  for(const s of [-1,1]){
    const thumb=part(wheel,new T.SphereGeometry(1,22,15),wheelLeather,s*.143,.085,.010,.032,.042,.023);
    thumb.rotation.z=s*.37;
    connect(wheel,carbon,[s*.151,.019,-.002],[s*.055,-.021,.025],.047,.049);
    connect(wheel,metal,[s*.118,-.006,.015],[s*.060,-.039,.024],.013,.029);
    connect(wheel,carbon,[s*.028,-.146,.002],[s*.061,-.041,.021],.029,.032);
    connect(wheel,metal,[s*.034,-.143,.019],[s*.059,-.050,.032],.010,.019);
    part(wheel,cube,piano,s*.101,.022,.037,.071,.065,.023);
    for(let n=0;n<3;n++) part(wheel,cube,metal,s*(.083+n*.016),.013,.051,.009,.016,.003);
    const mButton=[[-.014,-.008],[.015,-.007],[.016,.007],[-.013,.010]];
    part(wheel,beveledTrim(mButton,.008,.005),mRed,s*.106,.069,.041).rotation.z=s*.18;
    part(wheel,new T.PlaneGeometry(.025,.011),badgeMaterial(s<0?'M1':'M2'),s*.106,.070,.055).rotation.z=s*.18;
    const paddle=part(wheel,cube,carbon,s*.115,.112,-.050,.028,.118,.022);
    paddle.rotation.z=s*-.21;
    part(wheel,new T.PlaneGeometry(.017,.020),badgeMaterial(s<0?'−':'+'),s*.118,.138,-.036);
  }
  part(wheel,new T.PlaneGeometry(.048,.021),badgeMaterial('M','#dfdadd','#242735'),0,-.113,.031);
  const badge=new T.MeshBasicMaterial({color:0xe1e3e3});
  part(wheel,new T.CircleGeometry(.026,34),piano,0,-.003,.072);
  part(wheel,new T.RingGeometry(.0205,.0223,32),badge,0,-.003,.073);
  const quarter=new T.CircleGeometry(.0128,12,0,Math.PI/2);
  for(let i=0;i<4;i++) {
    const q=part(wheel,quarter,i%2?blue:badge,0,-.003,.074);
    q.rotation.z=i*Math.PI/2;
  }

  const dash=document.createElement('canvas');
  dash.width=1024;dash.height=224;
  const draw=dash.getContext('2d');
  const display=new T.CanvasTexture(dash);
  display.colorSpace=T.SRGBColorSpace;
  const bezel=new T.MeshStandardMaterial({color:0x0c0e12,roughness:.25,metalness:.47});
  part(inside,curvedPanel(.090,.985,-.805,1.105,.224,.087),bezel,0,0,0);
  touch(part(inside,curvedPanel(.090,.985,-.798,1.076,.199,.087),new T.MeshBasicMaterial({map:display}),0,0,0),'m4-display','Curved display');
  let lastDisplay='', showVehicle=false;
  function drawDisplay(speed,mode,wipers,z) {
    const chapter=roadChapter(z);
    const key=[speed,mode,wipers,chapter,showVehicle,Math.floor(z/11)].join('|');
    if(key===lastDisplay) return;
    lastDisplay=key;
    const gradient=draw.createLinearGradient(0,0,0,224);
    gradient.addColorStop(0,'#111926');gradient.addColorStop(1,'#070a0e');
    draw.fillStyle=gradient;draw.fillRect(0,0,1024,224);
    draw.strokeStyle='#202e3a';draw.lineWidth=1;
    for(let x=20;x<490;x+=46) {
      draw.beginPath();draw.moveTo(x,38);draw.lineTo(x+28,121);draw.lineTo(x+40,178);draw.stroke();
    }
    for(let y=38;y<191;y+=23) {
      draw.beginPath();draw.moveTo(22,y);draw.lineTo(480,y+13);draw.stroke();
    }
    draw.strokeStyle='#3b6687';draw.lineWidth=8;
    draw.beginPath();draw.moveTo(102,166);draw.lineTo(164,119);draw.lineTo(269,110);draw.lineTo(315,62);draw.lineTo(409,48);draw.stroke();
    const progress=T.MathUtils.clamp((startZ-z)/(startZ-endZ),0,1);
    const mapX=102+307*progress,mapY=166-118*progress;
    draw.fillStyle='#a1d6fa';
    draw.beginPath();draw.arc(mapX,mapY,5,0,Math.PI*2);draw.fill();
    draw.fillStyle='#c5cede';draw.font='600 21px sans-serif';
    draw.fillText(chapter.split(' · ').at(-1).toUpperCase(),20,27);
    draw.fillStyle='#10151b';draw.fillRect(15,182,465,34);
    draw.font='15px sans-serif';draw.fillStyle='#bcd1de';
    draw.fillText('AJC Bose Road',24,204);draw.fillText('EM Bypass / Chingrighata',265,204);
    draw.strokeStyle='#496078';draw.lineWidth=4;
    draw.beginPath();draw.moveTo(703,178);draw.lineTo(631,151);draw.lineTo(611,86);draw.lineTo(641,40);draw.lineTo(709,25);draw.stroke();
    draw.beginPath();draw.moveTo(822,25);draw.lineTo(890,40);draw.lineTo(916,86);draw.lineTo(902,151);draw.lineTo(830,178);draw.stroke();
    for(let i=0;i<9;i++){
      draw.fillStyle=i/8<speed/92?(i>6?'#c95656':'#b37a53'):'#354354';
      draw.fillRect(710+i*13,28-i%3*1.2,10,5.5);
    }
    draw.fillStyle='#e5eaf1';draw.textAlign='center';draw.font='600 67px sans-serif';
    draw.fillText(speed,756,85);
    draw.font='17px sans-serif';draw.fillText('km/h',756,108);
    draw.fillStyle='#bccad8';draw.textAlign='left';draw.font='bold 17px sans-serif';
    draw.fillText(mode,958,56);
    if(wipers) draw.fillText('AUTO',943,183);
    if(showVehicle){
      draw.fillStyle='#121c28';draw.fillRect(14,36,467,139);
      draw.fillStyle='#dbcbb8';draw.font='600 25px sans-serif';draw.fillText('M4 COMPETITION',32,75);
      draw.fillStyle='#a9b9ca';draw.font='19px sans-serif';
      draw.fillText(wipers?'WIPERS  /  AUTO':'WIPERS  /  STANDBY',32,115);
      draw.fillText('DRIVE MODE  /  '+mode,32,147);
    }
    display.needsUpdate=true;
  }

  const windowGroup=new T.Group();
  windowGroup.position.set(0,.946,-1.197);
  windowGroup.rotation.x=Math.atan2(.603,.545);
  inside.add(windowGroup);
  const glassPoints=new T.BufferGeometry();
  glassPoints.setAttribute('position',new T.Float32BufferAttribute([-.922,0,0,.922,0,0,-.739,.814,0,.739,.814,0],3));
  glassPoints.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.099,1,.901,1],2));
  glassPoints.setIndex([0,1,2,1,3,2]);
  const mask=document.createElement('canvas');
  mask.width=192; mask.height=96;
  const mc=mask.getContext('2d');
  mc.fillStyle='#000'; mc.fillRect(0,0,192,96);
  const wiped=new T.CanvasTexture(mask);
  const uniforms={uWet:{value:0},uTime:{value:0},uMask:{value:wiped}};
  const rainGlass=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec2 pane; void main(){ pane=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:`
      varying vec2 pane;
      uniform sampler2D uMask;
      uniform float uWet,uTime;
      float hash(vec2 p){return fract(sin(dot(p,vec2(123.91,67.57)))*43758.5);}
      void main(){
        vec2 p=pane*vec2(105.,54.);
        vec2 cell=floor(p);
        float t=hash(cell);
        vec2 f=fract(p)-vec2(.14+t*.65,.21+hash(cell+3.)*.58);
        float drop=(1.-smoothstep(.085,.23,length(f*vec2(1.03,.79))))*step(.69,t);
        float gleam=(1.-smoothstep(.012,.072,length((f-vec2(-.04,.06))*vec2(1.0,1.9))))*drop;
        vec2 stream=pane*vec2(68.,13.);
        stream.y+=uTime*.71;
        float seed=hash(floor(stream));
        float trail=exp(-abs(fract(stream.x)-.20-.57*seed)*70.)
          *smoothstep(.04,.21,fract(stream.y))*(1.-smoothstep(.32,.93,fract(stream.y)))*step(.91,seed);
        float cleared=texture2D(uMask,pane).r;
        float water=(drop*.35+trail*.24+gleam*.25)*uWet*(1.-cleared*.96);
        vec3 tint=mix(vec3(.21,.32,.43),vec3(.81,.89,.96),drop*.47+gleam*.31+trail*.21);
        gl_FragColor=vec4(tint,.013+water+uWet*.044*(1.-cleared*.85));
        #include <colorspace_fragment>
      }`,
  });
  const glazing=part(windowGroup,glassPoints,rainGlass,0,0,.007);
  glazing.renderOrder=4;
  part(windowGroup,cube,soft,0,.819,0,1.51,.035,.05);
  const blades=[];
  for(const [x,length] of [[-.087,.62],[.647,.75]]){
    const pivot=new T.Group();
    pivot.position.set(x,.031,.022);
    windowGroup.add(pivot);
    const arc=[new T.Vector3(0,0,0),new T.Vector3(length*.34,.006,0),new T.Vector3(length*.60,.018,0)];
    part(pivot,new T.TubeGeometry(new T.CatmullRomCurve3(arc),14,.0105,6,false),trim,0,0,0);
    const rubber=part(pivot,cube,piano,length*.72,.025,.004,length*.55,.016,.022);
    rubber.rotation.z=-.076;
    part(pivot,cube,metal,length*.61,.019,.012,.054,.008,.008);
    part(windowGroup,new T.CircleGeometry(.032,18),carbon,x,.031,.019);
    blades.push({pivot,length});
  }
  let wiperPhase=0,lastMask=-1,lastTravel=0;
  function updateWipers(dt,time,wet,enabled) {
    uniforms.uWet.value=wet;
    uniforms.uTime.value=time;
    const previous=wiperPhase;
    if(enabled || wiperPhase>.001) {
      const phase=wiperPhase+dt*(.64+wet*.16);
      wiperPhase=phase>=1?(enabled?phase%1:0):phase;
    }
    const travel=Math.pow(Math.sin(wiperPhase*Math.PI),1.28);
    const bladeAngle=(value,index)=>3.075-index*.042-(1.66-index*.068)*value;
    for(const [i,{pivot}] of blades.entries()) pivot.rotation.z=bladeAngle(travel,i);
    if(time-lastMask>=.029 && (wet>.004||enabled)){
      const delta=Math.min(.19,time-lastMask);
      lastMask=time;
      mc.fillStyle='rgba(0,0,0,'+Math.min(.17,delta*.46)+')';
      mc.fillRect(0,0,192,96);
      if(enabled||travel>0){
        mc.strokeStyle='rgba(255,255,255,.90)';
        mc.lineWidth=5.1;
        mc.lineCap='round';
        const steps=Math.max(1,Math.ceil(Math.abs(lastTravel-travel)*29));
        for(let i=0;i<=steps;i++){
          for(const [index,{pivot,length}] of blades.entries()){
            const a=bladeAngle(T.MathUtils.lerp(lastTravel,travel,i/steps),index);
            const u=(pivot.position.x+.922)/1.844*192, v=(1-pivot.position.y/.814)*96;
            const start=length*.40,end=length;
            mc.beginPath();
            mc.moveTo(u+Math.cos(a)*start/1.844*192,v-Math.sin(a)*start/.814*96);
            mc.lineTo(u+Math.cos(a-.038)*end/1.844*192,v-Math.sin(a-.038)*end/.814*96);
            mc.stroke();
          }
        }
      }
      lastTravel=travel;
      wiped.needsUpdate=true;
    }
    return enabled && wiperPhase<previous;
  }

  return {brakeLights:red,car,inside,cabinCover,wheel,wheels,drawDisplay,updateWipers,renderMirror,touchParts,
    toggleDisplay(){showVehicle=!showVehicle;return showVehicle;}};

}

export function trafficModel(material, rickshaw, detailed=false) {
  const group=new T.Group();
  const rubber=new T.MeshStandardMaterial({color:0x252728,roughness:.82});
  const yellow=new T.MeshStandardMaterial({color:0xc5a038,roughness:.68});
  const steel=new T.MeshStandardMaterial({color:0x545c60,roughness:.44,metalness:.66});
  const glass=new T.MeshStandardMaterial({color:0x293a44,roughness:.24,metalness:.37});
  const head=new T.MeshBasicMaterial({color:0xffe2bf});
  const tail=new T.MeshBasicMaterial({color:0xe05b42});
  if(rickshaw) {
    shell(group,material,[[.25,0,0,0],[.26,.16,.68,1.18],[.64,.13,.69,1.21],[.86,.20,.64,1.07],[.88,.20,.61,1.03]]);
    shell(group,yellow,[[1.54,.13,.63,.96],[1.69,.16,.60,.96],[1.77,.17,.46,.69],[1.78,.17,0,0]]);
    part(group,cube,glass,0,1.21,-.68,1.13,.55,.091).rotation.x=-.16;
    part(group,cube,glass,0,1.22,1.06,1.01,.45,.079);
    for(const side of [-1,1]){
      connect(group,steel,[side*.625,.75,-.83],[side*.580,1.61,-.63],.062);
      connect(group,steel,[side*.625,.75,1.02],[side*.580,1.61,1.00],.061);
      part(group,cube,tail,side*.47,.70,1.28,.13,.12,.075);
    }
    part(group,new T.SphereGeometry(1,15,8),head,0,.69,-1.10,.126,.105,.047);
  } else {
    shell(group,material,[[.27,0,0,0],[.28,0,.81,2.15],[.60,0,.865,2.19],[.78,.03,.84,2.02],[.84,.14,.78,1.98]]);
    shell(group,glass,[[.78,.1,.72,1.35],[1.14,.20,.67,1.07],[1.32,.26,.56,.77],[1.36,.29,.45,.65],[1.37,.29,0,0]]);
    shell(group,material,[[1.305,.28,.565,.80],[1.365,.3,.52,.75],[1.389,.30,0,0]]);
    for(const s of [-1,1]){
      part(group,cube,head,s*.58,.679,-2.156,.32,.097,.063);
      part(group,cube,tail,s*.59,.679,2.155,.33,.095,.065);
    }
  }
  if(detailed && !rickshaw){
    part(group,cube,rubber,0,.575,-2.181,.85,.21,.086);
    for(let i=-2;i<=2;i++)part(group,cube,steel,0,.58+i*.039,-2.23,.77,.014,.014);
    for(const side of [-1,1]){
      part(group,cube,steel,side*.69,1.044,.16,.061,.51,.077);
      part(group,cube,steel,side*.845,.62,.05,.04,.044,3.6);
      part(group,cube,material,side*.87,.93,-.89,.206,.125,.15);
      for(const z of [-.23,.8])part(group,cube,steel,side*.852,.749,z,.039,.028,.18);
    }
  }
  const wheels=rickshaw?[[0,-.82],[-.62,.72],[.62,.72]]:[[-.78,-1.34],[.78,-1.34],[-.78,1.34],[.78,1.34]];
  for(const [x,z] of wheels){
    const rim=part(group,wheelGeometry,rubber,x,rickshaw?.25:.31,z,rickshaw?.76:1,.83,rickshaw?.76:1);
    rim.rotation.z=Math.PI/2;
    if(detailed && x!==0){
      const hub=part(group,wheelGeometry,steel,x+Math.sign(x)*.084,rickshaw?.25:.31,z,.52,.1,.52);
      hub.rotation.z=Math.PI/2;
    }
  }
  return group;
}

export function createDrive(scene) {
  const model=makeM4(scene);
  const colors=[0x59626a,0x928983,0x674149,0x446051,0xa18e76,0x376448];
  const traffic=Array.from({length:29},(_,i)=>{
    const rickshaw=i%4===0;
    const mat=new T.MeshPhysicalMaterial({color:rickshaw?0x3b6652:colors[i%colors.length],metalness:.44,roughness:.47,clearcoat:.84,side:T.DoubleSide});
    const body=trafficModel(mat,rickshaw);
    scene.add(body);
    const direction=i%5<2?1:-1;
    return {body,direction,lane:direction*(i%3===0?3.03:7.25),z:startZ-37-i*83.0,speed:rickshaw?8.7+i%3:13.25+i%4};
  });
  const lamps=[-.64,.64].map(x=>{
    const lamp=new T.SpotLight(0xffe5c0,88,47,.29,.63,1.63);
    lamp.position.set(x,.71,-2.43);
    lamp.target.position.set(x*1.34,-.21,-24);
    model.car.add(lamp,lamp.target);
    return lamp;
  });
  let suspension=0,highBeams=false;
  let z=startZ, lane=-7.41, speed=0, steering=0, wheelSpin=0, lookX=0, lookY=0;
  let automatic=false, chase=false, cabin=false, wipers=true, parked=null, stopping=false, active=false, lastKey='';
  function resetView(){lookX=lookY=0;}
  function setActive(value){
    active=value;
    model.car.visible=value;
    if(!value){speed=0;automatic=false;stopping=false;}
    lastKey='';
  }
  function updateTraffic(dt){
    for(const other of traffic){
      other.z+=other.speed*dt*other.direction;
      if(other.z<endZ-24) other.z=startZ+35;
      else if(other.z>startZ+36) other.z=endZ-24;
      const x=roadX(other.z)+other.lane;
      other.body.position.set(x,roadY(other.z),other.z);
      other.body.rotation.set(Math.atan2(roadY(other.z-.5)-roadY(other.z+.5),1)*(-other.direction),
        roadAngle(other.z)+(other.direction>0?Math.PI:0),0,'YXZ');
      const distance=Math.abs(other.z-z);
      other.body.visible=distance<435&&(!active||distance>3.2||Math.abs(lane-other.lane)>2.10);
    }
  }
  function update(camera,dt,time,wet,raining,input,report,wipe) {
    if(input.throttle||input.steer) {
      automatic=false;
      stopping=false;
      if(parked && input.throttle>0) {parked=null;resetView();}
    }
    steering=T.MathUtils.lerp(steering,input.steer,1-Math.exp(-dt*6));
    const trafficAhead=traffic.reduce((distance,other)=>other.direction===-1 &&
      Math.abs(other.lane-lane)<2.10 && other.z<z && other.z>z-49 && other.body.visible?Math.min(distance,z-other.z):distance,Infinity);
    const targetAutomatic=Math.min(16.2, Math.max(0,(trafficAhead-7)*.68));
    const throttle=automatic ? T.MathUtils.clamp((targetAutomatic-speed)*.61,-1,1) : input.throttle;
    const friction=.72+Math.abs(speed)*.043, closing=z-endZ;
    if(closing<2.4 && throttle>=0) {stopping=true;automatic=false;}
    const previousSpeed=speed;
    if(stopping) speed=Math.max(0,speed-dt*15.0);
    else if(throttle>0) speed+=dt*(throttle*4.85-friction);
    else if(throttle<0) speed+=dt*(speed>.05 ? throttle*9.8 : throttle*3.8);
    else speed=T.MathUtils.lerp(speed,0,1-Math.exp(-dt*.46));
    speed=T.MathUtils.clamp(speed,-4.35,Math.min(23.8,Math.max(0,(trafficAhead-3.8)*1.17)));
    if(Math.abs(speed)<.046) speed=0;
    z=T.MathUtils.clamp(z-speed*dt,endZ,startZ+18);
    if(z>=startZ+18 && speed<0) speed=0;
    if(z<=endZ && speed>=0) {speed=0;automatic=false;}
    if(automatic) lane=T.MathUtils.lerp(lane,-3.06,1-Math.exp(-dt*1.33));
    else if(Math.abs(speed)>.03) lane=T.MathUtils.clamp(lane+steering*Math.sign(speed)*dt*(.6+Math.min(5,Math.abs(speed)*.37)),-9.44,-1.69);
    if(parked && (speed||Math.abs(z-parked.z)>.55)) parked=null;
    const bikeYaw=roadAngle(z)-steering*Math.min(Math.abs(speed)*.017,.20);
    const pitch=Math.atan2(roadY(z-.5)-roadY(z+.5),1);
    model.car.position.set(...roadPosition(z,lane));
    const acceleration=(speed-previousSpeed)/Math.max(.001,dt);
    suspension=T.MathUtils.lerp(suspension,T.MathUtils.clamp(acceleration*.002,-.018,.012),1-Math.exp(-dt*6));
    model.brakeLights.color.setHex(stopping||acceleration<-2.7?0xff3422:0x9f2520);
    model.car.rotation.set(pitch+suspension,bikeYaw,steering*Math.min(Math.abs(speed)*.0021,.039),'YXZ');
    model.car.updateMatrixWorld(true);
    model.wheel.rotation.z=-steering*.69;
    wheelSpin-=speed*dt/.335;
    for(const {pivot,wheel,front} of model.wheels) {
      wheel.rotation.x=wheelSpin;
      if(front)pivot.rotation.y=-steering*.34;
    }
    const field=chase?59:cabin?68:64;
    const targetFov=camera.aspect>1.35?field:Math.min(field+7,71);
    if(Math.abs(camera.fov-targetFov)>.4) {
      camera.fov=T.MathUtils.lerp(camera.fov,targetFov,1-Math.exp(-dt*9));
      camera.updateProjectionMatrix();
    }
    model.inside.visible=!chase;
    model.cabinCover.visible=chase;
    if(model.updateWipers(dt,time,wet,wipers&&raining) && !chase) wipe?.();
    for(const l of lamps){
      l.intensity=(70+76*sunset.value+43*wet)*(highBeams?3.8:1);
      l.distance=highBeams?94:47;
      l.angle=highBeams?.19:.29;
      l.target.position.z=highBeams?-51:-24;
      l.target.position.x=l.position.x*1.34+steering*3.2;
    }
    const kmh=Math.round(Math.abs(speed)*3.6);
    model.drawDisplay(kmh,automatic?'AUTO':speed<0?'R':'D',wipers&&raining,z);
    if(chase){
      camera.position.copy(model.car.localToWorld(point.set(0,2.77,5.15)));
      if(parked) turn.fromArray(parked.target);
      else turn.copy(model.car.localToWorld(point.set(0,1.34,-15)));
      camera.lookAt(turn);
      camera.rotateY(lookX);
      camera.rotateX(lookY);
    } else {
      const roadBob=speed*.00031*Math.sin(time*13.8);
      if(cabin) point.set(.142,1.238+roadBob,.824);
      else point.set(.410,1.244+roadBob,.589);
      camera.position.copy(model.car.localToWorld(point));
      let parkYaw=0, parkPitch=0;
      if(parked) {
        const dx=parked.target[0]-camera.position.x,dz=parked.target[2]-camera.position.z;
        parkYaw=T.MathUtils.clamp(Math.atan2(-dx,-dz)-bikeYaw,-1.1,1.1);
        parkPitch=T.MathUtils.clamp(Math.atan2(parked.target[1]-camera.position.y,Math.hypot(dx,dz)),-.12,.17);
      }
      camera.rotation.set(pitch+(cabin?-.221:-.132)+parkPitch+lookY,bikeYaw+(cabin?.173:0)+parkYaw+lookX,0,'YXZ');
    }
    const nearby=stops.find(stop=>Math.abs(stop.z-z)<37);
    const atEnd=z<=endZ+2.4;
    const chapter=roadChapter(z);
    const key=[kmh,automatic,chase,cabin,wipers,highBeams,parked?.id,nearby?.id,atEnd,chapter].join('|');
    if(key!==lastKey) {
      lastKey=key;
      report?.({kmh,automatic,chase,cabin,wipers,highBeams,parked,nearby,atEnd,chapter});
    }
  }
  return {
    setActive,updateTraffic,update,
    get parts(){return active&&!chase?model.touchParts:[];},
    touch(part){
      if(part==='m4-wipers'){
        wipers=!wipers;
        return wipers?'Wiper stalk · Automatic wiping enabled.':'Wiper stalk · Automatic wiping off.';
      }
      if(part==='m4-idrive'||part==='m4-display')
        return model.toggleDisplay()?'Curved display · Vehicle information.':'Curved display · Route map.';
      if(part==='m4-selector')return 'Gear selector · Hold W to drive forward, or S to reverse from a stop.';
      if(part==='m4-wheel')return 'M steering wheel · Use A and D or the joystick to steer.';
      if(part==='m4-mirror')return 'Rear-view mirror · Live view of the road behind you.';
      return '';
    },
    get parked(){return parked;},
    get shelter(){return active && !chase ? model.car : null;},
    renderMirror(renderer,time,frameTime){if(active&&!chase) model.renderMirror(renderer,time,frameTime);},
    steerView(dx,dy){lookX=T.MathUtils.clamp(lookX-dx*.0042,-1.84,1.84);lookY=T.MathUtils.clamp(lookY-dy*.0042,-.75,.56);},
    command(action,arg){
      if(action==='auto'){automatic=!automatic;stopping=false;if(automatic){parked=null;resetView();}}
      if(action==='stop'){automatic=false;stopping=true;}
      if(action==='camera'){chase=!chase;cabin=false;resetView();}
      if(action==='cabin'){cabin=!cabin;chase=false;resetView();}
      if(action==='beams')highBeams=!highBeams;
      if(action==='wipers') wipers=!wipers;
      if(action==='reset') {
        highBeams=false;
        z=startZ;lane=-7.41;speed=0;automatic=false;parked=null;stopping=false;steering=0;
        resetView();
      }
      if(action==='park'){
        parked=stops.find(stop=>stop.id===arg);
        if(!parked) return false;
        z=parked.z;
        lane=parked.lane;
        speed=0;automatic=false;stopping=false;steering=0;
        resetView();
      }
      return true;
    },
    walkPose(){
      if(!parked) return null;
      const {target,z}=parked,x=roadX(z)-13.10,y=roadY(z)+1.72;
      const dx=target[0]-x,dz=target[2]-z;
      return [x,y,z,dx,dz,Math.atan2(target[1]-y,Math.hypot(dx,dz))];
    },
  };
}
