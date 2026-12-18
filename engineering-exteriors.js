import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// Binary ink mask from the front plate on applied-00.jpg. Source corners
// in the 846 x 564 photo: (259,254), (596,201), (599,266), (258,301).
const MECHANICS_SIGN='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAERgMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAyYDAABAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOYAM2A/8E4AHAEAB/+ETABgAAAAAAADiP8YcAAAAAAAAAAAAAAAAAD/+PjwP/D/4B4B/8O/hkw8eAAAAAAAA/z/GHAAAAAAAAAAAAAAAAAADzjgODAA/OAyAZ/AEYJ8P/wAAAAAAAO4RhhgAAAAAAAAAAAAAAAAAAYYwBhwAAAg8QAYABGP/j0MAAAAAAAAGAYYYAAAAAAAAAAAAAAAAAAMGAAAdMAIIeHgGAafjgY4DAAAAAAAADAMGCAAAAAAAAAAAAAAAAAADBgAwAHx/DH/8BgCAQwCOPgAAAAAAABwHBggAAAAAAAAAAAAAAAAAAwYAIAAMPHwAAAYAACDgDAAAAAAAAAAYBgYIAAAAAAAAAAAAAAAAAAYMPnwwDAwgAAAGAADADghfAAAAAAAAMAwGCAAAAAAAAAAAAAAAAAAODBHeP/gMQD9gBgHAAAwIHAAAAAAAAHAMBggAAAAAAAAAAAAAAAAAPBwAgBAYA8ATIAYBx8P/jwgAAAAAAABgGAYYAAAAAAAAAAAAAAAAAHg8AYAAGAPwAgAGAMHD/88IAAAAAAAAwDgHGAAAAAAAAAAAAAAAAAAQOAOAAHg/PGMB//BBABgMLQAAAAAAAP8/w/gAAAAAAAAAAAAAAAAAAAADAAA4PBx/8P/4b+AwDGcAAAAAAAH/P8HwAAAAAAAAAAAAAAAAAAAAAAAAABAAMfAAAG/wOAzHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/////AAAAAAAAAAAAAAAAAAAAAAAAAAAAH8AAAAAAAAAAAAAAAAADv///////////gAAAAAAAAAAAH7/////////AAAAAAAAAAAAAAAAAAAAAAA//////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7///////////////wYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAceZGDAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAwAAAAAAAAAAAAAAAAAHMESJkwcOETxmRAIAIAAACAARBI4A7Z87jQaAAAAAAAAAAAAAAAAAAzBkixMGDBkwxmYiz3BGXhxjO+2MQQWEIEmEAAAAAAAAAAAAAAAAAAEwfIsTDEwbEYZGMJhA5hkYYCCFCGEFxCFJhAAAAAAAAAAAAAAAAAAAsESPEwxOHxkGxjgQYOcJGGIwxw4TAWcxyGWAAAAAAAAAAAAAAAAAB5FEiRMETB8Rhs4MkDDhwQTjOMIMGyAkIcgkgAAAAAAAAAAAAAAAAAMP7nizRkwXEYZJBJAQoNEA8iDCCAktJCNLJ4AAAAAAAAAAAAAAAAAAAAAAY8PMMbz+SWTJEbRbFpY0xw/J7Qf7PQOAAAAAAAAAAAAAAAAAAAAAAAAAABAcNnngx3G+HhyePMcOQMQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';

const dayFolder='assets/campus-exterior-2026-11-20/';
// Visible red strokes on welcome-02.jpg, source pixels (1080,1055)-(1180,1218).
const CIVIL_STONE_INK='AAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAB8AAAAAAAA+AAAAAAAD/gAAOAAAB/8AADzwAA//AAB/8AAP/wAA//gAH/+AAP/4AB//gAD/+AAf/4AA//gADv8AAP/8AAQ/AAD//gAAAAAAf/4AAAAAAH5+AAAAAAAwHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAHAAAAeAAAH8AAAHgAAB/AAAD4AAA/wAAB/AAAP8AAA/wAAD/AAAP8AAA/wAAD/AAAP8AAA/wAAD/AAAD8AAA/4AAAfAAAMeAAAHwAABHgAAB+AAAT4AAAPgAAA+AAADwAAAfwAAA8AAAD8AAAGAAAAeAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAHgAAAAAAAB8AAADAAAA/AAAH4AAAPwAAB+AAAH8AAAPgAAB/AAAD4AAAfwAAAeAAAH8AAAHwAAB/AAAB8AAAPwAAAfAAAB+AAAH4AAAfAAAB/AAAHwAAAPwAAAwAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAABwAAAAAAAAcAAAAAAAAPgAAAAAAAD4AAAAAAAA+AAAAAAAAPgAAAAAAAB4AAAAAAAAeAAAAAAAADgAAAAAAAA4AAAAAAAAOAAAAAAAADgAAAAAAAAYAAAAAAAAGAAAAAAAABgAAAAAAAAAAAAAAAAAAAA==';
const colour={
 concrete:'#d0c7ae', reveal:'#9e9989', mullion:'#646b69',glass:'#596b71',
 paleGlass:'#879597',edge:'#e1d9c5',tan:'#b39c7f',metal:'#99988c',
 entrance:'#414b4b',dark:'#443d38',paving:'#b6b0a2',step:'#a5a298',
 leaf:'#82936a',bark:'#72695a'
};

// Construction coordinates use x across the photo and +z towards its viewer.
// Merge by component and colour to retain the semantic nodes in exported GLB.
function model(name,evidence) {
 const root=new THREE.Group(); root.name=name;root.userData=evidence;
 const sections=new Map(),mats=new Map();
 function put(role,c,geom) {
  if(!sections.has(role))sections.set(role,new Map());
  const bucket=sections.get(role);
  if(!bucket.has(c))bucket.set(c,[]);
  if(geom.index){const flat=geom.toNonIndexed();geom.dispose();geom=flat;}
  geom.deleteAttribute('uv');
  bucket.get(c).push(geom);
 }
 function box(role,c,x0,x1,y0,y1,z0,z1) {
  put(role,c,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2));
 }
 function post(role,c,bottom,top,r1,r2=r1,sides=20){
  const a=new THREE.Vector3(...bottom),b=new THREE.Vector3(...top),delta=b.clone().sub(a);
  const g=new THREE.CylinderGeometry(r2,r1,delta.length(),sides);
  const rotation=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());
  const mid=a.lerp(b,.5); put(role,c,g.applyQuaternion(rotation).translate(mid.x,mid.y,mid.z));
 }
 function finish(){
  for(const [role,bucket] of sections){
   const group=new THREE.Group();group.name=role;root.add(group);
   for(const [c,geoms] of bucket){
    if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.83}));
    const geometry=mergeGeometries(geoms,false);
    const mesh=new THREE.Mesh(geometry,mats.get(c));mesh.name=role+'_'+c.slice(1);
    mesh.userData.role=role;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    geoms.forEach(g=>g.dispose());
   }
  }
  root.updateMatrixWorld(true);return root;
 }
 return {root,put,box,post,finish};
}

// The plate is a rectification of the actual photograph, not substitute type.
// Monochrome 320x52 mask, high bit first. Convert contiguous ink to planar
// triangles; the browser and the GLB can then display the same bilingual sign.
function inscriptionGeometry(data,columns,rows,width,height,z,base){
 const pixels=atob(data),positions=[];
 const rowBytes=Math.ceil(columns/8);
 for(let row=0;row<rows;row++){
  let start=-1;
  for(let col=0;col<=columns;col++){
   const ink=col<columns && (pixels.charCodeAt(row*rowBytes+(col>>3)) & (128>>(col%8)));
   if(ink&&start<0)start=col;
   if(!ink&&start>=0){
    const x0=(start/columns-.5)*width,x1=(col/columns-.5)*width;
    const y0=base+height*(1-(row+1)/rows),y1=base+height*(1-row/rows);
    positions.push(x0,y0,z,x1,y0,z,x1,y1,z,x0,y0,z,x1,y1,z,x0,y1,z);start=-1;
   }
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.computeVertexNormals();return g;
}

export const MECHANICS_PORTICO_EVIDENCE={
 district:6,landmarkId:'mechanicsPortico',mapAnchorPixels:[1250,2817],frontDirection:'east towards the engineering ring courtyard',
 referenceImages:[dayFolder+'applied-00.jpg'],sourceUrl:'https://www5.zzu.edu.cn/gclx/info/1035/2581.htm',
 additionalSource:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689396,sceneYaw:0,
 observations:'East face of the labelled west wing: bilingual college name on a deep flat canopy, two front cylindrical columns, recessed glazed entrance, wide shallow stair and gridded window bays. The right-hand portico in the ring-court panorama has the earlier partially obscured mechanics sign.',
 estimates:'Horizontal anchor approximated from the 2025 university map. Only the entrance and adjoining facade are reconstructed; bay widths, depths, storey heights and step rises are photo estimates.',modelIsSurveyed:false
};

export function buildMechanicsPortico() {
 const m=model('Mechanics_named_east_portico',MECHANICS_PORTICO_EVIDENCE),{box,post}=m;
 const g=m.root,[u,v]=MECHANICS_PORTICO_EVIDENCE.mapAnchorPixels;
 g.position.set((u/1920-.5)*1000,0,(v/3859-.5)*2010);
 g.rotation.y=Math.PI/2+.025;
 const p=colour,edge=16.7,floors=[.78,4.77,8.76,12.75],blockHeight=16.95;
 box('Mechanics_facade_section',p.reveal,-edge,edge,0,blockHeight,-10.6,-.44);
 box('Mechanics_facade_section',p.concrete,-edge,edge,.01,.72,-.44,.02);
 // Deep masonry reveals surround the strips of grey-green panes. The
 // three principal bands above the porch also occur on its flanks.
 const piers=[-edge,-13.4,-9.1,-5.35,-1.55,2.2,6.05,9.86,13.58,edge];
 for(const [i,y] of floors.entries()){
  const top=i===floors.length-1?blockHeight:floors[i+1];
  box('Mechanics_window_bays',p.concrete,-edge,edge,y,y+.54,-.44,.11);
  box('Mechanics_window_bays',p.edge,-edge,edge,top-.42,top,-.44,.18);
  for(let j=0;j<piers.length-1;j++){
   const a=piers[j],b=piers[j+1];
   if(i===0 && a>=-5.35 && b<=6.05)continue;
   const thickness=(j===2||j===7)?.52:.22;
   box('Mechanics_window_bays',p.concrete,a,a+thickness,y+.54,top-.42,-.44,.09);
   box('Mechanics_window_bays',p.glass,a+thickness,b,y+.54,top-.42,-.43,-.36);
   const wm=(a+thickness+b)*.5;
   box('Mechanics_window_bays',p.mullion,wm-.027,wm+.027,y+.54,top-.42,-.36,-.29);
   box('Mechanics_window_bays',p.mullion,a+thickness,b,top-1.18,top-1.12,-.29,-.24);
   if(i===1||i===2) box('Mechanics_window_bays',p.tan,a+thickness,b,top-.92,top-.84,.16,.23);
  }
 }
 box('Mechanics_window_bays',p.concrete,edge-.16,edge,.72,blockHeight,-.44,.09);
 box('Mechanics_facade_section',p.edge,-edge,edge,blockHeight,blockHeight+.18,-10.72,.18);
 for(const x of [-9.1,9.86])
  box('Mechanics_deep_facade_fins',p.concrete,x,x+.52,.72,blockHeight+.54,.09,.57);
 // The dark triangular roof upstands are visible behind the top parapet in
 // both the named 2026 photograph and the circle-court counterview.
 for(const x of [-11.8,-4.8,2.2,9.2]){
  const profile=new THREE.Shape([
   new THREE.Vector2(x-1.12,blockHeight+.18),new THREE.Vector2(x+1.12,blockHeight+.18),
   new THREE.Vector2(x+.10,blockHeight+.91)
  ]);
  m.put('Mechanics_roof_upstands','#777c76',new THREE.ExtrudeGeometry(profile,{depth:3.5,bevelEnabled:false}).translate(0,0,-5.45));
 }
 // Recessed doors sit behind the two front columns. Photo shows glazing
 // beyond the second column; it does not resolve an interior floor plan.
 box('Mechanics_entrance_glazing',p.entrance,-5.35,6.05,.76,4.35,-.43,-.35);
 for(const x of [-5.22,-3.65,-2.14,-.71,.71,2.14,3.65,5.88])
  box('Mechanics_entrance_glazing',p.mullion,x-.037,x+.037,.77,4.35,-.35,-.28);
 box('Mechanics_entrance_glazing',p.mullion,-5.35,6.05,3.1,3.16,-.28,-.23);
 const deck=.76,lip=5.25,side=7.05,canopyBase=5.37;
 box('Mechanics_entrance_landing',p.paving,-side,side,.02,deck,-.35,lip);
 const risers=4,depth=.48;
 for(let i=0;i<risers;i++){
  const z=lip+i*depth,top=deck*(risers-i)/(risers+1);
  box('Mechanics_stair',p.step,-side,side,.02,top,z,z+depth);
 }
 for(const x of [-5.38,5.38])
  post('Mechanics_round_columns',p.concrete,[x,deck,4.37],[x,canopyBase,4.37],.40,.40,32);
 box('Mechanics_canopy',p.concrete,-7.35,7.35,canopyBase,canopyBase+1.62,.11,5.27);
 box('Mechanics_canopy',p.edge,-7.35,7.35,canopyBase+1.62,canopyBase+1.71,.11,5.27);
 // Return the canopy to the recessed glass line between its wall piers.
 for(let j=0;j<piers.length-1;j++){
  const a=Math.max(-7.35,piers[j]),b=Math.min(7.35,piers[j+1]);if(a>=b)continue;
  const pierEnd=piers[j]+((j===2||j===7) ? .52 : .22);
  if(a<Math.min(b,pierEnd))box('Mechanics_canopy_returns',p.concrete,a,Math.min(b,pierEnd),canopyBase,canopyBase+1.71,.09,.11);
  if(b>Math.max(pierEnd,a))box('Mechanics_canopy_returns',p.concrete,Math.max(pierEnd,a),b,canopyBase,canopyBase+1.71,-.36,.11);
 }
 box('Mechanics_electronic_marquee',p.dark,-6.65,6.65,canopyBase-.67,canopyBase,4.67,4.90);
 m.put('Mechanics_bilingual_faculty_name','#524f47',inscriptionGeometry(MECHANICS_SIGN,320,52,14.7,1.62,5.274,canopyBase));
 box('Mechanics_approach_paving',p.paving,-9.45,9.45,-1.01,.02,.12,9.65);
 box('Mechanics_pebble_inlay','#af9c7b',-9.45,9.45,.02,.032,7.55,7.80);
 // Several compact outdoor condensers can be seen in the recessed bands.
 for(const [x,y] of [[-11.8,9.33],[-4.6,9.33],[3.0,9.33],[9.5,9.33],[5.15,5.34],[9.0,5.34]]){
  box('Mechanics_facade_equipment','#b6b4a5',x,x+.72,y,y+.53,-.36,-.02);
  post('Mechanics_facade_equipment','#85877e',[x+.4,y+.27,-.02],[x+.4,y+.27,.018],.185,.185,14);
 }
 return m.finish();
}

export const CIVIL_SKYBRIDGE_EVIDENCE={
 district:6,landmarkId:'civilSkybridge',registrationStatus:'local-unregistered',modelIsSurveyed:false,
 sourceUrl:'https://www5.zzu.edu.cn/tmgc/info/1045/6446.htm',referenceImages:[dayFolder+'welcome-02.jpg'],
 observations:'Civil college courtyard, two stacked glazed levels across the walk, through passage open below, cream-coloured wing elevations, planted edges and engraved boulder on the photo-right.',
 estimates:'School identified from the report and sign; link ends, compass bearing, span, clearance and exact campus footprint unverified. Glass mullion sampling and planting positions are approximate.'
};

export function buildCivilSkybridge(){
 const m=model('Civil_courtyard_glazed_link',CIVIL_SKYBRIDGE_EVIDENCE),{box,post}=m,p=colour;
 const half=6.05,front=1.55,back=-1.55,passage=3.55;
 box('Civil_courtyard_walk',p.paving,-half,half,-.15,0,-5.8,11.5);
 // No ground-floor connector: the whole centre walk is open under the beam.
 box('Civil_link_floor_beam',p.concrete,-half,half,passage,4.32,back,front);
 box('Civil_link_mid_spandrel',p.concrete,-half,half,6.58,7.30,back,front);
 box('Civil_link_roof_spandrel',p.concrete,-half,half,9.60,10.28,back-.08,front+.08);
 box('Civil_link_message_strip',p.dark,-half+.18,half-.18,3.82,4.28,front,front+.055);
 for(const [lo,hi] of [[4.32,6.58],[7.30,9.60]]){
  for(const side of [-1,1]){
   const z=side*(front-.14);
   for(let j=0;j<8;j++){
    const x0=-half+2*half*j/8,x1=-half+2*half*(j+1)/8;
    box('Civil_link_glass',j%3===1?p.paleGlass:'#7e9195',x0+.037,x1-.037,lo,hi,z-.035,z+.035);
   }
   for(let j=0;j<=8;j++){
    const x=-half+2*half*j/8;
    box('Civil_link_mullions',p.mullion,Math.max(-half,x-.038),Math.min(half,x+.038),lo,hi,z-.06,z+.06);
   }
   for(const frac of [.29,.63,.82]){
    const y=lo+(hi-lo)*frac;
    box('Civil_link_mullions',p.mullion,-half,half,y-.025,y+.025,z+side*.075-.012,z+side*.075+.012);
   }
  }
 }
 for(let j=0;j<10;j++){
  const x=-half+.12+j*(2*half-.24)/9;
  box('Civil_roof_guard',p.mullion,x-.025,x+.025,10.28,11.05,front-.14,front-.09);
 }
 for(const y of [10.49,10.75,11.05])box('Civil_roof_guard',p.mullion,-half,half,y,y+.035,front-.09,front-.05);
 // Reconstruct the two facing strips only. Slots at connector height abut
 // the ends of the deck; no bridging is inferred through unknown rooms.
 for(const side of [-1,1]){
  const wing=(role,c,x0,x1,y0,y1,z0,z1)=>box(role,c,side<0?-x1:x0,side<0?-x0:x1,y0,y1,z0,z1);
  for(const [z0,z1] of [[-3.6,back],[front,9.4]]){
   for(const y of [0,3.55,6.58,9.6]){
    const top=y===0?3.55:y===3.55?6.58:y===6.58?9.6:12.35;
    wing('Civil_court_wing_sills',p.concrete,half,half+1.05,y,y+.60,z0,z1);
    wing('Civil_court_wing_walls',p.glass,half+.28,half+.48,y+.60,top,z0,z1);
    for(let z=z0;z<z1-.18;z+=2.45)
     wing('Civil_court_wing_piers',p.concrete,half,half+.28,y+.60,top,z,z+.17);
    if(y>0)wing('Civil_court_wing_rails',p.tan,half-.08,half,y+1.75,y+1.81,z0,z1);
   }
  }
  wing('Civil_link_abutments',p.concrete,half,half+.46,0,12.35,back,front);
  wing('Civil_ground_jambs',p.edge,half-.28,half,0,passage,front-.35,front);
  wing('Civil_planter_kerb','#9e9d8c',half-1.08,half,.0,.115,2.0,10.65);
  wing('Civil_planted_edges',p.leaf,half-1.02,half-.05,.115,.25,2.05,10.58);
 }
 // The grass covers the lowest lettering. Only the photographed red strokes
 // are retained on the hewn front face.
 const outline=new THREE.Shape([[-.64,0],[.69,0],[.68,.64],[.60,1.39],[.36,1.79],
  [.12,1.92],[-.36,1.9],[-.56,1.71],[-.66,1.05]].map(([x,y])=>new THREE.Vector2(x,y)));
 const stone=new THREE.ExtrudeGeometry(outline,{depth:.58,bevelEnabled:true,bevelThickness:.08,
  bevelSize:.045,bevelSegments:1});
 stone.rotateY(-.19).translate(5.23,.28,6.41);
 m.put('Civil_court_inscribed_boulder','#898e81',stone);
 const ink=inscriptionGeometry(CIVIL_STONE_INK,56,88,.70,1.10,.663,.43);
 ink.translate(-.08,0,0).rotateY(-.19).translate(5.23,.28,6.41);
 m.put('Civil_court_inscription','#884e43',ink);
 post('Civil_court_tree',p.bark,[5.55,.25,5.76],[5.48,5.60,5.55],.30,.235);
 post('Civil_court_tree',p.bark,[5.48,5.60,5.55],[4.58,10.55,5.85],.235,.13);
 post('Civil_court_tree',p.bark,[5.48,5.60,5.55],[6.2,9.8,4.2],.18,.085);
 post('Civil_court_tree',p.bark,[4.86,8.70,5.75],[2.66,10.06,5.3],.11,.046);
 for(const [x,y,z,rx,ry,rz] of [[4.7,10.9,5.8,1.65,.81,1.24],[6.25,10.35,4.2,1.5,.66,1.23],[2.7,10.47,5.25,1.16,.52,.98]]){
  const canopy=new THREE.IcosahedronGeometry(1,1);canopy.scale(rx,ry,rz).translate(x,y,z);
  m.put('Civil_tree_crown','#84966e',canopy);
 }
 return m.finish();
}
