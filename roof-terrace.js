// Photo-constrained roof landscape for the two curved No.1 buildings.
// The roof falls along the arc from the inner No.2 end to the outer No.5/6 end.
// Low elevation, flight count, planting width and parapets are visual parameters,
// not measured dimensions. This module does not invent a separate ground entry.
const GROUND=1.1, SLAB=.32, WALL=.42;
const sum=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(a,t)=>[a[0]*t,a[1]*t],mix=(a,b,t)=>sum(a,mul(sub(b,a),t));
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const area=p=>p.reduce((v,a,i)=>v+cross(a,p[(i+1)%p.length]),0)/2;
const length=a=>Math.hypot(...a),unit=a=>mul(a,1/length(a));
const lift=(plane,y)=>[plane[0],plane[1],plane[2]+y];
const at=(plane,p)=>plane[0]*p[0]+plane[1]*p[1]+plane[2];
// Public aerial panorama, scene 21022617, h=85/v=35/fov=70; checked 2026-11-16.
// These are photo-proportioned parameters in scene units, not a measured plan.
// The first three bed groups are legible; the two distant counts are estimates.
// No northern detail is automatically copied to the southern roof.
export const SOUTH_ROOF_REFERENCE={
 source:'https://www.720yun.com/vr/297j57sOen9',image:'assets/campus-vr-2026-12-17/teaching-south.jpg',
 captureDate:null,checkedDate:'2026-12-17',bedGroups:[4,6,6,6,4],
 geometry:'South-specific group spacing and counts estimated from the oblique and north-up roof views.'
};
export const NORTH_ROOF_REFERENCE={
 source:'https://www.720yun.com/vr/4b0j5gymuw7',
 image:'assets/vr720/north1-roof.jpg',scene:21022617,yaw:85,pitch:35,fov:70,
 captureDate:null,checkedDate:'2026-11-16',
 observed:'Separate transverse rectangular planting beds in groups, broad gaps and a parallel outer edge strip',
 bedGroups:[4,6,6,7,4],bedCountEvidence:['image-read','image-read','image-read','estimate','estimate'],
 geometry:'photo-proportioned; position, width, height and distant bed counts unmeasured',
 terminalFrame:'visible beyond the low end; footprint and column bases unresolved; not reconstructed here'
};
function inset(p,d){return p.map((v,i)=>{
 const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],u=unit(sub(v,a)),w=unit(sub(b,v));
 const q=sum(v,[-u[1]*d,u[0]*d]),r=sum(v,[-w[1]*d,w[0]*d]),den=cross(u,w);
 return Math.abs(den)<1e-10?mix(q,r,.5):sum(q,mul(u,cross(sub(r,q),w)/den));
})}
function ccw(p){return area(p)>0?p:[...p].reverse()}

export function roofPlaneFor(b){
 if(!b.path||b.key!=='1')return [0,0,GROUND+b.h];
 // Satellite registration changes only the visible horizontal ribbon. Resetting
 // low height at its shorter end would steepen the entire roof and silently
 // remove previously modelled gallery floors. Keep the explicitly recorded
 // photo-proportioned reference plane; the new cut-end height is unmeasured.
 if(b.roofHeightReference){
  const plane=b.roofHeightReference.plane;
  if(!Array.isArray(plane)||plane.length!==3||!plane.every(Number.isFinite))throw Error('Invalid retained roof height reference: '+b.id);
  return [...plane];
 }
 const zs=b.footprint.map(p=>p[1]),lowZ=Math.min(...zs),highZ=Math.max(...zs);
 const inner=b.side==='south'?lowZ:highZ,outer=b.side==='south'?highZ:lowZ;
 const high=GROUND+b.h,low=GROUND+4.5;
 const gradient=(high-low)/(inner-outer);
 return [0,gradient,high-gradient*inner];
}

export function buildRoofTerrace(b,emit){
 if(!b.path||b.key!=='1')throw Error('Roof terrace requires a curved No.1 building');
 const northReference=b.id==='north-1';
 const p=ccw(b.footprint),roof=roofPlaneFor(b),top=lift(roof,SLAB);
 emit(p,roof,top,'slab','sloping-roof-slab');

 // Continuous parapets use mitered inner edges, so adjacent strips touch rather
 // than overlap at bends. The walking strip is inset beyond these wall faces.
 const wallInside=inset(p,WALL),clear=inset(p,WALL+.08);
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length;
  emit(ccw([p[i],p[j],wallInside[j],wallInside[i]]),top,lift(top,.95),'brick','roof-parapet');
  emit(ccw([p[i],p[j],wallInside[j],wallInside[i]]),lift(top,.95),lift(top,1.05),'slab','roof-parapet-cap');
 }

 // The original ribbon has one outside/inside vertex at each centreline knot.
 // Pair vertices before insetting, then retain those exact corresponding clear
 // vertices. Min-X is the lake-facing OUTER side for both mirrored buildings.
 const pairs=b.path.map(([x,z])=>{
  const c=[(x-.5)*1000,(z-.5)*2010];
  const ids=p.map((q,i)=>({i,d:length(sub(q,c))})).sort((a,b)=>a.d-b.d).slice(0,2).map(q=>q.i);
  ids.sort((i,j)=>p[i][0]-p[j][0]);return {outer:clear[ids[0]],inner:clear[ids[1]]};
 });
 const stations=[0];
 for(let i=1;i<pairs.length;i++){
  const a=mix(pairs[i-1].outer,pairs[i-1].inner,.5),c=mix(pairs[i].outer,pairs[i].inner,.5);
  stations.push(stations.at(-1)+length(sub(c,a)));
 }
 const distance=stations.at(-1);
 const section=s=>{
  let i=stations.findIndex((_,i)=>i<stations.length-1&&s<=stations[i+1]+1e-8);
  if(i<0)i=stations.length-2;
  const t=Math.max(0,Math.min(1,(s-stations[i])/(stations[i+1]-stations[i])));
  return {outer:mix(pairs[i].outer,pairs[i+1].outer,t),inner:mix(pairs[i].inner,pairs[i+1].inner,t)};
 };
 function stripPieces(start,end,u,v){
  const cuts=[start,...stations.filter(s=>s>start+1e-7&&s<end-1e-7),end];
  const pieces=[];
  for(let i=1;i<cuts.length;i++){
   const a=section(cuts[i-1]),c=section(cuts[i]);
   pieces.push(ccw([mix(a.outer,a.inner,u),mix(c.outer,c.inner,u),mix(c.outer,c.inner,v),mix(a.outer,a.inner,v)]));
  }
  return pieces;
 }

 // A series of broad landings and four-tread flights, following the photographic
 // roof promenade. They form disjoint polygons, also where a flight crosses a
 // curve knot. A common small lift keeps every flat tread above the sloped slab
 // without introducing random extra steps at joins.
 const flights=Math.max(1,Math.ceil(distance/9.5)),cells=[];
 // The aerial shows a narrow strip between parallel edges on the lake side.
 // Keep its inner curb outside the walking cells, rather than intersecting it
 // with the pre-existing stairs. This is not a verified drain or handrail.
 const walkStart=northReference?.16:0,walkEnd=.46;
 if(northReference)for(const poly of stripPieces(0,distance,.105,.13)){
  emit(poly,top,lift(top,.50),'slab','roof-outer-edge-strip');
 }
 for(let f=0;f<flights;f++){
  const start=distance*f/flights,end=distance*(f+1)/flights;
  const landingEnd=start+(end-start)*.62;
  const h0=at(top,mix(section(start).outer,section(start).inner,(walkStart+walkEnd)/2));
  const h1=at(top,mix(section(end).outer,section(end).inner,(walkStart+walkEnd)/2));
  cells.push({start,end:landingEnd,height:h0,role:'roof-stair-landing'});
  for(let k=0;k<4;k++)cells.push({start:landingEnd+(end-landingEnd)*k/4,end:landingEnd+(end-landingEnd)*(k+1)/4,height:h0-(h0-h1)*(k+1)/4,role:'roof-stair-tread'});
 }
 let liftAmount=.06;
 for(const cell of cells){
  cell.polygons=stripPieces(cell.start,cell.end,walkStart,walkEnd);
  for(const poly of cell.polygons)for(const q of poly)liftAmount=Math.max(liftAmount,at(top,q)-cell.height+.06);
 }
 for(const cell of cells)for(const poly of cell.polygons)emit(poly,top,[0,0,cell.height+liftAmount],'slab',cell.role);
 // The Sina roof photographs show pale raised planter edges with clipped green
 // planting above them. Segment gaps and these dimensions remain visual
 // estimates. Each border is a disjoint ring; the planting occupies its inset,
 // so neither the border nor greenery intersects the path or the parapets.
 const beds=[];
 for(let i=1;i<stations.length;i++){
  {
   // Broad cross-roof gaps separate the five visible groups. Their position
   // follows the existing map ribbon stations and remains a visual estimate.
   const start=stations[i-1]+3,end=stations[i]-3,count=(northReference?NORTH_ROOF_REFERENCE:SOUTH_ROOF_REFERENCE).bedGroups[i-1];
   const slot=(end-start)/count,bedLength=Math.min(3.4,slot*.54);
   for(let j=0;j<count;j++){
    const center=start+(j+.5)*slot;
    beds.push({start:center-bedLength/2,end:center+bedLength/2,u:.53,v:.94,border:.22,height:.18,green:.34});
   }
  }
 }
 for(const bed of beds){
  if(bed.end<=bed.start)continue;
  for(const poly of stripPieces(bed.start,bed.end,bed.u,bed.v)){
   const soil=inset(poly,bed.border);
   for(let j=0;j<poly.length;j++){
    const k=(j+1)%poly.length;
    emit(ccw([poly[j],poly[k],soil[k],soil[j]]),top,lift(top,bed.height),'slab','roof-planter-wall');
   }
   emit(soil,top,lift(top,bed.green),'green','roof-planting');
  }
 }
}
