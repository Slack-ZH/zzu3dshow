import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

export const SOUTHEAST_GATE_PLAN=Object.freeze({
 mapSize:[1920,3859],anchorPixel:[1738,2315],uncertaintyPixels:[15,15],district:5,
 groundY:.62,facing:'east',boothBounds:[-8,0,-13,-7.8],boothHeight:3.8,
 mapImage:'assets/new-gates/map-southeast-grid.jpg'
});
export const SOUTHEAST_GATE_EVIDENCE=Object.freeze({
 source:'https://www.zzu.edu.cn/info/1217/86305.htm',published:'2025-06-26',
 secondarySource:'https://yuqing.hnr.cn/yxwjcsy/article/1/1959973399157944322',secondaryPublished:'2025-08-25',
 checked:'2026-11-17',photographyDate:null,modelIsSurveyed:false,interiorModelled:false,
 images:['assets/new-gates/official-southeast.jpg','assets/new-gates/broadcast-southeast-open.png','assets/new-gates/broadcast-southeast-info.png'],
 observed:['east-facing gate opposite Fengyang Street','north brick guard booth with pale flat roof and visible east window/south door',
  'low brick boundary wings','central planted divider','red pedestrian paving','north landscape boulder',
  'small circular fountain basin inside entrance','no overhead gatehouse'],
 estimated:['map anchor obscured by label','all scene dimensions','booth depth and hidden envelope',
  'bar spacing and pedestrian hardware counts','boulder outline and basin depth'],
 excluded:['background laboratory building reconstruction','temporary umbrellas and people','fountain jet operating state',
  'exact control hardware and current traffic rules','unseen rooms and equipment'],
 units:'normalized scene units, not surveyed metres'
});

export function buildSoutheastGate({mergeDetails=true}={}){
 const p=SOUTHEAST_GATE_PLAN,root=new THREE.Group();root.name='Southeast_gate_2025';
 root.position.set((p.anchorPixel[0]/p.mapSize[0]-.5)*1000,0,(p.anchorPixel[1]/p.mapSize[1]-.5)*2010);
 root.userData={...SOUTHEAST_GATE_EVIDENCE,district:p.district,registration:p};
 const mats=new Map();
 const material=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.88}));return mats.get(c);};
 const c={brick:'#925b47',stone:'#dddcd1',glass:'#526e76',road:'#6a7473',red:'#a55a4c',grass:'#718853',metal:'#65716c',white:'#e0e3da'};
 const group=name=>{const g=new THREE.Group();g.name=name;g.userData={district:p.district};root.add(g);return g;};
 const ground=group('Southeast_local_surfaces'),booth=group('Southeast_north_booth'),walls=group('Southeast_low_boundary'),furniture=group('Southeast_visible_site_elements');
 const add=(parent,name,geo,color,role)=>{const m=new THREE.Mesh(geo,material(color));m.name=name;m.userData={district:p.district,role,estimated:true};m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const box=(g,name,x0,x1,y0,y1,z0,z1,color,role='structure')=>{
  if(!(x1>x0&&y1>y0&&z1>z0))throw Error(name+' invalid bounds');
  const m=add(g,name,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),color,role);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData.bounds=[x0,x1,y0,y1,z0,z1];return m;
 };
 const poly=(name,points,y0,y1,color,role)=>{
  const shape=new THREE.Shape();points.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const m=add(ground,name,new THREE.ExtrudeGeometry(shape,{depth:y1-y0,bevelEnabled:false}),color,role);m.rotation.x=-Math.PI/2;m.position.y=y0;return m;
 };
 box(ground,'Southeast_ground',-30,15,-1,.05,-23,23,'#a8ba91','ground');
 const edge=[[-30,8.5],[-19,8.5],[-12,5.1],[3,5.1],[9,8.2],[15,10.3]];
 poly('Southeast_road',[...edge.map(([x,z])=>[x,-z]),...edge.slice().reverse()],.05,p.groundY,c.road,'road');
 for(const sign of [-1,1])poly('Southeast_red_walk_'+sign,[...edge.map(([x,z])=>[x,z*sign]),...edge.slice().reverse().map(([x,z])=>[x,(z+2.6)*sign])],.05,p.groundY+.01,c.red,'walk');
 const [x0,x1,z0,z1]=p.boothBounds,roof=p.groundY+p.boothHeight;
 box(booth,'Southeast_booth_pad',x0-.15,x1+.15,.05,p.groundY,z0-.15,z1+.15,'#b3b6ad','base');
 box(booth,'Southeast_booth_shell',x0,x1,p.groundY,roof,z0,z1,c.brick);
 box(booth,'Southeast_booth_roof',x0-.35,x1+.35,roof,roof+.32,z0-.35,z1+.35,c.stone);
 box(booth,'Southeast_east_window',x1+.015,x1+.035,1.5,3.45,-12.4,-8.5,c.glass,'facade');
 for(const z of [-12.4,-10.45,-8.5])box(booth,'Southeast_window_jamb_'+z,x1+.04,x1+.10,1.44,3.51,z-.05,z+.05,c.stone,'facade');
 for(const y of [1.5,2.7,3.45])box(booth,'Southeast_window_transom_'+y,x1+.04,x1+.10,y-.045,y+.045,-12.35,-8.55,c.stone,'facade');
 box(booth,'Southeast_south_door',-5.4,-3.8,p.groundY,3.22,z1+.015,z1+.035,'#344b4c','facade');
 for(const x of [-5.4,-3.8])box(booth,'Southeast_door_jamb_'+x,x-.06,x+.06,p.groundY,3.29,z1+.04,z1+.12,c.stone,'facade');
 box(booth,'Southeast_door_head',-5.34,-3.86,3.22,3.34,z1+.04,z1+.12,c.stone,'facade');
 box(booth,'Southeast_door_canopy',-5.8,-3.4,3.43,3.55,z1,z1+1.0,c.stone,'canopy');
 // Both low boundary wings are directly visible; no spanning gatehouse.
 for(const [a,b]of [[-22,-13.36],[8.1,22]]){
  box(walls,'Southeast_boundary_'+a,.6,1.35,p.groundY,2.35,a,b,c.brick);
  box(walls,'Southeast_boundary_cap_'+a,.52,1.43,2.35,2.62,a-.08,b+.08,c.stone);
 }
 const island=[[-10,-.9],[2.4,-.9],[3.2,-.4],[3.2,.4],[2.4,.9],[-10,.9]];
 poly('Southeast_island_curb',island,p.groundY,p.groundY+.22,'#bebfb1','island');
 poly('Southeast_island_planting',[[-9.8,-.70],[2.3,-.70],[2.97,-.3],[2.97,.3],[2.3,.70],[-9.8,.70]],p.groundY+.22,p.groundY+.28,c.grass,'planting');
 // Keep access hardware in the open configuration shown in the later image.
 for(const sign of [-1,1]){
  const z=sign*1.25;
  box(furniture,'Southeast_vehicle_cabinet_'+sign,-3.2,-2.6,p.groundY,1.85,z-.25,z+.25,'#b09261');
  box(furniture,'Southeast_vehicle_head_'+sign,-3.24,-2.56,1.85,1.98,z-.28,z+.28,'#3c4541');
  for(let k=0;k<3;k++){
   const q=sign*(5.55+k*.85);
   box(furniture,'Southeast_walk_unit_'+sign+'_'+k,-2.5,-1.4,p.groundY,1.65,q-.09,q+.09,c.metal,'access');
  }
  for(const x of [-12,-9,-6])box(furniture,'Southeast_rail_post_'+sign+'_'+x,x,x+.07,p.groundY,1.65,sign*5.25-.035,sign*5.25+.035,c.white,'rail');
  box(furniture,'Southeast_rail_top_'+sign,-12,-5.93,1.65,1.72,sign*5.25-.045,sign*5.25+.045,c.white,'rail');
  for(let x=-11.7;x<-6;x+=.4)box(furniture,'Southeast_rail_bar_'+sign+'_'+x,x,x+.03,p.groundY+.08,1.65,sign*5.25-.02,sign*5.25+.02,c.white,'rail');
 }
 // A visible small round basin sits behind the divider. No permanent water jet.
 const basin=add(furniture,'Southeast_round_basin',new THREE.CylinderGeometry(3.3,3.3,.35,48),'#414b47','basin');basin.position.set(-19,p.groundY+.175,0);
 const water=add(furniture,'Southeast_basin_water',new THREE.CylinderGeometry(2.96,2.96,.015,48),'#729895','water');water.position.set(-19,p.groundY+.36,0);
 const stone=add(furniture,'Southeast_north_landscape_boulder',new THREE.IcosahedronGeometry(1,1),'#a9ada0','landscape');stone.scale.set(3.2,2.0,4.0);stone.rotation.y=.42;stone.position.set(4.7,2.3,-18.3);
 const flowerbed=add(furniture,'Southeast_boulder_bed',new THREE.CylinderGeometry(1,1,.24,32),'#799057','landscape');flowerbed.scale.set(4.1,1,5.0);flowerbed.position.set(4.7,.74,-18.3);
 // Minimal photographed crossing stripes without operating-hours/route labels.
 for(let z=-8.8;z<9;z+=1.3)box(ground,'Southeast_crossing_'+z,10,13,p.groundY+.015,p.groundY+.025,z,z+.55,c.white,'marking');
 root.userData.view={position:[55,26,33],target:[-4,1.5,0]};
 if(mergeDetails)for(const parent of [ground,booth,walls,furniture]){
  const batches=new Map();
  for(const m of [...parent.children]){m.updateMatrix();let g=m.geometry.clone().applyMatrix4(m.matrix);g.deleteAttribute('uv');if(g.index)g=g.toNonIndexed();const key=m.material.uuid;if(!batches.has(key))batches.set(key,{material:m.material,geometries:[],sources:[]});const bucket=batches.get(key);bucket.geometries.push(g);bucket.sources.push({name:m.name,...m.userData});parent.remove(m);m.geometry.dispose();}
  for(const {material,geometries,sources}of batches.values()){const m=new THREE.Mesh(mergeGeometries(geometries,false),material);m.name=parent.name+'_batch_'+material.color.getHexString();m.userData={district:p.district,sourcePieces:sources};m.castShadow=true;m.receiveShadow=true;parent.add(m);geometries.forEach(g=>g.dispose());}
 }
 root.updateMatrixWorld(true);return root;
}
