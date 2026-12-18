import {GROUND, SLAB, WALL, insetPolygon, lerp} from '../teaching-geometry.js';
import {clipPolygon, planeAt} from '../vertical-cell.js';

const mid = ([a,b]) => lerp(a,b,.5);
const dist = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
const mixSection = (a,b,t) => a.map((v,i)=>lerp(v,b[i],t));

// Each section runs from the exterior toward the courtyard. Paired vertices
// come from the very same mitered ribbon as the building's walls and slab.
function crossSections(b, outline) {
  if (b.path) return b.path.map(([x,z]) => {
    const centre=[(x-.5)*1000,(z-.5)*2010];
    const nearest=b.footprint.map((p,i)=>({i,d:dist(p,centre)})).sort((a,c)=>a.d-c.d).slice(0,2);
    return nearest.map(v=>outline[v.i]).sort((a,c)=>a[0]-c[0]);
  });
  // These north/south straight wings have rectangular floorplates.
  const [a,c,d,e]=outline;
  if (dist(a,c)>=dist(a,e)) return b.side==='north' ? [[a,e],[c,d]] : [[e,a],[d,c]];
  return b.side==='north' ? [[e,d],[a,c]] : [[a,c],[e,d]];
}

function availableRibbon(sections, roof, minimumHeight) {
  if (!roof) return sections;
  const result=[];
  // A whole cross-section must clear the height threshold. Intersect each
  // interpolated edge with the actual affine height plane.
  for (let i=1;i<sections.length;i++) {
    const a=sections[i-1],b=sections[i];
    let start=0,end=1;
    for (let side=0;side<2;side++) {
      const h0=planeAt(roof,a[side])-minimumHeight,h1=planeAt(roof,b[side])-minimumHeight;
      if (h0<0 && h1<0) {end=-1;break;}
      if (h0<0) start=Math.max(start,h0/(h0-h1));
      if (h1<0) end=Math.min(end,h0/(h0-h1));
    }
    if (end<=start) continue;
    if (!result.length) result.push(mixSection(a,b,start));
    result.push(mixSection(a,b,end));
  }
  return result;
}

function subRibbon(sections, stations, from, to) {
  function at(s) {
    const found=stations.findIndex((v,i)=>i>0 && s<=v);
    const i=found===-1?stations.length-1:found;
    return mixSection(sections[i-1],sections[i],(s-stations[i-1])/(stations[i]-stations[i-1]));
  }
  return [at(from),...sections.filter((_,i)=>stations[i]>from&&stations[i]<to),at(to)];
}

function band(sections,low,high) {
  return sections.map(([a,b])=>[lerp(a,b,low),lerp(a,b,high)]);
}

const bandPolygon = sections => [...sections.map(s=>s[0]),...sections.map(s=>s[1]).reverse()];

function makeBay(slice,center,divider,ceiling,roof) {
  const polygon=bandPolygon(slice);
  const a=mid(slice[0]),b=mid(slice.at(-1)),span=dist(a,b);
  return {polygon,center,length:span,width:dist(...slice[0]),
    direction:[(b[0]-a[0])/span,(b[1]-a[1])/span],divider,
    ceiling:Math.min(ceiling,...polygon.map(p=>roof?planeAt(roof,p):ceiling))};
}

function edgeProjection(footprint,p) {
  let closest;
  for (let edge=0;edge<footprint.length;edge++) {
    const a=footprint[edge],b=footprint[(edge+1)%footprint.length],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
    const point=lerp(a,b,t),d=dist(point,p);
    if (!closest || d<closest.d) closest={point,t,edge,d};
  }
  return closest;
}

// The user identified a thoroughfare and two toilets among the classrooms.
// Side, station and widths are illustrative until a ground-floor plan is available.
const groundFloorReference={roomsBeforePassage:4,passageSegment:1,segmentFraction:.85,corridorWidth:2.55,
  passageWidth:3.1,restroomLength:4.5,doorWidth:1.35};

function groundFloorCirculation(building,sections,stations,count,ceiling) {
  const ref=groundFloorReference,length=stations.at(-1),width=dist(...sections[0]);
  const limit=1-ref.corridorWidth/width,halfPass=ref.passageWidth/2;
  // This segment is mirrored in both building outlines. The remote ends
  // have different lengths, so station the entrance on the shared segment.
  const segment=ref.passageSegment;
  const center=stations[segment]+(stations[segment+1]-stations[segment])*ref.segmentFraction;
  const crossStart=center-halfPass,crossEnd=center+halfPass;
  const leftEnd=crossStart-ref.restroomLength,rightStart=crossEnd+ref.restroomLength;
  const slice=(from,to,low=0,high=limit)=>band(subRibbon(sections,stations,from,to),low,high);
  const at=(station,u)=>lerp(...subRibbon(sections,stations,station,station)[0],u);
  const bays=[],roomWalls=[],restroomWalls=[];
  const edges=path=>path.slice(1).map((p,i)=>[path[i],p]);
  const leftCount=Math.min(Math.ceil(count/2),ref.roomsBeforePassage);
  for (const [start,end,n] of [[0,leftEnd,leftCount],[rightStart,length,count-leftCount]]) {
    for (let i=0;i<n;i++) {
      const from=start+(end-start)*i/n,to=start+(end-start)*(i+1)/n;
      const strips=slice(from,to);
      const bay=makeBay(strips,at((from+to)/2,limit*.5),i+1<n?strips.at(-1):null,ceiling,building.roofPlane);
      const doorCenter=from+(to-from)*.42,halfDoor=Math.min(ref.doorWidth/2,(to-from)*.15);
      const passageSide=(a,b)=>slice(a,b).map(s=>s[1]);
      roomWalls.push(...edges(passageSide(from,doorCenter-halfDoor)),...edges(passageSide(doorCenter+halfDoor,to)));
      bay.door=[at(doorCenter-halfDoor,limit),at(doorCenter+halfDoor,limit)];
      bays.push(bay);
    }
  }
  const restrooms=[];
  for(const [id,from,to,facesEnd] of [['men',leftEnd,crossStart,true],['women',crossEnd,rightStart,false]]) {
    const strips=slice(from,to);
    const facing=facesEnd?strips.at(-1):strips[0],far=facesEnd?strips[0]:strips.at(-1);
    const halfDoor=ref.doorWidth/2/dist(...facing);
    const door=[lerp(...facing,.5-halfDoor),lerp(...facing,.5+halfDoor)];
    restroomWalls.push(far,[facing[0],door[0]],[door[1],facing[1]],...edges(strips.map(s=>s[1])));
    restrooms.push({id,polygon:bandPolygon(strips),center:at((from+to)/2,limit*.5),door});
  }
  const passage=slice(crossStart,crossEnd),full=slice(crossStart,crossEnd,0,1);
  const openings=[],thresholds=[];
  for(const [side,i] of [['outside',0],['courtyard',1]]) {
    const p=full[0][i],q=full.at(-1)[i];
    const a=edgeProjection(building.footprint,p),b=edgeProjection(building.footprint,q);
    if(a.edge!==b.edge)throw Error('Ground-floor entrance spans a facade corner: '+building.id);
    const [lo,hi]=a.t<b.t?[a,b]:[b,a];
    openings.push({side,edge:lo.edge,t0:lo.t,t1:hi.t,a:lo.point,b:hi.point});
    thresholds.push({side,polygon:[p,q,b.point,a.point]});
  }
  return {bays,circulation:{corridor:{polygon:bandPolygon(band(sections,limit,1))},
    crossPassage:{polygon:bandPolygon(passage)},restrooms,roomWalls,restroomWalls,openings,thresholds}};
}

export function floorRoomLayout(building, level, count=0) {
  const footprint=building.floorFootprints?.[level]??building.footprint;
  const slabTop=GROUND+(level-1)*building.floorHeight+SLAB;
  const ceiling=slabTop+building.floorHeight-SLAB;
  const roof=building.roofPlane;
  const outline=roof?clipPolygon(footprint,[roof[0],roof[1],roof[2]-slabTop]):footprint;
  const sections=availableRibbon(crossSections(building,insetPolygon(footprint,WALL+.15)),roof,slabTop+2.3);
  const bays=[];
  if (sections.length>=2) {
    const stations=[0];
    for (let i=1;i<sections.length;i++) stations.push(stations.at(-1)+dist(mid(sections[i-1]),mid(sections[i])));
    if (level===1 && (building.id==='south-1' || building.id==='north-1'))
      return {outline,slabTop,ceiling,...groundFloorCirculation(building,sections,stations,count,ceiling)};
    if (!count)return {outline,slabTop,ceiling,bays};
    const length=stations.at(-1),width=dist(...sections[0]);
    const lanes=building.path?1:Math.min(count,Math.max(1,Math.round(Math.sqrt(count*width/length))));
    for (let lane=0;lane<lanes;lane++) {
      const n=Math.floor(count/lanes)+(lane<count%lanes?1:0);
      for (let i=0;i<n;i++) {
        const slice=subRibbon(sections,stations,length*i/n,length*(i+1)/n)
          .map(([a,b])=>[lerp(a,b,lane/lanes),lerp(a,b,(lane+1)/lanes)]);
        const centreSection=subRibbon(sections,stations,length*(i+.5)/n,length*(i+.5)/n)[0];
        const center=lerp(...centreSection,(lane+.5)/lanes);
        bays.push(makeBay(slice,center,i<n-1?slice.at(-1):null,ceiling,roof));
      }
    }
  }
  return {outline,slabTop,ceiling,bays};
}

// Test the entire footprint of a local oriented rectangle, including inward
// corners on the concave side of an arc. The chosen centre is inside the bay.
export function furnitureFit(bay,size) {
  const [dx,dz]=bay.direction, [cx,cz]=bay.center;
  const polygon=bay.polygon.map(([x,z])=>[(x-cx)*dx+(z-cz)*dz,-(x-cx)*dz+(z-cz)*dx]);
  const sx=Math.min(bay.length*.93/size.x,bay.width*1.45/size.z);
  const sz=Math.min(bay.width*.93/size.z,bay.length*1.45/size.x);
  const halfX=sx*size.x*.5,halfZ=sz*size.z*.5;
  // Find first intersection of each boundary edge with the smallest centred
  // rectangle scaled by t. In L-infinity norm the closest point is either an
  // endpoint or a crossing of one of the two diagonals.
  let fit=1;
  for (let i=0;i<polygon.length;i++) {
    const a=polygon[i].map((c,j)=>c/(j?halfZ:halfX));
    const b=polygon[(i+1)%polygon.length].map((c,j)=>c/(j?halfZ:halfX));
    const u=b[0]-a[0],v=b[1]-a[1];
    const candidates=[0,1];
    for (const sign of [-1,1]) if (Math.abs(u-sign*v)>1e-9)
      candidates.push((sign*a[1]-a[0])/(u-sign*v));
    for(const t of candidates)if(t>=0&&t<=1) fit=Math.min(fit,Math.max(Math.abs(a[0]+u*t),Math.abs(a[1]+v*t)));
  }
  return [sx*fit*.96,sz*fit*.96];
}
