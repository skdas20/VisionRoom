const locations={
  ghats:[38,67,'river'],babughat:[33,39,'river'],floatel:[32,46,'river'],railway:[34,58,'river'],
  mansion:[55,20,'heritage'],victoria:[51,69,'heritage'],museum:[56,49,'heritage'],
  maidan:[43,75,'heritage'],redroad:[46,58,'heritage'],tower:[65,66,'heritage'],
  kumartuli:[47,13,'streets'],parkstreet:[66,52,'streets'],puja:[65,34,'streets'],
  bypass:[81,72,'routes'],
};
const colors={river:'#7cc0d0',heritage:'#e7c28e',streets:'#e09c9a',routes:'#a7b5eb'};

function drawMap(canvas) {
  const ctx=canvas.getContext('2d'), width=canvas.width,height=canvas.height;
  ctx.scale(width/100,height/100);
  ctx.fillStyle='#101d28';
  ctx.fillRect(0,0,100,100);
  const land=new Path2D('M 29 0 C 28 11 31 18 27 28 C 22 39 23 43 27 51 C 33 65 30 77 22 91 L 18 100 L 100 100 L 100 0 Z');
  const bank=new Path2D('M 19 0 C 18 11 20 16 17 27 C 12 42 15 49 18 59 C 21 68 20 78 14 88 L 9 100 L 0 100 L 0 0 Z');
  ctx.fillStyle='#242e34';ctx.fill(land);ctx.fill(bank);
  const green=new Path2D('M 42 53 L 52 56 L 55 70 L 49 83 L 40 79 L 39 65 Z M 67 79 l 11 1 l 5 13 l -19 0 Z');
  ctx.fillStyle='#2a403a';ctx.fill(green);
  ctx.save();
  ctx.clip(land);
  ctx.lineWidth=.29;
  ctx.strokeStyle='#5f625c66';
  for(let i=0;i<31;i++){
    ctx.beginPath();
    const base=30+i*2.53;
    for(let j=0;j<=27;j++){
      const y=j*3.9, x=base+Math.sin(y*.098+i*.37)*(2.2+i%6*.39);
      if(j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  for(let i=0;i<28;i++){
    ctx.beginPath();
    for(let j=0;j<=30;j++){
      const x=22+j*2.7, y=i*3.7+Math.sin(x*.09+i*.61)*2.7;
      if(j===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle='#6d9baa85';ctx.lineWidth=.35;
  ctx.stroke(land);ctx.stroke(bank);
  function track(d,color,thickness,dash=[]){
    ctx.lineWidth=thickness;
    ctx.strokeStyle=color;
    ctx.lineCap='round';
    ctx.setLineDash(dash);
    ctx.stroke(new Path2D(d));
    ctx.setLineDash([]);
  }
  track('M 31 5 C 36 16 35 24 33 30 S 27 42 37 66 C 38 76 33 86 27 98','#7cc0d0aa',.44,[1.6,1.4]);
  track('M 42 75 L 57 69 L 64 70 Q 69 71 75 75 Q 89 77 89 66 L 87 28','#a7b5ebbd',.66);
  track('M 41 58 Q 55 57 72 50 L 86 46 M 48 13 Q 58 23 58 54 L 60 68','#dfc18a79',.47);
  track('M 15 29 L 33 27 M 16 61 L 39 70','#bdc0a982',.73);
  ctx.fillStyle='#89a4aa';
  ctx.font='2.4px Georgia';
  ctx.save();ctx.translate(16,45);ctx.rotate(-1.21);
  ctx.fillText('H O O G H L Y',-7,0);
  ctx.restore();
  ctx.fillStyle='#b8b6a4';
  ctx.font='2.2px Georgia';
  ctx.fillText('KOLKATA',62,12);
  ctx.fillStyle='#9b9e91';
  ctx.font='1.68px sans-serif';
  ctx.fillText('EM BYPASS',83,46);
  ctx.fillText('AJC BOSE ROAD',62,79);
  ctx.fillText('N',93,9);
  track('M 94 19 L 94 12 M 92.6 14 L 94 12 L 95.4 14','#a6bcca',.35);
}

export function connectCityMap({districts,getCurrent,selectPlace,selectTour,pause,resume}) {
  const dialog=document.querySelector('#city-map');
  const chart=document.querySelector('#map-chart');
  const list=document.querySelector('#map-destinations');
  const search=document.querySelector('#map-search');
  const filters=[...dialog.querySelectorAll('[data-region]')];
  const empty=document.querySelector('#map-empty');
  let category='all', leaving=false;
  let previousFocus=null;
  drawMap(chart.querySelector('canvas'));
  const entries=districts.map(district=>{
    const [x,y,region]=locations[district.id];
    function button(type){
      const el=document.createElement('button');
      el.type='button';el.className=type;
      el.dataset.destination=district.id;
      el.style.setProperty('--marker',colors[region]);
      return el;
    }
    const pin=button('chart-pin');
    pin.style.left=x+'%';pin.style.top=y+'%';
    pin.setAttribute('aria-label',district.name);
    pin.title=district.name;
    pin.innerHTML='<span aria-hidden="true"></span>';
    chart.append(pin);
    const row=button('map-destination');
    const name=document.createElement('strong'), label=document.createElement('small');
    name.textContent=district.name;label.textContent=district.label;
    const text=document.createElement('span');
    text.append(name,label);
    row.append(text);
    list.append(row);
    return {district,region,pin,row};
  });
  function update(){
    const query=search.value.toLowerCase().trim();
    let visible=0;
    for(const {district,region,pin,row} of entries){
      const match=(category==='all'||category===region) && (district.name+' '+district.label).toLowerCase().includes(query);
      const current=district.id===getCurrent();
      row.hidden=!match;pin.hidden=!match;
      if(match) visible++;
      for(const item of [row,pin]){
        if(current) item.setAttribute('aria-current','location');
        else item.removeAttribute('aria-current');
      }
    }
    empty.hidden=visible!==0;
    for(const filter of filters) filter.setAttribute('aria-pressed',String(filter.dataset.region===category));
  }
  function open(){
    if(dialog.open) return;
    leaving=false;
    previousFocus=document.activeElement;
    search.value='';
    category='all';
    update();
    pause();
    dialog.showModal();
    search.focus({preventScroll:true});
  }
  function close(){if(dialog.open)dialog.close();}
  for(const trigger of document.querySelectorAll('[data-map-open]')) trigger.addEventListener('click',open);
  dialog.querySelector('[data-map-close]').addEventListener('click',close);
  dialog.addEventListener('close',()=>{
    if(leaving) return;
    resume();
    if(previousFocus instanceof HTMLElement) previousFocus.focus({preventScroll:true});
  });
  dialog.addEventListener('click',event=>{
    const filter=event.target.closest('[data-region]');
    if(filter){category=filter.dataset.region;update();return;}
    const place=event.target.closest('[data-destination]')?.dataset.destination;
    const tour=event.target.closest('[data-map-tour]')?.dataset.mapTour;
    if(place===getCurrent()){close();return;}
    if(place||tour){
      leaving=true;
      close();
      if(place)selectPlace(place);
      else selectTour(tour);
    }
  });
  search.addEventListener('input',update);
  window.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey||event.repeat||event.key.toLowerCase()!=='m')return;
    if(event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement||event.target.isContentEditable)return;
    event.preventDefault();
    if(dialog.open)close();else open();
  });
}
