import { contactShadows } from './city-finish.js';
import { potteryLane, festiveWalk, market } from './street-life.js';
import { trafficModel } from './driving.js';
import * as T from 'three';
import { victoria } from './victoria.js';
import { buildBypass, bypassViews } from './bypass.js';
import { landmarkKit } from './landmark-kit.js';
import { branchMaterials,drapedSkirt,leafCards,photoMaps,sculptedFace,textureAsset } from './surface-detail.js';

export const landmarkViews = {
  bypass:bypassViews,
  victoria:{
    eye:[1.5,3.0,64],target:[0,8,-22],walk:[19.5,1.72,60,-.04,-1],
    inside:{eye:[-19,2.15,48],target:[-5,6,-17],walk:[-19,1.72,50,.04,-1]},
    entrance:{eye:[0,2.79,1.7],target:[0,3.4,-5.8],walk:[0,2.01,1.6,0,-1,.045]},
    rear:{eye:[-14,3.10,-83],target:[0,8.1,-36],walk:[-8.6,1.72,-80,.22,1,.039]},
  },
  redroad:{
    eye:[-2,2.42,57],target:[.5,2.8,-48],walk:[12.89,1.72,55,-.10,-1],
    inside:{eye:[20.7,2.3,38],target:[8,3,-25],walk:[20.7,1.72,38,-.15,-1]},
  },
  kumartuli:{
    eye:[1.9,2.48,30],target:[0,2.8,2],walk:[0,1.72,27,0,-1],
    inside:{eye:[-5.05,1.83,16.6],target:[-8.4,2.4,11],walk:[-4.75,1.72,17,-.91,-.42]},
    south:{eye:[2.3,2.45,-36],target:[0,2.7,-67],walk:[.3,1.72,-35,0,-1]},
  },
  parkstreet:{
    eye:[0,2.48,42],target:[-.2,4.8,-38],walk:[0,1.72,38,0,-1,.095],
    inside:{eye:[10.1,2.65,-16],target:[16,4.8,-33],walk:[13.25,1.72,-16.1,.30,-.94,.065]},
  },
  puja:{
    eye:[0,2.58,32],target:[0,5.7,-22],walk:[0,1.72,29,0,-1],
    inside:{eye:[0,2.77,-28.6],target:[0,4.30,-37.25],walk:[0,1.72,-28.6,0,-1,.22]},
    lanterns:{eye:[14.8,1.99,1],target:[24,4.9,-9],walk:[14.3,1.72,1,.65,-.75]},
  },
};

export function buildLandmark(id) {
  const builders={victoria,redroad,kumartuli,parkstreet,puja,bypass:buildBypass};
  return builders[id]();
}

function redroad(){
  const k=landmarkKit({sky:0x232e46,fog:0x778084,density:.013,ambient:1.46,intensity:.93,shadow:true},34931);
  const {plane,box,material,tree,hedge,label,rng,steel,bounds,ball,wood}=k;
  const grass=material(0x666146,'plants');
  const asphalt=material(0x353840,'stone',{roughness:.71});
  const vergeWhite=material(0xd1d3c7,null,{...photoMaps('plaster',{bump:.052}),roughness:.78});
  const poleBlue=material(0x42608a,null,{roughness:.66});
  const paleLight=new T.MeshBasicMaterial({color:0xffe1b4});
  const footpath=material(0xbeb09e,null,{...photoMaps('pavers',{repeatX:2.1,repeatY:106,bump:.050}),roughness:.78});
  const mud=material(0x807463,'stone');
  const ivory=material(0xc2b8a1,'stone');
  const burnt=material(0x874e43,'stone');
  const chalk=material(0xa59e81,'stone');
  plane(grass,0,0,172,238,-.003,2.2);
  plane(asphalt,0,0,23.7,223,.018,2.8);
  for(const x of [-13.53,13.53]) {
    plane(footpath,x,0,3.6,214,.029,1.1);
    plane(mud,x*1.65,0,1.77,214,.019,1.1);
    for(let z=-105;z<108;z+=1.2) {
      const color=Math.round(z/1.2)%2?vergeWhite:mud;
      box(color,x*.845,.076,z,.23,.151,1.184);
      box(mud,x*1.17,.034,z,.15,.04,1.19);
    }
    for(let z=-96;z<108;z+=12.6) {
      const tx=x*1.43+(rng()-.5)*.85;
      if(x<0||Math.round(z)%4===0){
        tree(tx,z,1.39+rng()*.74);bounds(tx,z,.53,.54);
      }
      const poleZ=z+6.52,dir=Math.sign(x);
      k.round(poleBlue,x,.48,poleZ,.31,.96);
      k.round(vergeWhite,x,3.24,poleZ,.092,6.30,true);
      k.beam(vergeWhite,[x,6.27,poleZ],[x-dir*.61,6.54,poleZ],.07);
      k.beam(vergeWhite,[x-dir*.61,6.54,poleZ],[x-dir*1.79,6.63,poleZ],.063);
      box(paleLight,x-dir*1.79,6.59,poleZ,.36,.078,.21);
      k.shine(x-dir*1.79,6.58,poleZ,0xffc88b,.76);
      k.poolOfLight(x-dir*2.31,poleZ,8.9,8.2,.043,0xffcc8d,.25);
      if(Math.round(z)%2) k.bench(x*1.12,z+2.5, Math.PI/2);
    }
    for(let z=-94;z<105;z+=16.2) if(x<0||z<-68||z>83)tree(x*3.18+rng()*2,z+2.7,1+rng()*.65);
  }
  for(let z=-110;z<111;z+=6.36){
    box(chalk,0,.035,z,.105,.021,2.41);
    for(const x of [-7.77,7.77])box(chalk,x,.035,z,.086,.021,2.72);
    for(const x of [-11.42,11.42])box(chalk,x,.033,z,.061,.017,6.21);
  }
  for(const [start,end] of [[-97,-39],[-37,13],[18,94]]){
    const x=-18.6;
    box(vergeWhite,x,.151,(start+end)/2,.38,.30,end-start);
    box(vergeWhite,x,1.10,(start+end)/2,.41,.113,end-start);
    for(let z=start+.20;z<end-.18;z+=.319)k.round(vergeWhite,x,.644,z,.14,.82,true);
    for(let z=start+.37;z<end;z+=5.13){
      box(vergeWhite,x,.592,z,.62,1.183,.63);
      box(vergeWhite,x,1.213,z,.71,.090,.71);
    }
    bounds(x,(start+end)/2,.39,end-start);
  }
  for(const [a,b] of [[-52,-24],[4,28]])for(let z=a;z<b;z+=3.7) {
    k.round(steel,-.21,.045,z,.31,.094);
    k.round(burnt,-.21,.298,z,.161,.51,true);
    k.round(vergeWhite,-.21,.390,z,.121,.053);
  }
  const fort=material(0x76766a,'stone',{roughness:.89});
  for(let z=-106;z<-42;z+=3.2){
    box(fort,-44,1.72,z,.82,3.44,3.17);
    box(fort,-44,3.63,z,.9,.42,.73);
  }
  label('TOWARDS EDEN GARDENS',-13.43,3.24,-79,5.36,.55,{background:'#344a56'});
  label('FORT WILLIAM',-20.03,2.53,18.1,3.84,.46,{background:'#474d41'});
  hedge(-27,-28,19,0,.81);
  for(let i=0;i<210;i++){
    const x=(i%2?-1:1)*(19+rng()*41);
    const z=rng()*205-104;
    const shade=[grass,mud,burnt][Math.floor(rng()*3)];
    box(shade,x,.018,z,.11+rng()*.17,.032,.04+rng()*.16,rng()*6);
  }
  for(const [x,z] of [[14.33,50],[-14.33,-22]]){
    box(steel,x,1.7,z,.12,3.40,.12);
    ball(ivory,x,3.38,z,.12,.11,.12);
    label('RED ROAD',x,2.61,z+.095,2.80,.55,{background:'#33463d',ink:'#f0e1c5'});
    label('INDIRA GANDHI SARANI',x,2.11,z+.091,2.80,.39,{background:'#33463d',ink:'#f0e1c5'});
  }
  // A pair of traffic streams, with a fixed gap between cars in each lane.
  const enamel=[0xe7ad34,0x365d4c,0xdcdace,0x484f64].map(color=>
    new T.MeshPhysicalMaterial({color,roughness:.34,metalness:.39,clearcoat:.62,side:T.DoubleSide}));
  for(let i=0;i<10;i++){
    const dir=i%2?1:-1;
    const auto=i===3||i===6;
    const car=trafficModel(enamel[auto?1:i%4],auto,true);
    const contact=contactShadows();
    contact.add(0,0,auto?2.47:3.25,auto?3.77:6.28,.006);
    contact.attach(car);
    car.rotation.y=dir===1?Math.PI:0;
    car.position.x=dir*(i%4<2?5.6:9.35);
    car.position.y=.044;
    k.scene.add(car);
    k.animations.push(t=>{
      const pace=i%4<2?11.8:8.2;
      car.position.z=dir*(T.MathUtils.euclideanModulo(pace*t+47*i+126,258)-129);
    });
  }
  return k.finish([-73,73,-108,112]);
}

function facade(k,side,edge,z,width,height,{paint,accent,depth=7,louver,artDeco=false,open=false,lit=false}={}) {
  const {box,beam,ball,bounds,trim,steel,glass,panes,wood,rng}=k;
  const x=side*(edge+depth*.5);
  const front=side*edge;
  const frameX=front-side*.105;
  const ground=open?3.55:0;
  box(paint,x,(height+ground)*.5,z,depth,height-ground,width);
  if(open) {
    box(paint,side*(edge+depth-.15),ground*.5,z,.30,ground,width);
    bounds(side*(edge+depth-.15),z,.33,width);
    for (const dz of [-width/2+.16,width/2-.16]) {
      box(paint,x,ground*.5,z+dz,depth,ground,.32);
      bounds(x,z+dz,depth,.34);
      box(accent,front,ground*.5,z+dz,.32,ground,.35);
    }
  } else {
    bounds(x,z,depth,width);
    box(paint,front-side*.11,.48,z,.23,.92,width+.2);
  }
  for (let floor=0;floor<Math.ceil(height/2.9);floor++) {
    const y=floor*2.74;
    if(y+.12<ground || y+2.21>height+.22) continue;
    box(accent,front-side*.17,y+.20,z,.31,.15,width+.31);
    if(artDeco) box(trim,front-side*.18,y+.46,z,.36,.073,width+.42);
    const count=Math.max(2,Math.floor(width/1.92));
    for(let n=0;n<count;n++){
      const zz=z+(n-(count-1)*.5)*width/count;
      const pane=(lit&&floor===0)||(rng()>.73&&floor>0) ? panes[Math.floor(rng()*panes.length)] : glass;
      const bottom=y+.78, h=1.34, cy=bottom+h/2;
      box(trim,frameX,cy,zz,.20,h+.19,1.15);
      box(pane,frameX-side*.14,cy,zz,.079,h,.92);
      box(steel,frameX-side*.191,cy,zz,.066,h,.057);
      for(const yy of [bottom+.39,bottom+.91]) box(steel,frameX-side*.204,yy,zz,.068,.046,.91);
      const above=bottom+h+.12;
      box(accent,frameX-side*.04,above+.12,zz,.25,.063,1.31);
      if(louver){
        for(const dz of [-.54,.54]) {
          box(louver,frameX-side*.13,cy,zz+dz,.13,h, .32);
          for(let slat=0;slat<11;slat++) box(wood,frameX-side*.217,bottom+slat*.120,zz+dz,.042,.026,.30);
          box(trim,frameX-side*.185,bottom+.70,zz+dz,.052,.059,.34);
        }
      } else if(floor===0) {
        for(let bar=-2;bar<=2;bar++) box(steel,frameX-side*.204,cy,zz+bar*.175,.072,h,.032);
      }
      box(accent,frameX-side*.09,bottom-.14,zz,.37,.16,1.24);
      if(!artDeco) for(let i=0;i<8;i++) {
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        beam(trim,[frameX,bottom+h+Math.sin(a)*.31,zz+Math.cos(a)*.55],
          [frameX,bottom+h+Math.sin(b)*.31,zz+Math.cos(b)*.55],.087,.11);
      }
    }
    if(floor>0 && artDeco) {
      const end=width*.40;
      const shape=new T.Shape();
      shape.moveTo(-end-.34,0);
      shape.lineTo(end+.34,0);
      shape.quadraticCurveTo(end+.38,1.01,end-.35,1.01);
      shape.lineTo(-end+.35,1.01);
      shape.quadraticCurveTo(-end-.38,1.01,-end-.34,0);
      const slab=new T.ExtrudeGeometry(shape,{depth:.15,steps:1,curveSegments:10,bevelEnabled:false});
      slab.rotateX(-Math.PI/2);
      slab.rotateY(side*Math.PI/2);
      k.add(slab,accent,front,y+.015,z);
      box(steel,front-side*.95,y+.60,z,.075,.058,2*end-.34);
      for(let dz=-end+.17;dz<=end-.13;dz+=.28) box(steel,front-side*.94,y+.35,z+dz,.045,.45,.038);
      for(const dir of [-1,1]) {
        beam(steel,[front-side*.94,y+.59,z+dir*(end-.20)],[front-side*.75,y+.59,z+dir*(end+.10)],.047);
        beam(steel,[front-side*.75,y+.59,z+dir*(end+.10)],[front,y+.59,z+dir*(end+.28)],.047);
        box(steel,front-side*.72,y+.35,z+dir*(end+.13),.043,.48,.043);
      }
    }
  }
  box(accent,x,height+.05,z,depth+.44,.27,width+.28);
  box(paint,x,height+.31,z,depth+.23,.29,width+.09);
  for(let dz=-width*.45;dz<=width*.46;dz+=.31) box(trim,front-side*.14,height-.145,z+dz,.25,.10,.115);
  for(let dz=-width*.22;dz<=width*.24;dz+=width*.46) {
    box(steel,front-side*.24,height*.50,z+dz,.055,height*.96,.053);
    box(steel,front-side*.25,.23,z+dz,.16,.073,.061);
  }
  for(const dz of [-width*.44,width*.44]){
    box(accent,front-side*.05,height*.49,z+dz,.31,height*.95,.24);
    if(artDeco) for(let i=0;i<3;i++) box(accent,front-side*.21,height*.68,z+dz+(i-1)*.24,.15,height*.56,.067);
  }
}

function iconSculptor(k) {
  const clay=k.material(0xae7559,'stone',{roughness:.93,bumpScale:.032});
  const clayLight=k.material(0xb88565,'stone');
  const straw=k.material(0xb49a55,'wood',{roughness:.99});
  const red=k.material(0xd8c1ae,null,{...photoMaps('zari',{repeatX:2.7,repeatY:1.15,bump:.033}),roughness:.53});
  const paintedClay=k.material(0xdca773,'stone',{bumpScale:.019,roughness:.65});
  const facePaint=new T.MeshStandardMaterial({map:textureAsset('durga-face'),color:0xffe6ca,roughness:.69});
  const attendantFace=paintAttendantFace();
  const face=sculptedFace();
  const skirtMesh=drapedSkirt();
  const jewel=k.material(0x9d322a,null,{metalness:.40,roughness:.29});
  const white=k.material(0xecd6ad,'stone');
  const gold=k.material(0xba8a49,'metal',{metalness:.28,roughness:.45});
  const black=k.material(0x261a17,null,{roughness:.66});
  const lion=k.material(0xb18a5d,'stone');
  const mane=k.material(0x6f4c35,'wood');
  const muzzle=k.material(0xc0996c,'stone');

  function idol(x,y,z,s,{painted=false,frame=false,arms=10}={}) {
    const {box,beam,ball,round,arch,shine}=k;
    const skin=frame?straw:painted?paintedClay:clayLight;
    const skirt=frame?straw:painted?red:clay;
    const ornament=painted?gold:frame?straw:clayLight;
    const P=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
    const parts=(mat,a,b,c,w,h,d,rot=0)=>ball(mat,...P(a,b,c),s*w,s*h,s*d,0,rot);
    box(painted?gold:k.wood,...P(0,.07,0),2.21*s,.16*s,1.33*s);
    const drape=k.add(skirtMesh,skirt,...P(0,.12,-.012));
    drape.scale.setScalar(s);
    if(painted) {
      for(let i=0;i<33;i++) {
        const a=i*Math.PI*2/33;
        parts(gold,Math.sin(a)*.745,.22,Math.cos(a)*.516,.047,.062,.047);
      }
      for(let j=0;j<4;j++) {
        parts(red,-.24-j*.022,1.31+j*.098,.14,.145,.079,.083,.31);
      }
    }
    parts(skirt,0,1.12,0,.43,.36,.23);
    parts(skin,0,1.57,-.005,.40,.34,.22);
    parts(skin,0,1.90,0,.125,.21,.105);
    if(!frame) {
      parts(painted?black:clay,0,2.21,-.086,.294,.365,.224);
      const faceMaterial=painted ? (arms===10 ? facePaint : attendantFace) : skin;
      const head=k.add(face,faceMaterial,...P(0,2.159,.073));
      head.scale.set(.254*s,.335*s,.180*s);
      parts(ornament,0,2.49,.036,.275,.105,.155);
      for(let j=-8;j<=8;j++){
        const a=j/8, peak=Math.sqrt(1-a*a);
        parts(ornament,a*.282,2.52+.119*peak,.063,.032,.095+.049*peak,.042,-a*.37);
        if(painted) {
          parts(white,a*.302,2.56+.118*peak,.12,.026,.029,.019);
          parts(j%3===0?jewel:gold,a*.249,2.51+.081*peak,.118,.027,.034,.016,-a*.33);
        }
      }
      for(const side of [-1,1]){
        parts(ornament,side*.248,2.16,.044,.073,.123,.050);
        if(painted) {
          parts(white,side*.253,2.143,.098,.065,.082,.034);
          parts(jewel,side*.244,2.153,.129,.027,.036,.018);
          parts(gold,side*.263,2.047,.071,.065,.079,.048);
          for(let i=-2;i<=2;i++) parts(gold,side*.263+i*.025,1.978,.066,.014,.043,.016);
        }
      }
      if(painted) {
        for(let i=0;i<16;i++){
          const arc=(i/15-.5)*Math.PI;
          parts(i%3?gold:white,Math.sin(arc)*.194,1.76-Math.cos(arc)*.155,.205,.025,.045,.022,-arc);
          parts(i%4?gold:jewel,Math.sin(arc)*.228,1.674-Math.cos(arc)*.149,.225,.027,.039,.021,-arc);
        }
        parts(jewel,0,1.49,.253,.050,.073,.043);
      }
    } else parts(straw,0,2.16,0,.242,.30,.174);
    for(let j=0;j<3;j++){
      const t=j/2, a=Math.PI*(.12+.76*t);
      const xx=Math.cos(a);
      beam(ornament,P(xx*.35,1.78+Math.sin(a)*.07,.108),
        P(xx*.63,.18,.34+Math.sin(a)*.27),.015*s);
    }
    for(const σ of [-1,1]) for(let i=0;i<arms/2;i++) {
      const a=(i/(Math.max(1,arms/2-1)))*1.59-.52;
      const elbow=[σ*(.61+Math.cos(a)*.19),1.55+Math.sin(a)*.62,-.11-i*.040];
      const hand=[σ*(.85+Math.cos(a)*.36),1.78+Math.sin(a)*.82,-.015-i*.037];
      const shoulder=[σ*.29,1.64,-.11];
      function limb(start,end,thickness){
        const dx=end[0]-start[0], dy=end[1]-start[1];
        const mid=start.map((v,index)=>(v+end[index])*.5);
        parts(skin,...mid,thickness,Math.hypot(dx,dy)*.56,thickness*.86,-Math.atan2(dx,dy));
      }
      limb(shoulder,elbow,.077);
      limb(elbow,hand,.060);
      parts(skin,...elbow,.074,.076,.070);
      parts(skin,...hand,.064,.076,.043,σ*-.13);
      for(let finger=0;finger<4;finger++){
        const length=.041+.014*(1-Math.abs(finger-1.6)/1.6);
        parts(skin,hand[0]+σ*(finger-1.24)*.024,hand[1]+.063+length*.23,hand[2]+.002,.013,length,.012,σ*-.21);
      }
      parts(skin,hand[0]-σ*.049,hand[1]+.022,hand[2]+.018,.019,.046,.016,σ*.68);
      if(painted) for(let band=0;band<3;band++){
        parts(band===1?jewel:gold,hand[0],hand[1]-.081-band*.023,hand[2],.065,.024,.058);
      }
      if(painted && arms===10 && σ===-1 && i===1){
        beam(gold,P(hand[0],hand[1]-.029,hand[2]+.019),P(hand[0]-.045,hand[1]+.22,hand[2]+.035),.020*s);
        for(let petal=-2;petal<=2;petal++){
          parts(jewel,hand[0]-.05+petal*.033,hand[1]+.23+.013*(2-Math.abs(petal)),hand[2]+.044,.034,.067,.027,-petal*.37);
        }
        parts(gold,hand[0]-.05,hand[1]+.251,hand[2]+.081,.032,.029,.021);
      }
    }
    if(painted){
      arch(gold,x,y+1.37*s,z-.34*s,1.47*s,.082*s,.095*s,1.67*s);
      arch(white,x,y+1.37*s,z-.31*s,1.38*s,.038*s,.055*s,1.56*s);
      for(let i=0;i<24;i++){
        const a=i*Math.PI/23;
        const dx=Math.cos(a),dy=Math.sin(a);
        parts(gold,dx*1.46,1.37+dy*1.66,-.315,.084,.081,.065,a);
        parts(white,dx*1.48,1.37+dy*1.67,-.276,.033,.034,.027,a);
        for(const side of [-1,1]) parts(gold,dx*1.51+side*.044*dy,1.37+dy*1.72+side*.044*dx,-.313,.133,.045,.043,a+side*.56);
        if(i%2===0) shine(...P(Math.cos(a)*1.46,1.37+Math.sin(a)*1.66,-.24),0xffbc70,.16*s);
      }
      if(arms===10){
        parts(lion,1.11,.31,.37,.66,.27,.37,-.17);
        parts(lion,1.26,.37,.61,.38,.30,.28,.23);
        parts(mane,1.32,.67,.67,.35,.39,.244,-.17);
        for(let i=0;i<17;i++){
          const a=i*Math.PI*2/17;
          parts(mane,1.28+Math.cos(a)*.252,.67+Math.sin(a)*.307,.76,.084,.116,.119,a-.23);
        }
        parts(lion,1.34,.712,.793,.232,.234,.211,.08);
        parts(muzzle,1.30,.631,.970,.134,.080,.107);
        parts(muzzle,1.43,.625,.959,.098,.073,.098);
        parts(black,1.362,.682,1.061,.068,.038,.026);
        parts(black,1.359,.575,1.011,.092,.022,.026);
        for(const side of [-1,1]){
          parts(lion,1.29+side*.166,.887,.799,.068,.094,.062,side*.22);
          parts(black,1.299+side*.102,.759,.981,.038,.018,.010,side*.20);
        }
        for(const offs of [-.20,.21]){
          parts(lion,1.24+offs,.241,.788,.112,.198,.082,-.15);
          parts(muzzle,1.23+offs,.083,.911,.115,.068,.158);
          for(let t=-1;t<=1;t++) parts(muzzle,1.23+offs+t*.060,.080,.999,.045,.032,.041);
        }
        const tail = [[.54,.24,.43],[.36,.32,.39],[.25,.47,.33],[.35,.58,.34]];
        for(let i=1;i<tail.length;i++) beam(lion,P(...tail[i-1]),P(...tail[i]),.072*s);
        parts(mane,.35,.57,.34,.079,.102,.065,-.3);
      }
    } else if(frame) {
      beam(k.wood,P(-.53,.3,-.36),P(.23,2.06,-.29),.055*s);
      beam(k.wood,P(.55,.28,-.4),P(-.21,2.03,-.34),.055*s);
    }
  }
  return {idol,clay,straw,red,gold,white};
}

function paintAttendantFace() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#d9a975';
  ctx.fillRect(0,0,192,192);
  for(const side of [-1,1]){
    const x=96+side*33;
    ctx.beginPath();
    ctx.moveTo(x-23,77);
    ctx.quadraticCurveTo(x,63,x+24,76);
    ctx.quadraticCurveTo(x,86,x-23,77);
    ctx.fillStyle='#eee1c8';ctx.fill();
    ctx.lineWidth=2.7;ctx.strokeStyle='#45312c';ctx.stroke();
    ctx.beginPath();ctx.ellipse(x,76,6.0,6.3,0,0,Math.PI*2);
    ctx.fillStyle='#4c372c';ctx.fill();
    ctx.beginPath();ctx.moveTo(x-24,64);ctx.quadraticCurveTo(x,51,x+24,63);ctx.stroke();
  }
  ctx.fillStyle='#842f36';
  ctx.beginPath();ctx.ellipse(96,63,4.0,5.0,0,0,Math.PI*2);ctx.fill();
  ctx.beginPath();ctx.moveTo(79,134);ctx.quadraticCurveTo(96,128,113,133);
  ctx.quadraticCurveTo(95,146,79,134);ctx.fill();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.MeshStandardMaterial({map,roughness:.67});
}

function kumartuli(){
  const k=landmarkKit({sky:0x243040,fog:0x594e50,density:.015,ambient:1.35,intensity:.73,shadow:true},70321);
  const {plane,box,beam,column,round,ball,bounds,material,label,shine,poolOfLight,lamp,lantern,tree,rng,steel,trim,wood}=k;
  const terracotta=material(0x775444,'brick',{bumpScale:.08});
  const urbanPlaster=photoMaps('plaster',{repeatX:1.42,repeatY:2.71,bump:.10});
  const lime=material(0xc1aa90,null,urbanPlaster);
  const plasterA=material(0xa99687,null,urbanPlaster);
  const stale=material(0x8e8984,null,urbanPlaster);
  const shutter=material(0x3b594a,'wood');
  const deepBlue=material(0x3e4e51,'wood');
  const cream=material(0xb2a98a,'stone');
  const violet=material(0x948581,'stone');
  const mint=material(0x748d87,'stone');
  const tile=material(0x958d89,null,{...photoMaps('pavers',{repeatX:5,repeatY:36,bump:.057}),roughness:.69});
  const border=material(0x7e695b,'stone');
  plane(tile,0,-23,83,140,-.006,1.58);
  plane(tile,.25,4.6,7.50,71.1,.024,1.03);
  plane(border,0,-52.6,10,52,.029,1.14);
  const craft=iconSculptor(k);
  const workshops=[];

  for (const side of [-1,1]) {
    for (let i=0;i<7;i++){
      const z=25-i*8.38;
      const open=(side<0&&i>=1&&i<=3)||(side>0&&i===2);
      facade(k,side,4,z,8.18,8.7+(i%3)*.64,{
        paint:[lime,terracotta,plasterA,stale][(i+(side<0?0:2))%4],accent:trim,
        louver:i%2===0?shutter:deepBlue,depth:8,open,lit:i%3===0,
      });
      if(i%2===0) {
        const x=side*3.41;
        box(steel,x,3.25,z+.4,.32,.10,.20);
        ball(k.warm,x,3.10,z+.41,.12,.1,.12);
        shine(x,3.10,z+.41,0xffbc70,.85);
        poolOfLight(x,z+.77,3.37,4.26,.047,0xffa35b,.39);
      }
      if(open) {
        const x=side*8.1;
        workshops.push([side*7.5,z]);
        box(wood,side*7.5,3.42,z,6.77,.21,8.00);
        for(const off of [-3.62,3.62]) column(wood,side*4.17,.015,z+off,.17,3.33);
        for(let beamIndex=0;beamIndex<9;beamIndex++){
          box(wood,side*7.8,3.23,z+beamIndex*.85-3.4,6.55,.105,.07);
        }
        craft.idol(x,.11,z-1.35,.99,{arms:i===2?10:4,frame:i===3});
        craft.idol(x+side*.42,.13,z+1.67,.65,{frame:i%3!==2,arms:4});
        const handX=side*6.04;
        box(wood,handX,.74,z-2.8,1.68,.14,.89);
        for(const xx of [-.64,.64]) for(const zz of [-.32,.32]) box(wood,handX+xx,.34,z-2.8+zz,.078,.65,.086);
        for(const offset of [-.54,-.10,.50]) {
          round(craft.clay,handX+offset,.93,z-2.8,.31,.26,true);
          round(terracotta,handX+offset,1.07,z-2.8,.28,.046);
        }
        if (side<0 && i===1) {
          const shelfZ=z+2.21;
          box(wood,-9.95,1.35,shelfZ,3.31,.14,.88);
          box(wood,-9.95,.46,shelfZ,3.31,.12,.88);
          for (const dx of [-1.47,1.47]) box(wood,-9.95+dx,.75,shelfZ,.09,1.5,.89);
          for (const dx of [-1.01,-.33,.38,1.08]) {
            const xx=-9.95+dx;
            ball(craft.clay,xx,1.69,shelfZ,.203,.266,.161);
            ball(craft.clay,xx,1.65,shelfZ+.151,.044,.073,.059);
            round(craft.clay,xx,1.405,shelfZ,.32,.10);
          }
        }
        for(let j=0;j<10;j++){
          const bias=(rng()-.5)*.62;
          beam(craft.straw,[side*(9.7+bias),.12,z+2.42+bias],[side*10.9,2.84+rng()*.35,z+2.85+bias],.058);
        }
      }
      for(let p=0;p<6;p++) box(border,side*3.6,.087,z-3.42+p*1.3,.65,.151,1.249);
    }
    for(let i=0;i<5;i++){
      const z=-37-i*9.5;
      facade(k,side,5.3,z,9.22,9.25+(i%3)*1.25,{
        paint:[cream,mint,violet][(i+(side>0?1:0))%3],accent:cream,artDeco:true,depth:7.8,lit:i%2===0,
      });
      if(i%2===0) lantern(side*4.98,z+3,0,{height:2.64,color:0xffc981});
      if(i%3===0) tree(side*6.8,z-4.86,.91);
    }
  }
  for(let z=-29;z<33;z+=7.6){
    beam(steel,[-4.25,6.98,z],[.05,6.46,z+.25],.024);
    beam(steel,[.05,6.46,z+.25],[4.22,6.82,z+.48],.024);
  }
  for(const [y,z,text] of [[3.34,20.5,'CLAY WORKSHOP'],[3.31,-25.6,'SOUTH KOLKATA LANE']]){
    label(text,-3.75,y,z,3.15,.62,{angle:Math.PI/2,background:'#423a2d'});
  }
  label('KUMARTULI',.0,4.76,22,3.71,.54);
  beam(wood,[-4,5.02,22],[4,5.02,22],.111);
  lamp(-6.63,2.78,16.48,0xffb567,14,11);
  lamp(-6.57,2.95,7.0,0xffc477,19,13);
  lamp(5.0,3.0,8.2,0xffa753,13,12);
  for(const x of [-14.3,14.3]) for(const z of [-55,-33,-9,13,21]){
    const h=6+rng()*8;
    box(terracotta,x,h*.5,z,4,h,9.21);
    box(trim,x,h,z,4.36,.27,9.37);
  }
  return {
    parts:potteryLane(k),
    ...k.finish([-16,16,-84,38]),
    rainCover(x,z,y) {
      return y<3.3 && workshops.some(([xx,zz])=>Math.abs(x-xx)<3.38 && Math.abs(z-zz)<4) ? 'canopy' : 'open';
    },
  };
}

function pointedStar(k,mat,x,y,z,r,depth,angle=0) {
  const shape=new T.Shape();
  for(let i=0;i<10;i++){
    const phi=i*Math.PI/5+Math.PI*.5;
    const range=i%2?r*.46:r;
    const px=Math.cos(phi)*range,py=Math.sin(phi)*range;
    if(i===0) shape.moveTo(px,py); else shape.lineTo(px,py);
  }
  shape.closePath();
  const mesh=k.add(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),mat,x,y,z,false);
  mesh.rotation.y=angle;
  return mesh;
}

function parkstreet(){
  const k=landmarkKit({sky:0x18213b,fog:0x494967,density:.0118,ambient:1.21,intensity:.91,shadow:true},1941);
  const {box,beam,round,ball,plane,material,shine,label,bounds,tree,lantern,lamp,poolOfLight,rng,steel,trim,warm}=k;
  const pavement=material(0xada09a,null,{...photoMaps('pavers',{repeatX:2.1,repeatY:72,bump:.049}),roughness:.67});
  const roadway=material(0x3a414d,'stone',{roughness:.54,metalness:.05});
  const awning=material(0x8f343b,'wood',{roughness:.79});
  const gold=material(0xcf9d58,'metal',{emissive:0xc07e33,emissiveIntensity:.45});
  const mistBlue=material(0x7fabe0,null,{emissive:0x5e82cb,emissiveIntensity:.8});
  const facadeMaps=photoMaps('plaster',{repeatX:1.4,repeatY:3.24,bump:.095});
  const walls=[0xc8b293,0xb39e94,0xc5b9a6,0xb89591,0xa6a19f].map(v=>material(v,null,facadeMaps));
  const needles=branchMaterials('spruce');
  const ornaments=[
    material(0x884035,null,{metalness:.57,roughness:.24}),
    material(0xb98d57,null,{metalness:.71,roughness:.24}),
    material(0x718eb2,null,{metalness:.57,roughness:.26}),
  ];
  const lightColors=[0xffd289,0xffc073,0xfbf0da,0xa6c8ff,0xc1a0f3,0xffde99];
  plane(pavement,0,-24,96,161,-.010,1.5);
  plane(roadway,0,-24,13.2,149,.023,2.22);
  for(const x of [-7.8,7.8]){
    plane(pavement,x,-23,2.68,147,.044,.93);
    for(let z=-93;z<49;z+=1.17) box(trim,x*.84,.092,z,.23,.18,1.139);
  }
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const z=42-i*11.7;
      if((side>0&&z>-40&&z<-13) || (side<0 && (i===2||i===3||i===4))) continue;
      facade(k,side,9,z,11.5,11.4+(i%4)*1.17,{paint:walls[(i+(side>0?1:0))%5],accent:trim,artDeco:i%5===3,lit:true,depth:8.70});
      if(i%2===0){
        const x=side*8.04;
        box(awning,x,2.90,z,1.96,.14,5.10,0,side*.11);
        for(let n=-12;n<=12;n++) {
          box(n%5===0?trim:awning,side*7.13,2.66,z+n*.207,.092,.27,.19);
          shine(side*7.064,2.73,z+n*.207,lightColors[(n+18+i)%lightColors.length],.29);
        }
        if(i%3===0) lamp(side*7.72,2.74,z,0xffbb70,25,12);
      }
      if(i%3===0) {
        const text=(side<0?['BAKERY','MUSIC ROOM','BOOKS']:['PARK STREET','CAFE','DINING ROOM'])[Math.min(2,Math.floor(i/4))];
        label(text,side*8.8,3.49,z,3.89,.61,{angle:-side*Math.PI/2,background:'#50323b',ink:'#ffe6be'});
      }
    }
  }
  const sandstone=material(0xcbb598,null,facadeMaps);
  const pilaster=material(0xddc7a7,'marble');
  const weathered=material(0xa5a59b,null,facadeMaps);
  const sandstoneShade=material(0x806749,'stone');
  const domeGold=material(0x9c7749,'metal',{metalness:.46,roughness:.53});
  const parkMansions=6.9;
  facade(k,-1,9,parkMansions,22.9,13.7,{paint:sandstone,accent:pilaster,lit:true,depth:10.4});
  for(const z of [parkMansions-8,parkMansions,parkMansions+8]){
    for(const dz of [-2.25,2.25]){
      k.column(pilaster,-8.66,.12,z+dz,.57,6.02);
      k.column(pilaster,-8.64,6.14,z+dz,.47,6.25);
      k.box(pilaster,-8.62,6.01,z+dz,.74,.28,.75);
      for(const y of [5.57,5.73,5.89]) k.ball(sandstone,-8.28,y,z+dz,.125,.13,.29);
    }
    const profile=[[0,1],[.18,1.03],[.32,1.04],[.53,.85],[.72,.54],[.86,.28],[1,0]];
    const dome=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r*1.65,y*2.57)),34);
    k.round(sandstone,-9.36,14.35,z,3.47,1.13);
    k.add(dome,domeGold,-9.36,14.92,z);
    k.round(pilaster,-9.36,17.63,z,.23,.42,true);
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      k.beam(pilaster,[-9.36+Math.cos(angle)*1.64,15.02,z+Math.sin(angle)*1.64],
        [-9.36+Math.cos(angle)*1.67,15.73,z+Math.sin(angle)*1.67],.060);
    }
    for(const level of [2.48,8.59]){
      const arch=k.add(new T.TorusGeometry(1.26,.142,9,23,Math.PI),pilaster,-8.50,level,z);
      arch.rotation.y=Math.PI/2;
      for(const dz of [-1.26,1.26]) k.box(pilaster,-8.48,level-.71,z+dz,.25,1.46,.27);
    }
    k.box(sandstoneShade,-8.83,1.41,z,.21,2.73,2.37);
    for(let bar=-6;bar<=6;bar++) k.box(steel,-8.57,1.35,z+bar*.166,.093,2.38,.048);
    k.box(domeGold,-8.53,2.04,z,.093,.07,2.18);
  }
  for(const y of [6.16,12.45,13.72]) k.box(pilaster,-8.69,y,parkMansions,.63,.27,23.38);
  label('PARK MANSIONS',-8.31,3.75,parkMansions,4.9,.47,{angle:Math.PI/2,background:'#524637'});
  const apeejay=-4.75;
  facade(k,-1,9,apeejay-5.9,11.54,26.45,{paint:weathered,accent:trim,lit:true,depth:11.5});
  for(let floor=0;floor<8;floor++) {
    const y=3.39+floor*2.72;
    k.box(weathered,-8.70,y,apeejay-5.9,.59,.20,11.56);
    for(let i=0;i<6;i++){
      const zz=apeejay-10.5+i*1.84;
      k.box(i%3===0?k.panes[floor%3]:k.glass,-8.66,y+.91,zz,.075,1.19,1.44);
      k.box(weathered,-8.58,y+.87,zz,.09,1.33,.073);
      if((floor+i)%3===1) {
        k.box(weathered,-8.39,y+.26,zz+.49,.44,.36,.43);
        for(let f=0;f<4;f++) k.box(steel,-8.151,y+.158+f*.063,zz+.49,.013,.014,.31);
      }
    }
  }
  k.box(steel,-9.26,26.79,apeejay-5.9,.23,.66,8.19);
  label('APEEJAY SURRENDRA',-9.06,27.05,apeejay-5.9,7.9,.81,{angle:Math.PI/2,background:'#3b423f'});
  label('APEEJAY HOUSE',-8.45,2.86,apeejay-5.9,4.79,.52,{angle:Math.PI/2,background:'#252b32'});
  for(let i=0;i<25;i++){
    const z=44-i*5.35;
    const last=i%2===0;
    const height=last?7.4:8.3;
    for(let j=0;j<26;j++) {
      const a=j/25,b=(j+1)/25;
      const y=height-1.38*Math.sin(a*Math.PI),yy=height-1.38*Math.sin(b*Math.PI);
      const x=-9+a*18,xx=-9+b*18;
      beam(steel,[x,y,z+a*.92],[xx,yy,z+b*.92],.017);
      if(j%3===0) round(warm,x,y-.069,z+a*.92,.076,.116);
      shine(x,y-.06,z+a*.92,lightColors[(j+3*i)%lightColors.length],(j%3===0?.66:.38));
      if(i%3!==2) {
        const tail=.4+(j%6)/6*1.28;
        for(let n=0;n<5;n++) shine(x,y-.22-tail*n/4,z+a*.92,
          j%5===0?0xa3bcff:0xffcd88,.31+n*.027);
      }
    }
    if(i%3===0){
      pointedStar(k, i%2?gold:mistBlue,0,height-2.72,z+.51,.72,.082);
      shine(0,height-2.67,z+.54,i%2?0xffd699:0xc2d3ff,1.37);
      poolOfLight(0,z,12,8,.036,i%2?0xdeaa6c:0x9daae6,.37);
      for(const side of [-1,1]) {
        pointedStar(k,side>0?gold:mistBlue,side*4.15,height-2.15,z+.51,.43,.06);
        shine(side*4.15,height-2.15,z+.58,side>0?0xffbc74:0xb8c9ff,.92);
      }
    }
  }
  for (const z of [-75,-47,-5,23,37]) for (const side of [-1,1]){
    lantern(side*7.95,z,0,{height:2.83,color:0xf7b97e});
  }
  label('PARK STREET',-6.98,3.15,33,3.06,.61,{background:'#283d3e',ink:'#f2e6b8'});
  box(steel,-6.98,1.56,32.92,.092,3.13,.092);

  // Allen Park opening and its walkable tree court.
  plane(material(0x6a645b,'stone'),18,-27,22,25,.035,1.2);
  box(steel,21.7,1.11,-14.25,12.3,.082,.081);
  bounds(21.95,-14.25,11.8,.085);
  for(let i=0;i<25;i++){
    if(i<8) continue;
    box(steel,10.4+i*.71,.57,-14.25,.049,1.14,.07);
  }
  label('ALLEN PARK',16.8,2.45,-13.89,5.68,.61,{background:'#334443'});
  for(const x of [10.8,22.8,27.5]) for(const z of [-16,-40]) {
    tree(x,z,1.03);
    lantern(x,z-1.9,0,{height:2.34});
  }
  const treeX=18.45,treeZ=-30.47;
  round(k.wood,treeX,.83,treeZ,.56,1.66);
  round(k.wood,treeX,4.38,treeZ,.39,7.43,true);
  const tiers=18;
  let previousBulb;
  for(let tier=0;tier<tiers;tier++){
    const ratio=tier/(tiers-1);
    const radius=.23+Math.pow(1-ratio,1.07)*2.48;
    const y=1.16+ratio*6.81;
    const count=Math.max(5,13-Math.floor(7*ratio));
    k.stamp(leafCards,needles[tier%needles.length],treeX,y-.13,treeZ,radius*1.55,1.04-ratio*.45,radius*1.57,tier*.58,.21);
    for(let j=0;j<count;j++){
      const a=j/count*Math.PI*2+tier*2.399+ (rng()-.5)*.11;
      const length=radius*(.83+rng()*.21);
      const dx=Math.cos(a),dz=Math.sin(a);
      const tip=[treeX+dx*length,y-.32+(rng()-.5)*.18,treeZ+dz*length];
      beam(k.wood,[treeX,y+.25,treeZ],tip, .047*(1-ratio*.62));
      for(const [ix,side] of [-1,0,1].entries()){
        const l=length*(.47+ix*.17);
        const offset=side*.16*(1-ratio);
        const branchSize=(.58+.89*(1-ratio))* (.82+rng()*.25);
        k.stamp(leafCards,needles[(tier+j+ix)%needles.length],treeX+dx*l-dz*offset,
          y-.10-side*.18,treeZ+dz*l+dx*offset,branchSize*1.62,branchSize*.74,branchSize*1.56,a-.15,side*.33);
      }
      if(j%2===0 || tier>13) {
        const px=tip[0]+dx*.058, pz=tip[2]+dz*.058;
        const bulbY=tip[1]+.065;
        shine(px,bulbY,pz,lightColors[(j+tier)%lightColors.length],.49);
        if(tier%2===0) shine(treeX+dx*length*.71,bulbY+.14,treeZ+dz*length*.71,0xffd7a2,.41);
        if(previousBulb && previousBulb[1]>y-.52) beam(steel,previousBulb,[px,bulbY,pz],.013);
        previousBulb=[px,bulbY,pz];
        if(tier%3!==2 && ratio<.87) {
          const paint=ornaments[(tier+j)%ornaments.length];
          const r=.10+rng()*.065;
          ball(paint,px,tip[1]-.16,pz,r,r*.975,r);
          round(gold,px,tip[1]-.145+r,pz,.066,.052);
          beam(steel,[px,tip[1]-.133+r,pz],[tip[0],tip[1]+.061,tip[2]],.012);
        }
      }
    }
  }
  pointedStar(k,gold,treeX,8.47,treeZ,.49,.16);
  shine(treeX,8.53,treeZ,0xffcb6d,1.2);
  const giftPaper=material(0xa85e4f,null,{...photoMaps('zari',{repeatX:1.4,repeatY:1.55,bump:.021}),roughness:.63});
  const wrapping=[giftPaper,awning,ornaments[2]];
  for(let n=0;n<11;n++){
    const a=n*2.399, r=1.55+n*.10;
    const gx=treeX+Math.cos(a)*r,gz=treeZ+Math.sin(a)*r;
    const size=.31+rng()*.36, height=size*(.7+rng()*.5);
    box(wrapping[n%wrapping.length],gx,height*.5,gz,size,height,size,a*.6);
    box(gold,gx,height+.011,gz,size,.026,.062,a*.6);
    box(gold,gx,height+.010,gz,.062,.024,size,a*.6);
  }
  for(let z=-39;z<-16;z+=1.54){
    box(steel,28.3,.79,z,.065,1.56,.066);
    box(steel,28.3,1.21,z,.07,.056,1.56);
    shine(28.20,1.32,z,0xffcd86,.34);
  }
  for(let x=12;x<29;x+=4.4){
    k.bench(x,-39.2,Math.PI);
    lantern(x,-40.95,0,{height:2.46});
  }
  poolOfLight(treeX,treeZ,8,7,.042,0xf6ae6a,.38);
  lamp(treeX,3.11,treeZ+1.88,0xffc891,15,10);
  bounds(treeX,treeZ,1.1,1.1);
  eveningWalkers(k, [[-4.65,28,-47],[-3.86,-60,18],[4.35,-48,21],[5.15,13,-65]]);
  market(k);
  return k.finish([-15,29.6,-94,49]);
}

function puja(){
  const k=landmarkKit({sky:0x1d2133,fog:0x514052,density:.014,ambient:1.27,intensity:.78,shadow:true},99931);
  const {box,beam,ball,round,plane,column,arch,material,add,shine,label,bounds,lamp,lantern,poolOfLight,tree,rng,warm,steel,wood}=k;
  const pavement=material(0xa4998d,null,{...photoMaps('pavers',{repeatX:19,repeatY:43,bump:.05}),roughness:.72});
  const fabric=material(0x802e34,'wood',{side:T.DoubleSide,roughness:.61});
  const curtain=material(0x663041,'wood',{side:T.DoubleSide,roughness:.72});
  const ochre=material(0xa86b44,'stone');
  const brass=material(0xbf945a,'metal',{metalness:.39,roughness:.51});
  const cream=material(0xd8b980,'stone');
  const dark=material(0x3a2d37,'wood');
  const jute=material(0x9a7154,'wood');
  const carpet=material(0x70363d,'wood',{roughness:.92});
  const craft=iconSculptor(k);
  const colors=[0xffcc83,0xf7a067,0xffd6ad,0xb0a7eb,0xf4b06f];
  plane(pavement,0,-7,100,112,-.008,1.62);
  plane(jute,0,14,13,51,.024,1.72);
  plane(carpet,0,-11,4.18,49,.027,1.44);
  for(const x of [-2,2]) box(cream,x,.028,-10.5,.056,.021,49);
  for(const side of [-1,1]){
    for(let i=0;i<7;i++){
      const z=33-i*10.3;
      if(side>0&&z>-19&&z<7) continue;
      facade(k,side,9.9,z,9.91,8.6+(i%3)*1.04,{
        paint:[ochre,jute,k.plaster][(i+(side<0?0:1))%3],accent:k.trim,louver:wood,lit:i%2===0,
      });
      if(i%2===0) tree(side*8.3,z+1.2,.76);
    }
  }
  for(let z=32;z>-25;z-=5.18){
    beam(wood,[-7.7,4.4,z],[-7.7,.12,z],.12);
    beam(wood,[7.7,4.4,z],[7.7,.12,z],.12);
    for(let i=0;i<29;i++){
      const a=i/28,b=(i+1)/28;
      const x=15.4*a-7.7,y=4.48-.41*Math.sin(Math.PI*a);
      const xx=15.4*b-7.7, yy=4.48-.41*Math.sin(Math.PI*b);
      beam(steel,[x,y,z],[xx,yy,z],.018);
      shine(x,y-.067,z,colors[(i+Math.round(z)+50)%colors.length],.26);
      if(i%6===0){
        round(brass,x,y-.27,z,.211,.5,true);
        ball(warm,x,y-.39,z,.08,.124,.08);
        shine(x,y-.40,z,0xffa36b,.59);
      }
    }
    poolOfLight(0,z,9,5,.039,0xf0a268,.21);
  }

  function flower(x,y,z,r,petals=11){
    round(brass,x,y,z,r*.66,.065);
    ball(brass,x,y,z+.032,r*.21,r*.21,.052);
    for(let i=0;i<petals;i++){
      const a=i/petals*Math.PI*2;
      const px=x+Math.cos(a)*r*.52, py=y+Math.sin(a)*r*.52;
      ball(i%3===0?cream:brass,px,py,z+.039,r*.32,r*.16,.066,0,a);
    }
  }
  function diya(x,y,z) {
    round(ochre,x,y,z,.36,.116,true);
    round(cream,x,y+.062,z,.42,.052);
    ball(warm,x,y+.15,z,.052,.113,.052);
    shine(x,y+.15,z,0xffbd61,.47);
  }
  function fabricDrape(z,y,width,drop,mat) {
    const geometry=new T.PlaneGeometry(width,drop,36,8);
    const pos=geometry.attributes.position;
    const origin=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i), yy=pos.getY(i);
      const arc=Math.cos(x/width*Math.PI)*drop*.67;
      const wave=Math.sin(x*7)*.052;
      pos.setXYZ(i,x,yy-arc*.52,wave);
      origin.push([x,yy-arc*.52,wave]);
    }
    geometry.computeVertexNormals();
    const cloth=add(geometry,mat,0,y,z);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const start=rng()*6;
      k.animations.push(t=>{
        for(let i=0;i<origin.length;i++){
          const [x,yy,wave]=origin[i];
          pos.setZ(i,wave+Math.sin(x*1.25+t*.87+start)*.059*(.45+(1-yy/drop)*.55));
        }
        pos.needsUpdate=true;
      });
    }
    return cloth;
  }

  // Main walk-through pandal: a layered arch at the entrance and a separate altar.
  const entrance=-23;
  for(const x of [-7.1,7.1]) {
    box(curtain,x,3.29,-30.7,2.25,6.55,16.6);
    bounds(x,-30.7,2.25,16.55);
    column(brass,x*.86,.15,entrance,.76,6.0);
    column(cream,x*.98,.15,entrance,.42,5.98);
    for(let i=0;i<8;i++){
      const y=.95+i*.63;
      flower(x,y,entrance+.17,.31);
      shine(x+.40,y,entrance+.22,0xfdb86b,.35);
    }
  }
  arch(brass,0,5.86,entrance,6.44,.42,.58,4.82);
  arch(cream,0,5.87,entrance+.35,5.96,.15,.19,4.38);
  arch(ochre,0,5.85,entrance-.38,6.94,.36,.38,5.22);
  for(let i=0;i<=39;i++){
    const a=i*Math.PI/39;
    const x=Math.cos(a)*6.47,y=5.86+Math.sin(a)*4.83;
    flower(x,y,entrance+.33,.31+i%3*.042);
    shine(x,y+.11,entrance+.48,colors[i%colors.length],.40);
  }
  box(fabric,0,9.89,entrance-.49,13.56,.57,.72);
  label('DURGA PUJA',0,10.78,entrance+.45,4.10,.67,{background:'#5d2d38',ink:'#ffe6ad'});
  fabricDrape(entrance-.46,8.14,11.60,2.38,fabric);
  for(const z of [-27,-30,-33,-36]){
    fabricDrape(z,7.35,11.85,1.33,curtain);
    for(const x of [-4,-1.9,1.9,4]){
      beam(brass,[x,7.6,z],[x,5.48,z],.037);
      round(brass,x,5.39,z,.58,.69,true);
      ball(warm,x,5.20,z,.12,.13,.13);
      shine(x,5.20,z,0xffb678,.86);
    }
  }
  box(dark,0,7.65,-31.1,15.1,.14,16.4);
  box(fabric,0,3.55,-39.55,13.4,7.05,.35);
  bounds(0,-39.55,13.4,.64);
  for(let i=-16;i<=16;i++) box(i%5===0?curtain:fabric,i*.415,3.43,-39.30,.34,6.83,.24);
  box(jute,0,.34,-36.77,11.84,.65,4.72);
  bounds(0,-36.78,11.80,4.76);
  box(brass,0,.67,-36.77,12.06,.19,4.97);
  for(let i=-13;i<=13;i++){
    const x=i*.43;
    if(i%2===0) flower(x,.39,-34.31,.19,8);
    diya(x,.80,-34.50);
  }
  craft.idol(0,.77,-37.43,1.92,{painted:true});
  for(const side of [-1,1]){
    craft.idol(side*3.42,.77,-37.44,1.19,{painted:true,arms:4});
    craft.idol(side*4.72,.77,-37.34,.83,{painted:true,arms:2});
  }
  lamp(0,5.1,-35.13,0xffbd79,41,15);
  lamp(-4.9,2.42,-34.36,0xff965d,39,11);
  lamp(4.9,2.46,-34.36,0xffd6a0,39,11);
  poolOfLight(0,-34,8,12,.048,0xf2a267,.34);

  // Smaller lantern pandal on the side street, with an open approach and bamboo ribs.
  const cx=24.9, cz=-10.5;
  for(const x of [cx-4.6,cx+4.6]) {
    column(jute,x,.08,cz+4.0,.38,5.48);
    column(jute,x,.08,cz-4.0,.38,5.48);
    beam(wood,[x,4.6,cz+4],[x,4.6,cz-4],.122);
    bounds(x,cz+4,.37,.39);
    bounds(x,cz-4,.37,.39);
  }
  for(let s=-4;s<=4;s+=1.0) {
    arch(ochre,cx,5.41,cz+s,4.72,.17,.16,2.24);
    arch(brass,cx,5.44,cz+s+.13,4.60,.055,.063,2.13);
    for(let j=0;j<=25;j++){
      const a=j*Math.PI/25;
      const xx=cx+Math.cos(a)*4.40;
      const h=5.1+Math.sin(a)*2.09;
      shine(xx,h,cz+s,colors[(j+s+5)%5],.38);
      if(j%4===0){
        beam(cream,[xx,h+.21,cz+s],[xx,h-.57,cz+s],.027);
        round(ochre,xx,h-.69,cz+s,.31,.60,true);
        ball(warm,xx,h-.83,cz+s,.075,.15,.075);
        shine(xx,h-.87,cz+s,0xffbd71,.56);
      }
    }
  }
  for(const x of [cx-4.2,cx+4.2]) for(let z=cz-3.7;z<=cz+3.8;z+=.43){
    diya(x,.16,z);
  }
  plane(carpet,cx,cz,8.81,8.83,.028,1.41);
  label('LANTERN PANDAL',cx,6.73,cz+4.43,3.78,.63,{background:'#664033'});
  lamp(cx,4.67,cz,0xffae6a,29,14);
  poolOfLight(cx,cz,10,13,.04,0xf5aa70,.38);
  lantern(13.25,2.5,.02,{height:2.85,color:0xfab584});
  lantern(19,1,.02,{height:2.85,color:0xfab584});
  festiveWalk(k);
  eveningWalkers(k,[[-5.15,22,-15],[4.6,-12,21],[5.41,28,-15],[-4.17,-15,12]],true);
  return {
    ...k.finish([-13.7,34, -43.4,41.8]),
    rainCover(x,z,y) {
      return y<7.5 && Math.abs(x)<7.55 && Math.abs(z+31.1)<8.2 ? 'canopy' : 'open';
    },
  };
}


function eveningWalkers(k, paths, festive=false) {
  const skin=k.material(0x735340,null,{roughness:.71});
  const hair=k.material(0x302728,null);
  const shoes=k.material(0x372d31,null);
  const clothes=(festive?[0x8b493c,0xb29874,0x754450,0x59635b]:[0x534449,0x81745d,0x565853,0x4d586b])
    .map(color=>k.material(color,'wood'));
  const ellipsoid=new T.SphereGeometry(1,12,8);
  const coat=new T.CylinderGeometry(.249,.215,.61,12);
  const cuff=new T.CylinderGeometry(.053,.041,.37,8);
  const leg=new T.CylinderGeometry(.088,.066,.43,8);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function mesh(geo,mat,group,x,y,z,w=1,h=1,d=1) {
    const item=new T.Mesh(geo,mat);
    item.position.set(x,y,z);
    item.scale.set(w,h,d);
    group.add(item);
    return item;
  }
  for(const [i,[x,start,end]] of paths.entries()){
    const person=new T.Group();
    const color=clothes[i%clothes.length];
    const height=[1,1.026,.92,.98][i%4];
    person.scale.setScalar(height);
    const torso=mesh(coat,color,person,0,1.21,0,.86,1,.61);
    mesh(ellipsoid,skin,person,0,1.58,.016,.075,.158,.075);
    mesh(ellipsoid,skin,person,0,1.657,.006,.115,.145,.092);
    mesh(ellipsoid,hair,person,0,1.738,-.022,.116,.08,.098);
    const legs=[], arms=[];
    for(const side of [-1,1]){
      const arm=new T.Group();
      arm.position.set(side*.203,1.43,0);
      arm.rotation.z=side*.075;
      mesh(cuff,color,arm,0,-.18,0);
      mesh(ellipsoid,skin,arm,0,-.379,0,.041,.076,.044);
      person.add(arm);
      arms.push(arm);
      const limb=new T.Group();
      limb.position.set(side*.103,.89,0);
      mesh(leg,shoes,limb,0,-.23,0);
      mesh(cuff,shoes,limb,0,-.59,0,1.25,1.11,1.18);
      mesh(ellipsoid,shoes,limb,0,-.818,.058,.083,.073,.145);
      person.add(limb);
      legs.push(limb);
    }
    k.scene.add(person);
    const length=Math.abs(end-start);
    function animate(t){
      const travel=T.MathUtils.euclideanModulo(t*(.87+i*.061)+7.23*i,length*2);
      const forward=travel<length;
      const z=start+(end-start)*(forward?travel:2*length-travel)/length;
      const facing=(end-start)*(forward?1:-1);
      person.rotation.y=facing>0?0:Math.PI;
      const motion=Math.sin(t*(4.6+i*.23)+i*1.94);
      const bob=Math.abs(motion)*.031;
      person.position.set(x+.11*Math.sin(t*.39+i*.4),bob,z);
      torso.rotation.z=motion*.026;
      for(const [j,limb] of legs.entries()) {
        limb.rotation.x=motion*(j?1:-1)*.28;
        arms[j].rotation.x=-limb.rotation.x*.77;
      }
    }
    animate(0);
    if(!reduced) k.animations.push(animate);
  }
}
