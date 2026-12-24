import * as T from 'three';

function route(points) {
  return new T.CatmullRomCurve3(points.map(point => new T.Vector3(...point)));
}

export const riverRoutes = {
  bridge: {
    seconds: 44,
    path: route([[-13,0,27],[-19,0,12],[-28,0,-17],[-43,0,-49],[-53,0,-71],[-60,0,-83],[-66,0,-104],[-76,0,-121]]),
    gaze: route([[-12,.9,-30],[-42,4.2,-72],[-67,8,-76],[-74,6.2,-78],[-105,5.6,-79],[-48,9,-77]]),
  },
  ferry: {
    seconds: 71,
    path: route([[-9,0,174],[-20,0,154],[-18,0,124],[-25,0,99],[-22,0,62],[-16,0,23],[-18,0,-17],[-16.2,0,-44],[-13.35,0,-55.7]]),
    gaze: route([[-8,1.6,144],[.2,2.6,130],[.5,2.5,121],[-11,3.5,91],[-10,4,47],[1,3,6],[-24,4,-59],[-.6,2.6,-53]]),
  },
};

export function hullGeometry(length, width, height) {
  const positions = [], indices = [], uv = [];
  const ring = 80;
  for (const [j, [size, y]] of [[.42,-height],[.78,-height*.65],[.95,-height*.22],[1,0]].entries()) {
    for (let i=0;i<=ring;i++) {
      const a=2*Math.PI*i/ring;
      const x=Math.cos(a);
      const side=Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .86);
      positions.push(x*length*size*.5,y + Math.pow(Math.abs(x),5)*height*.21,side*width*size*(.95-.12*x)*.5);
      uv.push(i/ring*5,j/3);
      if (i>0 && j>0) {
        const b=j*(ring+1)+i;
        indices.push(b,b-1,b-(ring+1), b-1,b-(ring+2),b-(ring+1));
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeRiverBoat(scene, kind, materials) {
  const ferry = kind === 'ferry';
  const boat = new T.Group();
  const { iron, timber, trim, brass, bulb, glowMat, waterline } = materials;
  const boxGeometry = new T.BoxGeometry();
  const sphereGeometry = new T.SphereGeometry(1,16,10);
  const painted = new T.MeshStandardMaterial({color:0x526765,roughness:.63, metalness:.36,map:iron.map, bumpMap:iron.bumpMap,bumpScale:.045});
  const width = ferry ? 3.85 : 2.23;
  const length = ferry ? 13.6 : 9;
  const hull = new T.Mesh(hullGeometry(length,width,ferry?.95:.53),ferry?painted:timber);
  hull.material.side = T.DoubleSide;
  hull.receiveShadow = true;
  boat.add(hull);

  function box(mat,x,y,z,w,h,d,target=boat) {
    const object=new T.Mesh(boxGeometry,mat);
    object.scale.set(w,h,d);
    object.position.set(x,y,z);
    target.add(object);
    return object;
  }
  const slats = new T.InstancedMesh(boxGeometry, timber, 34);
  const transform = new T.Object3D();
  for (let i=0;i<34;i++) {
    const a=2*(i+.5)/34-1;
    transform.position.set(a*length*.477,-.04,0);
    transform.scale.set(length/35,.13,width*Math.sqrt(1-a*a)*(.91-.12*a));
    transform.updateMatrix();
    slats.setMatrixAt(i,transform.matrix);
  }
  boat.add(slats);

  function rail(y, color, scale=1) {
    const path=[];
    for (let i=0; i<64; i++) {
      const a=i/64*Math.PI*2;
      const x=Math.cos(a);
      const side=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.86);
      path.push(new T.Vector3(x*length*scale*.5, y + Math.pow(Math.abs(x),5)*.17, side*width*scale*(.95-.12*x)*.5));
    }
    const rim = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),64,ferry?.034:.065,6,true),color);
    boat.add(rim);
  }
  rail(.065,ferry?trim:timber);
  rail(-.22,waterline,.89);
  if (ferry) {
    rail(.94,iron,.94);
    for (const z of [-1.5,1.5]) {
      for (let x=-4.8;x<5.6;x+=1.32) box(iron,x,.52,z,.05,.97,.05);
      box(timber,-.4,.51,z,4.85,.13,.41);
    }
    box(painted,-3.3,1.56,0,4.9,.16,3.43);
    box(iron,-3.3,1.68,0,5.05,.08,3.5);
    for (const x of [-5.5,-1.1]) for (const z of [-1.55,1.55]) box(iron,x,.77,z,.075,1.55,.075);
    for (let x=-4.8;x<5;x+=1.6) {
      const tyre = new T.Mesh(new T.TorusGeometry(.24,.09,8,16),iron);
      tyre.position.set(x,-.12,width*.46);
      boat.add(tyre);
    }
  } else {
    for (const x of [-2.3,1.50]) box(timber,x,.26,0,.47,.16,width*.81);
  }

  const lanternX=ferry?4.95:3.25;
  const lanternY=ferry?1.07:.64;
  box(iron,lanternX,lanternY*.5,0,.16,lanternY,.16);
  const lantern=new T.Mesh(sphereGeometry,bulb);
  lantern.scale.set(.115,.17,.115);
  lantern.position.set(lanternX,lanternY,0);
  lantern.userData.part='lantern';
  boat.add(lantern);
  const glow = new T.Sprite(glowMat);
  glow.position.copy(lantern.position);
  glow.scale.set(1.65,1.65,1);
  boat.add(glow);
  const light=new T.PointLight(0xffae5c,ferry?9:5,7,1.8);
  light.position.copy(lantern.position).add(new T.Vector3(-.15,.18,0));
  boat.add(light);
  const rudder = box(brass,-length*.485,.19,0,.53,.105,.13);
  rudder.userData.part='rudder';
  const cleat = box(brass,lanternX-.45,.23,.29,.41,.10,.13);
  cleat.userData.part='cleat';
  const oars = [];
  if (!ferry) for (const side of [-1,1]) {
    const pivot = new T.Group();
    pivot.position.set(-.7,.35,side*width*.44);
    box(timber,0,0,side*.58,.06,.065,2.1,pivot);
    box(timber,0,0,side*1.63,.23,.065,.61,pivot);
    boat.add(pivot);
    oars.push(pivot);
  }
  boat.visible=false;
  scene.add(boat);
  return {
    model:boat, parts:[lantern,rudder,cleat], ferry,
    animate(time, propulsion, steer) {
      rudder.rotation.y=steer*.47;
      for (const [i,oar] of oars.entries()) {
        const phase = time * 2.6 + i * Math.PI;
        oar.rotation.y = Math.sin(phase) * (.11 + .55*propulsion);
        oar.rotation.x = Math.cos(phase) * (.09 + .21*propulsion);
      }
    },
    toggleLight() {
      const value = !glow.visible;
      glow.visible=value;
      light.visible=value;
      lantern.material = value ? bulb : iron;
      return value;
    },
  };
}
