import * as T from 'three';
import { stationNames } from './rail-stations.js';

export const coachSpacing = 13.7;
const cp = [
  [23,0,-148],[21,0,-132],[21,0,-106],[21,0,-84],[21,0,-57],[21,0,-29],[21,0,-5],
  [21,0,24],[21,0,44],[19,.7,58],[8,3.35,72],[-12,4.71,88],[-17.2,4.81,108],
  [-17.2,4.77,130],[-8,4.03,150],[15,2.2,165],[45,0,176],[70,0,177],[94,0,171],
  [124,0,148],[143,0,118],[149,0,91],[149,0,62],[149,0,33],[149,0,3],[149,0,-24],
  [149,0,-50],[141,0,-79],[128,0,-106],[108,0,-128],[83,0,-141],[54,0,-148],
];
const locations = [
  ['bagbazar','BBR',21,-124],
  ['bbd','BBDB',21,-81],
  ['eden','EDG',21,-51],
  ['prinsep','PPGT',21,-22],
  ['majerhat','MJT',70,177],
  ['parkcircus','PQS',149,65],
  ['bidhannagar','BNXR',149,-27],
  ['dumdum','DDJ',120,-117],
];

export function makeRailRoute() {
  const curve = new T.CatmullRomCurve3(cp.map(point=>new T.Vector3(...point)),true,'centripetal');
  curve.arcLengthDivisions=1500;
  curve.updateArcLengths();
  const length=curve.getLength();
  const search=new T.Vector3();
  function nearestDistance(x,z) {
    let best=Infinity, selected=0;
    for(let i=0;i<=1200;i++){
      const u=i/1200;
      curve.getPointAt(u,search);
      const score=(search.x-x)**2+(search.z-z)**2;
      if(score<best){best=score;selected=u;}
    }
    return selected*length;
  }

  const stops=locations.map(([id,code,x,z])=>{
    const middle=nearestDistance(x,z);
    const point=curve.getPointAt(middle/length);
    const heading=curve.getTangentAt(middle/length);
    const left=new T.Vector3(heading.z,0,-heading.x).normalize();
    const platform = point.clone().addScaledVector(left,4.85);
    const walk = platform.clone().addScaledVector(heading,-5);
    return {
      id,code,name:stationNames[id],distance:(middle+coachSpacing)%length,
      point,heading,platform,rotation:Math.atan2(heading.x,heading.z),
      view:{
        eye:[walk.x+left.x*1.1,point.y+2.65,walk.z+left.z*1.1],
        target:[point.x+heading.x*11,point.y+2.1,point.z+heading.z*11],
        walk:[walk.x,point.y+2.34,walk.z,heading.x-left.x*.34,heading.z-left.z*.34],
      },
    };
  });
  const crossing={start:nearestDistance(-6,86),end:nearestDistance(-12,144)};
  return {curve,length,stops,crossing};
}
