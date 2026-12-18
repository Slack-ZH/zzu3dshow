import {GROUND,SLAB,WALL} from './teaching-geometry.js';

// Source-limited exterior detail. These are scene-unit proportions, not a
// survey, and the dark arrays are deliberately not assigned an equipment use.
export const middleRoofEvidence={
 buildingId:'middle-north',
 source:'https://www.720yun.com/vr/4b0j5gymuw7',
 scene:'21022617',
 views:['assets/vr720/middle-north-roof.jpg'],
 view:{yaw:165,pitch:45,fov:70},captureDate:null,
 corroboration:'assets/teaching-photo18-middle-crop.jpg',
 observed:'three parallel dark inclined arrays; one distinct brick rooftop projection on the main-building side of the eastern roof half',
 dimensions:'photo-proportioned scene units; no measured dimensions',
 limitations:'array extents, tilt and support spacing are approximate; no equipment identity, internal layout, east-end wall extension or south-annex copy'
};

const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];

// Independently read on college-core.jpg and esri-teaching.jpg. The southern
// roof has three west-biased rows of decreasing length towards the main wing.
export function buildSouthAnnexArrays(b,emit){
 if(b.id!=='middle-south')return;
 const xs=b.footprint.map(p=>p[0]),zs=b.footprint.map(p=>p[1]);
 const west=Math.min(...xs),north=Math.min(...zs),w=Math.max(...xs)-west,d=Math.max(...zs)-north;
 const y=GROUND+b.floors*b.floorHeight+SLAB;
 for(const [u,v,t] of [[.15,.42,.19],[.11,.47,.425],[.095,.475,.66]]){
  const a=west+u*w,c=west+v*w,z=north+d*t,end=z+.118*d;
  const slope=-.82/(end-z),base=[0,slope,y+.34-slope*end];
  emit(rect(a,c,z,end),base,[0,slope,base[2]+.12],'steel','south-annex-roof-strip');
  for(const f of [.18,.82]){
   const x=a+f*(c-a);
   emit(rect(x-.09,x+.09,z+.12,end-.12),[0,0,y],base,'steel','south-annex-strip-support');
  }
 }
}

/** Emit closed cells into the caller's existing roof group. Only the north
 * annex is supported by these selected views. No separate visible floor or
 * detached scene group is created here, so floor isolation retains control.
 */
export function buildMiddleRoofDetails(b,emitCell){
 if(b.id!==middleRoofEvidence.buildingId)return null;
 const xs=b.footprint.map(p=>p[0]),zs=b.footprint.map(p=>p[1]);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 const width=x1-x0,depth=z1-z0,roofY=GROUND+b.floors*b.floorHeight+SLAB;
 const x=t=>x0+t*width,z=t=>z0+t*depth;
 if(width<=2*(WALL+.8)||depth<=2*(WALL+.8))throw Error('Middle north roof is too small for the observed details');
 const add=(p,base,height,material,role)=>emitCell(p,[0,0,base],[0,0,base+height],material,role);

 // Three visible strips, running along the long E/W roof axis. Endpoints and
 // inclination remain visual estimates; no individual module count is inferred.
 const arrays=[{from:.13,to:.72,north:.17,south:.28},
  {from:.20,to:.65,north:.40,south:.51},
  {from:.20,to:.70,north:.64,south:.75}];
 for(const row of arrays){
  const xa=x(row.from),xb=x(row.to),za=z(row.north),zb=z(row.south);
  const low=.40,rise=.86,slope=-rise/(zb-za);
  const underside=[0,slope,roofY+low-slope*zb],top=[0,slope,underside[2]+.12];
  emitCell(rect(xa,xb,za,zb),underside,top,'steel','middle-roof-dark-array');
  // Two simplified support webs terminate exactly at the panel underside.
  // Their count is a modelling simplification, not a photographed part count.
  for(const u of [.18,.82]){
   const center=xa+(xb-xa)*u;
   emitCell(rect(center-.10,center+.10,za+.15,zb-.15),[0,0,roofY],underside,'steel','middle-roof-array-support');
  }
 }

 // The distinct small projection is retained as an exterior volume with a
 // recessed dark top and pale coping. Do not add an invented door or interior.
 const pa=x(.77),pb=x(.89),pc=z(.65),pd=z(.87),height=1.65,rim=.24;
 add(rect(pa,pb,pc,pd),roofY,height,'brick','middle-roof-brick-projection');
 add(rect(pa+rim,pb-rim,pc+rim,pd-rim),roofY+height,.12,'steel','middle-roof-projection-top');
 const borders=[rect(pa,pb,pc,pc+rim),rect(pa,pb,pd-rim,pd),
  rect(pa,pa+rim,pc+rim,pd-rim),rect(pb-rim,pb,pc+rim,pd-rim)];
 for(const border of borders){
  add(border,roofY+height,.28,'brick','middle-roof-projection-rim');
  add(border,roofY+height+.28,.12,'slab','middle-roof-projection-coping');
 }
 return middleRoofEvidence;
}
