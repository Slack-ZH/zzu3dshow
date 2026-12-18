import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {triangulateCell,clipPolygon} from './vertical-cell.js';

const pixel=(x,z)=>[(x/1920-.5)*1000,(z/3859-.5)*2010];
export const MEDICINE_PLAN={
 mapSize:[1920,3859],aPixels:{west:1080,east:1320,north:515,south:558},
 glassPixels:[1195,1215],dSouthwestPixel:[1100,650],dNortheastPixel:[1205,565],
 aHeight:29.4,towerHeight:32.1,aBase:.22,arcadeHeight:4.6,upperWindowBands:5,
 dWidth:7.2,dGroundTop:3.75,dUpperBase:4.1,dOpenParapetTop:5.5,dRoofBase:7.8,dHeight:8.5,
 removeGeneric:[[7,.606,.138,.063,.012,26],[7,.602,.16,.045,.009,23]]
};
// Photo-read opening centres/widths across A's east facade, from the central
// glass strip toward the east corner. These ratios are estimates, not a survey.
// Rows run top to bottom. Explicit rows matter: the right-hand window/slit
// positions really differ between bands in the new yaw295 photograph.
const eastLeft=[
 [.045,.043],[.119,.047],[.220,.040],[.291,.040],[.347,.013,'slit'],
 [.383,.036],[.443,.038],[.532,.037],[.603,.035]
];
export const MEDICINE_EAST_FACADE={
 source:'assets/vr720/medicine-a-east-windows.jpg',view:[295,-12,55],
 positionRatiosEstimated:true,
 shortLeftColumnsTopToBottom:[[1,5],[0,2],[2,5],[0],[3]],
 rightOpeningsTopToBottom:[
  [[.661,.034],[.706,.011,'slit'],[.742,.031],[.797,.049],[.852,.030],[.901,.028],[.962,.011,'slit']],
  [[.699,.032],[.746,.031],[.801,.052],[.857,.030],[.905,.028],[.962,.011,'slit']],
  [[.668,.034],[.706,.033],[.749,.031],[.829,.030],[.878,.030],[.924,.028],[.962,.011,'slit']],
  [[.705,.033],[.751,.032],[.800,.011,'slit'],[.842,.031],[.886,.030],[.930,.029],[.962,.011,'slit']],
  [[.705,.033],[.753,.032],[.844,.031],[.889,.029],[.934,.027],[.962,.011,'slit']]
 ],
 obscured:'Lowest right-hand band around normalized x .80 is behind a tree; no extra opening is inferred there.'
};
export const MEDICINE_EVIDENCE={
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689404,
 referenceImages:['assets/vr720/medicine-courtyard-front.jpg','assets/vr720/medicine-a-facade.jpg','assets/vr720/medicine-a-right-arcade.jpg','assets/vr720/medicine-a-east-windows.jpg','assets/vr720/medicine-d-junction.jpg','assets/vr720/medicine-official-2026-walk.png'],
 officialReference:'https://www5.zzu.edu.cn/jcyxy/info/1106/4995.htm',
 map:'https://www.zzu.edu.cn/xydt.htm',mapImage:'assets/campus-map.jpg',
 userConfirmation:'A区和D区办公楼',confirmationScope:'Tall building is A area; the low foreground wing is D office building, following the order asked.',
 photographyDate:null,checkedDate:'2026-11-17',modelIsSurveyed:false,interiorModelled:false,
 orientation:'A observed facade faces south; D runs northeast-southwest on its southwest side, registered against the official map.',
 observed:['A five upper window bands and recessed ground arcade on right wing','A east facade explicit short-window/solid-panel and slit pattern from yaw295 close view','A central glazed vertical bay and raised pale roof frame','D two-level wing with glazed door/window bays and four visible upper loggia openings beside A','D upper loggia solid parapets and recessed inner windows','D clearly exposed glazed bay has a four-column large window, upper/lower transom strips and a narrow side window'],
 estimated:['map pixel registration and all dimensions','window subdivisions outside clear photographed portions','ground arcade column count obscured by trees','unseen A rear and east-end envelope','D obscured southwest continuation'],
 excluded:['A1/A2 subdivision','unseen rooms or stairs','D unverified short branch toward road','opposite-road tall portal seen at yaw50','unverified blue roof construction or use']
};

export function buildMedicineComplex({mergeDetails=true}={}){
 const p=MEDICINE_PLAN,root=new THREE.Group();root.name='Medicine_AD_VR_complex';
 root.userData={...MEDICINE_EVIDENCE,district:7,landmarkId:'medicine-ad'};
 const a=new THREE.Group(),d=new THREE.Group(),join=new THREE.Group();
 a.name='Medicine_A_south_exterior';d.name='Medicine_D_diagonal_office';join.name='Medicine_AD_visible_junction';
 for(const [g,id] of [[a,'medicine-a'],[d,'medicine-d'],[join,'medicine-ad-junction']]){g.userData={district:7,landmarkId:id,estimated:true};root.add(g)}
 a.userData.userConfirmedIdentity='A区';d.userData.userConfirmedIdentity='D区办公楼';
 const [west,north]=pixel(p.aPixels.west,p.aPixels.north),[east,south]=pixel(p.aPixels.east,p.aPixels.south);
 const [g0]=pixel(p.glassPixels[0],p.aPixels.south),[g1]=pixel(p.glassPixels[1],p.aPixels.south);
 const palette={stone:'#ccb991',trim:'#d8c8aa',joint:'#ab9d83',glass:'#657f89',frame:'#48575a',floor:'#b8b7a8',back:'#c1b69e'};
 const materials=new Map();let dClip=null;
 const mat=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:c===palette.glass?.35:.85}));return materials.get(c)};
 const add=(parent,name,geo,color,kind)=>{const m=new THREE.Mesh(geo,mat(color));m.name=name;m.castShadow=true;m.receiveShadow=true;m.userData={district:7,kind,estimated:true};parent.add(m);return m};
 const box=(parent,name,x0,x1,y0,y1,z0,z1,color,kind='exterior')=>{
  if(!(x1>x0&&y1>y0&&z1>z0))throw Error('Invalid medicine part '+name);
  if(parent===d&&dClip){const poly=clipPolygon([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],dClip);if(poly.length<3)return null;const m=add(parent,name,triangulateCell(poly,[0,0,y0],[0,0,y1]),color,kind);m.userData.footprint=poly;m.userData.yRange=[y0,y1];return m;}
  const m=add(parent,name,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),color,kind);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData.bounds=[x0,x1,y0,y1,z0,z1];return m;
 };
 const cell=(parent,name,poly,bottom,top,color,kind)=>{const m=add(parent,name,triangulateCell(poly,[0,0,bottom],[0,0,top]),color,kind);m.userData.footprint=poly;m.userData.yRange=[bottom,top];return m;};
 const glazing=(parent,name,x0,x1,y0,y1,z,cols=2,rows=2)=>{
  const edges=(start,end,parts)=>{const weights=Array.isArray(parts)?parts:Array(parts).fill(1),total=weights.reduce((s,v)=>s+v,0);let at=start;return[start,...weights.map(v=>at+=(end-start)*v/total)];};
  const bar=.085,xs=edges(x0,x1,cols),ys=edges(y0,y1,rows),nx=xs.length-1,ny=ys.length-1;
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)box(parent,`${name}_pane_${i}_${j}`,xs[i]+bar/2,xs[i+1]-bar/2,ys[j]+bar/2,ys[j+1]-bar/2,z,z+.065,palette.glass,'glazing');
  for(let i=0;i<=nx;i++)box(parent,`${name}_mullion_${i}`,Math.max(x0,xs[i]-bar/2),Math.min(x1,xs[i]+bar/2),y0,y1,z-.025,z+.09,palette.frame,'window-frame');
  for(let i=0;i<nx;i++)for(let j=0;j<=ny;j++)box(parent,`${name}_transom_${i}_${j}`,xs[i]+bar/2,xs[i+1]-bar/2,Math.max(y0,ys[j]-bar/2),Math.min(y1,ys[j]+bar/2),z-.025,z+.09,palette.frame,'window-frame');
 };
 const wallWithWindows=(parent,name,x0,x1,y0,y1,zBack,zFront,holes)=>{
  const cuts=[x0,x1,...holes.flatMap(h=>[h.x0,h.x1])].sort((x,y)=>x-y).filter((x,i,s)=>!i||x>s[i-1]+1e-7);
  for(let i=0;i<cuts.length-1;i++){
   const l=cuts[i],r=cuts[i+1],h=holes.find(h=>l>=h.x0-1e-8&&r<=h.x1+1e-8);
   if(!h)box(parent,`${name}_wall_${i}`,l,r,y0,y1,zBack,zFront,palette.stone,'facade-wall');
   else{
    if(h.y0>y0)box(parent,`${name}_sill_${i}`,l,r,y0,h.y0,zBack,zFront+(h.sillProjection??0),palette.stone,h.sillProjection?'observed-short-window-panel':'facade-wall');
    if(h.y1<y1)box(parent,`${name}_head_${i}`,l,r,h.y1,y1,zBack,zFront,palette.stone,'facade-wall');
    glazing(parent,`${name}_window_${i}`,l,r,h.y0,h.y1,zBack+.05,h.cols??2,h.rows??2);
   }
  }
 };
 // The unobserved rear remains a labelled simple volume. South windows occupy
 // real recesses in a separate skin; their glazing is never painted on a wall.
 for(const [side,x0,x1] of [['west',west,g0],['east',g1,east]]){
  box(a,`A_${side}_rear_envelope`,x0,x1,p.arcadeHeight,p.aHeight,north,south-1.05,palette.back,'unverified-rear-envelope');
  box(a,`A_${side}_roof`,x0,x1,p.aHeight,p.aHeight+.32,north,south,palette.trim,'roof');
  box(a,`A_${side}_ground_rear`,x0,x1,p.aBase,p.arcadeHeight,north,south-5.8,palette.back,'unverified-ground-rear');
 }
 // Visible right-wing arcade has a real setback. West ground is largely
 // concealed by D and vegetation, and is left as a conservative outer shell.
 box(a,'A_west_concealed_ground',west,g0,p.aBase,p.arcadeHeight,south-5.8,south-.15,palette.back,'occluded-ground-envelope');
 const cols=7,arcadeSpan=east-g1;
 for(let i=0;i<cols;i++){
  const x=g1+(arcadeSpan-.9)*i/(cols-1);
  box(a,`A_arcade_column_${i}`,x,x+.9,p.aBase,p.arcadeHeight,south-1.25,south,palette.stone,'arcade-column');
 }
 box(a,'A_arcade_soffit',g1,east,p.arcadeHeight,p.arcadeHeight+.42,south-1.05,south,palette.trim,'arcade-soffit');
 box(a,'A_west_soffit',west,g0,p.arcadeHeight,p.arcadeHeight+.42,south-1.05,south,palette.trim,'facade-band');
 // Five photographed upper window bands; these are not a room/floor inventory.
 const bandBase=5.12,bandHeight=(p.aHeight-bandBase)/5;
 for(const [side,x0,x1,count] of [['west',west,g0,25],['east',g1,east,16]]){
  const pitch=(x1-x0)/count;
  for(let row=0;row<5;row++){
   const y0=bandBase+row*bandHeight,y1=y0+bandHeight,holes=[];
   if(side==='east'){
    const photoRow=4-row,openings=[...eastLeft,...MEDICINE_EAST_FACADE.rightOpeningsTopToBottom[photoRow]],span=x1-x0;
    for(let c=0;c<openings.length;c++){
     const [at,ratio,type]=openings[c],short=c<eastLeft.length&&MEDICINE_EAST_FACADE.shortLeftColumnsTopToBottom[photoRow].includes(c);
     const center=x0+span*at,width=span*ratio;
     holes.push({x0:center-width/2,x1:center+width/2,y0:short?y0+bandHeight*.36:y0+.40,y1:y1-.45,cols:type==='slit'?1:2,sillProjection:short?.22:0});
    }
   }else for(let c=0;c<count;c++){
    const narrow=[4,15,19].includes(c),fraction=narrow?.25:.66,center=x0+(c+.5)*pitch,width=pitch*fraction;
    holes.push({x0:center-width/2,x1:center+width/2,y0:y0+.40,y1:y1-.45,cols:narrow?1:2});
   }
   wallWithWindows(a,`A_${side}_band_${row}`,x0,x1,y0,y1,south-1.05,south,holes);
  }
  box(a,`A_${side}_base_band`,x0,x1,p.arcadeHeight+.42,bandBase,south-1.05,south,palette.trim,'facade-band');
 }
 // Raised glass strip and its pale stone frame. No A1/A2 boundary is inferred.
 box(a,'A_glass_tower_back',g0,g1,p.aBase,p.towerHeight,north,south-1.2,palette.back,'unverified-rear-envelope');
 glazing(a,'A_central_glass_lower',g0+3.4,g1-.40,p.aBase,p.aHeight+.32,south-1.1,3,12);
 glazing(a,'A_central_glass_upper',g0+.40,g1-.40,p.aHeight+.32,p.towerHeight-.75,south-1.1,4,1);
 box(a,'A_tower_left_front_wall',g0+.4,g0+3.4,p.aBase,p.aHeight+.32,south-1.2,south,palette.stone,'stepped-glass-border');
 for(const [l,r] of [[g0,g0+.40],[g1-.40,g1]])box(a,`A_tower_edge_${l}`,l,r,p.aBase,p.towerHeight-.75,south-1.2,south,palette.stone,'tower-frame');
 box(a,'A_tower_raised_lintel',g0,g1,p.towerHeight-.75,p.towerHeight,south-1.2,south,palette.stone,'tower-frame');
 for(let i=0;i<5;i++){const x=g0+.9+(g1-g0-1.8)*i/4;box(a,`A_roof_frame_accent_${i}`,x-.16,x+.16,p.towerHeight-.63,p.towerHeight-.31,south,south+.16,palette.trim,'observed-roof-accent');}
 box(a,'A_tower_roof',g0,g1,p.towerHeight,p.towerHeight+.25,north,south,palette.trim,'roof');
 // The glass entry pavilion below the tower connects to D at the observed end.
 const lobbyFront=south+2.8;
 box(join,'AD_lobby_roof',g0,g1,7.8,8.5,south,lobbyFront,palette.stone,'junction-roof');
 for(const [l,r] of [[g0,g0+.55],[g1-.55,g1]])box(join,`AD_lobby_pier_${l}`,l,r,p.aBase,7.8,south,lobbyFront,palette.stone,'junction-pier');
 glazing(join,'AD_low_glass',g0+.55,g1-.55,p.aBase,7.8,lobbyFront-.70,4,3);
 // D's long axis follows the mapped NE-SW wing. Only this visible wing is
 // reconstructed; its hidden short branch and rooms are not invented.
 const sw=pixel(...p.dSouthwestPixel),ne=pixel(...p.dNortheastPixel),dx=ne[0]-sw[0],dz=ne[1]-sw[1],length=Math.hypot(dx,dz);
 d.position.set(sw[0],0,sw[1]);d.rotation.y=Math.atan2(-dz,dx);
 dClip=[-Math.sin(d.rotation.y),Math.cos(d.rotation.y),sw[1]-lobbyFront];
 d.userData.length=length;d.userData.direction='northeast-southwest';
 const half=p.dWidth/2,bay=length/8;
 box(d,'D_ground_slab',0,length,.10,p.aBase,-half,half,palette.floor,'floor-slab');
 box(d,'D_upper_slab',0,length,p.dGroundTop,p.dUpperBase,-half,half,palette.floor,'floor-slab');
 box(d,'D_roof',0,length,p.dRoofBase,p.dHeight,-half,half,palette.stone,'roof');
 // Interior-facing rear wall is an unverified plain shell, without room doors.
 box(d,'D_rear_shell',0,length,p.aBase,p.dGroundTop,-half,-half+.30,palette.back,'unverified-rear-envelope');
 box(d,'D_rear_upper_shell',0,length,p.dUpperBase,p.dRoofBase,-half,-half+.30,palette.back,'unverified-rear-envelope');
 for(let i=0;i<=8;i++){
  const x=i*bay,l=Math.max(0,x-.42),r=Math.min(length,x+.42);
  box(d,`D_lower_column_${i}`,l,r,p.aBase,p.dGroundTop,half-.8,half,palette.stone,'D-column');
  box(d,`D_upper_column_${i}`,l,r,p.dUpperBase,p.dRoofBase,half-.8,half,palette.stone,'D-column');
 }
 for(let i=0;i<8;i++){
  const l=i*bay+.42,r=(i+1)*bay-.42;
  if(i<4){
   // Glazed door/window bays are directly visible in the SW part of the facade.
   glazing(d,`D_ground_glazed_${i}`,l,r,p.aBase,p.dGroundTop-.2,half-2.1,3,2);
   box(d,`D_ground_glazed_head_${i}`,l,r,p.dGroundTop-.2,p.dGroundTop,half-2.15,half-.8,palette.stone,'D-door-head');
   const span=r-l;
   // Only this clearly exposed bay supports the detailed large-window / side-
   // slit arrangement. The other tree-obscured bays keep estimated divisions.
   const openings=i===2?[
    {x0:l+span*.11,x1:l+span*.68,y0:4.48,y1:7.38,cols:[.20,.30,.30,.20],rows:[.23,.54,.23]},
    {x0:l+span*.83,x1:l+span*.91,y0:4.48,y1:7.38,cols:1,rows:[.23,.54,.23]}
   ]:[{x0:l+.28,x1:r-.28,y0:4.48,y1:7.38,cols:3}];
   wallWithWindows(d,`D_upper_glazed_${i}`,l,r,p.dUpperBase,p.dRoofBase,half-2.2,half-1.2,openings);
  }else{
   // Four observed NE loggia openings: solid front parapets, air above and
   // small inner windows set back behind the external column line.
   box(d,`D_loggia_parapet_${i}`,l,r,p.dUpperBase,p.dOpenParapetTop,half-.48,half,palette.stone,'D-loggia-parapet');
   glazing(d,`D_loggia_inner_window_${i}`,l+.4,r-.4,5.75,7.35,-half+.35,2,1);
   // Lower portion is occluded by hedges; keep the shell inset, not a guessed
   // through-passage across every bay.
   box(d,`D_occluded_lower_shell_${i}`,l,r,p.aBase,p.dGroundTop,-half+.30,half-2.3,palette.back,'occluded-ground-envelope');
  }
 }
 // Thin geometric infill joins D's oblique roof to the low entry pavilion.
 // Its south/north edges meet the two bodies instead of intersecting them.
 d.updateMatrixWorld(true);
 const left=new THREE.Vector3(length,0,-half).applyMatrix4(d.matrixWorld),right=new THREE.Vector3(length,0,half).applyMatrix4(d.matrixWorld);
 const t=(lobbyFront-left.z)/(right.z-left.z),cutX=left.x+t*(right.x-left.x);
 const poly=[[cutX,lobbyFront],[right.x,right.z],[right.x,lobbyFront]];
 cell(join,'AD_oblique_roof_join',poly,7.8,8.5,palette.stone,'junction-roof');
 cell(join,'AD_oblique_ground_join',poly,.10,p.aBase,palette.floor,'junction-floor');
 // Model carries the observed stone marker's form and transcription only.
 const stone=new THREE.Mesh(new THREE.BoxGeometry(10.6,2.2,.72),mat('#c9c4ad'));stone.name='Medicine_name_stone';stone.position.set((g0+g1)/2,.22+1.1,lobbyFront+10.5);stone.userData={district:7,observedText:'基础医学院',kind:'name-stone',estimated:true};root.add(stone);
 root.userData.registration={aPixels:p.aPixels,dSouthwestPixel:p.dSouthwestPixel,dNortheastPixel:p.dNortheastPixel};
 if(mergeDetails){
  for(const parent of [a,d,join]){
   const batches=new Map();
   for(const m of [...parent.children])if(m.isMesh){m.updateMatrix();const geo=m.geometry.clone().applyMatrix4(m.matrix),key=m.material.uuid;geo.deleteAttribute('uv');if(!batches.has(key))batches.set(key,{material:m.material,geometries:[]});batches.get(key).geometries.push(geo);parent.remove(m);m.geometry.dispose()}
   for(const {material,geometries}of batches.values()){const all=geometries.map(g=>g.index?g.toNonIndexed():g);const combined=mergeGeometries(all,false);const m=new THREE.Mesh(combined,material);m.name=parent.name+'_batch';m.userData={district:7,estimated:true,sourcePieces:geometries.length};m.castShadow=true;m.receiveShadow=true;parent.add(m);for(const geo of new Set([...geometries,...all]))geo.dispose()}
  }
 }
 root.updateMatrixWorld(true);return root;
}
