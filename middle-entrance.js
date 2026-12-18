import {clipPolygon} from './vertical-cell.js';

// Source-backed silhouettes, not surveyed construction dimensions:
// west: ZZU official photo 18; east: Youth Media Centre guide (2021), image 16.
// The west landing's storey label and the high bridge level remain provisional.
const GROUND=1.1,SLAB=.32,H=4.5;
const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
export function buildMiddleEntrance(f,emitLayer){
 const m=f.geometry.template??f.geometry,gn=m.gapNorth,gs=m.gapSouth,cz=(gn+gs)/2,rail=.42;
 const tr=f.geometry.xTransform??{scale:1,offset:0},mapPolygon=p=>p.map(([x,z])=>[x*tr.scale+tr.offset,z]),mapPlane=p=>[p[0]/tr.scale,p[1],p[2]-p[0]*tr.offset/tr.scale];
 const atLayer=(n,emit)=>emitLayer(n,q=>emit({add:(p,...args)=>q.add(mapPolygon(p),...args),cell:(p,b,t,...args)=>q.cell(mapPolygon(p),mapPlane(b),mapPlane(t),...args)}));
 const add=(q,x0,x1,z0,z1,y,h,material,role)=>q.add(rect(x0,x1,z0,z1),y,h,material,role);
 function flight(q,xa,xb,z0,z1,y0,y1,count){
  for(let i=0;i<count;i++){
   const a=xa+(xb-xa)*i/count,b=xa+(xb-xa)*(i+1)/count,top=y0+(y1-y0)*(i+1)/count;
   add(q,Math.min(a,b),Math.max(a,b),z0,z1,GROUND,top-GROUND,'stair','entrance-stair');
  }
 }
 function steppedRails(q,xa,xb,z0,z1,y0,y1){
  for(let i=0;i<6;i++){
   const a=xa+(xb-xa)*i/6,b=xa+(xb-xa)*(i+1)/6,top=y0+(y1-y0)*(i+1)/6+1;
   for(const [u,v] of [[z0,z0+rail],[z1-rail,z1]]){
    add(q,Math.min(a,b),Math.max(a,b),u,v,GROUND,top-GROUND-.13,'brick','entrance-parapet');
    add(q,Math.min(a,b),Math.max(a,b),u,v,top-.13,.13,'slab','entrance-coping');
   }
  }
 }
 if(f.entranceSide==='west'){
  const intermediate=GROUND+H+SLAB,top=GROUND+2*H+SLAB;
  atLayer(2,q=>{
   flight(q,-55,-38,gn+rail,gs-rail,GROUND,intermediate,27);
   add(q,-38,-35,gn+rail,gs-rail,GROUND,intermediate-GROUND,'stair','entrance-landing');
   steppedRails(q,-55,-38,gn,gs,GROUND,intermediate);
   for(const [a,b] of [[gn,gn+rail],[gs-rail,gs]])add(q,-38,-35,a,b,GROUND,intermediate+1-GROUND,'brick','entrance-parapet');
  });
  atLayer(3,q=>{
   for(const [a,b] of [[gn+rail,cz-1.4],[cz+1.4,gs-rail]])flight(q,-35,-13,a,b,intermediate,top,27);
   add(q,-13,m.crossWest,gn,gs,top-SLAB,SLAB,'stair','entrance-landing');
   steppedRails(q,-35,-13,gn,gs,intermediate,top);
  });
  atLayer(1,q=>{
   for(const z of [gn+.7,gs-.7])add(q,-11,-10.5,z-.25,z+.25,GROUND,2*H,'brick','entrance-pier');
  });
  atLayer(4,q=>{
   // The central strip is an open column-and-beam frame, not a glass box.
   const cap=GROUND+4*H-.65;
   for(const [z0,z1] of [[gn,gn+rail],[cz-1.4,cz-1],[cz+1,cz+1.4],[gs-rail,gs]]){
    const base=(z0===gn||z1===gs)?intermediate+(top-intermediate)/6+1:GROUND;
    add(q,-35,-34.5,z0,z1,base,cap-base,'brick','entrance-column');
   }
   for(const y of [intermediate,top,GROUND+3*H+SLAB])add(q,-35,-34.5,cz-1,cz+1,y,.24,'slab','entrance-frame');
   add(q,-35,-34.5,gn,gs,cap,.45,'slab','pergola-frame');
   add(q,m.crossWest-.5,m.crossWest,gn,gs,cap,.45,'slab','pergola-frame');
   for(const [a,b] of [[gn,gn+rail],[gs-rail,gs]])add(q,-34.5,m.crossWest-.5,a,b,cap,.45,'slab','pergola-frame');
   for(let x=-32.8;x<m.crossWest-1;x+=2.8)add(q,x,x+.24,gn,gs,cap+.45,.22,'slab','pergola-slat');
  });
  return;
 }
 const deckBase=GROUND+H,deckTop=deckBase+SLAB;
 atLayer(2,q=>{
  add(q,m.crossEast,44.5,gn,gs,deckBase,SLAB,'floor','entrance-deck');
  flight(q,m.east,44.5,cz-6+rail,cz+6-rail,GROUND,deckTop,30);
  steppedRails(q,m.east,44.5,cz-6,cz+6,GROUND,deckTop);
  // The photographed low entrance front is represented by its exterior only.
  // No classroom divisions or unseen passage network are inferred behind it.
  const facadeX=39.6,ceiling=GROUND+2*H;
  for(const [a,b] of [[gn,cz-3.5],[cz+3.5,gs]]){
   add(q,facadeX,40,a,b,deckTop,.65,'brick','entrance-front');
   add(q,facadeX,40,a,b,ceiling-.45,.45,'brick','entrance-front');
   for(const [u,v] of [[a,a+.24],[b-.24,b]])add(q,facadeX,40,u,v,deckTop+.65,ceiling-deckTop-1.1,'frame','entrance-window-frame');
   add(q,facadeX+.1,facadeX+.2,a+.24,b-.24,deckTop+.65,ceiling-deckTop-1.1,'glass','entrance-window');
  }
  for(const z of [cz-3.5,cz+3.26])add(q,39.35,40,z,z+.24,deckTop,ceiling-deckTop,'frame','entrance-door-frame');
  add(q,39.35,40,cz-3.26,cz+3.26,ceiling-.45,.45,'frame','entrance-door-frame');
  add(q,39.65,39.8,cz-3.26,cz+3.26,deckTop,ceiling-deckTop-.45,'glass','entrance-door');
  add(q,35.5,40,gn,gs,ceiling,SLAB,'slab','entrance-canopy');
 });
 atLayer(1,q=>{
  for(const x of [m.crossEast+1,38])for(const z of [gn+.75,gs-.75])add(q,x,x+.5,z-.25,z+.25,GROUND,H,'brick','entrance-pier');
 });
 atLayer(7,q=>{
  const base=GROUND+6*H,y=base+SLAB,height=3.0;
  add(q,48,52,gn,gs,base,SLAB,'steel','entrance-bridge-deck');
  for(const [x0,x1] of [[48,48.28],[51.72,52]]){
   add(q,x0,x1,gn,gs,y,.15,'steel','entrance-bridge-beam');
   add(q,x0,x1,gn,gs,y+height-.15,.15,'steel','entrance-bridge-beam');
   const front=x0>50,glass0=x0+(front?.03:.17),brace0=x0+(front?.16:0);
   add(q,glass0,glass0+.08,gn,gs,y+.15,height-.3,'glass','entrance-bridge-glass');
   for(let k=0;k<6;k++){
    const za=gn+(gs-gn)*k/6,zb=gn+(gs-gn)*(k+1)/6,ya=y+.15+(k%2?height-.45:0),yb=y+.15+(k%2?0:height-.45),slope=(yb-ya)/(zb-za),bottom=[0,slope,ya-slope*za];
    let p=clipPolygon(rect(brace0,brace0+.12,za,zb),[0,slope,bottom[2]-y-.15]);
    p=clipPolygon(p,[0,-slope,y+height-.30-bottom[2]]);
    if(p.length)q.cell(p,bottom,[0,slope,bottom[2]+.15],'steel','entrance-bridge-diagonal');
   }
  }
  add(q,48,52,gn,gs,y+height,.22,'steel','entrance-bridge-roof');
 });
 atLayer('roof',q=>{
  const y=GROUND+8*H,x0=m.crossEast,x1=60,dx=(x1-x0)/9,dz=(gs-gn)/4;
  // The east end stays open. Only the inner portion is glazed in college-core.jpg.
  const limit=x0+5*dx;
  add(q,x0,limit,gn,gs,y+.46,.125,'skylight','atrium-glass');
  for(let i=0;i<=14;i++){
   const x=x0+(limit-x0)*i/14;
   add(q,Math.max(x0,x-.07),Math.min(limit,x+.07),gn,gs,y+.585,.09375,'skylightFrame','atrium-rib');
  }
  for(let i=0;i<=12;i++){
   const z=gn+(gs-gn)*i/12;
   add(q,x0,limit,Math.max(gn,z-.06),Math.min(gs,z+.06),y+.67875,.078125,'skylightFrame','atrium-bar');
  }
  for(let i=0;i<=9;i++){const x=x0+i*dx;add(q,Math.max(x0,x-.09),Math.min(x1,x+.09),gn,gs,y,.18,'steel','entrance-lattice-cross');}
  for(let i=0;i<=4;i++){const z=gn+i*dz;add(q,x0,x1,Math.max(gn,z-.09),Math.min(gs,z+.09),y+.18,.18,'steel','entrance-lattice-longitudinal');}
  for(let i=0;i<9;i++)for(let j=0;j<4;j++){
   const xa=x0+i*dx+.09,xb=x0+(i+1)*dx-.09,za=gn+j*dz+.09,zb=gn+(j+1)*dz-.09;
   const p=(i+j)%2?[[xa,zb-.09],[xa,zb],[xb,za+.09],[xb,za]]:[[xa,za],[xa,za+.09],[xb,zb],[xb,zb-.09]];
   q.add(p,y+.36,.1,'steel','entrance-lattice-diagonal');
  }
 });
}

