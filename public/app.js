import { createCitySound } from './sound.js';
import { connectJoystick } from './joystick.js';
import { stationNames } from './rail-stations.js';
import { connectCityMap } from './city-map.js';

const districts = [
  { id: 'ghats', name: 'Prinsep Ghat', label:'The riverfront',icon:'pin',autoWalk:true,story:'Walk through both white gates to the station. Turn left on Platform 1 and follow the crossing to the river.',entry:'River steps',exit:'Entrance lawn',interior:'Watch the boats beneath Vidyasagar Setu. Tap the water to float a clay lamp.',alternate:{view:'promenade',label:'Promenade',story:'Tap a bench to sit by the river.'} },
  { id:'mansion',name:'The Rajbari',label:'Courtyard house',icon:'home',autoWalk:true,story:'Tap the brass lanterns at the gate, then open the courtyard’s teak doors to explore the rooms.',entry:'Courtyard viewpoint' },
  { id: 'railway', name: 'Circular Railway', label: 'The riverside local', icon: 'rail', autoWalk:true, story: 'Walk up to the open train door and click or tap to board. Visit other platforms from Route stops. After Prinsep Ghat, the train climbs onto a viaduct with open river on the right and moored boats on the left.' },
  { id: 'maidan', name: 'Winter Maidan', label: 'The open fields', icon: 'field', autoWalk:true, story: 'Tap the near wicket to bowl a cricket ball. Follow the footpath past the lamps for a seat under the trees.' },
  { id: 'museum', name: 'Indian Museum', label: 'The quiet galleries', icon: 'museum', story: 'Step between the columns into a small Bengal gallery with stone figures set beneath the old museum lamps.', entry: 'Enter the gallery' },
  { id: 'victoria', name: 'Victoria Memorial', label: 'The marble and the lake', icon: 'museum', landmark: true, story: 'Follow the stone paths around the reflecting pool. The marble dome catches the last light above the garden lamps.', entry:'Museum entrance', entryView:'entrance', exit:'Lakeside path', interior:'Walk up the marble steps and open the doors. The gallery leads through to the south garden.', alternate:{view:'rear',label:'Rear garden',story:'Walk the gravel paths between the reflecting pools, garden lamps, and old trees. You can enter the gallery from this side too.'} },
  { id: 'redroad', name: 'Red Road', label: 'Along the winter Maidan', icon: 'field', landmark: true, story: 'Walk Indira Gandhi Sarani from the open boulevard to the quieter Maidan side path. Old lamps recede into the winter mist.', entry: 'Maidan side path', exit: 'Return to Red Road' },
  { id: 'kumartuli', name: 'Kumartuli', label: 'Clay, bamboo and shutters', icon: 'pot', landmark: true, story: 'Walk past the pottery stalls. Tap the low wheel outside the first workshop on the left to spin the clay.', entry: 'Enter the workshop', exit: 'Back to the North Kolkata lane', alternate: { view:'south', label:'South Kolkata lane', story:'Follow the quieter lane of Kolkata Art Deco homes with rounded balconies, pastel plaster, and ironwork.' } },
  { id: 'parkstreet', name: 'Park Street at Christmas', label: 'Lights over the avenue', icon: 'star', landmark: true, story: 'Follow the canopy of Christmas lights and glowing shopfronts, then step into Allen Park to see the lit tree.', entry: 'Walk to Allen Park', exit: 'Return to Park Street' },
  { id:'tower', name:'The 42', label:'Duplex above Chowringhee', icon:'home', art:'tower', autoWalk:true, story:'Look up at the glass tower above the Maidan, then take the lift to the duplex.', entry:'Enter the duplex', exit:'Return to Chowringhee', interior:'Walk out through the open balcony doors for a view of the Maidan and Hooghly. The staircase leads up to the terrace.', alternate:{view:'terrace',label:'Roof terrace',story:'Tap the brass telescope to look downriver. Drag to pan and tap again to step away.'} },
  { id:'floatel', name:'Polo Floatel', label:'A table on the Hooghly', icon:'boat', art:'floatel', autoWalk:true, story:'Cross the gangway to the floating hotel. The dining room and upper deck both look west over the river.', entry:'Enter the dining room', exit:'Return to the gangway', interior:'Choose a window-side table and watch the river from your seat.', alternate:{view:'deck',label:'Sky deck',story:'Step onto the upper deck and look north toward Howrah Bridge.'} },
  { id:'bypass', name:'Maa Flyover & EM Bypass', label:'Rabindra Sadan to Chingrighata', icon:'car', art:'bypass', autoWalk:true, story:'Drive the M4 from Rabindra Sadan across Park Circus and Parama Island, then descend toward Chingrighata.' },
  { id:'babughat', name:'Babu Ghat', label:'The northern landing', icon:'pin', art:'babughat', autoWalk:true, story:'Explore the Doric riverside pavilion and the stone landing north of Prinsep Ghat.' },
  { id: 'puja', name: 'Durga Puja Street', label: 'Pandals after dark', icon: 'lamp', landmark: true, story: 'Walk beneath the lanterns and into a fabric-draped pandal with a sculpted Durga tableau. A second pandal glows down the side lane.', entry: 'Enter the main pandal', exit: 'Back to Puja Street', alternate: { view:'lanterns', label:'Lantern pandal', story:'Step under the bamboo ribs of a smaller pandal, where rows of diyas light the edges of the carpet.' } },
];
const byId = new Map(districts.map(district => [district.id, district]));
const grid = document.querySelector('#district-grid');
const explorer = document.querySelector('#explorer');
const mapDialog = document.querySelector('#city-map');
const story = document.querySelector('#scene-story');
const status = document.querySelector('#scene-status');
const walk = document.querySelector('#walk');
const detail = document.querySelector('#detail');
const alternate = document.querySelector('#alternate');
const reset = document.querySelector('#reset');
const museumDoor = document.querySelector('#museum-door');
const placeSeat = document.querySelector('#place-seat');
const returnVoyage = document.querySelector('#return-voyage');
const duplexTV=document.querySelector('#duplex-tv');
const driveControls=document.querySelector('#drive-controls');
const driveVisit=document.querySelector('#drive-visit');
const driveSpeed=document.querySelector('#drive-speed');
const driveAuto=document.querySelector('#drive-auto');
const driveCamera=document.querySelector('#drive-camera');
const driveCabin=document.querySelector('#drive-cabin');
const driveBeams=document.querySelector('#drive-beams');
const driveWipers=document.querySelector('#drive-wipers');
const driveLandmark=document.querySelector('#drive-landmark');
const driveLeave=document.querySelector('#drive-leave');
const driveStatus=document.querySelector('#drive-status');
const hotelLobby=document.querySelector('#hotel-lobby');
const hotelForecourt=document.querySelector('#hotel-forecourt');
const hint = document.querySelector('#scene-hint');
const movementPad = document.querySelector('.movement-pad');
const joystick = connectJoystick(movementPad,(x,y)=>city?.setMovement(x,y));
const tourControls = document.querySelector('#tour-controls');
const tourChapter = document.querySelector('#tour-chapter');
const tourProgress = document.querySelector('#tour-progress');
const tourPause = document.querySelector('#tour-pause');
const tourRestart = document.querySelector('#tour-restart');
const sceneOptions = document.querySelector('.scene-options');
const boardButton = document.querySelector('#board-train');
const trainControls = document.querySelector('#train-controls');
const trainSeat = document.querySelector('#train-seat');
const railStatus = document.querySelector('#rail-status');
const railRoute = document.querySelector('#rail-route');
const platformChoice = document.querySelector('#rail-platform');
const routeList = document.querySelector('#rail-stops');
const phaseButton=document.querySelector('#phase');
const phases=['Sunset','Dusk','Night'];
let phase=1;
phaseButton.addEventListener('click',()=>{
  phase=(phase+1)%phases.length;
  phaseButton.querySelector('span').textContent=phases[phase];
  phaseButton.setAttribute('aria-label','Change time of day, currently '+phases[phase]);
  city?.setPhase(phase/2);
});
const rainButton = document.querySelector('[data-rain]');
const alight = document.querySelector('#alight');
const takeHelm = document.querySelector('#take-helm');
const changeVoyage = document.querySelector('#change-voyage');
const interactionNote = document.querySelector('#interaction-note');
const objectFocus=document.querySelector('#object-focus');
const voyages = {
  bridge: {
    title: 'Aboard the Hooghly',
    chapters: [
      [0, 'Leaving Prinsep Ghat', 'Drift out past the moored boats as the ghat lamps stretch across the water.'],
      [.33, 'Approaching the bridge', 'The cantilever rises ahead in the haze. Watch the steelwork pick out the last light over the Hooghly.'],
      [.43, 'Polo Floatel', 'Look toward the Kolkata bank for the floating hotel. Go ashore for a window-side table, then return to your boat.'],
      [.62, 'Beneath the steel span', 'The lights fall away as the boat slips under the girders near the middle of the river.'],
      [.77, 'Beyond the bridge', 'Look back at the bridge and the lamplit banks from the far side of the crossing.'],
    ],
  },
  ferry: {
    title: 'Budge Budge to Babu Ghat',
    chapters: [
      [0, 'Budge Budge landing', 'An imagined ferry service sets off from a quiet downstream jetty.'],
      [.29, 'Calcutta Riverside', 'Pass the Riverside gate, shuttered brick workshops, and lights along the promenade.'],
      [.46, 'The southern crossing', 'The skyline opens up beneath a cable-stayed span as the city comes into view.'],
      [.65, 'Beside the Circular Railway', 'Follow the railway and the old ghats along the Kolkata bank.'],
      [.86, 'Polo Floatel and Babu Ghat', 'Pass the floating hotel on the way to Babu Ghat. Go ashore for a table by the river or stay on the ferry to the landing.'],
      [.995, 'Arrived at Babu Ghat', 'Come alongside the wooden jetty and look back downstream.'],
    ],
  },
};
let city, opening, selected = 'ghats', walking = false, indoors = false;
let savedVoyage = null;
let driveState = null;
let voyage = null, manual = false, paused = false, tourStep = 0, lastTourProgress = 0;
let riding = false, queued = false, doorsOpen = false, railMessage = '';
let railPlatform='prinsep', currentRailStop=null, nextRailStop='prinsep', onViaduct=false;
let raining=false;
try { raining=localStorage.getItem('afterlight-rain')==='on'; } catch {}
let audio, soundEnabled = false, togglingSound = false;
let rainCover = 'open';

for (const [i, district] of districts.entries()) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'district-card';
  card.dataset.place = district.id;
  if (district.landmark) card.classList.add('landmark-card');
  if (district.art) card.classList.add(district.art+'-card');
  const artIndex=district.id==='puja'?9:i;
  card.style.setProperty('--card-pos', ((artIndex % 5) * 25) + '%');
  card.innerHTML = `<svg aria-hidden="true"><use href="#${district.icon}"/></svg><span class="card-title">${district.name}</span><span class="card-label">${district.label}</span>`;
  grid.append(card);


}

for(const [id,name] of Object.entries(stationNames)){
  const option=new Option(name,id,id==='prinsep',id==='prinsep');
  platformChoice.append(option);
  const item=document.createElement('li');
  item.dataset.stop=id;
  item.textContent=name;
  routeList.append(item);
}

function updateRain() {
  rainButton.setAttribute('aria-pressed',String(raining));
  rainButton.querySelector('span').textContent=raining?'Rain on':'Rain off';
  city?.setRain(raining);
  audio?.setRain(raining);
}
rainButton.addEventListener('click',()=>{
  raining=!raining;
  try { localStorage.setItem('afterlight-rain',raining?'on':'off'); } catch {}
  updateRain();
});
updateRain();

function note(message = '') {
  interactionNote.textContent = message;
  interactionNote.hidden = !message;
}

function updateSoundScene() {
  let scene = 'overview';
  if (explorer.open) {
    if (voyage) scene = voyage === 'ferry' ? 'ferry' : tourStep === 2 ? 'bridge' : 'boat';
    else if (riding) scene = 'trainRide';
    else if (selected==='bypass') scene=indoors===true?'gallery':indoors||driveState?.chase?'bypass':'cockpit';
    else if (indoors && selected === 'mansion') scene = indoors==='drawingroom' ? 'gallery' : 'courtyard';
    else if (indoors && selected === 'museum') scene = 'gallery';
    else if (indoors && selected === 'puja') scene = 'pujaHall';
    else scene = selected;
  }
  audio?.setScene(scene);
  if(scene==='cockpit') audio?.drive(driveState?.kmh ?? 0);
}

function updateRailControls() {
  const visible=!!city && selected==='railway' && !voyage;
  boardButton.hidden=!visible || riding;
  boardButton.textContent=queued?'Cancel boarding':'Board train';
  railStatus.hidden=!visible || !railMessage;
  if(railStatus.textContent!==railMessage) railStatus.textContent=railMessage;
  trainControls.hidden=!riding;
  railRoute.hidden=!visible;
  platformChoice.disabled=riding;
  platformChoice.parentElement.hidden=riding;
  platformChoice.value=railPlatform;
  alight.disabled=!doorsOpen;
  alight.textContent=doorsOpen && currentRailStop ? `Alight at ${stationNames[currentRailStop]}` : 'Alight at the stop';
  const highlighted=currentRailStop??nextRailStop;
  for(const item of routeList.children) {
    if(item.dataset.stop===highlighted) item.setAttribute('aria-current',currentRailStop?'location':'step');
    else item.removeAttribute('aria-current');
  }
  trainControls.classList.toggle('on-viaduct',onViaduct);
}

function updateDriveControls() {
  const enabled=Boolean(city && selected==='bypass');
  driveControls.hidden=!enabled||Boolean(indoors);
  driveVisit.hidden=!enabled||!indoors;
  hotelLobby.hidden=indoors!=='forecourt';
  hotelForecourt.hidden=indoors!==true;
  if(driveControls.hidden) return;
  const {kmh=0,automatic=false,chase=false,cabin=false,wipers=true,highBeams=false,parked,atEnd=false,chapter='Rabindra Sadan · AJC Bose Road'}=driveState ?? {};
  driveSpeed.value=kmh+' km/h';
  driveAuto.textContent=automatic?'Take the wheel':'Auto-drive';
  driveAuto.setAttribute('aria-pressed',String(automatic));
  driveCamera.textContent=chase?'Cockpit camera':parked?'Landmark view':'Chase camera';
  driveCabin.textContent=cabin?'Driver view':'Cabin view';
  driveCabin.setAttribute('aria-pressed',String(cabin));
  driveBeams.setAttribute('aria-pressed',String(highBeams));
  driveBeams.textContent=highBeams?'High beams on':'High beams';
  driveWipers.textContent=wipers?'Auto wipers':'Wipers off';
  driveWipers.setAttribute('aria-pressed',String(wipers));
  driveLeave.disabled=!parked||kmh!==0;
  const status=parked ? 'Parked at '+parked.name : atEnd ? 'Arrived at Chingrighata' : chapter;
  driveStatus.hidden=!status;
  if(driveStatus.textContent!==status) driveStatus.textContent=status;
}

function updateExplorer() {
  updateSoundScene();
  const district = byId.get(selected);
  const tour = voyages[voyage];
  const bypass=selected==='bypass';
  const driving=bypass&&!indoors;
  explorer.classList.toggle('drive-active',driving);
  document.querySelector('#scene-title').textContent = tour?.title ?? (bypass && indoors===true ? 'ITC Royal Bengal' : driving ? 'Maa Flyover' : riding ? 'Aboard the local' : district.name);
  story.textContent = tour ? tour.chapters[tourStep][2] : riding ?
    'Walk the aisle or take a seat. Tap the bench, window, door handle, or grab pole to interact.' :
    bypass && indoors===true ? 'Explore the marble lobby, chandeliers, and seating alcoves inside the hotel.' :
    bypass && indoors==='forecourt' ? 'Walk up the steps and through the glass doors under the porte-cochère.' :
    bypass && indoors==='viewpoint' ? 'Walk along the viewpoint or look up at the skyline from the parapet.' :
    indoors === district.alternate?.view ? district.alternate.story :
    (indoors===true || (district.entryView && indoors===district.entryView)) ? district.interior ?? district.story : district.story;
  sceneOptions.hidden = !!voyage || riding || bypass;
  duplexTV.hidden=!(city && walking && selected==='tower' && indoors===true);
  hint.hidden = !!voyage && !manual;
  if (!city) hint.hidden = true;
  tourControls.hidden = !voyage || !city;
  tourProgress.disabled = manual;
  tourRestart.disabled = manual;
  tourPause.disabled = manual || lastTourProgress >= 1;
  takeHelm.setAttribute('aria-pressed',String(manual));
  takeHelm.textContent = manual ? 'Return to guided route' : 'Take the helm';
  changeVoyage.textContent = voyage === 'ferry' ? 'Howrah Bridge tour' : 'Budge Budge ferry';
  detail.hidden = !city || !district.entry;
  detail.textContent = (indoors===true || (district.entryView && indoors===district.entryView)) ? district.exit ?? 'Go outside' : district.entry;
  placeSeat.hidden=!(city && walking && indoors===true && (selected==='tower' || selected==='floatel'));
  if(!placeSeat.hidden) {
    placeSeat.dataset.part=selected==='tower'?'balcony-swing':'floatel-seat';
    placeSeat.textContent=placeSeat.getAttribute('aria-pressed')==='true'?'Stand up':
      selected==='tower'?'Sit on the swing':'Sit at a river table';
  }
  returnVoyage.hidden=!(selected==='floatel' && savedVoyage && !voyage);
  alternate.hidden = !city || !district.alternate;
  alternate.textContent = indoors === district.alternate?.view ? 'Return to entrance' : district.alternate?.label;
  walk.disabled = !city;
  reset.disabled = !city;
  walk.textContent = walking ? 'Orbit view' : 'Walk';
  walk.setAttribute('aria-pressed', String(walking));
  hint.textContent = driving ? 'WASD or joystick to drive · Space to brake · Click cabin controls to inspect' : manual ? 'Drag the joystick to steer · Q/E to tilt and turn · Drag the scene to look' :
    riding || walking ? 'WASD or joystick to move · Drag to look · Click objects or aim and press E' : 'Drag to orbit · Scroll or pinch to zoom';
  joystick.setVisible(!!city && (manual || (!voyage && (walking || riding))),driving?'Drive':manual?'Helm':'Move');
  updateDriveControls();
  updateRailControls();
}

async function openCity(id, route = null, resume = null) {
  joystick.center();
  selected = id;
  if (byId.get(id).landmark || byId.get(id).autoWalk) walking = true;
  if(id!=='floatel') savedVoyage=null;
  driveState=null;
  museumDoor.hidden=true;
  placeSeat.setAttribute('aria-pressed','false');
  voyage = route;
  tourStep = 0;
  lastTourProgress = 0;
  tourProgress.value = 0;
  tourChapter.textContent = route ? voyages[route].chapters[0][1] : '';
  tourPause.textContent = 'Pause';
  paused = manual = indoors = riding = queued = doorsOpen = false;
  railMessage = '';
  railPlatform='prinsep';
  currentRailStop=null;
  nextRailStop='prinsep';
  onViaduct=false;
  railRoute.open=false;
  trainSeat.setAttribute('aria-pressed','false');
  trainSeat.textContent = 'Sit on bench';
  note();
  if (!explorer.open) explorer.showModal();
  updateExplorer();
  if (!city) {
    status.hidden = false;
    status.textContent = 'Entering the city…';
    try {
      opening ??= import('./city.js').then(module => module.createCity(document.querySelector('#viewport'), {
        onDrive: state => {
          const cameraChanged=driveState?.chase!==state.chase;
          driveState=state;
          if(cameraChanged) updateSoundScene();
          else audio?.drive(state.kmh);
          updateDriveControls();
        },
        onWipe: () => audio?.wiper(),
        onRainCover: cover => {
          rainCover=cover;
          audio?.setRainCover(cover);
        },
        onFocusPart: title=>{
          objectFocus.textContent=title;
          objectFocus.hidden=!title;
        },
        onDoor: state => {
          museumDoor.hidden=!state;
          museumDoor.textContent=state==='open'?'Close museum doors':'Open museum doors';
        },
        onBoatPower: power => audio?.ferryPower(power),
        onPaddle: () => { if (voyage === 'bridge') audio?.paddle(); },
        onTrain: (volume, pan) => audio?.train(volume, pan),
        onRailStatus: ({status,canAlight,current,next,onBridge}) => {
          railMessage=status;
          doorsOpen=canAlight;
          currentRailStop=current;
          nextRailStop=next;
          onViaduct=onBridge;
          updateRailControls();
        },
        onBoard: () => {
          queued = false;
          riding = true;
          note();
          updateExplorer();
          trainSeat.focus();
        },
        onPart: (part, message, seated) => {
          note(message);
          if(part==='duplex-tv') {
            duplexTV.setAttribute('aria-pressed',String(seated));
            duplexTV.textContent=seated?'Turn off TV':'Turn on TV';
          }
          if (part==='balcony-swing' || part==='floatel-seat') {
            placeSeat.setAttribute('aria-pressed',String(seated));
            placeSeat.textContent=seated?'Stand up':part==='balcony-swing'?'Sit on the swing':'Sit at a river table';
          }
          if (part === 'seat' || part === 'window' || part === 'bank') {
            trainSeat.textContent = seated ? 'Stand up' : 'Sit on bench';
            trainSeat.setAttribute('aria-pressed',String(seated));
          }
        },
      }));
      city = await opening;
      city.setPhase(phase/2);
      status.hidden = true;
    } catch (error) {
      console.error('Could not start the city renderer',error);
      opening = undefined;
      status.textContent = 'The 3D city could not start. Try opening it again in a browser with WebGL 2 enabled.';
      return;
    }
  }
  updateExplorer();
  if (explorer.open) {
    try {
      city.setWalk(!voyage && walking,selected,selected==='railway'?railPlatform:false);
      city.setRain(raining);
      if (voyage) {
        city.beginTour(voyage,updateTourProgress);
        if(resume) {
          city.seekTour(resume.progress);
          city.pauseTour(resume.paused);
          updateTourProgress(resume.progress);
          paused=resume.paused;
          tourPause.textContent=resume.progress>=1?'Tour complete':paused?'Resume':'Pause';
        }
      }
      status.hidden = true;
      if(!mapDialog.open) city.start();
    } catch (error) {
      city.stop();
      console.error('Could not open this district',error);
      status.hidden = false;
      status.textContent = 'This district could not open. You can still choose another part of the city.';
    }
  }
}

document.addEventListener('click', event => {
  const district = event.target.closest('[data-place]');
  if (district) void openCity(district.dataset.place);
  const route = event.target.closest('[data-tour]');
  if (route) void openCity('ghats',route.dataset.tour);
  const part = event.target.closest('[data-part]:not([hidden])');
  if (part) city?.inspectPart(part.dataset.part);
  const drive = event.target.closest('[data-drive]');
  if (drive && city && selected==='bypass' && !drive.disabled) {
    const action=drive.dataset.drive;
    drive.blur();
    if(action==='leave'&&!driveState?.parked) return;
    if(action==='hotel') indoors='forecourt';
    if(action==='leave') indoors='viewpoint';
    if(action==='return') indoors=false;
    if(action==='lobby') indoors=true;
    if(action==='forecourt') indoors='forecourt';
    joystick.center();
    if(action==='lobby'||action==='forecourt') city.jump('bypass',indoors);
    else city.drive(action,driveLandmark.value);
    if(['leave','hotel','return','lobby','forecourt'].includes(action)) updateExplorer();
  }
  const view = event.target.closest('[data-view]');
  if (view) city?.lookBy(0,view.dataset.view === 'up' ? -74 : 74);
});
document.querySelector('#close-explorer').addEventListener('click', () => explorer.close());
explorer.addEventListener('close', () => {
  if(explorer.open)return;
  joystick.center();
  city?.stop();
  updateSoundScene();
});

function updateTourProgress(progress) {
  tourProgress.value = progress;
  const chapters = voyages[voyage].chapters;
  const chapter = chapters.findLastIndex(([threshold]) => progress >= threshold);
  if (chapter !== tourStep) {
    tourStep = chapter;
    tourChapter.textContent = chapters[chapter][1];
    story.textContent = chapters[chapter][2];
    updateSoundScene();
  }
  const delta = progress - lastTourProgress;
  if (voyage === 'bridge' && !paused && !manual && delta > 0 && delta < .03 && progress < .97 &&
      Math.floor(progress * 18 + .65) !== Math.floor(lastTourProgress * 18 + .65)) {
    audio?.paddle();
  }
  lastTourProgress = progress;
  tourPause.disabled = manual || progress >= 1;
  tourPause.textContent = progress >= 1 ? 'Tour complete' : paused ? 'Resume' : 'Pause';
}
tourProgress.addEventListener('input', () => {
  paused = true;
  lastTourProgress = Number(tourProgress.value);
  city?.pauseTour(true);
  city?.seekTour(lastTourProgress);
});
tourPause.addEventListener('click', () => {
  if (!city) return;
  paused = !paused;
  city.pauseTour(paused);
  tourPause.textContent = paused ? 'Resume' : 'Pause';
});
tourRestart.addEventListener('click', () => { void openCity('ghats',voyage); });
document.querySelector('#tour-end').addEventListener('click', () => { void openCity('ghats'); });
document.querySelector('#dock-floatel').addEventListener('click',()=>{
  savedVoyage={route:voyage,progress:lastTourProgress,paused};
  void openCity('floatel');
});
returnVoyage.addEventListener('click',()=>{
  const previous=savedVoyage;
  if(previous) void openCity('ghats',previous.route,previous);
});
changeVoyage.addEventListener('click', () => { void openCity('ghats',voyage === 'ferry' ? 'bridge' : 'ferry'); });
takeHelm.addEventListener('click', () => {
  manual = !manual;
  city.takeHelm(manual);
  note(manual ? 'You have the helm. Drag the joystick to move, and drag the scene to look around.' : 'Back on the guided route.');
  updateExplorer();
});
boardButton.addEventListener('click', () => {
  const pending = city.board();
  queued = !riding && pending;
  if (!riding) note(queued ? 'Boarding when the platform doors open.' : '');
  updateRailControls();
});
platformChoice.addEventListener('change',()=>{
  railPlatform=platformChoice.value;
  walking=true;
  queued=false;
  railMessage='';
  note();
  city.setWalk(true,'railway',railPlatform);
  updateExplorer();
});
function leaveTrain(atStop) {
  const stop=city.returnToPlatform(atStop);
  if(!stop) return;
  railPlatform=stop;
  riding = false;
  walking = true;
  queued = false;
  note(atStop ? `On the platform at ${stationNames[stop]}.` : '');
  updateExplorer();
  boardButton.focus();
}
alight.addEventListener('click', () => leaveTrain(true));
document.querySelector('#leave-train').addEventListener('click', () => leaveTrain(false));
walk.addEventListener('click', () => {
  walking = !walking;
  city.setWalk(walking);
  walk.blur();
  updateExplorer();
});
detail.addEventListener('click', () => {
  const district=byId.get(selected);
  const entry=district.entryView ?? true;
  indoors = indoors === entry ? false : entry;
  joystick.center();
  note();
  city.jump(selected, indoors);
  updateExplorer();
});
alternate.addEventListener('click', () => {
  const view=byId.get(selected).alternate.view;
  indoors=indoors === view ? false : view;
  joystick.center();
  note();
  city.jump(selected,indoors);
  updateExplorer();
});
reset.addEventListener('click', () => city.jump(selected, selected==='railway'?railPlatform:indoors));
const navLinks = [...document.querySelectorAll('a.nav-link')];
const topbar=document.querySelector('.topbar');
const districtSection=document.querySelector('#districts');
function updateNav() {
  const compact=window.scrollY>44;
  topbar.classList.toggle('compact',compact);
  const districtActive=districtSection.getBoundingClientRect().top<Math.min(innerHeight*.49,420);
  for (const link of navLinks) {
    const active = link.hash === (districtActive ? '#districts' : '#overview');
    link.classList.toggle('current', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('resize',updateNav);
updateNav();

const soundButtons = document.querySelectorAll('[data-sound]');
for (const button of soundButtons) button.addEventListener('click', toggleSound);

async function toggleSound() {
  if (togglingSound) return;
  togglingSound = true;
  try {
    audio ??= createCitySound();
    audio.setRain(raining);
    audio.setRainCover(rainCover);
    updateSoundScene();
    await audio.setEnabled(!soundEnabled);
    soundEnabled = !soundEnabled;
    for (const button of soundButtons) {
      button.setAttribute('aria-pressed', String(soundEnabled));
      button.querySelector('use').setAttribute('href', soundEnabled ? '#sound' : '#mute');
      button.querySelector('span').textContent = soundEnabled ? 'Sound on' : 'Sound off';
    }
  } catch (error) {
    console.error('Could not change the sound setting', error);
    for (const button of soundButtons) button.querySelector('span').textContent = 'Sound unavailable';
  } finally {
    togglingSound = false;
  }
}

connectCityMap({
  districts,
  getCurrent:()=>explorer.open&&!voyage&&!riding ? selected : null,
  selectPlace:id=>{void openCity(id);},
  selectTour:route=>{void openCity('ghats',route);},
  pause(){
    if(!explorer.open) return;
    joystick.center();
    city?.stop();
    audio?.setScene('overview');
  },
  resume(){
    if(!explorer.open) return;
    city?.start();
    updateSoundScene();
  },
});

const hideControls=document.querySelector('#hide-ui');
const showControls=document.querySelector('#show-ui');
function setImmersive(enabled){
  joystick.center();
  explorer.classList.toggle('immersive',enabled);
  showControls.hidden=!enabled;
  if(explorer.open)(enabled?showControls:hideControls).focus({preventScroll:true});
}
hideControls.addEventListener('click',()=>setImmersive(true));
showControls.addEventListener('click',()=>setImmersive(false));
explorer.addEventListener('close',()=>{if(!explorer.open)setImmersive(false);});
window.addEventListener('keydown',event=>{
  if(!explorer.open||mapDialog.open||event.repeat||event.ctrlKey||event.altKey||event.metaKey)return;
  if(event.key.toLowerCase()==='h' && !event.target.matches('input,select,textarea')){
    setImmersive(!explorer.classList.contains('immersive'));
  }
});
