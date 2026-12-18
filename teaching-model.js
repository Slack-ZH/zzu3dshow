import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {createTeachingPlan,insetPolygon,lerp,GROUND,SLAB,WALL,signedArea} from './teaching-geometry.js';
import {planeAt,clipPolygon,triangulateCell,splitCappedPrism} from './vertical-cell.js';
import {buildRoofTerrace,NORTH_ROOF_REFERENCE,SOUTH_ROOF_REFERENCE} from './roof-terrace.js';
import {buildMiddleEntrance} from './middle-entrance.js';
import {buildMiddleRoofDetails,buildSouthAnnexArrays,middleRoofEvidence} from './middle-roof-details.js';

const palette={skylight:'#94b9b7',bridgeCap:'#bad7da',skylightFrame:'#cfdbd6',brick:'#b86643',slab:'#ded6c3',frame:'#e8dfce',glass:'#719eaa',bridgeGlass:'#9dbac0',floor:'#c8beaa',green:'#7b9562',steel:'#384a4e',stair:'#ffffff',
 lakeFacadeBlue:'#586f89',lakeFacadeRib:'#394b5a',lakeFacadePier:'#965541'};
const northLakeFacadeEvidence={
 source:'https://www.douyin.com/video/7541223552152014137',
 frames:['assets/campus-life-2026-11-18/douyin-aerial-084s.jpg','assets/campus-life-2026-11-18/douyin-aerial-096s.jpg'],
 location:'north-1, lake-facing edge between path knots 0 and 1, next to the middle core',
 observed:'Tall blue-grey surface between brick piers, dark vertical subdivisions',
 estimated:'Above-ground coverage, panel spacing, colour and pier width are image estimates; surface assembly is unknown.'
};
// Every component is a closed cell. Adjacent components meet at faces; walls
// are not painted onto a solid building block, and portals are genuine gaps.
export function buildTeachingComplex({recordParts=true}={}){
 const plan=createTeachingPlan(),group=new THREE.Group(),materials={},parts=[];
 for(const [key,color] of Object.entries(palette))materials[key]=new THREE.MeshStandardMaterial({color,roughness:['glass','bridgeGlass'].includes(key)?.36:.86,vertexColors:key==='stair',transparent:key==='bridgeGlass',opacity:key==='bridgeGlass'?.38:1,depthWrite:key!=='bridgeGlass'});
 Object.assign(materials.skylight,{transparent:true,opacity:.72,depthWrite:false,roughness:.36});
 function batch(parent,ceiling=null,audit=recordParts,cutHeight=Infinity){
  const buckets=new Map();
  function cell(p,bottom,top,material='brick',role='wall'){
    if(role==='bridge-glazing'||role==='entrance-bridge-glass')material='bridgeGlass';
    if(Math.abs(signedArea(p))<1e-8)return;
    const poly=signedArea(p)>0?p:[...p].reverse(),g=triangulateCell(poly,bottom,top);
    if(g.getAttribute('position').count===0){g.dispose();return}
    // Separate tread and riser tones make the real step geometry legible when
    // viewed from above; this adds no overlays or intersecting edge meshes.
    if(['roof-stair-tread','roof-stair-landing','platform-stair','entrance-stair','entrance-landing','spiral-tread'].includes(role)){
     material='stair';const normals=g.getAttribute('normal'),colors=new Float32Array(normals.count*3),light=new THREE.Color('#ded4bc'),shade=new THREE.Color('#8c7b64');
     for(let i=0;i<normals.count;i++){const c=normals.getY(i)>.5?light:shade;c.toArray(colors,i*3)}g.setAttribute('color',new THREE.BufferAttribute(colors,3));
    }
    if(!buckets.has(material))buckets.set(material,[]);buckets.get(material).push(g);
    if(audit)parts.push({owner:parent.userData.owner,floor:parent.userData.floor,role,polygon:poly,bottom,top,y0:Math.min(...poly.map(p=>planeAt(bottom,p))),y1:Math.max(...poly.map(p=>planeAt(top,p)))});
  }
  return {cell,
   add(p,y,h,material='brick',role='wall'){
    if(y+h>cutHeight)h=cutHeight-y;
    if(h<1e-7||Math.abs(signedArea(p))<1e-8)return;
    if(ceiling){for(const piece of splitCappedPrism(p,y,y+h,ceiling))cell(piece.polygon,piece.bottom,piece.top,material,role)}
    else cell(p,[0,0,y],[0,0,y+h],material,role);
   },
   finish(){for(const [key,geometries] of buckets){const merged=mergeGeometries(geometries,false);geometries.forEach(g=>g.dispose());const m=new THREE.Mesh(merged,materials[key]);m.name=key;if(key.startsWith('lakeFacade'))m.userData.evidence=northLakeFacadeEvidence;m.castShadow=true;m.receiveShadow=true;parent.add(m)}}
  };
 }
 function layer(parent,n,owner){const g=new THREE.Group();g.name=n==='roof'?'屋面':`${n}F`;g.userData=n==='roof'?{roof:true,owner}:{floor:n,owner};parent.add(g);return g}
 function edgeSlice(poly,inner,e,a,b,d0=0,d1=1){
  const j=(e+1)%poly.length,outer0=lerp(poly[e],poly[j],a),outer1=lerp(poly[e],poly[j],b),in0=lerp(inner[e],inner[j],a),in1=lerp(inner[e],inner[j],b);
  return [lerp(outer0,in0,d0),lerp(outer1,in1,d0),lerp(outer1,in1,d1),lerp(outer0,in0,d1)];
 }
 function northLakeFacade(batch,p,inside,edge,y,h){
  // Inside the original facade depth. The ordinary floor slabs and their cut
  // levels remain continuous; all cells stop at the existing sloping roof.
  const pier=.074,bays=4,rib=.012,span=(1-2*pier)/bays;
  for(const [a,b] of [[0,pier],[1-pier,1]]){
   batch.add(edgeSlice(p,inside,edge,a,b),y,h,'lakeFacadePier','lake-facade-brick-pier');
  }
  for(let i=0;i<bays;i++){
   const a=pier+i*span,b=a+span,end=i===bays-1?b:b-rib;
   batch.add(edgeSlice(p,inside,edge,a,end,.18,.65),y,h,'lakeFacadeBlue','lake-facade-blue-grey-surface');
   if(i<bays-1)batch.add(edgeSlice(p,inside,edge,end,b,.04,.65),y,h,'lakeFacadeRib','lake-facade-vertical-band');
  }
 }
 function facade(batch,p,inside,edge,start,end,y,h,glazed=true,curvedBay=false){
  const q=p[(edge+1)%p.length],length=Math.hypot(q[0]-p[edge][0],q[1]-p[edge][1]);
  const span=(end-start)*length,count=curvedBay?1:Math.max(1,Math.round(span/3.6));
  for(let k=0;k<count;k++){
   const a=start+(end-start)*k/count,b=start+(end-start)*(k+1)/count;
   if((b-a)*length<(curvedBay?.2:1.5)){batch.add(edgeSlice(p,inside,edge,a,b),y,h);continue}
   const pier=(curvedBay?.07:.34)/length,l=a+pier,r=b-pier;
   batch.add(edgeSlice(p,inside,edge,a,l),y,h);batch.add(edgeSlice(p,inside,edge,r,b),y,h);
   const sill=glazed?.9:1.0,head=glazed?.55:.20,wy=y+sill,wh=h-sill-head;
   batch.add(edgeSlice(p,inside,edge,l,r),y,sill,'brick','parapet');
   batch.add(edgeSlice(p,inside,edge,l,r),wy+wh,head,glazed?'brick':'slab','lintel');
   if(!glazed)continue;
   const f=.10/length,t=.12;
   batch.add(edgeSlice(p,inside,edge,l,l+f,.08,.62),wy,wh,'frame','window-frame');
   batch.add(edgeSlice(p,inside,edge,r-f,r,.08,.62),wy,wh,'frame','window-frame');
   batch.add(edgeSlice(p,inside,edge,l+f,r-f,.08,.62),wy,t,'frame','window-frame');
   batch.add(edgeSlice(p,inside,edge,l+f,r-f,.08,.62),wy+wh-t,t,'frame','window-frame');
   const mid=(l+r)/2;
   batch.add(edgeSlice(p,inside,edge,mid-f/2,mid+f/2,.08,.62),wy+t,wh-2*t,'frame','window-frame');
   for(const [u,v] of [[l+f,mid-f/2],[mid+f/2,r-f]])batch.add(edgeSlice(p,inside,edge,u,v,.33,.49),wy+t,wh-2*t,'glass','window-pane');
  }
 }
 function roof(parent,b){const g=layer(parent,'roof',b.id),batcher=batch(g);if(b.id==='north-1')g.userData.vrEvidence=NORTH_ROOF_REFERENCE;if(b.id==='middle-north')g.userData.vrEvidence=middleRoofEvidence;if(b.id==='south-1')g.userData.vrEvidence=SOUTH_ROOF_REFERENCE;
  if(b.id==='middle-south')g.userData.vrEvidence={image:'assets/campus-vr-2026-12-17/college-core.jpg',observed:'Three dark roof strips of unequal length',dimensions:'estimated'};
  if(b.path){buildRoofTerrace(b,(...args)=>batcher.cell(...args));batcher.finish();return}
  if(b.eastBays){
   g.userData.vrEvidence={image:'assets/campus-vr-2026-12-17/teaching-'+b.side+'.jpg',observed:'Four pointed returns and light exposed transverse frames. Frame spacing and structural layer estimated.'};
   const xs=b.footprint[0][0]+.49,xe=b.footprint[1][0]-.5,y=GROUND+b.floors*b.floorHeight+SLAB;
   const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
   for(let i=1;i<b.eastBays.length;i++){
    const a=b.eastBays[i-1]+2.6,d=b.eastBays[i]-2.6;
    batcher.add(rect(xs,xe,a,d),y,.07,'steel','six-recess');
    for(const x of [xs,xs+1.4,xe-.25])batcher.add(rect(x,x+.24,a,d),y+.07,.38,'frame','six-longitudinal');
    const n=Math.round((d-a)/3.05);
    for(let j=0;j<=n;j++){
     const z=a+(d-a-.31)*j/n;
     batcher.add(rect(xs,xe,z,z+.31),y+.45,.22,'frame','six-cross-frame');
    }
   }
  }
  for(const section of b.roofSections??[{footprint:b.footprint,floors:b.floors,omitEdges:[]}]){
   const top=GROUND+section.floors*b.floorHeight,p=section.footprint,inside=insetPolygon(p,WALL);batcher.add(p,top,SLAB,'slab','roof-slab');
   p.forEach((_,e)=>{if(!section.omitEdges.includes(e))batcher.add(edgeSlice(p,inside,e,0,1),top+SLAB,.65,'slab','roof-parapet')});
  }buildMiddleRoofDetails(b,(...args)=>batcher.cell(...args));buildSouthAnnexArrays(b,(...args)=>batcher.cell(...args));batcher.finish();
 }
 function floorWalls(b,n,batcher,openings=[]){
   const p=b.floorFootprints?.[n]??b.footprint,inside=insetPolygon(p,WALL),base=GROUND+(n-1)*b.floorHeight;
   for(let e=0;e<p.length;e++){
    const a=p[e],z=p[(e+1)%p.length],dx=z[0]-a[0],dz=z[1]-a[1],len2=dx*dx+dz*dz;
    if(b.eastBays&&Math.max(a[0],z[0])>b.footprint[1][0]+.01){
     batcher.add(edgeSlice(p,inside,e,0,1),base+SLAB,b.floorHeight-SLAB,'brick','six-pointed-return');
     continue;
    }
    // Edge 0 is the western ribbon edge at the higher, middle-core end.
    // Gallery contacts are on the courtyard side. Trees obscure ground level.
    if(b.id==='north-1'&&n>=2&&e===0){
     northLakeFacade(batcher,p,inside,e,base+SLAB,b.floorHeight-SLAB);continue;
    }
    // Contacts are stored geometrically, so changing an upper-level outline
    // cannot silently put a doorway on an unrelated edge number.
    const doors=b.portals.filter(o=>o.floors.includes(n)).flatMap(o=>{
     if([o.a,o.b].some(v=>Math.abs(dx*(v[1]-a[1])-dz*(v[0]-a[0]))>1e-6))return [];
     const ts=[o.a,o.b].map(v=>((v[0]-a[0])*dx+(v[1]-a[1])*dz)/len2),t0=Math.min(...ts),t1=Math.max(...ts);
     return t0>=-1e-7&&t1<=1+1e-7?[{...o,t0:Math.max(0,t0),t1:Math.min(1,t1)}]:[];
    });
    // The photographed south No.5 facade has open ground bays. The intervals
    // cut both sides of that visible passage; piers and the beam remain solid.
    if(n===1&&b.groundArcade&&Math.abs(dz)<1e-7){
     const xs=p.map(v=>v[0]),min=Math.min(...xs),max=Math.max(...xs),x0=min+(max-min)*b.groundArcade.from,x1=min+(max-min)*b.groundArcade.to,step=(x1-x0)/b.groundArcade.bays;
     for(let k=0;k<b.groundArcade.bays;k++){
      const ts=[x0+k*step+.22,x0+(k+1)*step-.22].map(x=>(x-a[0])/dx);
      doors.push({t0:Math.min(...ts),t1:Math.max(...ts),arcade:true});
     }
    }
    for(const opening of openings.filter(o=>o.edge===e)){
     let {t0,t1}=opening;
     // A schematic threshold may meet a mapped door on this same facade.
     // Build their union as one opening with no pier in the shared passage.
     for(let j=doors.length-1;j>=0;j--){
      if(doors[j].t1<t0 || doors[j].t0>t1)continue;
      t0=Math.min(t0,doors[j].t0);t1=Math.max(t1,doors[j].t1);
      doors.splice(j,1);
     }
     doors.push({t0,t1});
    }
    doors.sort((a,b)=>a.t0-b.t0);let last=0;
    const onCurve=v=>b.curvedWestProfile?.some(c=>Math.hypot(c[0]-v[0],c[1]-v[1])<1e-7),curvedBay=n>=4&&onCurve(a)&&onCurve(z);
    for(const door of doors){
     if(door.t0<last-1e-7)throw Error(`Overlapping portals on ${b.id} edge ${e}`);
     if(door.t0>last)facade(batcher,p,inside,e,last,door.t0,base+SLAB,b.floorHeight-SLAB,true,curvedBay);
     const head=door.arcade?b.floorHeight-.45:3.45;
     batcher.add(edgeSlice(p,inside,e,door.t0,door.t1),base+head,b.floorHeight-head,'brick',door.arcade?'arcade-beam':'portal-lintel');
     last=door.t1;
    }
    if(last<1)facade(batcher,p,inside,e,last,1,base+SLAB,b.floorHeight-SLAB,true,curvedBay);
   }
 }
 function buildSectionWalls(b,n,openings,cutHeight){
  const shell=new THREE.Group(),walls=batch(shell,b.roofPlane,false,cutHeight);
  floorWalls(b,n,walls,openings);
  walls.finish();
  return [...shell.children];
 }
 // South-east circulation. Keep the high cross arms separate. Only the low
 // terrace continues from one arm to the next. The west edge is shared with
 // the existing wing portals; all landings use the same slab datum.
 function eastPlatform(parent,b){
  const {nodes,deckLevel,west,edge,evidence}=b.eastPlatform,H=b.floorHeight;
  parent.userData.eastPlatform={...evidence,deckLevel,stairs:nodes.filter(v=>v.spiral).map(v=>'south-'+v.wing)};
  const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
  const depth=1.8,outerEdge=west+7.25;
  function stairs(q,node,base,n,last){
   const {cx,cz,z,inner,outer,halfAngle,stepCount}=node;
   const angle=i=>Math.PI+halfAngle+(2*Math.PI-2*halfAngle)*i/stepCount;
   const polar=(i,r)=>[cx+Math.cos(angle(i))*r,cz+Math.sin(angle(i))*r];
   const sector=(a,d,r,R)=>[polar(a,r),polar(a,R),polar(d,R),polar(d,r)];
   // The missing sector IS the landing. Its two radial boundaries are
   // shared exactly with the first and last treads, including at the core.
   const landing=[[edge,z-depth],polar(0,outer),polar(0,inner),polar(stepCount,inner),polar(stepCount,outer),[edge,z+depth]];
   q.add(landing,base,SLAB,'floor','spiral-landing');
   for(const [a,d] of [[landing[0],landing[1]],[landing[5],landing[4]]]){
    const inside=p=>[p[0],p[1]+(p[1]<z?.12:-.12)];
    const strip=[a,d,inside(d),inside(a)];
    q.add(strip,base+SLAB,.84,'brick','spiral-landing-guard');
    q.add(strip,base+SLAB+.84,.1,'frame','spiral-landing-coping');
   }
   const shaft=Array.from({length:stepCount+1},(_,i)=>polar(i,inner));
   q.add(shaft,base,last?SLAB+1.03:H,'brick','spiral-core');
   // A flight belongs to its arrival layer. Cutting at 2F shows 1F→2F,
   // with no flight rising into a removed third-storey landing.
   if(n===1)return;
   const rise=H/stepCount;
   for(let i=0;i<stepCount;i++){
    const y=base-H+SLAB+(i+1)*rise;
    q.add(sector(i,i+1,inner,outer),y-.245,.245,'slab','spiral-tread');
    // A helical rail has two planar triangles in each sector. Both ends
    // of every radial joint share one height, including the inner edge.
    const [a,b,c,d]=sector(i,i+1,outer-.126,outer);
    function slope(t,r,level){
     const k=rise/(r*Math.sin(angle(1)-angle(0))),dx=-Math.sin(angle(t))*k,dz=Math.cos(angle(t))*k;
     return [dx,dz,level-dx*cx-dz*cz];
    }
    const low=slope(i,outer,y+.94-rise),high=slope(i+1,outer-.126,y+.94);
    for(const [p,bottom] of [[[a,b,c],low],[[a,c,d],high]]){
     q.cell(p,bottom,[bottom[0],bottom[1],bottom[2]+.105],'frame','spiral-handrail');
    }
    // Keep the post footprint inside triangle ABC so its sloping top
    // shares the lower face of the rail exactly.
    const post=(s,t)=>lerp(lerp(a,b,s),lerp(d,c,s),t);
    q.cell([post(.53,.23),post(.93,.23),post(.93,.4),post(.53,.4)],[0,0,y],low,'steel','spiral-baluster');
   }
  }
  function spans(q,n,base){
   for(let j=1;j<nodes.length;j++){
    // Neck down at each stair to leave the full circular well open.
    const a=nodes[j-1].z+3.08,d=nodes[j].z-3.08,len=d-a;
    const count=Math.ceil(len/8.6),width=outerEdge-west;
    if(n===1)for(let i=0;i<=count;i++){
     const z=a+.33+i*(len-.66)/count;
     for(const x of [west+.12,outerEdge-.6])
      q.add(rect(x,x+.48,z-.24,z+.24),-1,base+H+1,'brick','terrace-pier');
    }
    if(n!==deckLevel)continue;
    const y=base+SLAB;
    q.add(rect(west,outerEdge,a,d),base,SLAB,'floor','east-low-terrace');
    for(const [lo,hi] of [[nodes[j-1].z+depth,a],[d,nodes[j].z-depth]]){
     q.add(rect(west,edge,lo,hi),base,SLAB,'floor','east-terrace-neck');
     for(const x of [west+.1,edge-.2])q.add(rect(x,x+.2,lo,hi),y,.89,'brick','terrace-guard');
    }
    for(const x of [west+.1,outerEdge-.46]){
     q.add(rect(x,x+.36,a,d),y,.76,'brick','terrace-guard');
     q.add(rect(x,x+.36,a,d),y+.76,.13,'frame','terrace-coping');
     for(let i=0;i<=count;i++){
      const z=a+.33+i*(len-.66)/count;
      q.add(rect(x+.04,x+.32,z-.16,z+.16),y+.89,3.54,'slab','terrace-post');
     }
     q.add(rect(x,x+.36,a,d),y+4.43,.38,'slab','terrace-beam');
    }
    for(const z of [a,d-.17])
     q.add(rect(edge,outerEdge-.46,z,z+.17),y,.9,'brick','terrace-end-guard');
    const bars=Math.round(len/3.2);
    for(let i=0;i<=bars;i++){
     const z=a+i*(len-.32)/bars;
     q.add(rect(west,west+width,z,z+.32),y+4.81,.24,'frame','terrace-open-frame');
    }
   }
  }
  for(let n=1;n<=b.floors;n++){
   const g=layer(parent,n,b.id),q=batch(g),base=GROUND+(n-1)*H;
   spans(q,n,base);
   for(const node of nodes){
    const {z,floors,leaf,spiral}=node;
    if(n>floors)continue;
    const last=n===floors,end=spiral?edge:west+8;
    if(n===1){
     // Local bases tie each curved return to its shaft all the way down
     // to the terrain. The intervening bays stay open under the deck.
     q.add([[west,z-3.1],...leaf,[west+8,z+3.1],[west,z+3.1]],-1,GROUND+1,'floor','east-node-plinth');
    }
    q.add(rect(west,end,z-depth,z+depth),base,SLAB,'floor','east-cross-landing');
    if(spiral)stairs(q,node,base,n,last);
    for(const side of [-1,1]){
     const at=side<0?z-depth:z+depth-.22;
     const thru=n===deckLevel&&(side<0?node!==nodes[0]:node!==nodes.at(-1));
     if(!thru){
      q.add(rect(west,end,at,at+.22),base+SLAB,.82,'brick','landing-guard');
      q.add(rect(west,end,at,at+.22),base+SLAB+.82,.12,'frame','landing-coping');
      q.add(rect(west+.04,west+.35,at,at+.22),base+SLAB+.94,last?2.09:H-SLAB-.94,'brick','landing-pier');
     }else{
      // Return posts stop at the edge of the longitudinal path.
      q.add(rect(west+.04,west+.35,at,at+.22),base+SLAB,H-SLAB,'brick','landing-pier');
     }
    }
    // Pointed brick ends from the roof trace. The opening on the stair
    // side exposes the flights. The fourth return has no inferred spiral.
    const inner=leaf.map(p=>lerp(p,[west+11.1,z+1.1],.13));
    if(!spiral)q.add([leaf[0],...inner,leaf.at(-1)],base,SLAB,'floor','east-fifth-landing');
    for(let k=spiral?1:0;k<7;k++){
     const band=[leaf[k],leaf[k+1],inner[k+1],inner[k]];
     const full=!spiral||k>=3;
     q.add(band,base,full?(last?SLAB+3.03:H):1.22,'brick','east-pointed-screen');
     if(!full)q.add(band,base+1.22,.12,'frame','east-screen-sill');
    }
   }
   q.finish();
  }
  const cap=layer(parent,'roof',b.id),r=batch(cap);
  for(const node of nodes){
   const {z,leaf,floors,spiral}=node,top=GROUND+(floors-1)*H+SLAB+3.03;
   r.add(rect(west,west+8,z-depth,z+depth),top,.28,'slab','east-local-cap');
   r.add(leaf,top,.28,'slab',spiral?'east-pointed-cap':'east-fifth-coping');
  }
  r.finish();
 }
 for(const b of plan.buildings){
  const parent=new THREE.Group();parent.name=b.name;parent.userData={district:1,buildingId:b.id,buildingName:b.name,officialBuildingCode:b.code,source:'https://www7.zzu.edu.cn/sysglzx/info/1010/1675.htm',estimatedHeight:b.h,floors:b.floors,floorEvidence:b.floorEvidence};group.add(parent);
  if(b.eastPlatform){eastPlatform(parent,b);continue}
  for(let n=1;n<=b.floors;n++){
   const g=layer(parent,n,b.id),batcher=batch(g,b.roofPlane);
   batcher.add(b.floorFootprints?.[n]??b.footprint,GROUND+(n-1)*b.floorHeight,SLAB,'floor','floor-slab');
   floorWalls(b,n,batcher);
   batcher.finish();
  }
  roof(parent,b);
 }
 for(const c of plan.connectors){
  const parent=new THREE.Group();parent.name=`连廊 ${c.id}`;parent.userData={district:1,connectorId:c.id,from:c.from,to:c.to,source:c.source,levelEvidence:c.levelEvidence};group.add(parent);
  const inside=insetPolygon(c.footprint,.30),h=c.floorHeight;
  if(c.mode==='skybridge'){
   const floor=layer(parent,4,c.id),q=batch(floor),base=GROUND+3*h,wallBase=base+SLAB,wallH=3.0;
   q.add(c.footprint,base,SLAB,'steel','connector-deck');
   for(const e of c.sideEdges){
    q.add(edgeSlice(c.footprint,inside,e,0,1),wallBase,.15,'steel','bridge-beam');
    q.add(edgeSlice(c.footprint,inside,e,0,1),wallBase+wallH-.15,.15,'steel','bridge-beam');
    q.add(edgeSlice(c.footprint,inside,e,0,1,.60,.88),wallBase+.15,wallH-.30,'glass','bridge-glazing');
    const a=c.footprint[e],b=c.footprint[(e+1)%c.footprint.length],dx=b[0]-a[0];
    // Five alternating diagonal bars sit in front of the glass, in a separate
    // depth interval, reproducing the photographed triangular truss.
    for(let k=0;k<5;k++){
     const u=k/5,v=(k+1)/5,xa=a[0]+dx*u,xb=a[0]+dx*v,ya=wallBase+.15+(k%2?wallH-.45:0),yb=wallBase+.15+(k%2?0:wallH-.45),slope=(yb-ya)/(xb-xa),bottom=[slope,0,ya-slope*xa];
     let brace=clipPolygon(edgeSlice(c.footprint,inside,e,u,v,0,.42),[bottom[0],bottom[1],bottom[2]-wallBase-.15]);
     brace=clipPolygon(brace,[-bottom[0],-bottom[1],wallBase+wallH-.30-bottom[2]]);
     if(brace.length)q.cell(brace,bottom,[bottom[0],bottom[1],bottom[2]+.15],'steel','bridge-diagonal');
    }
   }
   q.finish();const cap=layer(parent,'roof',c.id),capBatch=batch(cap);capBatch.add(c.footprint,wallBase+wallH,.22,'bridgeCap','connector-roof');
   const xx=c.footprint.map(p=>p[0]),zz=c.footprint.map(p=>p[1]),start=Math.min(...xx),end=Math.max(...xx),z0=Math.min(...zz),z1=Math.max(...zz);
   for(let i=1;i<12;i++){
    const x=start+(end-start)*i/12;
    capBatch.add([[x-.04,z0],[x+.04,z0],[x+.04,z1],[x-.04,z1]],wallBase+wallH+.22,.055,'frame','bridge-cap-rib');
   }
   capBatch.finish();continue;
  }
  for(const n of c.floors){
   const g=layer(parent,n,c.id),batcher=batch(g),base=GROUND+(n-1)*h;
   batcher.add(c.footprint,base,SLAB,'slab','connector-deck');
   for(const e of c.sideEdges){
    if(c.to==='south-6'){
     const rail=edgeSlice(c.footprint,inside,e,0,1,0,.74);
     batcher.add(rail,base+SLAB,.82,'brick','east-link-guard');
     batcher.add(rail,base+SLAB+.82,.12,'frame','east-link-coping');
    }else facade(batcher,c.footprint,inside,e,0,1,base+SLAB,h-SLAB,c.id.startsWith('middle-'));
   }
   batcher.finish();
  }
  // Open ground beneath elevated galleries, with piers entirely inside their
  // footprint; neither pier nor deck enters the attached building volume.
  const supports=layer(parent,1,c.id),batcher=batch(supports),edges=c.sideEdges.map(e=>[c.footprint[e],c.footprint[(e+1)%c.footprint.length]]);
  const [a,b]=edges[0],length=Math.hypot(b[0]-a[0],b[1]-a[1]),count=Math.max(2,Math.ceil(length/11));
  const centroid=c.footprint.reduce((s,p)=>[s[0]+p[0]/c.footprint.length,s[1]+p[1]/c.footprint.length],[0,0]);
  for(const [u,v] of edges)for(let k=0;k<count&&c.floors[0]>1;k++){
   const edgePoint=lerp(u,v,(k+.5)/count),p=lerp(edgePoint,centroid,.16),r=.24;
   batcher.add([[p[0]-r,p[1]-r],[p[0]+r,p[1]-r],[p[0]+r,p[1]+r],[p[0]-r,p[1]+r]],GROUND,(c.floors[0]-1)*h,'brick','ground-pier');
  }
  batcher.finish();
  const roofGroup=layer(parent,'roof',c.id),roofBatch=batch(roofGroup),east=c.to==='south-6';
  roofBatch.add(c.footprint,GROUND+c.floors.at(-1)*h-(east?h-SLAB-3.03:0),east?.28:SLAB,'slab','connector-roof');roofBatch.finish();
 }
 for(const f of plan.features){
  const parent=new THREE.Group();parent.name=f.name??(f.side==='north'?'北3二层平台与大台阶':'南3二层平台与大台阶');parent.userData={district:1,featureId:f.id,from:f.from,to:f.to,buildingIds:f.buildingIds,source:f.source,dimensions:f.dimensions,landingLevelEvidence:f.landingLevelEvidence};group.add(parent);
  if(f.mode==='middle-entrance'){buildMiddleEntrance(f,(n,emit)=>{const g=layer(parent,n,f.id),q=batch(g);emit(q);q.finish()});continue;}
  const deck=layer(parent,2,f.id),q=batch(deck),deckBase=GROUND+f.floorHeight,deckTop=deckBase+SLAB;
  const rect=(x0,x1,z0,z1)=>[[x0,Math.min(z0,z1)],[x1,Math.min(z0,z1)],[x1,Math.max(z0,z1)],[x0,Math.max(z0,z1)]];
  q.add(f.platform,deckBase,SLAB,'floor','platform-deck');
  const steps=30,rail=.42;
  for(let i=0;i<steps;i++){
   const za=f.stairFoot+(f.stairTop-f.stairFoot)*i/steps,zb=f.stairFoot+(f.stairTop-f.stairFoot)*(i+1)/steps,top=GROUND+(deckTop-GROUND)*(i+1)/steps;
   q.add(rect(f.sx0+rail,f.sx1-rail,za,zb),GROUND,top-GROUND,'slab','platform-stair');
  }
  for(let k=0;k<6;k++){
   const za=f.stairFoot+(f.stairTop-f.stairFoot)*k/6,zb=f.stairFoot+(f.stairTop-f.stairFoot)*(k+1)/6,top=GROUND+(deckTop-GROUND)*(k+1)/6+1.0;
   for(const [x0,x1] of [[f.sx0,f.sx0+rail],[f.sx1-rail,f.sx1]]){q.add(rect(x0,x1,za,zb),GROUND,top-GROUND-.13,'brick','stair-parapet');q.add(rect(x0,x1,za,zb),top-.13,.13,'slab','stair-coping')}
  }
  // Keep a central stair mouth open. The raised deck continues to both wings.
  for(const [a,b] of [[f.x0,f.sx0],[f.sx1,f.x1]]){
   const wall=rect(a,b,f.stairTop,f.stairTop-f.direction*rail);
   q.add(wall,deckTop,.87,'brick','platform-front-guard');
   q.add(wall,deckTop+.87,.13,'slab','platform-front-coping');
  }
  const west=plan.buildings.find(b=>b.id===f.from),back=f.side==='north'?Math.min(...f.platform.map(p=>p[1])):Math.max(...f.platform.map(p=>p[1])),far3=(west.z-.5)*2010-f.direction*west.d*1005;
  for(const [x0,x1] of [[f.x0,f.x0+rail],[f.x1-rail,f.x1]]){q.add(rect(x0,x1,back,far3),deckTop,.87,'brick','platform-parapet');q.add(rect(x0,x1,back,far3),deckTop+.87,.13,'slab','platform-coping')}
  q.finish();
  const ground=layer(parent,1,f.id),columns=batch(ground),minz=Math.min(...f.platform.map(p=>p[1])),maxz=Math.max(...f.platform.map(p=>p[1]));
  for(const x of [f.x0+.7,f.x1-.7])for(const z of [minz+1.5,maxz-1.5])columns.add(rect(x-.25,x+.25,z-.25,z+.25),GROUND,f.floorHeight,'brick','platform-pier');columns.finish();
 }
 group.updateMatrixWorld(true);return {group,plan,parts,buildSectionWalls};
}

