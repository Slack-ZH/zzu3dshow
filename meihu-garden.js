import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {triangulateCell} from './vertical-cell.js';
import {satelliteToMap} from './road-layout.js';
import {inscription} from './nov21-inscriptions.js';

// Trace in the original 1872 x 2400 satellite image, using the same affine
// registration as the lake surface. Height cannot be derived from that image.
const worldPoint=point=>{
 const [u,v]=satelliteToMap(point);
 return [(u/1920-.5)*1000,(v/3859-.5)*2010];
};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const level=y=>[0,0,y];
function heightPlane(a,b,c,ha,hb,hc){
 const dx=b[0]-a[0],dz=b[1]-a[1],ex=c[0]-a[0],ez=c[1]-a[1],det=dx*ez-ex*dz;
 const x=((hb-ha)*ez-(hc-ha)*dz)/det,z=(dx*(hc-ha)-ex*(hb-ha))/det;
 return [x,z,ha-x*a[0]-z*a[1]];
}

export function buildMeihuNorthGarden(){
 const root=new THREE.Group();root.name='Meihu_north_grid_garden';
 root.userData={district:2,source:'assets/road-alignment/esri-teaching.jpg',
  closePhotographs:['sina-10.jpg','snow-30.jpg','visits-04.jpg','sina-06.jpg'].map(f=>'assets/campus-photos-2026-11-21/'+f),
  aerials:['assets/campus-exterior-2026-11-19/dy-aerial-090s.jpg','assets/campus-exterior-2026-11-19/BV1tYysYYEFy-0185s.jpg','assets/social-2026-11-17/BV1M94y1n7Uj-012s.jpg','assets/campus-life-2026-11-18/douyin-aerial-096s.jpg'],
  observed:'Interrupted orthogonal planting grid, diagonal crossing, raised transition and small light-roofed building at its southeast end.',
  estimated:'Elevations, mouth of the planted coves, roof slopes and stair envelope approximate. The signed front faces a curb in the photograph and is shown on the street side. Exact compass bearing, side and rear details still unverified. The stone sign wall is available separately.'};
 const grid=(c,r)=>worldPoint([423.33+16*c-.46*r,512.33+.58*c+16*r]);
 const gridParts=[];
 const gridStrip=(x0,x1,z0,z1)=>gridParts.push(triangulateCell(
  [grid(x0,z0),grid(x1,z0),grid(x1,z1),grid(x0,z1)],level(-.15),level(.34)));
 // Only spans visible in the overhead image. Split the crossing strips at
 // their junctions so the grid is continuous without coplanar top faces.
 const rows=[[-2,-1.45,0],[-1,-1.45,0],[0,-1.5,3.8],[1,-.48,3],[2,-13.25,3.82],
  [3,.53,3],[4,-.45,2],[5,-2.65,-.46],[6,-2.1,-1],[7,-2.6,-1.72]];
 const columns=[[-2.1,4.55,7.5],[-1,3.9,6],[-1,-2.53,.48],[0,-3.85,2],[0,3.54,4.42],
  [1,-.32,5.05],[2,-.35,4.14],[3,-.32,3.08]];
 const half=.087;
 // The long cross-walk is wider than the dividers. Leave the central
 // span's footprint open here and join its long edges below.
 const crossingWidth=.19;
 for(const [row,start,end] of rows)if(row!==2)gridStrip(start-half,end+half,row-half,row+half);
 for(const [col,start,end] of columns){
  let from=start;
  for(const [r,lo,hi] of rows){
   const h=r===2?crossingWidth:half;
   if(col<lo || col>hi || r+h<=from || r-h>=end)continue;
   if(r-h>from)gridStrip(col-half,col+half,from,r-h);
   from=r+h;
  }
  if(from<end)gridStrip(col-half,col+half,from,end);
 }
 function surface(name,geometry,color){
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.94}));
  mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
 }
 surface('Meihu_planted_cell_edges',mergeGeometries(gridParts),'#b7b09c');
 gridParts.forEach(g=>g.dispose());
 // The overhead autumn frame retains planted patches among open water cells.
 // Represent their extent, without reproducing a particular season leaf by leaf.
 const beds=[];
 for(const [c,r] of [[-1,-2],[-1,-1],[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[1,2],[2,2],[1,3]]){
  const edge=[[.13,.16],[.64,.10],[.89,.20],[.9,.71],[.80,.87],[.31,.9],[.12,.74]];
  beds.push(triangulateCell(edge.map(([x,z])=>grid(c+x,r+z)),level(-.15),level(.39)));
 }
 surface('Meihu_planted_beds',mergeGeometries(beds),'#869253');
 beds.forEach(g=>g.dispose());
 // Heights show the transition at the house end as a simple sloping envelope.
 // The oblique view shows the raised end but not a measurable flight of steps.
 const edgeStart=[430,598],edgeEnd=[407,633];
 const end=mix(edgeStart,edgeEnd,.20),start=[315,490];
 const section=t=>{
  const c=mix(start,end,t);
  return [-.13,.13].map(s=>worldPoint([c[0]+s*(edgeEnd[0]-edgeStart[0]),c[1]+s*(edgeEnd[1]-edgeStart[1])]));
 };
 const armParts=[];
 function meetDeck(row,side){
  const p=grid(0,row),q=grid(1,row),s=section(0)[side],e=section(1)[side];
  const x=q[0]-p[0],z=q[1]-p[1],ex=e[0]-s[0],ez=e[1]-s[1];
  const col=((s[0]-p[0])*ez-(s[1]-p[1])*ex)/(x*ez-z*ex);
  const pos=grid(col,row);
  const t=((pos[0]-s[0])*ex+(pos[1]-s[1])*ez)/(ex*ex+ez*ez);
  return {pos,h:.62+t*(.76-.62)/.85};
 }
 for(const startCol of [-13.25,3.82]){
  const lo=2-crossingWidth,hi=2+crossingWidth;
  const hits=[0,1].map(side=>[meetDeck(lo,side),meetDeck(hi,side)]);
  const [a,b]=hits.sort((one,two)=>(one[0].pos[0]-two[0].pos[0])*(startCol<0?1:-1))[0];
  const joinCol=startCol<0?-6.1:-2.65;
  const p=grid(joinCol,lo),q=grid(joinCol,hi);
  const farther=[grid(startCol,lo),grid(startCol,hi)];
  armParts.push(triangulateCell([farther[0],p,q,farther[1]],level(-.15),level(.34)));
  armParts.push(triangulateCell([p,a.pos,b.pos],level(-.15),heightPlane(p,a.pos,b.pos,.34,a.h,b.h)));
  armParts.push(triangulateCell([p,b.pos,q],level(-.15),heightPlane(p,b.pos,q,.34,b.h,.34)));
 }
 surface('Meihu_cross_walk_flush_joins',mergeGeometries(armParts),'#b8af99');armParts.forEach(g=>g.dispose());
 const transit=(name,t0,t1,y0,y1)=>{
  const [a,b]=section(t0),[c,d]=section(t1),top=heightPlane(a,b,c,y0,y0,y1);
  const bottom=[...top];bottom[2]-=.22;
  surface(name,triangulateCell([a,b,d,c],bottom,top),'#c9c5b7');
 };
 transit('Meihu_diagonal_span',0,.85,.62,.76);
 transit('Meihu_house_stair_envelope',.85,.97,.76,1.85);
 transit('Meihu_house_landing',.97,1,1.85,1.85);
 const [a,b,c]=[edgeStart,edgeEnd,[429,647]].map(worldPoint);
 root.add(cottage(b,a,c));
 return root;
}

function buildingParts(name){
 const root=new THREE.Group();root.name=name;
 const batches=new Map();
 function part(key,color,geometry){
  let g=geometry;
  if(g.index){g=geometry.toNonIndexed();geometry.dispose();}
  g.deleteAttribute('uv');
  const id=key+'|'+color;
  if(!batches.has(id))batches.set(id,{key,color,list:[]});
  batches.get(id).list.push(g);
 }
 function box(key,color,x0,x1,y0,y1,z0,z1){
  part(key,color,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));
 }
 function slope(key,color,x0,x1,z0,z1,low,high,bottomOffset){
  const g=triangulateCell([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],bottomOffset,
      [(high-low)/(x1-x0),0,low-(high-low)*x0/(x1-x0)]);
  part(key,color,g);
 }
 function finish(){
  for(const {key,color,list} of batches.values()){
   const mesh=new THREE.Mesh(mergeGeometries(list),new THREE.MeshStandardMaterial({color,roughness:.91}));
   mesh.name=key;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);list.forEach(g=>g.dispose());
  }
  return root;
 }
 return {root,part,box,slope,finish};
}

function cottage(base,along,across){
 const {root,part,box,slope,finish}=buildingParts('Meihu_house_envelope');
 const wx=along[0]-base[0],wz=along[1]-base[1],dx=across[0]-base[0],dz=across[1]-base[1];
 const w=Math.hypot(wx,wz),d=Math.hypot(dx,dz),split=.48*w,setback=.68;
 root.matrixAutoUpdate=false;root.matrix.set(wx/w,0,dx/d,base[0],0,1,0,0,wz/w,0,dz/d,base[1],0,0,0,1);
 const white='#e4dfcf',trim='#454747',charcoal='#585855',glass='#575d58',low=4.48,high=5.64;
 // A stepped frontage and two shallow roof planes are visible obliquely
 // from the lake. The photographed pair of window rows belongs to the
 // setback white wall to the left of the taller signed wall.
 const face=d-setback,t=.16;
 const segments=[[0,split,face,4.46],[split,w,d,low]];
 for(const [x0,x1,z,top] of segments){
  box('Cottage_back_wall',white,x0,x1,-.15,top,0,t);
  box('Cottage_dark_plinth',charcoal,x0,x1,-.15,.54,z-t,z);
 }
 box('Cottage_end_wall',white,0,t,-.15,4.46,t,face-t);
 box('Cottage_end_wall',white,w-t,w,-.15,low,t,d-t);
 box('Cottage_front_return',white,split,split+t,.54,low,face-t,d-t);
 const cw=.77,ch=.93;
 const xp=[split*.36,split*.67],yp=[1.05,2.63];
 const ys=[.54,yp[0],yp[0]+ch,yp[1],yp[1]+ch,4.46];
 for(let i=0;i<ys.length-1;i++){
  if(i===1||i===3){
   let x=0;
   for(const start of xp){
    box('Cottage_window_wall',white,x,start,ys[i],ys[i+1],face-t,face);
    // A deep reveal sits in a real opening; the pane is set behind the wall.
    box('Cottage_square_window_reveals',trim,start,start+cw,ys[i],ys[i+1],face-.26,face-.18);
    box('Cottage_square_window_glass',glass,start+.055,start+cw-.055,ys[i]+.055,ys[i+1]-.055,face-.18,face-.17);
    x=start+cw;
   }
   box('Cottage_window_wall',white,x,split,ys[i],ys[i+1],face-t,face);
  }else box('Cottage_window_wall',white,0,split,ys[i],ys[i+1],face-t,face);
 }
 box('Cottage_inscribed_wall',white,split,w,.54,low,d-t,d);
 slope('Cottage_inscribed_upper_wall',white,split,w,d-t,d,low+.025,high,level(low));
 slope('Cottage_rear_gable',white,split,w,0,t,low+.025,high,level(low));
 box('Cottage_end_wall',white,w-t,w,low,high-.025,t,d-t);
 const slopeAngle=(high-low-.025)/(w-split);
 slope('Cottage_dark_roof_fascia',trim,split,w,0,d+.07,low+.145,high+.12,[slopeAngle,0,low+.025-slopeAngle*split]);
 slope('Cottage_signed_roof', '#b9b5a9',split,w,0,d+.04,low+.195,high+.17,[slopeAngle,0,low+.145-slopeAngle*split]);
 box('Cottage_low_roof_edge',trim,-.045,split,4.46,4.56,0,face+.04);
 box('Cottage_low_roof', '#c3bcaa',0,split,4.56,4.60,0,face);
 part('Cottage_vertical_calligraphy','#6a5041',inscription('house',.54,1.77).translate(w-.88,2.28,d+.016));
 box('Cottage_curbside_paving','#a39e8b',0,split,-.15,-.018,face,d+1.22);
 box('Cottage_curbside_paving','#a39e8b',split,w,-.15,-.018,d,d+1.22);
 return finish();
}

// Neither close-up establishes the wall's connection to the signed
// facade. Use a separate local study until an uncropped corner view exists.
export function buildMeihuStoneWall(){
 const {root,box,part,slope,finish}=buildingParts('Meihu_stacked_stone_name_wall');
 root.userData={referenceImages:['visits-04.jpg','sina-06.jpg'].map(f=>'assets/campus-photos-2026-11-21/'+f),
  district:2,registration:'Local facade frame. Relation to cottage corners and compass direction unverified.',estimatedDimensions:true};
 const left=-2.8,right=2.27,crest=x=>2.52+(x-left)*.155;
 const white='#e6e0ce',cap='#454841',mortar='#83705a';
 box('Name_wall_backing',white,left,3.23,0,3.88,-.30,-.04);
 slope('Masonry_mortar_bed',mortar,left,right,-.04,.025,crest(left),crest(right),level(0));
 const shades=['#b49164','#bb986d','#a18563','#b39470','#c2a17c','#ac8c65'];
 let seed=21;const next=()=>{seed=(seed*48271)%2147483647;return seed/2147483647;};
 for(let row=0,y=.012;y<crest(right)-.025;row++){
  const h=.083+next()*.060;
  for(let x=left;x<right-.012;){
   const end=Math.min(x+.20+next()*.43,right);
   const xa=x+.004,xb=end-.005;
   if(crest(xb)>y+.022 && xb>xa+.012){
    const startX=Math.max(xa,left+(y+.022-crest(left))/.155);
    if(startX<xb-.012){
     const lo=Math.min(y+h,crest(startX)-.006),hi=Math.min(y+h,crest(xb)-.006);
     const face=.057+next()*.035;
     slope('Individual_stone_courses',shades[Math.floor(next()*shades.length)],startX,xb,.025,face,lo,hi,level(y+.006));
    }
   }
   x=end;
  }
  y+=h;
 }
 slope('Dark_angled_stone_coping',cap,left,right,-.05,.11,crest(left)+.06,crest(right)+.06,[.155,0,crest(0)]);
 box('Name_wall_edge_trim',cap,right,right+.055,0,crest(right)+.06,-.04,.08);
 box('White_wall_base',cap,right+.055,3.23,0,.36,-.04,.025);
 box('University_name_tablet','#323b38',.22,2.24,1.42,2.10,.094,.158);
 box('University_name_tablet_face','#273331',.26,2.20,1.46,2.06,.158,.172);
 part('University_name_photographic_letters','#dddcd0',inscription('stone',1.91,.51).translate(.28,1.50,.178));
 return finish();
}
