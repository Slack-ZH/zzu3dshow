import {teachingBuildings,FLOOR_HEIGHT,MIDDLE_X_SCALE,MIDDLE_X_OFFSET,middleX} from './teaching-layout.js';
import {roofPlaneFor} from './roof-terrace.js';

export const GROUND=1.1, SLAB=.32, WALL=.42;
export const signedArea=p=>p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+v[0]*q[1]-q[0]*v[1]},0)/2;
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const mul=(a,t)=>[a[0]*t,a[1]*t];
export const lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
const unit=a=>mul(a,1/Math.hypot(...a));
const pos=([x,z])=>[(x-.5)*1000,(z-.5)*2010];
function intersection(a,u,b,v){const den=cross(u,v);return Math.abs(den)<1e-9?lerp(a,b,.5):add(a,mul(u,cross(sub(b,a),v)/den))}
export function insetPolygon(p,d){
 return p.map((v,i)=>{const a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],u=unit(sub(v,a)),w=unit(sub(b,v));return intersection(add(v,[-u[1]*d,u[0]*d]),u,add(v,[-w[1]*d,w[0]*d]),w)});
}
function footprint(b){
 if(!b.path){const [x,z]=pos([b.x,b.z]),w=b.w*500,d=b.d*1005;return [[x-w,z-d],[x+w,z-d],[x+w,z+d],[x-w,z+d]]}
 const p=b.path.map(pos),edge=sign=>p.map((v,i)=>{
  const u=unit(sub(p[Math.min(i+1,p.length-1)],p[Math.max(0,i-1)]));
  if(i===0||i===p.length-1)return add(v,[-u[1]*b.width/2*sign,u[0]*b.width/2*sign]);
  const prev=unit(sub(v,p[i-1])),next=unit(sub(p[i+1],v));
  return intersection(add(v,[-prev[1]*b.width/2*sign,prev[0]*b.width/2*sign]),prev,add(v,[-next[1]*b.width/2*sign,next[0]*b.width/2*sign]),next);
 });
 const out=[...edge(1),...edge(-1).reverse()];return signedArea(out)>0?out:out.reverse();
}
// Sample the ACTUAL outer boundary, retaining any vertices in the contact span.
// A curved facade may have several contact edges; none is replaced by its AABB.
function boundary(p,axis,side,lo,hi){
 const transverse=1-axis,stops=[lo,hi,...p.map(v=>v[transverse]).filter(t=>t>lo+1e-7&&t<hi-1e-7)].sort((a,b)=>a-b),parts=[];
 for(let j=1;j<stops.length;j++){
  const l=stops[j-1],h=stops[j];if(h-l<1e-8)continue;
  const mid=(l+h)/2,hits=[];
  for(let e=0;e<p.length;e++){
   const a=p[e],b=p[(e+1)%p.length],delta=b[transverse]-a[transverse];if(Math.abs(delta)<1e-9)continue;
   const t=(mid-a[transverse])/delta;if(t<0||t>1)continue;
   hits.push({e,a,b,delta,value:lerp(a,b,t)[axis]});
  }
  if(!hits.length)throw Error('Connector misses facade');
  hits.sort((a,b)=>a.value-b.value);const hit=side==='min'?hits[0]:hits.at(-1);
  const t0=(l-hit.a[transverse])/hit.delta,t1=(h-hit.a[transverse])/hit.delta;
  // A notch on the opposite wall introduces a sampling stop, but must not
  // split a single straight doorway into narrow, independently framed gaps.
  const last=parts.at(-1);
  if(last&&last.edge===hit.e){
   last.t0=Math.min(last.t0,t0,t1);last.t1=Math.max(last.t1,t0,t1);last.b=lerp(hit.a,hit.b,t1);
  }else parts.push({edge:hit.e,t0:Math.min(t0,t1),t1:Math.max(t0,t1),a:lerp(hit.a,hit.b,t0),b:lerp(hit.a,hit.b,t1)});
 }
 return parts;
}
export function createTeachingPlan(){
 const buildings=teachingBuildings.map(b=>({...b,footprint:footprint(b),portals:[]})),lookup=new Map(buildings.map(b=>[b.id,b])),connectors=[],features=[];
 // Envelope only. In the south the four pointed shapes are local returns
 // beyond an open low platform, not the wall of a full-height building.
 for(const side of ['north','south']){
  const b=lookup.get(side+'-6'),[nw,ne,se,sw]=b.footprint,sign=side==='north'?1:-1;
  const bays=['2e','3e','4','5'].map(k=>pos([0,lookup.get(side+'-'+k).z])[1]).sort((a,b)=>a-b);
  const leaf=[[0,-2.3],[1.9,-3.5],[4.1,-4.05],[6.3,-4.12],[5.85,-1.63],[4.53,.64],[2.45,2.3],[0,3.1]];
  const returns=bays.flatMap(z=>(sign===1?leaf:[...leaf].reverse()).map(([x,d])=>[ne[0]+x,z+sign*d]));
  b.footprint=[nw,ne,...returns,se,sw];
  b.eastBays=bays;
  if(side==='south'){
   const west=nw[0],edge=west+5.1,stepCount=26;
   const nodes=['2e','3e','4','5'].map((wing,i)=>{
    const z=bays[i],floors=lookup.get('south-'+wing).floors;
    return {wing,z,floors,leaf:returns.slice(8*i,8*i+8),spiral:i<3,
      cx:west+8.15,cz:z-.29,inner:.56,outer:2.38,halfAngle:.59,stepCount};
   });
   b.eastPlatform={west,edge,deckLevel:2,nodes,
    evidence:{reference:'assets/campus-vr-2026-12-17/teaching-south.jpg',overhead:'assets/road-alignment/esri-teaching.jpg',
     confirmed:'Shared low platform linking the spiral stairs at south 2, 3 and 4 (on-site user correction).',
     provisional:'Deck and landing levels, proportions, railing, handedness, riser count and screen openings. No stair type assigned at No.5.'}};
  }
 }
 // Both photographed entrances are recessed. The west wings are lower than
 // the eastern courtyard wings; an eight-storey rectangle filled both voids.
 // All coordinates remain photo-proportioned scene units, not a measured plan.
 const middle=lookup.get('middle-main'),cz=(middle.z-.5)*2010;
 const template={west:-40.5,east:62.5,crossWest:-9,crossEast:7,north:cz-middle.d*1005,south:cz+middle.d*1005,gapNorth:cz-9,gapSouth:cz+9};
 const mx={...template,west:middleX(template.west),east:middleX(template.east),crossWest:middleX(template.crossWest),crossEast:middleX(template.crossEast),template,xTransform:{scale:MIDDLE_X_SCALE,offset:MIDDLE_X_OFFSET}};
 const {west:w,east:e,crossWest:cw,crossEast:ce,north:n,south:s,gapNorth:gn,gapSouth:gs}=mx;
 middle.footprint=[[w,n],[e,n],[e,gn],[ce,gn],[ce,gs],[e,gs],[e,s],[w,s],[w,gs],[cw,gs],[cw,gn],[w,gn]];
 // The photographed west window bay bows out from the upper wall. Keep the
 // bay within the lower envelope while setting the upper flanking wall back.
 const flank=cw+2*MIDDLE_X_SCALE,arc=Array.from({length:13},(_,i)=>[flank-2*MIDDLE_X_SCALE*Math.sin(Math.PI*i/12),cz+6*Math.cos(Math.PI*i/12)]);
 const upper=[[flank,n],[e,n],[e,gn],[ce,gn],[ce,gs],[e,gs],[e,s],[flank,s],...arc];
 const curvedFourth=[[w,n],[e,n],[e,gn],[ce,gn],[ce,gs],[e,gs],[e,s],[w,s],[w,gs],[flank,gs],...arc,[flank,gn],[w,gn]];
 middle.curvedWestProfile=arc;
 middle.floorFootprints=Object.fromEntries(Array.from({length:8},(_,i)=>[i+1,i<3?middle.footprint:i===3?curvedFourth:upper]));
 middle.roofSections=[{footprint:[[w,n],[flank,n],[flank,gn],[w,gn]],floors:4,omitEdges:[1]},{footprint:[[w,gs],[flank,gs],[flank,s],[w,s]],floors:4,omitEdges:[1]},{footprint:upper,floors:8,omitEdges:[]}];
 middle.reconstruction={source:'https://www.zzu.edu.cn/dxwh/zdyx/xyfj.htm',eastSource:'https://www.sohu.com/a/497436903_602962',westWingFloors:'photo-estimate-4',dimensions:'photo-estimate',westLandingLevel:'unverified'};
 for(const b of buildings)if(b.path)b.roofPlane=roofPlaneFor(b);
 function link(id,from,to,axis,center,width=3.6,options={}){
  const a=lookup.get(from),b=lookup.get(to),lo=center-width/2,hi=center+width/2;
  const aa=boundary(a.footprint,axis,'max',lo,hi),bb=boundary(b.footprint,axis,'min',lo,hi);
  // Monotone boundary chains form a closed corridor terminating on both facades.
  const chain=s=>[s[0].a,...s.map(k=>k.b)],raw=[...chain(aa),...chain(bb).reverse()];
  const footprint=signedArea(raw)>0?raw:raw.reverse();
  let highest=id.startsWith('middle-')?4:Math.min(a.floors,b.floors);
  // Recompute a curved-building contact after lowering its roof. A gallery
  // cannot remain in the air above the new roof envelope.
  for(const [building,section] of [[a,aa],[b,bb]])if(building.roofPlane){
   const [x,z,c]=building.roofPlane,minHeight=Math.min(...section.flatMap(s=>[s.a,s.b]).map(p=>x*p[0]+z*p[1]+c));
   highest=Math.min(highest,Math.max(1,Math.floor((minHeight-GROUND-SLAB)/FLOOR_HEIGHT)));
  }
  const floors=options.floors??(highest===1?[1]:Array.from({length:highest-1},(_,i)=>i+2));
  const contacts=[...aa.map(p=>({...p,buildingId:from})),...bb.map(p=>({...p,buildingId:to}))];
  const c={id,from,to,footprint,contacts,floors,floorHeight:FLOOR_HEIGHT,source:options.source??'official-map-and-engineering-photo',levelEvidence:options.mode==='skybridge'?'campus-student-media-floor4':'photo-estimate',...options};
  for(const contact of contacts)lookup.get(contact.buildingId).portals.push({...contact,connectorId:id,floors});
  // Gallery side edges are the two longitudinal edges, never the facade contacts.
  c.sideEdges=footprint.map((p,i)=>({p,q:footprint[(i+1)%footprint.length],i})).filter(e=>Math.abs(e.p[1-axis]-e.q[1-axis])<1e-6).map(e=>e.i);
  if(c.sideEdges.length!==2)throw Error('Gallery side topology: '+id);
  connectors.push(c);
 }
 for(const side of ['north','south']){
  for(const key of ['2w','3w','4','5'])link(`${side}-outer-${key}`,`${side}-1`,`${side}-${key}`,0,pos([0,lookup.get(`${side}-${key}`).z])[1]);
  for(const key of ['2e','3e','4','5'])link(`${side}-east-${key}`,`${side}-${key}`,`${side}-6`,0,pos([0,lookup.get(`${side}-${key}`).z])[1]);
  for(const [u,v,x] of [['4','3w',.5365],['3w','2w',.5365],['4','3e',.568],['3e','2e',.568]]){
   const ids=side==='north'?[u,v]:[v,u];link(`${side}-inner-${u}-${v}`,`${side}-${ids[0]}`,`${side}-${ids[1]}`,1,(x-.5)*1000,3.4);
  }
  link(`${side}-3-skybridge`,`${side}-3w`,`${side}-3e`,0,pos([0,lookup.get(`${side}-3w`).z])[1],3.6,{mode:'skybridge',floors:[4],source:'https://www.sohu.com/a/497436903_602962'});
  const west=lookup.get(`${side}-3w`),east=lookup.get(`${side}-3e`),four=lookup.get(`${side}-4`);
  const x0=Math.max(...west.footprint.map(p=>p[0])),x1=Math.min(...east.footprint.map(p=>p[0]));
  const zCenter=pos([west.x,west.z])[1],half=west.d*1005,direction=side==='north'?1:-1;
  const stairTop=zCenter+direction*half,back=pos([four.x,four.z])[1]+direction*four.d*1005;
  const front=stairTop+direction*16,rect=(xa,xb,za,zb)=>[[xa,Math.min(za,zb)],[xb,Math.min(za,zb)],[xb,Math.max(za,zb)],[xa,Math.max(za,zb)]];
  const sx0=x0+(x1-x0)*.30,sx1=x1-(x1-x0)*.30;
  const id=`${side}-3-platform`,platform=rect(x0,x1,back,stairTop),stairs=rect(sx0,sx1,stairTop,front),contacts=[];
  // The platform opens to the two 3-number wings and the facing 4-number wing.
  for(const [b,axis,face,lo,hi] of [[west,0,'max',zCenter-2,zCenter+2],[east,0,'min',zCenter-2,zCenter+2],[four,1,side==='north'?'max':'min',x0+1,x1-1]]){
   for(const part of boundary(b.footprint,axis,face,lo,hi)){const contact={...part,buildingId:b.id};contacts.push(contact);b.portals.push({...contact,connectorId:id,floors:[2]});}
  }
  features.push({id,mode:'platform',side,from:west.id,to:east.id,buildingIds:[west.id,east.id,four.id],footprint:rect(x0,x1,back,front),platform,stairs,x0,x1,sx0,sx1,view:'assets/campus-vr-2026-12-17/teaching-'+side+'.jpg',stairTop,stairFoot:front,direction,contacts,floors:[2],floorHeight:FLOOR_HEIGHT,source:'https://www.sohu.com/a/497436903_602962',dimensions:'photo-estimate'});
 }
 // West-end middle-zone links are visible on the official map.
 link('middle-north-main','middle-north','middle-main',1,(.466-.5)*1000,3.6);
 link('middle-main-south','middle-main','middle-south',1,(.466-.5)*1000,3.6);
 const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
 function middleContact(f,edge,t0,t1,floors){
  const p=middle.footprint[edge],q=middle.footprint[(edge+1)%middle.footprint.length],contact={buildingId:middle.id,edge,t0,t1,a:lerp(p,q,t0),b:lerp(p,q,t1),floors};
  middle.portals.push({...contact,connectorId:f.id});f.contacts.push(contact);
 }
 const westEntry={id:'middle-west-entrance',mode:'middle-entrance',entranceSide:'west',name:'中核西侧大楼梯与门架',from:middle.id,to:middle.id,buildingIds:[middle.id],footprint:rect(middleX(-55),cw,gn,gs),contacts:[],floors:[3],floorHeight:FLOOR_HEIGHT,source:'https://www.zzu.edu.cn/dxwh/zdyx/xyfj.htm',dimensions:'photo-estimate',landingLevelEvidence:'unverified: model elevation follows visible floor bands, not a confirmed storey label',geometry:mx};
 // Only the visible upper landing is connected. The unknown internal route is
 // not extended through the building. Level 3 is a rendering estimate only.
 middleContact(westEntry,9,.36,.64,[3]);
 middleContact(westEntry,8,(cw-4*MIDDLE_X_SCALE-w)/(cw-w),1,[3]);
 middleContact(westEntry,10,0,4*MIDDLE_X_SCALE/(cw-w),[3]);
 features.push(westEntry);
 const eastEntry={id:'middle-east-entrance',mode:'middle-entrance',entranceSide:'east',name:'中核东侧大楼梯与高位连桥',from:middle.id,to:middle.id,buildingIds:[middle.id],footprint:rect(ce,e,gn,gs),contacts:[],floors:[2,7],floorHeight:FLOOR_HEIGHT,source:'https://www.sohu.com/a/497436903_602962',dimensions:'photo-estimate',landingLevelEvidence:'photo-read-second-floor; bridge-height-provisional',geometry:mx};
 // Separate contacts for the entrance deck and the high glass bridge.
 middleContact(eastEntry,3,.36,.64,[2]);
 for(const [templateA,templateB,floors] of [[40,44.5,[2]],[48,52,[7]]]){
  const xa=middleX(templateA),xb=middleX(templateB);
  middleContact(eastEntry,2,(e-xb)/(e-ce),(e-xa)/(e-ce),floors);
  middleContact(eastEntry,4,(xa-ce)/(e-ce),(xb-ce)/(e-ce),floors);
 }
 features.push(eastEntry);
 return {buildings,connectors,features};
}
