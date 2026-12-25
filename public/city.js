import { kites, movingSky, illuminate, sunset, wind } from './atmosphere.js';
import { cricket, onPitch, riverLamps } from './field-play.js';
import { buildPromenade } from './prinsep.js';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { makeTrain } from './rail.js';
import { makeRailRoute } from './rail-route.js';
import { contactShadows, weatherSurfaces } from './city-finish.js';
import { makeRain } from './rain.js';
import { makeRiverBoat, riverRoutes } from './river.js';
import { addWaterfront, bridgeTraffic } from './details.js';
import { buildLandmark, landmarkViews } from './landmarks.js';
import { branchMaterials,leafCards,makeDuskEnvironment,onSurfaceReady,photoMaps } from './surface-detail.js';
import { addGhatArchitecture } from './ghat-architecture.js';
import { addRainGarden } from './rain-garden.js';
import { addRajbari } from './rajbari.js';
import { addChowringhee,addFloatel,cityPlaceViews } from './city-places.js';

const views = {
  ...cityPlaceViews,
  ghats:{eye:[90,2,-5],target:[52,10,-5],walk:[90,1.7,-10,-1,0,.24],
    promenade:{eye:[1.9,2.12,-15.5],target:[.7,1.9,-1],walk:[1.9,1.71,-15.5,-.12,1,.012]},
    inside:{eye:[-4.1,2.2,-8],target:[-50,13,-28],walk:[-4.8,1.93,-8.36,-1,-.44,.21]}},
  babughat:{eye:[.1,2.95,-44],target:[8.33,3.28,-56],walk:[.65,1.72,-44.45,.66,-.77,.12]},
  mansion: {
    eye:[76,6.25,55],target:[65,5.75,29],walk:[65,1.7,49,0,-1],
    inside:{eye:[61.7,3.08,29.6],target:[66,4.4,11],walk:[61.7,1.97,28.3,.19,-1,.059]},
    drawingroom:{eye:[49.5,2.54,21.7],target:[47.6,2.65,10],walk:[49.2,1.97,21.7,-.10,-1]},
  },
  maidan: { eye: [118, 3.2, 61], target: [131, 9, -15], walk: [124.67,1.72,55.35,.045,-1,-.21] },
  museum: { eye: [85, 7, -10], target: [75, 6, -43], walk: [73.4, 1.7, -24, .12, -1,.21], inside: { eye: [72, 3, -46], target: [75, 3.4, -53], walk: [72, 2, -46, .5, -1] } },
};

export function createCity(container, {
  onTrain, onRailStatus, onBoard, onPart, onPaddle, onBoatPower, onDoor, onDrive, onWipe, onFocusPart, onRainCover,
} = {}) {
  const renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const nativeRatio = Math.min(devicePixelRatio,1.35);
  let renderRatio = nativeRatio, slowTime = 0, steadyTime = 0;
  renderer.setPixelRatio(renderRatio);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.20;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.setAttribute('aria-label', 'Interactive three-dimensional city');
  const environment=makeDuskEnvironment(renderer);
  onSurfaceReady(()=>{renderer.shadowMap.needsUpdate=true;});
  const world = new T.Scene();
  world.environment=environment;
  world.environmentIntensity=.39;
  world.fog = new T.FogExp2(0x4d6073, 0.0085);
  const camera = new T.PerspectiveCamera(53, 1, .06, 750);
  const orbit = new OrbitControls(camera, renderer.domElement);
  orbit.enableDamping = true;
  orbit.dampingFactor = .09;
  orbit.minDistance = 1.75;
  orbit.maxDistance = 120;
  orbit.maxPolarAngle = Math.PI * .495;
  orbit.zoomToCursor = true;
  const districts = new Map();
  const rain=makeRain();
  let exposure=1.20;
  const clearFog=new WeakMap();
  let phase=.5;
  let rainy=false, wetness=0, railStop='prinsep';
  let worldData, train, landmark = null;
  const activeScene = () => landmark?.scene ?? world;
  const resize = new ResizeObserver(() => {
    const { clientWidth: width, clientHeight: height } = container;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  });
  resize.observe(container);
  container.append(renderer.domElement);

  const keys = new Set();
  const stick = new T.Vector2();
  const motionKeys = new Set(['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright',' ']);
  const direction = new T.Vector3();
  const side = new T.Vector3();
  const next = new T.Vector3();
  const up = new T.Vector3(0, 1, 0);
  const ray = new T.Raycaster();
  const mouse = new T.Vector2();
  const local = new T.Vector3();
  const tourEye = new T.Vector3();
  const tourTarget = new T.Vector3();
  const heading = new T.Vector3();
  const boatVelocity = new T.Vector3();
  const boatPosition = new T.Vector3();
  const mergePoint = new T.Vector3();
  const mergeHeading = new T.Vector3();
  const canvas = renderer.domElement;
  let active = false, walking = false, location = 'ghats', indoors = false;
  let frame, last = 0, elapsed = 0, yaw = 0, pitch = 0, pointer = null;
  let tour = null, passenger = null, boardQueued = false, latestRailStatus = '';
  let magnified=false;
  const scopeOrigin=new T.Vector3();
  let seatedAt = null, latestDoor = null;
  let latestRainCover;
  const driving=()=>landmark?.drive && !indoors;
  let nextLocalSample = 0, nextBoatSample = 0, nextPaddle = 0;

  function look() {
    camera.rotation.set(pitch, yaw, 0, 'YXZ');
  }
  function movement(first, alias, second, alternate) {
    return Number(keys.has(first) || keys.has(alias)) - Number(keys.has(second) || keys.has(alternate));
  }

  function setPose([x,y,z,dx,dz,lookPitch=-.02]) {
    yaw = Math.atan2(-dx, -dz);
    pitch = lookPitch;
    camera.position.set(x,y,z);
    look();
  }

  function placeAtHeight() {
    return location==='floatel' || (location==='tower' && indoors) ? worldData[location] : null;
  }

  function updateDoor() {
    const door=walking ? landmark?.museum?.nearDoor(camera.position) : null;
    const state=door ? (door.open ? 'open' : 'closed') : '';
    if(state===latestDoor) return;
    latestDoor=state;
    onDoor?.(state);
  }

  function rainGarden() {
    return landmark?.rainGarden ?? (location==='ghats' ? worldData?.rainGarden : null);
  }

  function rainCoverAt({x,y,z}) {
    if(tour || passenger || driving()) return 'open';
    if(rainGarden()?.covers(x,y,z)) return 'tree';
    if(landmark) return landmark.rainCover?.(x,z,y) ?? 'open';
    if(location==='mansion') return worldData.rajbari.rainCover(x,z,y);
    if(location==='tower' && indoors===true && x>137.3 && y<118.4) return 'room';
    if(location==='floatel' && worldData.floatel.sheltered(x,z,y)) return 'room';
    if(location==='museum' && y<9.5) {
      if(Math.abs(x-75)<19 && z>-60.5 && z<-39) return 'room';
      if(Math.abs(x-75)<12.8 && z>=-39 && z<-34.8) return 'canopy';
    }
    if(worldData.ghatCovered(x,z,y) || worldData.stationCovered(x,z,y)) return 'canopy';
    return 'open';
  }

  function seatPart(){
    if(seatedAt.part)return seatedAt.part;
    if(location==='maidan')return 'field-bench';
    if(seatedAt===rainGarden())return 'rain-bench';
    return location==='tower'?'balcony-swing':'floatel-seat';
  }

  function jump(id = location, inside = false) {
    magnified=false;
    if(seatedAt) onPart?.(seatPart(),'',false);
    seatedAt=null;
    focusObject(null);
    nextLocalSample=0;
    keys.clear();
    const previous = activeScene();
    const enteringRailway=id==='railway'&&location!=='railway';
    if(landmark?.drive && id!==location) landmark.drive.setActive(false);
    location = id;
    indoors = inside;
    let viewSet=landmarkViews[id] ?? views[id];
    if (landmarkViews[id]) {
      if(!districts.has(id)){
        const district=buildLandmark(id);
        district.scene.environment=environment;
        district.scene.environmentIntensity=.34;
        districts.set(id,district);
      }
      landmark = districts.get(id);
    } else {
      landmark = null;
      if (!worldData) {
        worldData = buildCity(world);
        train = worldData.train;
      }
      worldData.museum.visible=id==='museum';
      if(id==='railway') {
        railStop=typeof inside==='string' && train.platform(inside) ? inside : 'prinsep';
        if(enteringRailway)train.approach(railStop);
        viewSet=train.platform(railStop).view;
      }
    }
    camera.far=landmark?.drive ? 3850 : 750;
    camera.fov=driving() ? 62 : 53;
    camera.updateProjectionMatrix();
    if(landmark?.drive) {
      landmark.drive.setActive(Boolean(driving()));
      orbit.enabled=false;
      if(indoors==='viewpoint') {
        const pose=landmark.drive.walkPose();
        if(pose) setPose(pose);
        return;
      }
    }
    const view=id==='railway' ? viewSet :
      typeof inside==='string' ? viewSet[inside] : inside ? viewSet.inside : viewSet;
    if (activeScene() !== previous) renderer.shadowMap.needsUpdate = true;
    if (walking) {
      setPose(view.walk);
    } else {
      camera.position.fromArray(view.eye);
      orbit.target.fromArray(view.target);
      orbit.update();
    }
    updateDoor();
  }

  function setWalk(enabled, id = location, inside = indoors) {
    tour = null;
    passenger = null;
    boardQueued = false;
    latestRailStatus = '';
    if (worldData) {
      for (const boat of Object.values(worldData.boats)) boat.model.visible = false;
      worldData.clearWake();
    }
    walking = enabled;
    orbit.enabled = !enabled;
    canvas.style.cursor = enabled ? 'crosshair' : 'grab';
    keys.clear();
    stick.set(0,0);
    jump(id, inside);
  }

  function keyPress(event, down) {
    const key = event.key.toLowerCase();
    if (!active || !(walking || tour?.manual || passenger || driving()) || !motionKeys.has(key)) return;
    if (key===' ') {
      if(!driving() || (down && event.target instanceof HTMLButtonElement)) return;
      event.preventDefault();
      if(down) landmark.drive.command('stop');
      return;
    }
    if (down && event.target instanceof HTMLInputElement) return;
    event.preventDefault();
    if (down) keys.add(key);
    else keys.delete(key);
  }

  function viewOffset(dx, dy) {
    if(driving()) landmark.drive.steerView(dx,dy);
    else if (tour) {
      tour.lookX -= dx * .0042;
      tour.lookY = T.MathUtils.clamp(tour.lookY - dy * .0042, -1.12, 1.12);
    } else {
      yaw -= dx * .0042;
      pitch = T.MathUtils.clamp(pitch - dy * .0042, -1.30, 1.30);
      if (!passenger) look();
    }
  }

  function inspectPart(part, object) {
    if(driving()){
      const message=landmark.drive.touch(part);
      if(message)onPart?.(part,message);
      return;
    }
    if(part==='scope'){
      scopeOrigin.copy(camera.position);
      magnified=true;
      setPose([132.96,120.21,-6.6,-1,-.39,-.52]);
      onPart?.(part,'Looking across the Hooghly. Drag to pan. Move or tap to step away.');
      return;
    }
    if(object?.userData.activate){
      onPart?.(part,object.userData.activate());
      return;
    }
    if(part.startsWith('raj-') && location==='mansion') {
      onPart?.(part,worldData.rajbari.touch(part,camera.position));
      return;
    }
    if(part==='board-train-door' && location==='railway' && !passenger) {
      if(train.doorsOpen&&train.currentStop?.id===railStop)startPassenger();
      return;
    }
    if (tour) {
      if (part === 'lantern') onPart?.(part, tour.boat.toggleLight() ? 'Bow lantern lit.' : 'Bow lantern extinguished.');
      if (part === 'rudder') onPart?.(part, 'Use Q and E or the tilt controls to lean into a turn.');
      if (part === 'cleat') onPart?.(part, 'A brass cleat for tying up at the landing.');
      return;
    }
    if (!passenger) {
      if (!walking) return;
      if(part==='promenade-seat'){
        seatedAt=object.userData;
        setPose(seatedAt.sit);
        onPart?.(part,'Seated on the promenade. Move to stand up.');
      } else if(part==='rain-tree' || part==='rain-bench') {
        const garden=rainGarden();
        if(!garden) return;
        seatedAt=part==='rain-bench'?garden:null;
        setPose(seatedAt?garden.sit:garden.stand);
        focusObject(null);
        onPart?.(part,seatedAt?'On the bench. Move to stand up.':'Under the banyan. Look back at the bench to sit.');
      } else if(part==='pendant' && location==='tower'){
        onPart?.(part,worldData.tower.togglePendant());
      } else if(part==='field-bench' && object){
        const {x,z}=object.position;
        seatedAt={stand:[x+.26,1.7,z+.92,.28,.96]};
        setPose([x,1.17,z,.28,.96,.05]);
        onPart?.(part,'Seated on the Maidan. Move to stand up.');
      } else if(part==='duplex-tv' && location==='tower' && indoors===true) {
        const enabled=worldData.tower.toggleTV();
        onPart?.(part,enabled?'The living-room TV is on.':'The living-room TV is off.',enabled);
      } else if (part==='museum-door') {
        const message=landmark?.museum?.toggle(camera.position);
        if(message) onPart?.(part,message);
        updateDoor();
      } else if (landmark?.museum && object) {
        onPart?.('exhibit',part);
      } else if ((part==='balcony-swing' && location==='tower' && indoors===true) ||
                 (part==='floatel-seat' && location==='floatel' && (seatedAt||worldData.floatel.sheltered(camera.position.x,camera.position.z,camera.position.y)))) {
        const place=worldData[location];
        if(seatedAt) {
          setPose(seatedAt.stand);
          seatedAt=null;
          onPart?.(part,'Standing.',false);
          return;
        }
        seatedAt=place;
        if(object && part==='floatel-seat') {
          const [x,y,z,dx,dz,tilt]=place.sit;
          setPose([object.position.x,y,object.position.z+(z+39.2),dx,dz,tilt]);
          const stand=[object.position.x,3.02,object.position.z+1.5,-1,0,.03];
          seatedAt={stand};
        } else setPose(place.sit);
        onPart?.(part,part==='balcony-swing'?'Seated on the balcony swing.':'Seated at a table overlooking the Hooghly.',true);
      }
      return;
    }
    if (part === 'seat') {
      passenger.window=0;
      passenger.seated = !passenger.seated;
      passenger.seatSide = object?.userData.side ?? (yaw > 0 ? -1 : 1);
      if (passenger.seated) {
        yaw = passenger.seatSide > 0 ? -.16 : Math.PI-.16;
        pitch = -.04;
      }
      onPart?.(part, passenger.seated ? 'Seated on the bench.' : 'Standing in the aisle.', passenger.seated);
    }
    if (part === 'window' || part === 'bank') {
      const bank=part==='bank'||object?.position.z<0;
      passenger.window=bank?-1:1;
      passenger.seated=false;
      passenger.x=object ? Math.sign(object.position.x)*.75 : .75;
      passenger.z=passenger.window*.40;
      yaw=bank?.19:Math.PI-.17;
      pitch=bank?-.18:-.10;
      onPart?.(part,bank?'Left-side window · Ghats and moored boats along the bank.':
        'Right-side window · Look out across the Hooghly on the viaduct.',false);
    }
    if (part === 'door') onPart?.(part, train.doorsOpen ? 'The platform doors are open.' : 'The doors are closed while the train is moving.');

    if (part === 'rail') onPart?.(part, 'A steel grab pole beside the doorway.');
  }

  window.addEventListener('keydown', event => keyPress(event, true));
  window.addEventListener('keyup', event => keyPress(event, false));
  window.addEventListener('blur', () => {
    keys.clear();
    stick.set(0,0);
  });
  canvas.addEventListener('pointerdown', event => {
    if (!(walking || tour || passenger || driving()) || pointer) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, travel: 0 };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (pointer?.id !== event.pointerId) return;
    const dx = event.clientX-pointer.x, dy = event.clientY-pointer.y;
    pointer.travel += Math.hypot(dx,dy);
    viewOffset(dx,dy);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  function pickParts() {
    if(driving())return landmark.drive.parts;
    if(tour)return tour.boat.parts;
    if(passenger)return train.parts;
    if(!walking)return [];
    if(landmark?.parts)return landmark.parts;
    if(landmark?.museum)return [...landmark.museum.parts,...(rainGarden()?.parts ?? [])];
    if(location==='maidan')return worldData.benches;
    if(location==='ghats')return worldData.ghatParts;
    if(location==='mansion')return worldData.rajbari.parts;
    if(location==='railway'&&train.currentStop?.id===railStop&&train.doorsOpen)return train.boardingParts;
    if(location==='tower'&&indoors)return worldData.tower.parts;
    if(location==='floatel' && worldData.floatel.sheltered(camera.position.x,camera.position.z,camera.position.y))return worldData.floatel.seats;
    return [];
  }
  function pickAt(x,y) {
    const targets=pickParts();
    if(!targets.length)return null;
    mouse.set(x,y);
    ray.setFromCamera(mouse,camera);
    const hit=ray.intersectObjects(targets,false)[0];
    if(!hit)return null;
    const reach=hit.object.userData.part==='gate-lamp'?9:6.3;
    return tour||passenger||driving()||hit.distance<reach ? hit.object : null;
  }
  function atPointer(event) {
    const rect=canvas.getBoundingClientRect();
    return pickAt(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
  }
  let focusPart=null;
  function focusObject(object) {
    const focused=object?.userData.part ?? null;
    if(focusPart===focused)return;
    focusPart=focused;
    canvas.classList.toggle('can-inspect',Boolean(object));
    const names={'museum-door':'Museum doors','duplex-tv':'Living-room TV','balcony-swing':'Balcony swing',
      'floatel-seat':'Dining table',seat:'Bench seat',window:'Train window',rail:'Grab pole',door:'Train door',
      lantern:'Bow lantern',cleat:'Mooring cleat'};
    onFocusPart?.(object?.userData.title || names[focused] || focused || '');
  }
  canvas.addEventListener('pointerup', event => {
    if(pointer?.id!==event.pointerId||pointer.travel>7)return;
    if(magnified){magnified=false;camera.position.copy(scopeOrigin);return;}
    const object=atPointer(event);
    if(object){
      focusObject(null);
      inspectPart(object.userData.part,object);
    } else if(!landmark && !passenger && (!indoors||location==='ghats') && (tour || ['ghats','babughat'].includes(location))){
      const rect=canvas.getBoundingClientRect();
      mouse.set(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height);
      ray.setFromCamera(mouse,camera);
      const hit=ray.ray.intersectPlane(new T.Plane(up,.39),new T.Vector3());
      if(hit && hit.x<-5 && hit.x>-124 && hit.distanceTo(camera.position)<85){
        worldData.ripple(hit.x,hit.z);
        if(!tour && location==='ghats')worldData.lamps.launch(Math.min(-11.3,hit.x),hit.z);
      }
    }
  });
  canvas.addEventListener('pointermove',event=>{
    if(event.pointerType==='mouse' && (!pointer || pointer.travel<4))focusObject(atPointer(event));
    else focusObject(null);
  });
  canvas.addEventListener('pointerleave',()=>focusObject(null));
  canvas.addEventListener('lostpointercapture',()=>{pointer=null;});
  window.addEventListener('keydown',event=>{
    if(event.key.toLowerCase()!=='e'||event.repeat||!active||tour||
      event.target instanceof HTMLInputElement||event.target instanceof HTMLSelectElement)return;
    const object=pickAt(0,0);
    if(object){
      event.preventDefault();
      focusObject(null);
      inspectPart(object.userData.part,object);
    }
  });

  function canWalk(x, z) {
    const place=placeAtHeight();
    if(place) return place.walk(x,z,camera.position.y);
    if(landmark?.museum?.blocked(x,z)) return false;
    if(location==='mansion' && worldData.rajbari.blocked(x,z)) return false;
    if(landmark?.drive && !landmark.walk(x,z,indoors,landmark.drive.parked)) return false;
    const [left, right, far, near] = landmark?.limits ?? [-6.4,157,-157,193];
    if (x < left || x > right || z < far || z > near) return false;
    const intersects=b=>x>b[0]-.28 && x<b[1]+.28 && z>b[2]-.28 && z<b[3]+.28;
    if(!landmark && worldData.museum.visible && worldData.museumWalls.some(intersects))return false;
    if(!landmark && worldData.crossing.blocked(camera.position.x,x,z))return false;
    return !(landmark?.solid ?? worldData.solid).some(intersects);
  }

  function move(dt) {
    const ahead = T.MathUtils.clamp(movement('w','arrowup','s','arrowdown')+stick.y,-1,1);
    const across = T.MathUtils.clamp(movement('d','arrowright','a','arrowleft')+stick.x,-1,1);
    if(ahead||across)magnified=false;
    if(seatedAt) {
      if(!ahead && !across) return;
      setPose(seatedAt.stand);
      const part=seatPart();
      seatedAt=null;
      onPart?.(part,'Standing.',false);
    }
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();
    side.crossVectors(direction, up);
    next.copy(direction).multiplyScalar(ahead).addScaledVector(side, across).clampLength(0,1).multiplyScalar(dt * (placeAtHeight() ? 3.65 : landmark ? 4.65 : 7));
    const pos = camera.position;
    if (canWalk(pos.x + next.x, pos.z)) pos.x += next.x;
    if (canWalk(pos.x, pos.z + next.z)) pos.z += next.z;
    const place=placeAtHeight() ?? landmark?.museum ?? (landmark?.drive ? landmark : null);
    if(place) {
      pos.y=T.MathUtils.lerp(pos.y,place.height(pos.x,pos.z,landmark?.drive?indoors:pos.y),Math.min(1,dt*11));
      updateDoor();
      return;
    }
    if (landmark) return;
    const platform = worldData.crossing.height(pos.x,pos.z) ?? train.platformHeight(pos.x,pos.z);
    const inBuilding = (pos.x > 45 && pos.x < 84 && pos.z > 7 && pos.z < 34) ||
      (location==='museum' && pos.x > 55 && pos.x < 95 && pos.z > -61 && pos.z < -39);
    const bank=pos.z>-16.5 && pos.z<32.5 && pos.x<-2.8;
    const pavilion=Math.abs(pos.z+10)<13.3 && Math.abs(pos.x-52)<4.48;
    let elevation=pavilion ? .315 : 0;
    if(bank)elevation=pos.x>=-5.8 ? .30 : .21-.09*Math.floor((-pos.x-5.8)/.83);
    pos.y = T.MathUtils.lerp(pos.y, platform ? 1.72+platform : inBuilding ? 1.97 : 1.7+elevation, Math.min(1, dt * 12));
  }

  function rideBoat(dt) {
    const { route, boat, manual } = tour;
    if (!tour.paused && !manual) tour.time = Math.min(tour.time + dt, route.seconds);
    const p = tour.time / route.seconds;
    const travel = p * p * (3 - 2 * p);
    route.path.getPointAt(travel, tourEye);
    route.path.getTangentAt(travel,heading);

    let propulsion = tour.paused ? 0 : Math.min(1,(1-p)*6);
    let steer = 0;
    if (manual) {
      const throttle = T.MathUtils.clamp(movement('w','arrowup','s','arrowdown')+stick.y,-1,1);
      const drift = T.MathUtils.clamp(movement('d','arrowright','a','arrowleft')+stick.x,-1,1);
      steer = movement('e','', 'q','');
      tour.bearing += steer * dt * .62;
      heading.set(Math.cos(tour.bearing),0,Math.sin(tour.bearing));
      side.set(-heading.z,0,heading.x);
      next.copy(heading).multiplyScalar(throttle*(boat.ferry?7.6:5.9)).addScaledVector(side,drift*3.9);
      boatVelocity.lerp(next,1-Math.exp(-dt*2.4));
      boatPosition.addScaledVector(boatVelocity,dt);
      boatPosition.z = T.MathUtils.clamp(boatPosition.z,-194,205);
      const byFloatel=boatPosition.z>-56.8 && boatPosition.z<-24;
      boatPosition.x = T.MathUtils.clamp(boatPosition.x,-119,byFloatel?-14.3:-7);
      tourEye.copy(boatPosition);
      propulsion = Math.min(1,boatVelocity.length()*.23);
      steer = T.MathUtils.clamp(steer + drift*.36,-1,1);
      if (propulsion>.39 && elapsed>=nextPaddle) {
        onPaddle?.();
        nextPaddle=elapsed+1.77;
      }
    } else if (tour.merge < 1) {
      tour.merge=Math.min(1,tour.merge+dt*.82);
      const fade=tour.merge*tour.merge*(3-2*tour.merge);
      tourEye.lerp(mergePoint,1-fade);
      heading.lerp(mergeHeading,1-fade).normalize();
    }

    const rocking = Math.sin(elapsed * 1.3) * (boat.ferry ? .024 : .052);
    tour.roll += (steer*.16-tour.roll) * (1-Math.exp(-dt*5));
    worldData.setWake(tourEye,heading,propulsion);
    if (elapsed >= nextBoatSample) {
      nextBoatSample = elapsed + .12;
      onBoatPower?.(propulsion);
    }
    const model = boat.model;
    model.position.set(tourEye.x, (boat.ferry? .18 : -.18) + rocking, tourEye.z);
    model.rotation.set(Math.sin(elapsed*1.48)*.02-tour.roll, Math.atan2(-heading.z,heading.x), Math.cos(elapsed*.86)*.015,'YXZ');
    model.updateMatrixWorld();
    boat.animate(elapsed,propulsion,steer);
    local.set(boat.ferry?-1.75:-1.42,boat.ferry?1.89:1.73,0);
    camera.position.copy(model.localToWorld(local));

    if (manual) tourTarget.copy(tourEye).addScaledVector(heading,14).setY(camera.position.y-.9);
    else route.gaze.getPoint(p,tourTarget);
    camera.lookAt(tourTarget);
    camera.rotateY(tour.lookX);
    camera.rotateX(tour.lookY);
    camera.rotateZ(tour.roll*.42 + rocking*.14);
    if (p !== tour.lastProgress) tour.onProgress(p);
    tour.lastProgress = p;
  }

  function startPassenger() {
    boardQueued = false;
    latestRailStatus = '';
    passenger = { x: 1.4, z: .21, y: 2.36, seated: false, seatSide: 1, window: 0, cameraX:1.4, cameraZ:.21 };
    yaw = Math.PI*.91;
    pitch = -.04;
    walking = false;
    orbit.enabled = false;
    canvas.style.cursor = 'crosshair';
    keys.clear();
    stick.set(0,0);
    onBoard?.();
  }

  function rideTrain(dt) {
    const ahead = T.MathUtils.clamp(movement('w','arrowup','s','arrowdown')+stick.y,-1,1);
    const across = T.MathUtils.clamp(movement('d','arrowright','a','arrowleft')+stick.x,-1,1);
    if(ahead||across) {
      if(passenger.seated) {
        passenger.seated=false;
        onPart?.('seat','Standing in the aisle.',false);
      }
      passenger.window=0;
      const length=Math.max(1,Math.hypot(ahead,across));
      const dx=(-Math.sin(yaw)*ahead+Math.cos(yaw)*across)*dt*2.9/length;
      const dz=(-Math.cos(yaw)*ahead-Math.sin(yaw)*across)*dt*2.9/length;
      passenger.x=T.MathUtils.clamp(passenger.x+dx,-4.22,4.22);
      passenger.z=T.MathUtils.clamp(passenger.z+dz,-.51,.51);
    }
    const ease = 1-Math.exp(-dt*10);
    const seated = passenger.seated;
    const targetX=seated?T.MathUtils.clamp(passenger.x,-1.46,1.46):passenger.x;
    const targetZ=passenger.window ? passenger.window*.96 : seated ? passenger.seatSide*.69 : passenger.z;
    const targetY=passenger.window ? 2.22 : seated ? 1.80 : 2.36;
    passenger.cameraX+=(targetX-passenger.cameraX)*ease;
    passenger.cameraZ+=(targetZ-passenger.cameraZ)*ease;
    passenger.y+=(targetY-passenger.y)*ease;
    local.set(passenger.cameraX,passenger.y+Math.sin(elapsed*33)*train.speed()*.0006,passenger.cameraZ);
    train.passenger.updateMatrixWorld();
    camera.position.copy(train.passenger.localToWorld(local));
    camera.rotation.set(pitch,yaw+train.passenger.rotation.y,0,'YXZ');
  }

  function draw(now) {
    const frameTime = last ? (now - last) / 1000 : 0;
    const dt = Math.min(frameTime, .07);
    last = now;
    elapsed += dt;
    if (frameTime > .046 && frameTime < 2) {
      slowTime += Math.min(frameTime,.24);
      steadyTime = 0;
      if (slowTime > .65 && renderRatio > .59) {
        renderRatio=Math.max(.59,renderRatio*.83);
        renderer.setPixelRatio(renderRatio);
        slowTime = 0;
      }
    } else if (frameTime > 0 && frameTime < .028 && renderRatio < nativeRatio) {
      steadyTime += frameTime;
      if (steadyTime > 5) {
        renderRatio=Math.min(nativeRatio,renderRatio+.12);
        renderer.setPixelRatio(renderRatio);
        steadyTime=slowTime=0;
      }
    }
    if (landmark) {
      landmark.animate(elapsed);
      landmark.drive?.updateTraffic(dt);
    }
    else worldData.animate(elapsed, Math.min(frameTime,.125),seatedAt===worldData.tower);
    if (location==='railway' && !tour) {
      const current=train.currentStop;
      const next=train.nextStop;
      if(boardQueued && train.doorsOpen && current?.id===railStop) startPassenger();
      const status=boardQueued && current?.id!==railStop ? `Waiting at ${train.platform(railStop).name} · next train stop ${next.name}` :
        current ? `${current.name} · ${train.doorsOpen?'doors open':'doors moving'}` :
        train.onBridge ? `Riverside viaduct · Hooghly on the right · next ${next.name}` : `Next stop · ${next.name}`;
      const canAlight=Boolean(passenger && train.doorsOpen);
      if(latestRailStatus!==status){
        latestRailStatus=status;
        onRailStatus?.({status,canAlight,current:current?.id??null,next:next.id,onBridge:train.onBridge});
      }
    }
    if (driving()) landmark.drive.update(camera,dt,elapsed,wetness,rainy,{
      throttle:T.MathUtils.clamp(movement('w','arrowup','s','arrowdown')+stick.y,-1,1),
      steer:T.MathUtils.clamp(movement('d','arrowright','a','arrowleft')+stick.x,-1,1),
    },onDrive,onWipe);
    else if (tour) rideBoat(Math.min(frameTime, .30));
    else if (passenger) rideTrain(dt);
    else if (walking) move(dt);
    else orbit.update();

    if(location==='tower'){
      const target=magnified?18:53;
      if(camera.fov!==target){
        camera.fov=T.MathUtils.lerp(camera.fov,target,1-Math.exp(-dt*9));
        if(Math.abs(camera.fov-target)<.08)camera.fov=target;
        camera.updateProjectionMatrix();
      }
    }
    const rainCover=rainCoverAt(camera.position);
    if(rainCover!==latestRainCover) {
      latestRainCover=rainCover;
      onRainCover?.(rainCover);
    }

    if (!landmark && elapsed >= nextLocalSample) {
      nextLocalSample = elapsed + .1;
      worldData.lightNear(camera.position);
      sampleTrainSound();
    }
    const activeWorld=activeScene();
    wetness+=((rainy?1:0)-wetness)*(1-Math.exp(-dt*3));
    const sheltered=(location==='mansion' && worldData.rajbari.sheltered(camera.position.x,camera.position.z)) || (!driving() && landmark?.sheltered?.(camera.position.x,camera.position.z)) || (location==='tower' && indoors===true && camera.position.x>137.3) ||
      (location==='floatel' && worldData.floatel.sheltered(camera.position.x,camera.position.z,camera.position.y)) || (landmark?.museum && Math.abs(camera.position.x)<11.5 &&
      camera.position.z<-8.6 && camera.position.z>-39.5);
    const shelter=passenger ? train.passenger : driving() ? landmark.drive.shelter : null;
    const garden=tour?null:rainGarden();
    garden?.animate(elapsed,wetness);
    const shower=rain.update(activeWorld,rainy && !sheltered,elapsed,dt,shelter,garden);
    landmark?.display?.(camera,wetness);
    const visionProtected=Boolean(sheltered||shelter||(location==='museum'&&indoors===true)||
      (location==='mansion'&&indoors==='drawingroom'));
    const exteriorRain=visionProtected ? wetness*.13 : wetness;
    if(landmark) {
      if(!clearFog.has(activeWorld)) clearFog.set(activeWorld,activeWorld.fog.density);
      activeWorld.fog.density=clearFog.get(activeWorld)*(1+exteriorRain*.31);
      landmark.weather.update(wetness,elapsed);
    } else worldData.weather.update(wetness,elapsed);
    world.fog.density=(location==='tower' && indoors ? .0037 : location==='maidan' ? .011 : location==='ghats' ? .0058 : .0085)*(1+exteriorRain*.25);
    const exposureTarget=(visionProtected?1.29:1.19)-wetness*.102;
    exposure+=(exposureTarget-exposure)*(1-Math.exp(-dt*1.6));
    renderer.toneMappingExposure=exposure;
    if(!landmark) worldData.setRain(wetness,shower);
    illuminate(activeWorld,elapsed,wetness,phase,dt);
    if(driving()) landmark.drive.renderMirror(renderer,elapsed,frameTime);
    renderer.render(activeWorld,camera);
    if (active) frame = requestAnimationFrame(draw);
  }

  function sampleTrainSound() {
    if (!onTrain) return;
    const nearest = train.nearest(camera.position);
    camera.getWorldDirection(direction);
    side.crossVectors(direction, up).normalize();
    const dx = nearest.x - camera.position.x, dz = nearest.z - camera.position.z;
    const distance = Math.hypot(dx, dz, nearest.y - camera.position.y);
    const volume = passenger ? .23 + train.speed()*.023 : Math.max(0, 1 - distance / 59) ** 2;
    const pan = passenger ? 0 : T.MathUtils.clamp((side.x * dx + side.z * dz) / Math.max(distance, 1), -.9, .9);
    onTrain(volume, pan);
  }

  return {
    setPhase(value){phase=value;},
    jump,
    setWalk,
    beginTour(kind,onProgress) {
      orbit.enabled = false;
      canvas.style.cursor = 'grab';
      const boat = worldData.boats[kind];
      boat.model.visible = true;
      tour = { route:riverRoutes[kind], boat, time:0, paused:false, onProgress, manual:false,
        bearing:0, lookX:0, lookY:0, roll:0, merge:1 };
    },
    takeHelm(value) {
      if (!tour) return;
      if (value) {
        const p=tour.time/tour.route.seconds;
        const u=p*p*(3-2*p);
        tour.route.path.getPointAt(u,boatPosition);
        tour.route.path.getTangentAt(u,heading);
        tour.bearing=Math.atan2(heading.z,heading.x);
        boatVelocity.set(0,0,0);
      } else {
        const p=tour.time/tour.route.seconds;
        mergePoint.copy(boatPosition);
        mergeHeading.set(Math.cos(tour.bearing),0,Math.sin(tour.bearing));
        tour.route.path.getPointAt(p*p*(3-2*p),tourEye);
        tour.merge=mergePoint.distanceTo(tourEye) > 18 ? 1 : 0;
      }
      tour.manual=value;
      tour.lookX=tour.lookY=0;
      keys.clear();
    stick.set(0,0);
    },
    lookBy: viewOffset,
    inspectPart,
    drive(action,arg){
      if(!landmark?.drive) return;
      if(action==='leave') {
        if(landmark.drive.parked) jump(location,'viewpoint');
      } else if(action==='return') {
        jump(location);
      } else if(action==='hotel') {
        landmark.drive.command('park','itc');
        jump(location,'forecourt');
      } else if(driving()) {
        keys.clear();
        stick.set(0,0);
        landmark.drive.command(action,arg);
      }
    },
    seekTour(progress) {
      if (!tour) return;
      tour.time = T.MathUtils.clamp(progress, 0, 1) * tour.route.seconds;
      tour.merge=1;
    },
    pauseTour(paused) { if (tour) tour.paused = paused; },
    setRain(value) { rainy=value; },
    board() {
      if (train.doorsOpen && train.currentStop?.id===railStop) {
        startPassenger();
        return true;
      }
      boardQueued = !boardQueued;
      latestRailStatus = '';
      return boardQueued;
    },
    returnToPlatform(alight) {
      if(alight && !train.doorsOpen) return null;
      const id=alight ? train.currentStop.id : railStop;
      setWalk(true,'railway',id);
      return id;
    },
    setMovement(x, y) { stick.set(x,y); },
    start() { if (!active) { active = true; last = 0; frame = requestAnimationFrame(draw); } },
    stop() { active = false; cancelAnimationFrame(frame); keys.clear(); stick.set(0,0); pointer = null; focusObject(null); },
  };
}

function buildCity(scene) {
  const railRoute=makeRailRoute();
  let seed = 38023;
  const rng = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const solid = [];
  const bounds = (x, z, w, d) => solid.push([x-w/2, x+w/2, z-d/2, z+d/2]);
  const staticBatches = new Map();
  const museum=new T.Group();
  scene.add(museum);
  let district=scene;
  const dummy = new T.Object3D();
  const axis = new T.Vector3(0, 1, 0);
  const boxGeo = new T.BoxGeometry();
  const ballGeo = new T.IcosahedronGeometry(1, 1);
  const cylinderGeo = new T.CylinderGeometry(.5, .5, 1, 10);
  const taperGeo = new T.CylinderGeometry(.28, .5, 1, 12);
  const material = (color, options = {}) => new T.MeshStandardMaterial({ color, roughness: .87, ...options });
  const stoneMap = surfaceMap('stone', rng);
  const stoneBump = stoneMap.clone();
  stoneBump.colorSpace = T.NoColorSpace;
  stoneBump.needsUpdate = true;
  const roadMap = surfaceMap('road', rng);
  const brickMap = surfaceMap('brick', rng);
  const brickBump = brickMap.clone();
  brickBump.colorSpace = T.NoColorSpace;
  brickBump.needsUpdate = true;
  const grassMap = surfaceMap('grass', rng);
  const weather=weatherSurfaces();
  const groundContact=contactShadows();
  const trim = material(0xb7a78c, { map: stoneMap, bumpMap:stoneBump, bumpScale:.084 });
  const stone = material(0x838177, { map: stoneMap, bumpMap:stoneBump, bumpScale:.075 });
  const brass = material(0x99734b, { metalness: .45, roughness: .53 });
  const woodMap=surfaceMap('wood',rng);
  const woodBump=woodMap.clone();
  woodBump.colorSpace=T.NoColorSpace;
  woodBump.needsUpdate=true;
  const timber=material(0x635041,{map:woodMap,bumpMap:woodBump,bumpScale:.064});
  const concrete = material(0x68645b, { map: stoneMap });
  const rust = material(0x775e52, { map: stoneMap });
  const track = material(0x9a9ca1, { metalness: .68, roughness: .38 });
  const iron = material(0x46505a, { metalness: .41, roughness: .58, map: stoneMap, bumpMap: stoneBump, bumpScale:.037 });
  const foliage = [0x282d23,0x363f2b,0x3c4030,0x343d42,0x52533b].map(c => material(c, { map: stoneMap }));
  const broadleaf=branchMaterials();
  const plasterMaps=photoMaps('plaster',{repeatX:2,repeatY:1.65,bump:.084});
  const walls = [0xb59b89,0xb7a697,0x919988,0xa3766d,0xa29d99,0xa08683].map(c=>material(c,plasterMaps));
  const glass = material(0x203542, { metalness: .35, roughness: .35 });
  const warmGlass = material(0xbc8b4e, { emissive: 0xdd7e2c, emissiveIntensity: .8, roughness: .38 });
  const bulb = new T.MeshBasicMaterial({ color: 0xffcc82, toneMapped: false });
  const moon = new T.MeshBasicMaterial({ color: 0xd8dbe0, fog: false });

  function stamp(geo, mat, x,y,z, sx,sy,sz, rx=0, ry=0, rz=0, quaternion=null) {
    const key = district.id + '/' + geo.id + '/' + mat.id;
    if (!staticBatches.has(key)) staticBatches.set(key, { geo, mat, district, matrices: [] });
    dummy.position.set(x,y,z);
    dummy.scale.set(sx,sy,sz);
    if (quaternion) dummy.quaternion.copy(quaternion);
    else dummy.rotation.set(rx,ry,rz);
    dummy.updateMatrix();
    staticBatches.get(key).matrices.push(dummy.matrix.clone());
  }
  function box(mat,x,y,z,w,h,d,ry=0) { stamp(boxGeo,mat,x,y,z,w,h,d,0,ry); }
  function sphere(mat,x,y,z,w,h,d) { stamp(ballGeo,mat,x,y,z,w,h,d); }
  function cylinder(mat,x,y,z,w,h,taper=false) { stamp(taper ? taperGeo : cylinderGeo,mat,x,y,z,w,h,w); }
  function beam(mat, a, b, width) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b);
    const delta = end.clone().sub(start);
    const mid = start.addScaledVector(delta,.5);
    stamp(boxGeo,mat,mid.x,mid.y,mid.z,width,delta.length(),width,0,0,0,
      new T.Quaternion().setFromUnitVectors(axis, delta.normalize()));
  }
  function mesh(geometry, mat,x,y,z, target = district) {
    const model = new T.Mesh(geometry, mat);
    model.position.set(x,y,z);
    target.add(model);
    return model;
  }
  function ground(mat,x,z,w,d,y=0) {
    const tile = mesh(new T.PlaneGeometry(w,d),mat,x,y,z);
    tile.rotation.x = -Math.PI/2;
    tile.receiveShadow = mat.isMeshStandardMaterial;
    if(y<.07 && mat.map)weather.add(mat,mat.roughness>.87?.54:.92);
  }
  function repeated(c, map, w, d) {
    const texture = map.clone();
    texture.repeat.set(w,d);
    texture.needsUpdate = true;
    return material(c, { map: texture });
  }

  const sky=movingSky(new T.Color(0x142b50),scene.fog.color.clone());
  mesh(new T.SphereGeometry(410, 24, 16), sky, 0, 0, 0);
  sphere(moon,-135,50,-225,1.8,1.8,1.8);
  scene.add(new T.HemisphereLight(0xb2c8e3, 0x59483b, 1.58));
  const fill = new T.DirectionalLight(0xffcca0, 1.55);
  fill.position.set(-73,59,58);
  fill.target.position.set(7,0,-12);
  fill.castShadow=true;
  fill.shadow.mapSize.set(1536,1536);
  Object.assign(fill.shadow.camera,{left:-128,right:128,top:146,bottom:-146,near:1,far:325});
  fill.shadow.normalBias=.12;
  fill.shadow.bias=-.00012;
  scene.add(fill,fill.target);
  const rim = new T.DirectionalLight(0x95b4df, 1.08);
  rim.position.set(65,36,-80);
  scene.add(rim);

  ground(repeated(0x777360, grassMap,55,84), 83,20,178,428,-.021);
  ground(repeated(0x525951, grassMap,128,164),-300,0,358,820,.015);
  const water = makeWater();
  ground(water,-63,0,122,820,-.39);
  const road = repeated(0x54535a, roadMap,5,60);
  const riversidePaving = material(0xacaba9,{...photoMaps('pavers',{repeatX:5,repeatY:154,bump:.046}),
    roughness:.76,metalness:.04});
  ground(road, 39,0,10,293,.023);
  ground(repeated(0x633d37, brickMap,43,4), 88,65,122,8,.027);
  ground(material(0x7f7777,{...photoMaps('pavers',{repeatX:56,repeatY:4,bump:.054}),metalness:.045}),88,-18,122,8,.027);
  ground(riversidePaving, 2,22,8,385,.025);
  const field=repeated(0x756e54,grassMap,23,42);
  field.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fieldPoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n fieldPoint=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 fieldPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 p=fieldPoint.xz;
      float rolling=sin(p.x*.23+sin(p.y*.17)*1.2)*cos(p.y*.22-p.x*.37);
      float worn=sin(p.x*.61+p.y*.33)*sin(p.x*.28-p.y*.49);
      float bend=118.+sin((p.y-20.)*.054)*2.8+cos(p.y*.081)*.46;
      float track=1.-smoothstep(.43,.95+rolling*.33,abs(p.x-bend)+worn*.19);
      float patches=smoothstep(.18,.82,rolling*.72+worn*.34);
      vec3 grassMix=mix(vec3(.56,.70,.47),vec3(1.19,1.13,.91),.5+worn*.30);
      diffuseColor.rgb*=mix(grassMix,vec3(1.31,1.11,.87),max(patches*.79,track));
    `);
  };
  ground(repeated(0x848556,grassMap,18,16),71,-11,48,36,.039);
  ground(field,119,0,45,127,.031);

  for (let z=-140;z<142;z+=6) {
    box(trim,39,.042,z,.12,.018,2.5);
    for (const x of [32.7,45.3]) box(concrete,x,.094,z,2.1,.19,5.94);
    for (const x of [-1.7,5.7]) box(stone,x,.083,z,.21,.16,5.8);
  }

  function column(x,y,z,h,w,mat=trim) {
    box(mat,x,y+.13,z,w*1.35,.26,w*1.35);
    cylinder(mat,x,y+h/2,z,w,h-.34,true);
    cylinder(mat,x,y+h-.25,z,w*1.14,.15);
    box(mat,x,y+h-.08,z,w*1.47,.22,w*1.44);
  }
  function arch(x,y,z,r,mat=trim) {
    for(let i=0;i<13;i++) {
      const a=(i+.5)*Math.PI/13;
      stamp(boxGeo,mat,x+Math.cos(a)*r,y+Math.sin(a)*r,z,.255,.26,.19,0,0,a);
    }
  }
  function windowFrame(x,y,z,lit,arched=false,w=1.22,h=1.76) {
    box(trim,x,y,z,w+.21,h+.21,.16);
    box(lit ? warmGlass : glass,x,y,z+.105,w,h,.09);
    box(iron,x,y,z+.165,.076,h,.07);
    box(iron,x,y+.18,z+.165,w,.068,.07);
    box(trim,x,y-h*.5-.1,z+.15,w+.4,.16,.39);
    if (arched) arch(x,y+h*.49,z+.12,w*.5);
  }
  const glowTexture = lightMap();
  const glowMat = new T.SpriteMaterial({ map: glowTexture, color: 0xffa348, blending: T.AdditiveBlending, transparent: true, opacity: .60, depthWrite: false, fog: true });
  const lamps=riverLamps(scene,glowMat);
  const glows = new T.Group();
  const lightPositions=[];
  const lightPool=Array.from({length:4},()=>{
    const light=new T.PointLight(0xffaa62,0,15,1.5);
    scene.add(light);
    return light;
  });
  scene.add(glows);
  function registerLight(x,y,z,intensity,color=0xffaa62) {
    const source={position:new T.Vector3(x,y,z),intensity,color,district,distance:0};
    lightPositions.push(source);
    return source;
  }
  function lightNear(cameraPosition) {
    for (const source of lightPositions) source.distance=!source.district.visible?Infinity:source.position.distanceToSquared(cameraPosition);
    lightPositions.sort((a,b)=>a.distance-b.distance);
    for (const [i,light] of lightPool.entries()) {
      const source=lightPositions[i];
      light.position.copy(source.position);
      light.color.setHex(source.color);
      light.intensity=source.intensity * (1-T.MathUtils.smoothstep(source.distance,32**2,65**2));
    }
  }
  function lamp(x,z,y=0,light=false) {
    cylinder(iron,x,y+.25,z,.36,.5);
    cylinder(iron,x,y+1.7,z,.135,3.2,true);
    cylinder(iron,x,y+3.17,z,.35,.12);
    sphere(bulb,x,y+3.4,z,.18,.225,.18);
    cylinder(iron,x,y+3.66,z,.36,.11,true);
    const glow = new T.Sprite(glowMat);
    glow.scale.set(1.85,1.85,1);
    glow.position.set(x,y+3.42,z);
    (district===museum?museum:glows).add(glow);
    if (light) registerLight(x,y+3.24,z,29);
  }
  function label(message,x,y,z,w,h,yaw=0) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 100;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#222c28';
    ctx.fillRect(0,0,512,100);
    ctx.strokeStyle = '#b69a6f';
    ctx.lineWidth = 3;
    ctx.strokeRect(7,7,498,86);
    ctx.fillStyle = '#f4d5a2';
    ctx.font = '34px Georgia';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message,256,52,470);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    mesh(new T.PlaneGeometry(w,h), new T.MeshBasicMaterial({ map }), x,y,z).rotation.y=yaw;
  }

  // The river wall, stepped ghat and pavilion.
  // Short stone courses avoid stretching a single texture along the bank.
  const coping=material(0x8f887d,{...photoMaps('pavers',{repeatX:1.5,repeatY:1.2,bump:.044})});
  weather.add(coping,.82);
  for(let i=0;i<155;i++)box(coping,-4.3,-.3,-154+i*2,3,1.2,1.992);
  for(let i=0;i<7;i++)for(let j=0;j<25;j++)
    box(stone,-5.7-i*.83,.12-i*.09,-15.52+1.96*j,1.66,.18,1.956);
  for (let z=-135;z<=145;z+=13) {
    if(z<-17||z>30)lamp(-.8,z);
    if (z>29 || z<-16) {
      box(iron,-2.55,.57,z,.07,.08,12.5);
      for(let j=-5;j<6;j++) cylinder(iron,-2.55,.34,z+j,.055,.68);
    }
  }
  const promenade=buildPromenade({box,cylinder,beam,stamp,mesh,sphere,ground,material,registerLight,
    contact:groundContact,bounds,glowMat,scene});
  const {ghatCovered,crossing}=addGhatArchitecture({box,cylinder,sphere,beam,mesh,ground,label,material,registerLight,tree,bounds,
    iron,trim,stone,brass,bulb,timber,glowMat,glows});
  const rainGarden=addRainGarden(scene,{x:5.1,z:-5.3,lampX:-.92,lampZ:-11.15,lookX:-.89,lookZ:-.456,
    seed:17033,registerLight:(x,y,z,power,color)=>registerLight(x,y,z,power*.45,color)});
  bounds(5.1,-5.3,.87,.90);

  // An articulated cantilever bridge along the northern end of the river.
  const bridgeZ = -78;
  box(iron,-62,7.32,bridgeZ,133,.50,10.6);
  const deckMetal = material(0x576677, { map: stoneMap, metalness: .2, emissive: 0x26252d, emissiveIntensity:.32 });
  for (const offset of [-4.8,-3.2,0,3.2,4.8]) box(deckMetal,-62,6.81,bridgeZ+offset,132,.39,.31);
  for (let x=-126;x<3;x+=2.53) {
    box(deckMetal,x,6.94,bridgeZ, .19,.32,10.6);
    box(iron,x,7.77,bridgeZ-5.14,.11,.75,.12);
    box(iron,x,7.77,bridgeZ+5.14,.11,.75,.12);
    if (Math.round((x+126)/2.53)%2===0) {
      beam(deckMetal,[x,6.60,bridgeZ-4.75],[x+2.53,6.60,bridgeZ+4.75],.13);
      beam(deckMetal,[x,6.60,bridgeZ+4.75],[x+2.53,6.60,bridgeZ-4.75],.13);
    }
  }
  for (const edge of [-5.11,5.11]) box(deckMetal,-62,8.17,bridgeZ+edge,132,.14,.13);
  for (const x of [-91,-67,-49,-23]) {
    box(brass,x,6.54,bridgeZ+3.5,.44,.18,.26);
    sphere(bulb,x,6.42,bridgeZ+3.5,.16,.069,.12);
    registerLight(x,6.04,bridgeZ+3.45,47);
  }
  const fly=kites(scene);
  const animateTraffic = bridgeTraffic(scene,bridgeZ);
  for (const bank of [-122.5,-5.9]) {
    box(stone,bank,2.96,bridgeZ,4.89,6.7,12.4);
    box(trim,bank,6.36,bridgeZ,5.21,.37,12.8);
    for (let y=.23;y<6.35;y+=.67) {
      box(concrete,bank,y,bridgeZ,4.95,.06,12.48);
      for(const z of [-5.8,5.8]) box(stone,bank,y+.36,bridgeZ+z,4.98,.65,.73);
    }
  }
  const profile = [[-128,8],[-119,19],[-110,29],[-101,27],[-90,22],[-78,17],[-63,15],[-48,17],[-36,22],[-25,27],[-16,29],[-8,21],[4,8]];
  for (const z of [bridgeZ-4.8,bridgeZ+4.8]) {
    for (let i=0;i<profile.length-1;i++) {
      const [x,y]=profile[i], [xx,yy]=profile[i+1];
      beam(iron,[x,y,z],[xx,yy,z],.54);
      beam(iron,[x,7.7,z],[xx,yy,z],.39);
      beam(iron,[x,y,z],[xx,7.7,z],.35);
      beam(iron,[x,7.7,z],[x,y,z],.57);
      if(z<bridgeZ){
        const far=bridgeZ+4.8;
        beam(iron,[x,y,z],[x,y,far],.33);
        beam(deckMetal,[x,y,z],[xx,yy,far],.155);
        beam(deckMetal,[x,y,far],[xx,yy,z],.155);
      }
      const mx=(x+xx)*.5;
      const my=(y+yy)*.5;
      beam(iron,[mx,7.9,z],[mx,my,z],.19);
      beam(iron,[x,7.9,z],[mx,(my+7.9)*.5,z],.20);
      beam(iron,[xx,7.9,z],[mx,(my+7.9)*.5,z],.20);
      beam(deckMetal,[x,7.95,z+.17],[xx,7.95,z+.17],.27);
      for (const [bx,by] of [[x,y],[x,7.7],[mx,(my+7.9)*.5]]) {
        box(deckMetal,bx,by,z,.49,.50,.56);
        for (const n of [-.135,.135]) for (const m of [-.13,.13]) {
          sphere(iron,bx+n,by+m,z+.289,.047,.045,.049);
          sphere(iron,bx+n,by+m,z-.289,.047,.045,.049);
        }
      }
    }
  }
  for (let x=-125;x<4;x+=8) {
    for (const z of [bridgeZ-4.9,bridgeZ+4.9]) {
      box(iron,x,8.09,z,.079,.92,.077);
      box(deckMetal,x,8.52,z,7.96,.074,.082);
    }
    cylinder(iron,x,8.5,bridgeZ+4.95,.09,2.5);
    sphere(bulb,x,9.8,bridgeZ+4.95,.11,.12,.11);
  }

  function tree(x,z,s=1) {
    groundContact.add(x,z,s*2.83,s*2.58);
    const forks = 5;
    cylinder(timber,x,1.65*s,z,.54*s,3.3*s,true);
    for (let i=0;i<forks;i++) {
      const angle=i*2.399+rng()*.5;
      const off=(1.45+rng()*1.8)*s;
      const y=(3.4+rng()*2.35)*s;
      const bx=x+Math.cos(angle)*off, bz=z+Math.sin(angle)*off;
      beam(timber,[x,1.75*s,z],[bx,y,bz],.21*s);
      for (let j=0;j<10;j++) {
        const scale=(.36+rng()*.69)*s;
        const px=bx+(rng()-.5)*2.65*s, pz=bz+(rng()-.5)*2.65*s, py=y+rng()*1.43*s;
        if (j < 3) beam(timber,[bx,y,bz],[px,py,pz],.055*s);
        stamp(leafCards,broadleaf[(i+j)%broadleaf.length],px,py,pz,scale*3.2,scale*2.38,scale*2.8,
          rng()*1.4-.68,rng()*6,rng()-.5);
      }
    }
    stamp(leafCards,broadleaf[1],x,4.64*s,z,4.1*s,3.0*s,3.5*s,.32,.26,.19);
    for(let i=0;i<3;i++){
      const a=i*2.39;
      const edge=[x+Math.cos(a)*s*.86,.06,z+Math.sin(a)*s*.86];
      beam(timber,[x,.40*s,z],edge,.102*s);
    }
  }
  for (let i=0;i<46;i++) {
    const x=i<27? (i%3===0?94:140)+rng()*8 : 8+rng()*6;
    const z=rng()*240-120;
    const nearPavilion=x>5.4&&x<17.5&&z>-35.8&&z<-3.6;
    if (Math.abs(z-65)>7 && Math.abs(x-118)>3 && !nearPavilion) tree(x,z,.55+rng()*.83);
  }
  for(const [x,z] of [[48,47],[82,50],[90,12],[53,-33],[91,-34],[83,72],[58,77],[6,25]]) tree(x,z,1.05);
  // A worn path with uneven verges follows the gap between grass clumps.
  const fieldPath=z=>118+Math.sin((z-20)*.054)*2.8+Math.cos(z*.081)*.46;
  const footpath=new T.PlaneGeometry(1,127,4,254);
  const pathPoints=footpath.attributes.position;
  for(let i=0;i<pathPoints.count;i++){
    const z=-pathPoints.getY(i);
    const width=1.72+.12*Math.sin(z*.62)+.065*Math.cos(z*5.);
    pathPoints.setX(i,fieldPath(z)+width*pathPoints.getX(i));
  }
  const soil=repeated(0x987962,grassMap,1,72);
  weather.add(soil,.82);
  mesh(footpath,soil,0,.042,0).rotation.x=-Math.PI/2;
  const blades=new T.BufferGeometry();
  const tufts=[];
  for(let i=0;i<6;i++) {
    const a=rng()*Math.PI*2, h=.23+rng()*.42, b=.024+rng()*.023;
    const x=(rng()-.5)*.22,z=(rng()-.5)*.23;
    tufts.push(x-b,0,z,x+b,0,z,x+Math.cos(a)*.21,h,z+Math.sin(a)*.21);
  }
  blades.setAttribute('position',new T.Float32BufferAttribute(tufts,3));
  blades.computeVertexNormals();
  const fieldGrass=[0x726342,0x605c3d,0x817655,0x565a3d,0x8e8058].map(color=>wind(material(color,{side:T.DoubleSide})));
  for (let i=0;i<3550;i++) {
    const x=96+rng()*45,z=-65+rng()*129;
    const path=fieldPath(z);
    if (Math.abs(x-path)<.96 || Math.abs(z+18)<4.4 || Math.sin(x*.40+Math.cos(z*.17)*3)*Math.cos(z*.28)>.43) continue;
    const size=[.57+rng()*.72,.14+rng()*.41,.56+rng()*.71,0,rng()*6.28];
    if(!onPitch(x,z))stamp(blades,fieldGrass[i%5],x,.028,z,...size);
  }
  // A separate seed keeps the layout of other districts unchanged.
  let seedGrass=398;
  const randomGrass=()=>((seedGrass=Math.imul(seedGrass,16807)>>>0)/4294967296);
  for(let i=0;i<5900;i++){
    const z=randomGrass()*58+4;
    const x=fieldPath(z)+(i%2?1:-1)*(.79+randomGrass()**2*5.6);
    if(!onPitch(x,z))stamp(blades,fieldGrass[i%5],x,.031,z,.72,.13+randomGrass()*.54,.82,0,randomGrass()*6.28);
  }
  for (const [x,z] of [[114,58],[123,32],[114,4],[122,-33],[117,-55]]) lamp(x,z,0,z===32);
  const match=cricket({scene,ground,box,cylinder,material,mesh,soil:repeated(0xb18a60,grassMap,3,12),iron,contact:groundContact});
  const benches=[match.target];
  for(const [x,z] of [[111,47],[125,19],[115,-37]]) {
    const seat=mesh(boxGeo,timber,x,.47,z);
    seat.scale.set(1.84,.09,.48);
    seat.rotation.y=.28;
    seat.userData={part:'field-bench',title:'Sit on the Maidan bench'};
    benches.push(seat);
    for(const height of [.74,.92]) box(timber,x-.072,height,z-.25,1.84,.145,.052,.28);
    for(const offset of [-.65,.65]) box(iron,x+offset-.072,.70,z-.25-offset*.287,.045,.63,.055,.28);
    for(const offset of [-.65,.65]) box(iron,x+offset,.25,z,.09,.44,.41,.28);
  }
  label('THE MAIDAN',122,2.15,57,3.25,.65);
  box(timber,122,1,56.98,.13,2,.16);
  label('RED ROAD',109,2.05,69.6,2.8,.58);
  box(iron,109,1,69.53,.14,2,.17);

  function oldHouse(x,z,w,d,h,mat) {
    if (x>0 && railRoute.stops.some(stop=>Math.abs(stop.platform.x-x)<w*.5+5 &&
        Math.abs(stop.platform.z-z)<d*.5+16)) return;
    box(mat,x,h*.5,z,w,h,d);
    bounds(x,z,w,d);
    for (const y of [h+.04,h*.62]) {
      box(trim,x,y,z,w+.47,.16,d+.45);
      box(stone,x,y-.16,z,w+.34,.075,d+.34);
    }
    box(rust,x,h+.38,z,w-.15,.56,d-.10);
    box(trim,x,h+.69,z,w+.24,.095,d+.26);
    for (const xx of [-w*.47,w*.47]) {
      box(trim,x+xx,h*.51,z+d*.501,.32,h*.94,.20);
      box(iron,x+xx*.91,h*.49,z+d*.521,.055,h*.91,.053);
    }
    box(stone,x+w*.19,h+1.15,z-d*.22,1.48,1.35,1.55);
    for (let xx=-w/2+1;xx<w/2-.7;xx+=1.85) {
      windowFrame(x+xx,h*.36,z+d/2,rng()>.83,false,.78,1.28);
      windowFrame(x+xx,h*.8,z+d/2,rng()>.58,true,.79,1.25);
      if (Math.sin(xx*2.1)>.05) {
        box(stone,x+xx,h*.8-.68,z+d/2+.34,1.19,.13,.81);
        box(iron,x+xx,h*.8-.18,z+d/2+.72,1.12,.054,.057);
        for(let bar=-2;bar<=2;bar++) box(iron,x+xx+bar*.25,h*.8-.42,z+d/2+.72,.033,.48,.048);
      }
    }
  }
  for (let i=0;i<16;i++) {
    const z=-119+i*14;
    oldHouse(-149,z,9+rng()*13,9+rng()*4,5+rng()*8,walls[i%6]);
    if ((z<-72 || z>78) && i%2===0) oldHouse(54,z,12,9,5+rng()*5,walls[i%6]);
    if (z<-73 || z>47) oldHouse(86,z,11,10,6+rng()*6,walls[(i+2)%6]);
  }
  for (let i=0;i<31;i++) {
    const z=-121+i*8.3;
    const height=3.1+rng()*7.6;
    const x=-128-rng()*7.5;
    box(walls[(i+4)%walls.length],x,height/2,z,5,height,4.5+rng()*3);
    box(concrete,x,height+.12,z,5.3,.22,4.6);
    if (i%4!==0) {
      box(warmGlass,x+2.55,height*.45,z+.72,.12,.77,.75);
      box(warmGlass,x+2.55,height*.45,z-.72,.12,.77,.75);
    }
  }
  for (let i=0;i<19;i++) {
    const x = 40 + rng()*111;
    const z = -120 + rng()*18;
    oldHouse(x,z,5+rng()*10,5+rng()*8,6+rng()*12,walls[i%6]);
  }

  function addMuseum(x,z,w,d) {
    const front=z+d/2, back=z-d/2, left=x-w/2, right=x+w/2;
    const wall=walls[4];
    const floorMat=material(0xc9c1b3,{...photoMaps('pavers',{repeatX:13,repeatY:8,bump:.026}),roughness:.68});
    ground(floorMat,x,z,w,d,.27);
    for (let i=0;i<4;i++) box(stone,x,.035+i*.032,front+5.3-i*.68,14-i*.4,.09+i*.07,1.14);
    const sideDepth=d;
    for (const xx of [left+.45,right-.45]) {
      box(wall,xx,5.2,z,.9,10.4,sideDepth);
      bounds(xx,z,.9,sideDepth);
      box(trim,xx,10.65,z,1.28,.4,sideDepth+.2);
    }
    box(wall,x,5.2,back,w,10.4,.95);
    bounds(x,back,w,.95);
    for (const direction of [-1,1]) {
      const wing=(w-5.4)/2;
      const xx=x+direction*(2.7+wing/2);
      box(wall,xx,5.2,front,wing,10.4,.74);
      box(trim,xx,1,front+.45,wing,.22,.70);
      bounds(xx,front,wing,.74);
    }
    box(wall,x,7.32,front,5.4,6.16,.82);
    arch(x,3.2,front+.48,2.54);
    box(trim,x,4.88,front+.014,5.4,.26,1.2);
    for (const y of [5.15,9.78,10.44]) box(trim,x,y,front+.45,w+.6,.22,.70);
    for (let xx=left+2.5;xx<right-1.2;xx+=3.3) {
      if(Math.abs(xx-x)>3.1) windowFrame(xx,2.7,front+.38,rng()>.46,true,1.29,2.29);
      windowFrame(xx,7.34,front+.38,rng()>.43,true,1.33,2.5);
      box(iron,xx,6.38,front+.87,1.86,.08,.08);
      for (let n=-3;n<=3;n++) box(iron,xx+n*.25,6.10,front+.87,.04,.55,.07);
      box(trim,xx,5.82,front+.68,1.98,.16,.62);
      cylinder(trim,xx,10.95,front,.34,.7);
    }
    box(stone,x,.115,front+1.62,24,.23,3.36);
    ground(material(0xbcae96,{...photoMaps('pavers',{repeatX:5,repeatY:6})}),x,front+10,10,10,.035);
    for(const side of [-1,1]){
      const xx=x+side*4.85;
      for(let j=0;j<4;j++){
        const zz=front+6.2+j*2.19;
        cylinder(brass,xx,.45,zz,.063,.82);
        sphere(brass,xx,.89,zz,.085,.085,.085);
        if(j<3)for(let n=0;n<8;n++){
          const point=t=>[xx,.83-.22*Math.sin(t*Math.PI),zz+2.19*t];
          beam(rust,point(n/8),point((n+1)/8),.033);
        }
      }
    }
    const porchWidth=24;
    for(let xx=x-porchWidth/2;xx<=x+porchWidth/2+.1;xx+=porchWidth/5) {
      column(xx,.20,front+3.5,8.7,.69);
    }
    box(trim,x,8.99,front+2.07,porchWidth+1,.52,3.95);
    box(trim,x,9.4,front+2.07,porchWidth+1.6,.29,4.28);
    const pediment = new T.Shape();
    pediment.moveTo(-porchWidth*.54,0); pediment.lineTo(0,2.55);
    pediment.lineTo(porchWidth*.54,0); pediment.closePath();
    mesh(new T.ExtrudeGeometry(pediment,{depth:2.8,bevelEnabled:false}), wall,x,9.5,front+.85);
    beam(trim,[x-porchWidth*.54,9.5,front+3.67],[x,12.05,front+3.67],.26);
    beam(trim,[x,12.05,front+3.67],[x+porchWidth*.54,9.5,front+3.67],.26);
    label('INDIAN MUSEUM',x,8.98,front+4.1,7.1,.51);
    for (const zz of [back+.8,front-1.55]) box(stone,x,10.37,zz,w-1.8,.26,3.3);
    box(stone,x,9.76,z,w-1.8,.35,d-1.1);
    for(let i=-3;i<=3;i++) {
      column(x-6,.27,z+i*2.75,5.15,.41);
      column(x+6,.27,z+i*2.75,5.15,.41);
    }
    const relic = material(0x9a8064,{map:stoneMap});
    for(const [dx,dz] of [[-4,-3],[4,-3],[0,-7]]) {
      box(stone,x+dx,.64,z+dz,1.37,.74,1.22);
      cylinder(relic,x+dx,1.37,z+dz,.62,.74,true);
      sphere(relic,x+dx,1.91,z+dz,.33,.41,.32);
      sphere(relic,x+dx,2.39,z+dz,.19,.21,.19);
    }
    const casing=material(0x75624a,{roughness:.61});
    const displayGlass=material(0xbfcacb,{transparent:true,opacity:.13,depthWrite:false,roughness:.20,metalness:.20});
    for(const side of [-1,1]) {
      for(const dz of [-6,1.5,6]) {
        const xx=x+side*8.5;
        const zz=z+dz;
        box(casing,xx,.73,zz,2.58,.95,1.24);
        bounds(xx,zz,2.58,1.24);
        box(displayGlass,xx,1.61,zz,2.53,.73,1.20);
        for(const dx of [-1.25,1.25]) for(const edge of [-.59,.59]) box(brass,xx+dx,1.57,zz+edge,.042,.76,.042);
        box(brass,xx,1.99,zz+.59,2.52,.048,.06);
        box(brass,xx,1.99,zz-.59,2.52,.048,.06);
        cylinder(relic,xx-.53,1.40,zz,.46,.39,true);
        sphere(relic,xx+.44,1.43,zz,.27,.245,.264);
        box(trim,xx,1.29,zz+.41,.45,.031,.22);
        registerLight(xx,4.65,zz,24,0xffd7a5);
      }
      for(const dx of [4.7,8.0]) {
        const xx=x+side*dx;
        arch(xx,4.55,front+.91,1.37);
        cylinder(trim,xx-1.45,2.85,front+.91,.28,4.36);
        cylinder(trim,xx+1.45,2.85,front+.91,.28,4.36);
      }
    }
    label('STONE AND TERRACOTTA',x-7.25,3.24,back+.57,5.2,.46);
    label('DECORATIVE ARTS',x+7.25,3.24,back+.57,4.7,.46);
    label('BENGAL GALLERY',x,3.52,back+.54,6.1,.88);
    lamp(x-6.4,front+4.6,0,true);
    lamp(x+6.4,front+4.6);
    lamp(x-5.2,z-4,.27,true);
  }
  const rajbari=addRajbari({box,sphere,cylinder,beam,mesh,ground,bounds,arch,column,lamp,label,scene,
    material,iron,trim,stone,warmGlass,brass,bulb,glowMat,glows,registerLight});
  district=museum;
  const startMuseum=solid.length;
  addMuseum(75,-50,39,22);
  const museumWalls=solid.splice(startMuseum);
  district=scene;
  const placeKit={box,stamp,sphere,cylinder,beam,mesh,ground,bounds,material,registerLight,label,scene,rng};
  const tower=addChowringhee(placeKit);
  const floatel=addFloatel(placeKit);
  for(let z=-122;z<123;z+=21) lamp(45,z);
  const yardUniform=material(0x6b6853,{roughness:.86});
  const skin=material(0x9d7157,{roughness:.83});
  function watchman(x,z,angle=0) {
    const posture=new T.Group();
    posture.position.set(x,0,z);
    groundContact.add(x,z,.70,.71);
    posture.rotation.y=angle;
    scene.add(posture);
    function piece(geometry,mat,x,y,z,sx=1,sy=1,sz=1){
      const obj=mesh(geometry,mat,x,y,z,posture);
      obj.scale.set(sx,sy,sz);
      return obj;
    }
    piece(ballGeo,yardUniform,0,1.276,0,.234,.329,.131);
    piece(ballGeo,skin,0,1.673,.009,.092,.126,.092);
    piece(taperGeo,yardUniform,0,1.789,0,.237,.084,.211);
    piece(boxGeo,iron,0,1.752,.078,.201,.031,.135);
    piece(boxGeo,iron,0,1.063,0,.423,.057,.206);
    piece(boxGeo,brass,0,1.071,.109,.073,.043,.013);
    for(const side of [-1,1]){
      piece(cylinderGeo,yardUniform,side*.105,.629,0,.138,.91,.153);
      piece(boxGeo,iron,side*.110,.106,.071,.146,.136,.274);
      const arm=piece(cylinderGeo,yardUniform,side*.218,1.187,.004,.105,.42,.106);
      arm.rotation.z=side*.126;
      piece(ballGeo,skin,side*.246,.954,.018,.039,.058,.042);
      piece(boxGeo,iron,side*.160,1.485,0,.088,.038,.122);
      piece(boxGeo,brass,side*.105,1.338,.124,.036,.039,.012);
    }
    return posture;
  }
  museum.add(watchman(83,-33.2,-1.2));
  watchman(68.8,39.2,.48);
  watchman(15.63,-32.5,-.67);
  watchman(14.6,-1.8,.40);
  watchman(13.81,-50.86,-.66);

  const {curve:loop,length:loopLength,stops}=railRoute;
  const railDeck=material(0x4d5361,{map:stoneMap,metalness:.24,roughness:.61});
  const blueBulb=new T.MeshBasicMaterial({color:0xa4c7ff,toneMapped:false});
  const blueGlow=glowMat.clone();
  blueGlow.color.setHex(0x749fdf);
  blueGlow.opacity=.44;
  let lastRails,lastCatenary,lastParapet;
  const segments=Math.ceil(loopLength/1.53);
  for(let i=0;i<=segments;i++) {
    const u=i/segments, p=loop.getPointAt(u), tangent=loop.getTangentAt(u);
    const fx=-tangent.z, fz=tangent.x, y=p.y;
    const rotation=Math.atan2(tangent.x,tangent.z);
    const support=(s,level)=>[p.x+fx*s,y+level,p.z+fz*s];
    const elevated=y>.26;
    const ballast=elevated?railDeck:concrete;
    box(ballast,p.x,y-(elevated?.29:0),p.z,elevated?4.15:3.17,elevated?.61:.062,1.65,rotation);
    box(timber,p.x,y+.092,p.z,2.75,.139,.25,rotation);
    const rails=[support(-.82,.218),support(.82,.218)];
    if(lastRails) for(let r=0;r<2;r++) beam(track,lastRails[r],rails[r],.096);
    lastRails=rails;
    if(i%7===0) {
      const c=support(0,4.51);
      const post=support(2.32,0);
      if (lastCatenary) beam(iron,lastCatenary,c,.026);
      lastCatenary=c;
      box(iron,post[0],y+2.35,post[2],.12,4.91,.135,rotation);
      beam(iron,support(2.32,4.87),support(-.8,4.87),.08);
      beam(railDeck,support(2.30,4.21),support(.22,4.84),.055);
      if(elevated) {
        box(stone,p.x,(y-.57)/2-.18,p.z,2.36,y+.40,2.02,rotation);
        box(concrete,p.x,y-.69,p.z,4.65,.29,1.03,rotation);
        for (const side of [-1,1]) {
          const [x,yy,z]=support(side*2.04,.55);
          box(iron,x,yy,z,.08,1.07,.10);
          if(i%14===0) {
            sphere(blueBulb,x,yy+.54,z,.080,.085,.083);
            const glow=new T.Sprite(blueGlow);
            glow.position.set(x,yy+.54,z);
            glow.scale.set(1.4,1.4,1);
            glows.add(glow);
          }
        }
      }
    }
    if(elevated){
      const parapet=[support(-2.03,.74),support(2.03,.74)];
      if(lastParapet) for(let r=0;r<2;r++) beam(railDeck,lastParapet[r],parapet[r],.088);
      const brace=lastParapet && i%4===0;
      if(brace) for(let r=0;r<2;r++) beam(railDeck,lastParapet[r],support(r?2.03:-2.03,.05),.064);
      lastParapet=parapet;
    } else lastParapet=null;
  }

  for(const [i,stop] of stops.entries()){
    if(stop.id==='prinsep') continue;
    const {platform,heading,rotation,point}=stop;
    const leftX=heading.z,leftZ=-heading.x, y=point.y;
    function at(side,along){return [platform.x+leftX*side+heading.x*along,platform.z+leftZ*side+heading.z*along];}
    const [x,z]=at(0,0);
    box(concrete,x,y+.29,z,5.76,.62,30,rotation);
    box(iron,x,y+3.94,z,5.98,.19,22.4,rotation);
    const [wallX,wallZ]=at(2.59,0);
    box(walls[(i+2)%walls.length],wallX,y+1.65,wallZ,.26,2.08,23.0,rotation);
    for(let along=-12;along<13.1;along+=4.42){
      const [columnX,columnZ]=at(2.28,along);
      column(columnX,y+.62,columnZ,3.24,.29,i%2?trim:iron);
      const [edgeX,edgeZ]=at(-2.71,along);
      box(trim,edgeX,y+.64,edgeZ,.18,.06,4.30,rotation);
    }
    for(const s of [-1,1]) {
      const [lampX,lampZ]=at(.93,s*7.2);
      lamp(lampX,lampZ,y+.62);
      box(timber,lampX+.33,y+1.06,lampZ, .39,.13,1.61,rotation);
    }
    const [signX, signZ]=at(1.57,-2.50);
    label(stop.name.toUpperCase(),signX,y+3.12,signZ,Math.max(3.75,stop.name.length*.28),.68,rotation-Math.PI/2);
    const [infoX,infoZ]=at(2.40,4.75);
    label(stop.code,infoX,y+2.71,infoZ,1.31,.71,rotation-Math.PI/2);
    if(stop.id==='dumdum'||stop.id==='bidhannagar'){
      const [gateX,gateZ]=at(3.75,10);
      box(walls[i%walls.length],gateX,y+2.0,gateZ,3.22,3.92,4.72,rotation);
      box(trim,gateX,y+4.02,gateZ,3.59,.21,4.91,rotation);
    }
  }
  box(stone,26.3,.29,-22,7.25,.62,53);
  const edgePaint=material(0xe9b644,{roughness:.79});
  const stationFloor=material(0x91877b,{...photoMaps('pavers',{repeatX:4,repeatY:29,bump:.055})});
  ground(stationFloor,26.42,-22,6.84,52.85,.606);
  for(let z=-47;z<4;z+=.6){
    box(edgePaint,23.68,.646,z,.146,.017,.57);
    for(let j=0;j<3;j++)box(trim,23.88+j*.073,.631,z,.04,.024,.47);
  }
  for(const z of [-36,-18,-5]){
    box(iron,26.79,3.66,z,3.86,.695,.097);
    for(const dx of [-1.48,1.48])cylinder(iron,26.79+dx,4.12,z,.045,.51);
    label('PRINSEP GHAT   •   1',26.79,3.66,z-.055,3.83,.68,Math.PI);
    label('PRINSEP GHAT   •   1',26.79,3.66,z+.055,3.83,.68);
    for(const dx of [-2.16,2.16]){
      box(iron,26.79+dx,4.26,z,.17,.12,2.48);
      box(bulb,26.79+dx,4.18,z,.12,.053,2.38);
    }
  }
  box(trim,22.75,.61,-22,.3,.09,53.3);
  box(concrete,27,4.45,-22,6.1,.26,48);
  stamp(boxGeo,iron,27.06,4.76,-22,6.62,.157,48.5,0,0,-.08);
  for(let z=-43;z<=0;z+=7) {
    column(29.1,.60,z,3.8,.28,iron);
    lamp(28.94,z+.67,.64,z===-15);
  }
  for (let z=-45;z<-1;z+=8) {
    if(Math.abs(z+10)<4)continue;
    box(timber,28.45,1.17,z,.6,.11,2.05);
    box(iron,28.4,.91,z,.44,.5,.1);
    box(timber,28.7,1.5,z,.11,.35,2.05);
  }

  addWaterfront({box,beam,cylinder,sphere,column,lamp,label,arch,windowFrame,material,
    glowMat,glows,stone,trim,brass,iron,timber,rust,concrete,warmGlass,glass,bulb,walls,rng,stoneMap,stoneBump,brickMap,brickBump});
  label('PRINSEP GHAT',28.86,3.46,-22,5.04,.68,-Math.PI/2);
  const train=makeTrain(scene,railRoute,{map:stoneMap,bumpMap:stoneBump,bumpScale:.042});
  function stationCovered(x,z,y) {
    if(Math.abs(x-27.03)<3.28 && Math.abs(z+22)<24.2 && y<4.3) return true;
    return stops.some(({id,platform,heading,point})=>{
      if(id==='prinsep' || y>=point.y+3.84) return false;
      const dx=x-platform.x,dz=z-platform.z;
      return Math.abs(dx*heading.x+dz*heading.z)<11.2 && Math.abs(dx*heading.z-dz*heading.x)<2.99;
    });
  }
  for(const [i,z] of [83,94,106,130,143].entries()){
    const tier=i%2;
    for(let n=0;n<5;n++) box(stone,-4.3-n*.60,.18-n*.079,z,1.12,.17,8.66);
    const jettyX=-7.26;
    box(timber,jettyX,.129,z,3.80,.29,3.72);
    registerLight(-6.2,3.19,z,32,0x94b9fe);
    for(const dz of [-1.53,1.53]) cylinder(railDeck,-8.44,.17,z+dz,.27,1.21);
    for(const offset of [-1.64,1.64]) {
      column(.12,.04,z+offset,3.51,.43,trim);
      sphere(blueBulb,-.15,3.48,z+offset,.10,.12,.10);
      const light=new T.Sprite(blueGlow);
      light.scale.set(2.11,2.11,1);
      light.position.set(-.15,3.5,z+offset);
      glows.add(light);
    }
    box(stone,.12,3.62,z,.89,.30,4.35);
    box(rust,.12,3.81,z,1.22,.17,4.55);
    label(tier?'RIVER LANDING':'GHAT GATE',-.59,3.47,z,2.55,.36,-Math.PI/2);
  }
  const boats = [];
  const moorings=[[-8.9,83],[-10.6,94],[-8.1,106],[-10.9,120],[-7.9,134],[-9.7,144]];
  for(let i=0;i<5+moorings.length;i++) {
    const boat = new T.Group();
    const bank=i>=5;
    const [x,z]=bank ? moorings[i-5] : [-10-i*7.55,[39,33,26,-11,-21][i]];
    const hull=mesh(new T.CylinderGeometry(1,.85,.36,16),timber,0,0,0,boat);
    hull.scale.set(4.9,1,1.17);
    const deck=mesh(boxGeo,concrete,0,.2,0,boat);
    deck.scale.set(5.1,.1,1.32);
    if(i%2===0) {
      const top=mesh(new T.CylinderGeometry(.72,.72,2.5,12,1,false,0,Math.PI),rust,0,.32,0,boat);
      top.rotation.z=Math.PI/2;
      const lantern=mesh(ballGeo,bank?blueBulb:bulb,2.8,.48,0,boat);
      lantern.scale.setScalar(.13);
      if(bank) registerLight(x,.61,z,10,0x6f9fff);
    }
    boats.push({boat,x,z,angle:bank?Math.PI/2+(i%3-1)*.15:.4+i*.28});
    scene.add(boat);
  }
  const waterline=material(0x65483a,{metalness:.09,roughness:.64});
  const riverBoats = {
    bridge: makeRiverBoat(scene,'bridge',{iron,timber,trim,brass,bulb,glowMat,waterline}),
    ferry: makeRiverBoat(scene,'ferry',{iron,timber,trim,brass,bulb,glowMat,waterline}),
  };
  for(const {geo,mat,matrices,district} of staticBatches.values()) {
    const objects = new T.InstancedMesh(geo,mat,matrices.length);
    matrices.forEach((matrix,i)=>objects.setMatrixAt(i,matrix));
    objects.castShadow=mat.isMeshStandardMaterial && (geo===boxGeo || geo===cylinderGeo || geo===leafCards);
    objects.receiveShadow = mat.isMeshStandardMaterial;
    district.add(objects);
  }
  function animate(seconds,dt,onSwing) {
    promenade.animate(seconds);
    match.animate(dt);
    lamps.animate(seconds,dt);
    tower.animate(seconds,onSwing);
    water.uniforms.uTime.value=seconds;
    train.animate(dt,seconds);
    crossing.update(train,dt);
    fly(seconds);
    animateTraffic(seconds);
    rajbari.animate(seconds,dt);
    for(const [i,{boat,x,z,angle}] of boats.entries()) {
      boat.position.set(x,-.25+Math.sin(seconds*1.1+i)*.064,z+.24*Math.cos(seconds*.53+i));
      boat.rotation.set(Math.sin(seconds+i)*.027,angle,Math.sin(seconds*.59+i)*.023);
    }
  }
  groundContact.attach(scene);
  return {
    ripple(x,z){water.uniforms.ripple.value.set(x,z,water.uniforms.uTime.value);},
    museum,museumWalls,crossing,ghatParts:[...rainGarden.parts,...promenade.parts],lamps, benches, animate, solid, train, weather, lightNear, tower, floatel, rajbari, rainGarden, ghatCovered, stationCovered, boats:riverBoats,
    setRain(amount,shower) {
      water.uniforms.uRain.value=shower;
      train.setRain(amount);
      road.roughness=.86-amount*.45;
      riversidePaving.roughness=.86-amount*.41;
    },
    setWake(position, heading, strength) {
      water.uniforms.uBoat.value.set(position.x, position.z);
      water.uniforms.uHeading.value.set(heading.x, heading.z);
      water.uniforms.uWake.value = strength;
    },
    clearWake() { water.uniforms.uWake.value = 0; },
  };
}

function surfaceMap(kind, rng) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  const image=ctx.createImageData(256,256);
  for(let y=0;y<256;y++) for(let x=0;x<256;x++){
    const pixel=(y*256+x)*4;
    const patch=Math.sin(x*.043+Math.sin(y*.021)*3)*Math.cos(y*.056)*17;
    const blemish=Math.sin(x*.112+y*.15)*Math.cos(x*.139-y*.053)*9+
      Math.sin(x*.017-y*.137+Math.sin(y*.042)*2)*Math.cos(x*.049+y*.024)*11;
    const course=kind==='brick' && (y%27<2 || (x+Math.floor(y/27)*24)%47<2);
    const pool=kind==='road' && Math.sin(x*.033+y*.047)+Math.cos(y*.052-x*.017)>1.5;
    const grain=kind==='wood' ? Math.sin(y*.76+Math.sin(x*.036)*2+Math.sin(x*.058+y*.056))*16 : 0;
    const v=course?124:pool?195:T.MathUtils.clamp(210+patch+blemish+grain+rng()*35-21,0,255);
    image.data[pixel]=v;
    image.data[pixel+1]=kind==='wood'?v*.93:v;
    image.data[pixel+2]=kind==='grass'||kind==='wood'?v*.86:v;
    image.data[pixel+3]=255;
  }
  ctx.putImageData(image,0,0);
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

function lightMap() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=64;
  const ctx=canvas.getContext('2d');
  const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'#fff');
  gradient.addColorStop(.13,'#ffffff9a');
  gradient.addColorStop(.45,'#ffffff19');
  gradient.addColorStop(1,'#ffffff00');
  ctx.fillStyle=gradient;
  ctx.fillRect(0,0,64,64);
  return new T.CanvasTexture(canvas);
}

function makeWater() {
  return new T.ShaderMaterial({
    uniforms: {
      sunset,
      ripple:{value:new T.Vector3(0,0,-10)},
      uTime: { value: 0 },
      uBoat: { value: new T.Vector2() },
      uHeading: { value: new T.Vector2(0,-1) },
      uWake: { value: 0 },
      uRain: { value: 0 },
    },
    vertexShader: `
      varying vec3 vPoint;
      void main(){vec4 p=modelMatrix*vec4(position,1.);vPoint=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}
    `,
    fragmentShader: `
      uniform vec3 ripple;
      uniform float sunset;
      uniform float uTime;
      uniform vec2 uBoat;
      uniform vec2 uHeading;
      uniform float uWake;
      uniform float uRain;
      varying vec3 vPoint;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 cell=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(cell),hash(cell+vec2(1.,0.)),f.x),
          mix(hash(cell+vec2(0.,1.)),hash(cell+1.),f.x),f.y);
      }
      float wave(vec2 p,float t){
        vec2 drift=vec2(t*.34,-t*.115);
        vec2 irregular=p+vec2(noise(p*.49+drift),noise(p*.31-drift))*.69;
        return .48*noise(irregular*vec2(2.65,4.2)+drift)
          + .31*noise(vec2(irregular.x*.65+irregular.y*1.7,irregular.y*6.3-irregular.x)+drift*2.2)
          + .21*sin(dot(irregular,vec2(.93,3.8))+t*.87);
      }
      float lightStreak(vec2 delta,vec2 view,float width){
        float along=dot(delta,view);
        float across=abs(delta.x*view.y-delta.y*view.x);
        return exp(-across*width)*exp(-abs(along)*.051)*smoothstep(-.4,3.,along);
      }
      void main(){
        vec2 p=vPoint.xz;
        float d=distance(cameraPosition,vPoint);
        float t=uTime;
        float h=wave(p,t);
        vec3 normal=normalize(vec3((h-wave(p+vec2(.065,0.),t))*.36,1.,(h-wave(p+vec2(0.,.065),t))*.48));
        vec3 eye=normalize(cameraPosition-vPoint);
        float grazing=pow(1.-max(0.,dot(normal,eye)),3.3);
        vec3 reflected=reflect(-eye,normal);
        float sky=clamp(reflected.y,0.,1.);
        vec3 color=mix(vec3(.034,.062,.087),mix(vec3(.24,.315,.397),vec3(.10,.166,.261),sky),grazing);
        color+=vec3(.053,.069,.086)*(h-.31)*(1.-grazing*.69);
        vec2 view=normalize(vPoint.xz-cameraPosition.xz+vec2(.0001));
        float bankCross=(-.8-p.x)/(view.x+sign(view.x)*.001+.00001);
        float bankLamp=floor((p.y+bankCross*view.y+70.)/13.)*13.-70.;
        float bridgeCross=(-73.-p.y)/(view.y+sign(view.y)*.001+.00001);
        float bridgeLamp=floor((p.x+bridgeCross*view.x+125.)/8.)*8.-125.;
        float reflection=0.;
        for(int i=0;i<2;i++){
          vec2 bank=vec2(-.8,bankLamp+float(i)*13.);
          vec2 bridge=vec2(bridgeLamp+float(i)*8.,-73.);
          reflection+=lightStreak(bank-p,view,1.4)*step(abs(bank.y),137.);
          reflection+=lightStreak(bridge-p,view,2.5)*step(-125.,bridge.x)*step(bridge.x,4.)*.47;
        }
        // Broken amber streaks from the southern crossing and its paired pylons.
        if(reflected.z>.04 && p.y<48.18){
          float reach=(48.18-p.y)/reflected.z;
          vec2 bridge=vec2(p.x,vPoint.y)+reach*reflected.xy;
          float pier=min(abs(bridge.x+19.),abs(bridge.x+101.));
          float structure=1.-smoothstep(.45,1.,abs(bridge.y-6.14));
          structure+=step(bridge.y,27.)*(1.-smoothstep(.52,1.,pier));
          color*=1.-.43*min(1.,structure)*exp(-reach*.006);
          float lamp=-144.+6.3*floor(((48.18-p.y)*view.x/max(.01,view.y)+p.x+144.)/6.3+.5);
          reflection+=lightStreak(vec2(lamp,48.18)-p,view,2.1)*step(-144.,lamp)*step(lamp,31.)*.87;
        }
        // Trace the reflected ray to the near truss. Small waves break
        // the silhouette into the same moving bands as the lamp reflections.
        if(reflected.z<-.04 && p.y>-73.){
          float reach=(-73.-p.y)/reflected.z;
          vec2 truss=vec2(p.x,vPoint.y)+reach*reflected.xy;
          float span=abs(truss.x+62.);
          float height=15.+14.*pow(min(span/47.,1.),1.6)-max(0.,span-47.)*1.1;
          float beam=abs(fract((truss.x+truss.y*.58)*.1)-.5);
          float steel=1.-smoothstep(.24,.92,abs(truss.y-7.3));
          steel+=1.-smoothstep(.18,.74,abs(truss.y-height));
          steel+=step(7.3,truss.y)*step(truss.y,height)*(1.-smoothstep(.012,.055,beam));
          color*=1.-.51*min(1.,steel)*step(span,65.)*exp(-reach*.007);
        }
        float sparkle=smoothstep(.37,.77,h+noise(p*vec2(5.,11.)+t*.7)*.27);
        color+=vec3(1.,.49,.20)*min(reflection,1.25)*sparkle*.76;
        vec3 sun=normalize(vec3(-1.,.145-.235*sunset,-.42));
        float path=pow(max(0.,dot(reflected,sun)),94.);
        color*=1.-.48*smoothstep(.5,1.,sunset);
        color+=vec3(1.,.51,.21)*path*(.27+.74*sparkle)*(1.-uRain)*(1.-sunset);
        float age=t-ripple.z;
        if(age>=0. && age<4.){
          float front=length(p-ripple.xy)-2.2*age;
          float crest=sin(front*18.)*exp(-abs(front)*2.5-age*.63);
          color+=vec3(.28,.36,.42)*crest;
        }
        vec2 bow=p-uBoat;
        float back=-dot(bow,uHeading);
        float side=abs(dot(bow,vec2(uHeading.y,-uHeading.x)));
        float wake=exp(-abs(side-(.84+back*.28))*4.5)*exp(-max(back,0.)*.13)
          *smoothstep(-1.8,2.4,back)*(.3+.7*noise(p*7.-t*.9));
        color+=vec3(.17,.22,.27)*wake*uWake;
        if(uRain>.009){
          vec2 grid=p*2.3;
          vec2 base=floor(grid);
          float rings=0.;
          for(int i=0;i<2;i++){
            vec2 cell=base+vec2(float(i),0.);
            float r=hash(cell+2.7);
            vec2 center=cell+vec2(.22+.58*r,.22+.58*hash(cell-7.));
            float age=fract(t*(.8+.6*r)+r*9.);
            float radius=length(grid-center);
            rings+=exp(-abs(radius-.60*age)*39.)*smoothstep(.01,.12,age)*(1.-age)*(1.-smoothstep(15.,58.,d));
          }
          color+=vec3(.17,.27,.40)*rings*uRain*.47;
        }
        float dock=exp(-abs(p.x+8.)*.35)*smoothstep(72.,82.,p.y)*(1.-smoothstep(139.,153.,p.y));
        float shimmer=.55+.45*sin(p.y*1.9+p.x*.8+t*.7);
        color+=vec3(.15,.33,.57)*dock*sparkle*shimmer*.27;
        color=mix(color,mix(vec3(.29,.35,.43),vec3(.13,.17,.245),smoothstep(.5,1.,sunset)),1.-exp(-d*.0048));
        gl_FragColor=vec4(color,1.);
      }
    `,
  });
}
