import * as T from 'three';
import { roadX, roadY } from './bypass-road.js';

export function addBypassFrontages(k,{concrete,white,blue,gray,dark,glass,rooms,frontage,bulb}) {
  const {box,round,ball,beam,add,arch,tree,lantern,label,plane,material,rng}=k;
  const mint=material(0x9da9a0,'stone');
  const red=material(0x975047,'stone',{roughness:.77});
  const indigo=material(0x566587,'metal',{roughness:.64});
  const bronze=material(0xa08055,'metal',{roughness:.57,metalness:.35});
  const pale=material(0xc5baa4,'stone');
  const deep=material(0x31424d,'stone');

  function cultureComplex() {
    const z=285,x=roadX(z)-30.5;
    box(mint,x,6.0,z,29,11.95,18.4);
    box(white,x,12.05,z,29.26,.36,18.75);
    box(red,x+1,4.12,z+6.1,31.5,.57,9.35);
    for(let i=0;i<5;i++) {
      box(pale,x,.13+i*.069,z+12.3-i*.53,26.0-i*.70,.26+i*.14,.86);
    }
    for(const dx of [-12,-8,-4,4,8,12]){
      round(dark,x+dx,2.29,z+9.88,.59,3.95);
      box(glass[(Math.round(dx)+12)%4],x+dx,2.58,z+9.23,3.05,2.65,.075);
    }
    const grille=new T.TorusGeometry(.38,.056,5,6);
    for(let row=0;row<6;row++) for(let n=0;n<12;n++) {
      const xx=x+2.9+n*.75+(row%2)*.36;
      const yy=5.28+row*.61;
      add(grille,red,xx,yy,z+9.38);
      add(grille,red,x+14.56,yy,z-6.1+n*.75+(row%2)*.36).rotation.y=Math.PI/2;
    }
    for(let n=0;n<24;n++) {
      const yy=5.21+Math.floor(n/6)*.91,xx=x-13.5+(n%6)*1.62;
      box([indigo,bronze,pale,red][n%4],xx,yy,z+9.30,1.59,.89,.08);
    }
    for(const dx of [-10.6,10.8]) {
      round(bronze,x+dx,3.91,z+13.0,.46,7.45,true);
      round(bronze,x+dx+.64,3.44,z+13.0,.27,6.36,true);
    }
    label('RABINDRA SADAN',x,10.45,z+9.36,13.58,1.1,{background:'#57716b',border:'#b6b09a'});
    label('রবীন্দ্র সদন',x+14.70,10.2,z-.5,8.4,1.05,{angle:Math.PI/2,background:'#4e685f',family:'Noto Serif Bengali, sans-serif'});
    const nx=roadX(238)+36;
    box(indigo,nx,6.10,232,24.4,12.2,17.8);
    box(concrete,nx,12.42,232,25.1,.53,18.9);
    box(dark,nx,2.07,240.99,17.8,4.14,.19);
    box(red,nx,4.4,241.95,21.2,.53,3.69);
    label('NANDAN',nx,6.64,241.12,10.23,1.55,{background:'#23384f'});
    for(const z of [329,312,254,234]) tree(roadX(z)-21.6,z,.73+rng()*.27);
  }

  function parkCircus() {
    const z=30,x=roadX(z)-27;
    plane(frontage,x,z,34,49,.027,1.9);
    round(pale,x+5,.34,z+9,15,.67);
    round(indigo,x+5,.67,z+9,13.4,.09);
    round(pale,x+5,1.13,z+9,2.93,.77,true);
    round(bronze,x+5,2.89,z+9,.61,3.20,true);
    for(const xx of [-1,1]) {
      const xx0=roadX(z)+xx*22;
      for(const dz of [-13,14]) lantern(xx0,z+dz,0,{height:3.45,color:0xffd08b});
      const façade=xx<0?mint:pale;
      for(const [n,zz] of [19,4,-13,-29].entries()) {
        const hx=roadX(z+zz)+xx*(36+n%2*2);
        box(façade,hx,8.45,z+zz,21.2,16.9,15.0);
        for(const y of [2.95,6.2,9.77,13.1,16.96]) {
          box(pale,hx,y,z+zz,21.45,.19,15.42);
          for(let d=-2;d<=2;d++) {
            box(rooms[(n+3+d)%3],hx-xx*10.65,y+1.15,z+zz+d*2.62,.061,1.55,1.74);
            box(white,hx-xx*10.82,y+.39,z+zz+d*2.62,.40,.15,2.03);
          }
        }
        box([red,indigo,deep][n%3],hx-xx*10.7,2.48,z+zz,.79,.28,11.40);
      }
    }
    label('PARK CIRCUS  7 POINT',x+7,2.91,z+24,9.1,.78,{background:'#254b6f'});
    const bridgeZ=-212, cx=roadX(bridgeZ);
    for(const dx of [-6,4]) {
      box(dark,cx,-.05,bridgeZ+dx,74,.24,2.4);
      for(const dz of [-.76,.76])
        beam(gray,[cx-39,.19,bridgeZ+dx+dz],[cx+39,.19,bridgeZ+dx+dz],.14);
      for(let i=-24;i<25;i++) box(concrete,cx+i*1.5,.09,bridgeZ+dx,.22,.14,2.29);
    }
    for(const side of [-1,1]) {
      const px=cx+side*26;
      box(concrete,px,2.45,bridgeZ-7.7,14,4.90,6.31);
      box(red,px,5.17,bridgeZ-7.9,15.6,.48,7.05);
      for(const dx of [-4,0,4]) columnLike(px+dx,bridgeZ-4.48);
    }
  }
  function columnLike(x,z) {
    round(pale,x,2.11,z,.57,4.18);
    round(pale,x,4.18,z,.81,.21);
  }

  function exhibitionGround() {
    const z=-636, x=roadX(z)+41;
    box(gray,x,4.23,z,39,8.46,49);
    box(glass[0],x,10.32,z,40.9,4.0,48.35);
    box(white,x,12.53,z,40.5,.60,50.57);
    for(const side of [-1,1]){
      const xx=x+side*20.5;
      for(let i=0;i<21;i++){
        const zz=z-23+i*2.31;
        beam(white,[xx,8.34,zz],[xx,12.28,zz+2.27],.10);
        beam(white,[xx,12.28,zz],[xx,8.34,zz+2.27],.09);
      }
    }
    box(blue,x,8.18,z+25.4,40.5,.36,2.14);
    label('BISWA BANGLA MELA PRANGAN',x,7.39,z+25.05,23.7,1.15,{background:'#3a5261'});
    for(const d of [-23,22]) tree(x+d,z+29,1.04);
  }

  function northernApproach() {
    const z=-1664,x=roadX(z);
    plane(frontage,x,z,162,25,.035,3.24);
    for(const side of [-1,1]){
      const roadSide=x+side*15.7;
      box(blue,roadSide,.094,z,6.26,.16,27.2);
      for(let i=0;i<10;i++) box(white,roadSide+side*.7,.184,z-12+i*2.68,3.38,.022,.146);
      const pole=x+side*13.6;
      round(gray,pole,2.59,z+12,.093,5.15);
      beam(dark,[pole,5.05,z+12],[x+side*6.5,5.05,z+12],.082);
      const metal=material(0x222c2d);
      box(metal,x+side*6.6,4.74,z+12,.27,.44,.26);
      ball(new T.MeshBasicMaterial({color:0xe4b451}),x+side*6.6,4.82,z+12.14,.068,.068,.042);
      label(side<0?'CHINGRIGHATA':'SALT LAKE  /  SECTOR V',roadSide,4.06,z-25,8.58,.80,{background:'#234a78'});
    }
    for(let i=0;i<6;i++){
      const zz=-1637-i*25.2, xx=roadX(zz)+22;
      box(concrete,xx,5.43,zz,1.91,10.86,2.18);
      box(blue,xx,9.13,zz,2.05,.46,2.25);
      box(concrete,xx,10.73,zz,6.9,1.20,25.6);
      for(const dx of [-3.5,3.5]) box(white,xx+dx,11.47,zz,.24,1.04,25.6);
    }
    const mx=roadX(-1721)+23;
    box(glass[1],mx,11.58,-1721,11.8,3.73,38.2);
    box(white,mx,13.83,-1721,14.4,.44,42.8);
    box(blue,mx,13.56,-1721,14.5,.22,43.0);
    label('CHINGRIGHATA',mx-6.07,12.61,-1721,14.07,.9,{angle:-Math.PI/2,background:'#274970'});
  }
  cultureComplex();
  parkCircus();
  exhibitionGround();
  northernApproach();
}
