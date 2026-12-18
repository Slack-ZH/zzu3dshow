import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

export const NORTHEAST_GATE_PLAN=Object.freeze({
 mapWidth:1920,mapHeight:3859,anchorPixel:[1740,1180],anchorUncertaintyPixels:[15,12],district:11,
 groundY:.62,boothBounds:[-9,-1,-13,-8.4],boothHeight:3.5,
 carriagewayHalfWidth:4.65,islandHalfWidth:.72,islandWest:-6,islandEast:5,
 mapReadout:'assets/new-gates/map-northeast-grid.jpg',
 // Relative to the pixel-derived gate anchor, X increases toward Changchun Rd.
 facing:'east',approachFromCampus:'west',roadConnection:'Ningyun Road east end / Changchun Road west side'
});
export const NEW_GATES_EVIDENCE=Object.freeze({
 officialSource:'https://www.zzu.edu.cn/info/1217/86305.htm',officialPublished:'2025-06-26',opened:'2025-06-26',
 imageSource:'https://yuqing.hnr.cn/yxwjcsy/article/1/1959973399157944322',imagePublished:'2025-08-25',photographyDate:null,
 checkedDate:'2026-11-17',mapSource:'https://www.zzu.edu.cn/xydt.htm',mapImage:'assets/campus-map.jpg',
 referenceImages:['assets/new-gates/broadcast-northeast-info.png','assets/new-gates/broadcast-northeast-open.png','assets/new-gates/broadcast-map.png'],
 observed:['single-storey brick guard booth on north side with pale flat roof','low brick and black metal fence wings','red pedestrian strips and pedestrian access hardware on both sides','central planted island between vehicle openings','no overhead gatehouse spanning the road'],
 orientationBasis:'The aerial explicitly marks west toward image top and Changchun Road north toward image right; the reverse ground view looks east from campus toward Shengheyuan.',
 estimated:['all geometric dimensions','gate anchor within a map-label-obscured zone','fence bar spacing, roof depth and island corner radii','display subdivision of pedestrian gates; exact count obscured','plain opaque hidden booth faces without invented windows or doors'],
 excluded:['Shengheyuan gate across the external road','undocumented rear rooms or equipment','exact traffic-control/signalling plan','transient people, scooters and umbrellas','current operating hours'],
 modelIsSurveyed:false,interiorModelled:false,scope:'Northeast gate only; other 2025 gates remain source references'
});

export function buildNortheastGate({mergeDetails=true}={}){
 const p=NORTHEAST_GATE_PLAN,root=new THREE.Group();root.name='Northeast_gate_2025';
 root.position.set((p.anchorPixel[0]/p.mapWidth-.5)*1000,0,(p.anchorPixel[1]/p.mapHeight-.5)*2010);
 root.userData={...NEW_GATES_EVIDENCE,district:p.district,landmarkId:'northeast-gate',registration:p};
 const group=(name,data={})=>{const g=new THREE.Group();g.name=name;g.userData={district:p.district,estimatedDimensions:true,...data};root.add(g);return g;};
 const booth=group('Northeast_guard_booth',{identity:'north-side guard booth',hiddenFaces:'plain shells; openings not inferred'}),wings=group('Northeast_low_fence_wings'),access=group('Northeast_visible_access_hardware',{hardwarePose:'photographed configuration; not an access policy'}),land=group('Northeast_gate_local_surfaces',{basis:'visible road apron and pedestrian strips; no external street reconstruction'});
 const mats=new Map(),material=color=>{if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}));return mats.get(color);};
 const c={brick:'#936351',stone:'#dadbd3',glass:'#52696d',fence:'#414845',red:'#a75d55',white:'#e4e7df',road:'#6e7775',curb:'#b9bfb6',grass:'#6b8759',blue:'#598ba2',metal:'#a7b4af'};
 const box=(g,name,x0,x1,y0,y1,z0,z1,color,role='solid')=>{
  if(!(x1>x0&&y1>y0&&z1>z0))throw Error(name+' invalid bounds');
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),material(color));m.name=name;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData={district:p.district,role,estimatedDimensions:true,bounds:[x0,x1,y0,y1,z0,z1]};m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
 };
 const polygon=(g,name,points,y0,y1,color,role)=>{
  const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:y1-y0,bevelEnabled:false}),material(color));mesh.rotation.x=-Math.PI/2;mesh.position.y=y0;mesh.name=name;mesh.userData={district:p.district,role,estimatedDimensions:true,footprint:points};mesh.receiveShadow=true;g.add(mesh);return mesh;
 };
 // Ground support extends only beneath the photographed entrance apron. The
 // official map puts the new gate east of the old approximate campus ground.
 box(land,'Gate_local_ground',-28,12,-1,.05,-16,16,'#a6b78f','ground');
 const edge=[[-28,7.1],[-15,6.2],[-7,4.65],[7,4.65],[12,6.0]];
 polygon(land,'Gate_carriageway',[...edge.map(([x,z])=>[x,-z]),...edge.slice().reverse()],.05,p.groundY,c.road,'road');
 for(const side of [-1,1]){
  const inner=edge.map(([x,z])=>[x,z*side]),outer=edge.map(([x,z])=>[x,(z+3.1)*side]);
  polygon(land,'Gate_red_walk_'+side,[...inner,...outer.slice().reverse()],.05,p.groundY+.01,c.red,'walk');
 }
 // North booth: only the lane-facing window is positively readable in the
 // reverse photo. Its opaque other sides do not claim an interior floor plan.
 const [bx0,bx1,bz0,bz1]=p.boothBounds,roof=p.groundY+p.boothHeight;
 box(booth,'Booth_base_pad',bx0-.08,bx1+.08,.05,p.groundY,bz0-.08,bz1+.08,c.curb,'base');
 box(booth,'Booth_brick_shell',bx0,bx1,p.groundY,roof,bz0,bz1,c.brick);
 box(booth,'Booth_flat_roof',bx0-.3,bx1+.3,roof,roof+.32,bz0-.3,bz1+.3,c.stone);
 box(booth,'Booth_low_plinth',bx0-.08,bx1+.08,p.groundY,p.groundY+.12,bz1,bz1+.08,c.curb,'trim');
 const wx0=-7.6,wx1=-5.8,wy0=1.2,wy1=3.35;
 box(booth,'Booth_visible_window',wx0,wx1,wy0,wy1,bz1+.012,bz1+.025,c.glass,'facade-detail');
 for(const x of [wx0,wx1])box(booth,'Booth_window_jamb_'+x,x-.055,x+.055,wy0-.055,wy1+.055,bz1+.03,bz1+.09,c.stone,'facade-detail');
 for(const y of [wy0,wy1,wy1-.55])box(booth,'Booth_window_transom_'+y,wx0+.055,wx1-.055,y-.04,y+.04,bz1+.03,bz1+.09,c.stone,'facade-detail');
 // Low boundary wings, with real gaps between bars rather than a black wall.
 for(const side of [-1,1]){
  const z=side*8.5;
  box(wings,'Wing_base_'+side,-.6,7.6,p.groundY,p.groundY+.48,z-.24,z+.24,c.brick);
  for(const x of [-.6,3.25,7.1]){
   box(wings,'Wing_brick_pier_'+side+'_'+x,x,x+.5,p.groundY+.48,2.5,z-.31,z+.31,c.brick);
   box(wings,'Wing_pier_cap_'+side+'_'+x,x-.06,x+.56,2.5,2.65,z-.37,z+.37,c.stone);
  }
  for(const [a,b]of [[-.1,3.25],[3.75,7.1]]){
   for(const y of [1.2,2.36])box(wings,'Fence_rail_'+side+'_'+a+'_'+y,a,b,y,y+.055,z-.055,z+.055,c.fence,'fence');
   for(let x=a+.12;x<b-.05;x+=.22)box(wings,'Fence_bar_'+side+'_'+x,x,x+.045,1.255,2.36,z-.035,z+.035,c.fence,'fence');
  }
  box(wings,'Visible_outer_return_'+side,7.1,7.6,p.groundY,2.1,side<0?-12:8.81,side<0?-8.81:12,c.brick);
  box(wings,'Visible_outer_return_cap_'+side,7.04,7.66,2.1,2.25,side<0?-12.06:8.81,side<0?-8.81:12.06,c.stone);
 }
 // Planted island has a rounded visible west nose. This is one low solid
 // base with a shallow inset green top, not invented landscaping inventory.
 const island=[[-6,-.32],[-5.6,-.72],[5,-.72],[5,.72],[-5.6,.72],[-6,.32]];
 polygon(land,'Central_island_curb',island,p.groundY,p.groundY+.22,c.curb,'island');
 polygon(land,'Central_island_planting',[[-5.75,-.27],[-5.45,-.52],[4.8,-.52],[4.8,.52],[-5.45,.52],[-5.75,.27]],p.groundY+.22,p.groundY+.27,c.grass,'planting');
 // Visible vehicle-control cabinets and horizontal arms. No overhead gate.
 for(const side of [-1,1]){
  const z=side*1.03;
  box(access,'Vehicle_cabinet_'+side,.1,.58,p.groundY,1.85,z-.21,z+.21,'#ab8b67');
  box(access,'Vehicle_cabinet_head_'+side,.07,.61,1.85,1.98,z-.24,z+.24,c.fence);
  const arm0=side<0?-4.5:1.24,arm1=side<0?-1.24:4.5;
  box(access,'Photographed_vehicle_arm_'+side,.25,.34,1.55,1.64,arm0,arm1,c.white,'vehicle-arm');
  for(let zt=arm0+.2;zt<arm1-.3;zt+=.65)box(access,'Arm_red_band_'+side+'_'+zt,.235,.25,1.55,1.64,zt,zt+.25,'#a7584b','paint');
  // Guardrails line the red pedestrian strips, parallel to the roadway.
  for(const x of [-7,-4,-1,2.5])box(access,'Walk_rail_post_'+side+'_'+x,x,x+.075,p.groundY,1.64,side*4.85-.04,side*4.85+.04,c.white,'rail');
  box(access,'Walk_rail_top_'+side,-7,2.575,1.64,1.71,side*4.85-.05,side*4.85+.05,c.white,'rail');
  for(let x=-6.7;x<2.5;x+=.42)box(access,'Walk_rail_bar_'+side+'_'+x,x,x+.035,p.groundY+.13,1.64,side*4.85-.025,side*4.85+.025,c.white,'rail');
  // Two displayed walking channels, a deliberately estimated subdivision.
  for(let i=0;i<3;i++){
   const zt=side*(5.45+i*1.02);
   box(access,'Pedestrian_unit_'+side+'_'+i,-.7,.3,p.groundY,1.64,zt-.10,zt+.10,c.metal);
   box(access,'Pedestrian_blue_panel_'+side+'_'+i,-.72,-.70,1.1,1.62,zt-.095,zt+.095,c.blue,'panel');
  }
 }
 // Minimal observed white lane markings. Direction arrows/signalling and
 // published opening schedules are not replicated as current traffic rules.
 for(const side of [-1,1])for(const [a,b]of [[-26,-19],[-16,-11]])box(land,'Approach_white_line_'+side+'_'+a,a,b,p.groundY+.012,p.groundY+.018,side*2.6-.035,side*2.6+.035,c.white,'marking');
 root.userData.view={position:[root.position.x-30,17,root.position.z+22],target:[root.position.x,1.5,root.position.z]};
 if(mergeDetails)for(const parent of [booth,wings,access,land]){
  const batches=new Map();for(const m of [...parent.children])if(m.isMesh){m.updateMatrix();const geo=m.geometry.clone().applyMatrix4(m.matrix);geo.deleteAttribute('uv');const key=m.material.uuid;if(!batches.has(key))batches.set(key,{material:m.material,geometry:[],sources:[]});batches.get(key).geometry.push(geo);batches.get(key).sources.push({name:m.name,...m.userData});parent.remove(m);m.geometry.dispose();}
  for(const {material,geometry,sources}of batches.values()){const parts=geometry.map(g=>g.index?g.toNonIndexed():g),m=new THREE.Mesh(mergeGeometries(parts,false),material);m.name=parent.name+'_batch_'+material.color.getHexString();m.userData={district:p.district,sourcePieces:sources,estimatedDimensions:true};m.castShadow=true;m.receiveShadow=true;parent.add(m);for(const geo of new Set([...geometry,...parts]))geo.dispose();}
 }
 root.updateMatrixWorld(true);return root;
}
