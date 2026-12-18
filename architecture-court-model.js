import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// This is an unregistered local study. Do not translate it into the campus
// from the approximate research rectangle: that rectangle is not a footprint.
export const ARCHITECTURE_COURT_EVIDENCE=Object.freeze({
 checkedDate:'2026-11-17',photographyDate:null,modelIsSurveyed:false,
 registrationStatus:'local-unregistered',district:6,frontDirection:'west',
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689403,
 additionalSource:'https://www5.zzu.edu.cn/arch/images/banner.jpg',
 referenceImages:['assets/vr720/engineering-four-pillars-front.jpg','assets/vr720/engineering-four-pillars-north.jpg','assets/vr720/architecture-court-official-banner.jpg'],
 observed:['four separate round columns in two pools','front columns taller than rear columns','west broad short stair and central paved platform','yellow rectangular frame in front of lower grey entrance','white raised side platforms and railings','north Architecture and south Civil Engineering visible inner facades and west corners'],
 estimated:['all lengths and heights','pool boundaries and depth','column diameters and masonry seams','five stair risers as visual sampling','facade bay spacing and glazing grids','side platform depth'],
 excluded:['campus map registration','complete building footprints','hidden rear elevations','room plans','unseen internal stairs','unreadable inscription geometry','fountain equipment and operating state'],
 mapResearchRange:[1490,1570,2690,2750],mapRangeIsFootprint:false,
});
export const ARCHITECTURE_COURT_PLAN=Object.freeze({
 platformTop:1.4,groundTop:.15,stairCount:5,stairStart:-15,stairEnd:-12,
 poolInnerX:[-11.65,4.65],poolInnerNorthZ:[-21.65,-9.35],
 columnRadius:1.25,columnXs:[-9,2],columnZ:10.9,columnTops:[15.1,11.9],
 yellowFrameX:17, yellowFrameHeight:11.8,
 localCamera:{front:[-76,18,0],target:[3,10,0],aerial:[-66,61,64]},
});

export function buildArchitectureCourt({mergeDetails=true}={}){
 const p=ARCHITECTURE_COURT_PLAN,root=new THREE.Group();
 root.name='Architecture_court_local_unregistered';
 root.userData={...ARCHITECTURE_COURT_EVIDENCE,landmarkId:'architectureCourt',displayMode:'local-study'};
 const mats=new Map();
 const mat=(c)=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:c==='#344e50'?.35:.88}));return mats.get(c)};
 const section=name=>{const s=new THREE.Group();s.name=name;root.add(s);return s};
 const ground=section('Local_ground_and_short_stair'),pools=section('Twin_pools_and_four_columns'),entry=section('Yellow_low_entry_and_platforms'),facades=section('Visible_clipped_wing_facades');
 const add=(g,name,geo,color,role)=>{const m=new THREE.Mesh(geo,mat(color));m.name=name;m.castShadow=true;m.receiveShadow=true;m.userData={district:6,role,estimated:true};g.add(m);return m};
 const box=(g,name,x0,x1,y0,y1,z0,z1,color,role='solid')=>{const m=add(g,name,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),color,role);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData.bounds=[x0,x1,y0,y1,z0,z1];return m};
 const cylinder=(g,name,x,z,r,base,top,color,role)=>{const m=add(g,name,new THREE.CylinderGeometry(r,r,top-base,48),color,role);m.position.set(x,(base+top)/2,z);return m};
 box(ground,'Local_study_ground',-19,30,-.1,p.groundTop,-32,32,'#c9c5ba','ground');
 box(ground,'Central_paved_platform',-12,19,p.groundTop,p.platformTop,-9,9,'#d6d3c4','platform');
 for(let i=0;i<p.stairCount;i++){
  const x0=p.stairStart+(p.stairEnd-p.stairStart)*i/p.stairCount,x1=p.stairStart+(p.stairEnd-p.stairStart)*(i+1)/p.stairCount;
  const top=p.groundTop+(p.platformTop-p.groundTop)*(i+1)/p.stairCount;
  const m=box(ground,`West_stair_${i+1}`,x0,x1,p.groundTop,top,-9,9,'#b9b9b0','stair');m.userData.topY=top;
 }
 for(const side of [-1,1]){
  const label=side<0?'North':'South',z0=side<0?-22:9,z1=side<0?-9:22;
  box(pools,`${label}_pool_floor`,-12,5,p.groundTop,.4,z0,z1,'#777f70','pool-floor');
  box(pools,`${label}_pool_west_wall`,-12,-11.65,.4,1.4,z0,z1,'#b4b4a8','pool-wall');
  box(pools,`${label}_pool_east_wall`,4.65,5,.4,1.4,z0,z1,'#b4b4a8','pool-wall');
  box(pools,`${label}_pool_north_wall`,-11.65,4.65,.4,1.4,z0,z0+.35,'#b4b4a8','pool-wall');
  box(pools,`${label}_pool_south_wall`,-11.65,4.65,.4,1.4,z1-.35,z1,'#b4b4a8','pool-wall');
  const shape=new THREE.Shape();
  // In ShapeGeometry, local Y is minus world Z after rotation about X.
  const corners=[[-11.65,-(z0+.35)],[4.65,-(z0+.35)],[4.65,-(z1-.35)],[-11.65,-(z1-.35)]];
  corners.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  p.columnXs.forEach((x,i)=>{
   const z=side*p.columnZ,top=p.columnTops[i],hole=new THREE.Path();hole.absarc(x,-z,p.columnRadius,0,Math.PI*2,true);shape.holes.push(hole);
   const c=cylinder(pools,`${label}_column_${i+1}`,x,z,p.columnRadius,.4,top,'#9d9d91','column');
   c.userData.observedInscription=side<0?(i===0?'建筑学 / Architecture':'化学工程 / Chemical Engineering'):(i===0?'土木工程 / Civil Engineering':'机械工程 / Mechanical Engineering');
   // Narrow surface seams are separate slightly proud bands, not extra columns.
   for(let y=2.4;y<top-.5;y+=2.0)cylinder(pools,`${label}_column_${i+1}_joint_${y}`,x,z,p.columnRadius+.012,y,y+.022,'#787d74','column-joint');
  });
  const water=add(pools,`${label}_pool_water`,new THREE.ShapeGeometry(shape,48),'#7c9080','water');water.rotation.x=-Math.PI/2;water.position.y=1.06;
  // Low white flanks are visible; their concealed internal circulation is omitted.
  const a=side<0?-21.7:5.6,b=side<0?-5.6:21.7;
  box(entry,`${label}_raised_platform`,5,18,1.4,3.85,a,b,'#d5d7cb','raised-platform');
  const edgeZ=side*5.6;
  for(let x=5.3;x<=17.7;x+=1.55)box(entry,`${label}_rail_post_${x}`,x-.035,x+.035,3.85,5.05,edgeZ-.035,edgeZ+.035,'#e1e5dc','rail');
  for(const y of [4.25,4.62,5.02])box(entry,`${label}_rail_bar_${y}`,5.3,17.7,y-.03,y+.03,edgeZ-.03,edgeZ+.03,'#e1e5dc','rail');
  for(let z=a+.2;z<b-.1;z+=1.6)box(entry,`${label}_front_rail_post_${z}`,5.15,5.22,3.85,5.05,z-.035,z+.035,'#e1e5dc','rail');
  for(const y of [4.25,4.62,5.02])box(entry,`${label}_front_rail_bar_${y}`,5.15,5.22,y-.03,y+.03,a+.2,b-.2,'#e1e5dc','rail');
  // The rear glazed link is visible only beside the low entry; its hidden
  // central section and rooms are not generated.
  box(entry,`${label}_rear_link_lower_band`,23,23.5,4.9,5.3,a,b,'#d2d4c7','rear-link');
  box(entry,`${label}_rear_link_glazing`,23.2,23.3,5.3,9.3,a,b,'#344e50','glazing');
  box(entry,`${label}_rear_link_roof_edge`,23,23.5,9.3,9.65,a,b,'#d2d4c7','rear-link');
  for(let z=a+.2;z<b-.1;z+=1.6)box(entry,`${label}_rear_link_mullion_${z}`,23.1,23.2,5.3,9.3,z-.03,z+.03,'#9baba0','mullion');
  for(const y of [6.3,7.3,8.3])box(entry,`${label}_rear_link_crossbar_${y}`,23.1,23.2,y-.03,y+.03,a,b,'#9baba0','mullion');
 }
 // The yellow frame encloses a recessed front; it is not a solid yellow block.
 box(entry,'Yellow_frame_north_post',16.6,17.4,1.4,11.8,-5.6,-5.0,'#d8ba1d','frame');
 box(entry,'Yellow_frame_south_post',16.6,17.4,1.4,11.8,5.0,5.6,'#d8ba1d','frame');
 box(entry,'Yellow_frame_lintel',16.6,17.4,11.0,11.8,-5,5,'#d8ba1d','frame');
 box(entry,'Low_entry_bottom_glazing',18.4,18.49,1.4,3.3,-5,5,'#344e50','glazing');
 box(entry,'Low_entry_north_wall',18.4,18.9,3.3,10.8,-5,-.65,'#c9c9bc');
 box(entry,'Low_entry_south_wall',18.4,18.9,3.3,10.8,.65,5,'#c9c9bc');
 box(entry,'Low_entry_vertical_glazing',18.4,18.49,3.3,9.1,-.65,.65,'#344e50','glazing');
 box(entry,'Low_entry_center_header',18.4,18.9,9.1,10.8,-.65,.65,'#c9c9bc');
 box(entry,'Low_entry_visible_roof_edge',18.4,22,10.8,11.05,-5.6,5.6,'#bdbfb4','roof-edge');
 for(let z=-5;z<=5;z+=1)box(entry,`Entry_lower_mullion_${z}`,18.35,18.4,1.4,3.3,z-.025,z+.025,'#87948a','mullion');
 for(let y=3.3;y<=9.1;y+=.95)box(entry,`Entry_vertical_crossbar_${y}`,18.35,18.4,y-.02,y+.02,-.65,.65,'#87948a','mullion');

 // Only the two photographed L-shaped facade surfaces are reconstructed.
 // The eastern cuts intentionally have no invented return/back wall or floor plan.
 for(const side of [-1,1]){
  const label=side<0?'Architecture_north':'Civil_south';
  const signed=(a,b)=>side<0?[-b,-a]:[a,b];
  const wall=(name,x0,x1,y0,y1,z0,z1,c,role='facade')=>{const [a,b]=signed(z0,z1);return box(facades,`${label}_${name}`,x0,x1,y0,y1,a,b,c,role)};
  wall('west_blank_end',-12,-11.55,1.4,25.3,22,27.5,'#cecfc2');
  wall('outer_glazing_return',-10.9,-10.8,1.4,25.3,27.5,31,'#344e50','glazing');
  wall('yellow_vertical_blade',-12.7,-11.55,1.4,28.1,28.5,29.1,'#d0b239','yellow-blade');
  wall('west_outer_post',-12.1,-11.55,1.4,25.3,30.55,31,'#d9dbcf','frame');
  for(const y of [1.4,5.3,9.3,13.3,17.3,21.3,25.1]){
   wall(`open_frame_inner_${y}`,-12.1,-11.55,y,y+.2,27.5,28.5,'#d9dbcf','frame');
   wall(`open_frame_outer_${y}`,-12.1,-11.55,y,y+.2,29.1,30.55,'#d9dbcf','frame');
  }
  wall('courtyard_base',-11.55,28,1.4,4.0,21.7,22.15,'#c8c9bb');
  wall('base_high_windows',-11.55,28,4.0,4.6,22.05,22.15,'#344e50','glazing');
  wall('base_header',-11.55,28,4.6,5.3,21.7,22.15,'#d5d7c9');
  for(let level=0;level<5;level++){
   const bottom=5.3+4*level,top=bottom+3.6;
   wall(`glazing_band_${level}`,-11.55,28,bottom,top,22.05,22.15,'#344e50','glazing');
   wall(`horizontal_band_${level}`,-11.55,28,top,top+.4,21.7,22.15,'#d5d7c9');
   for(let x=-11.55;x<28;x+=3.15)wall(`pier_${level}_${x}`,x,Math.min(x+.20,28),bottom,top,21.7,22.05,'#d5d7c9','pier');
   for(let x=-10.0;x<28;x+=3.15)wall(`mullion_${level}_${x}`,x,x+.035,bottom,top,21.99,22.05,'#909b88','mullion');
   wall(`yellow_rail_${level}`,-11.55,28,bottom+2.5,bottom+2.56,21.65,21.7,'#c6b254','trim');
  }
  wall('courtyard_top_edge',-12,28,25.3,25.55,21.7,22.4,'#d5d7c9','roof-edge');
 }
 root.updateMatrixWorld(true);
 root.userData.localBounds=new THREE.Box3().setFromObject(root).min.toArray().concat(new THREE.Box3().setFromObject(root).max.toArray());
 if(mergeDetails){
  for(const s of [...root.children]){
   const buckets=new Map();
   for(const m of s.children){if(!m.isMesh)continue;const key=m.material.uuid;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(m)}
   for(const parts of buckets.values()){
    const geometries=parts.map(m=>{m.updateMatrix();const a=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();return a.applyMatrix4(m.matrix)});
    const mesh=new THREE.Mesh(mergeGeometries(geometries,false),parts[0].material);mesh.name=s.name+'_'+parts[0].material.color.getHexString();mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={district:6,role:'merged-observed-exterior',sourceParts:parts.map(m=>m.name)};
    geometries.forEach(g=>g.dispose());parts.forEach(m=>{s.remove(m);m.geometry.dispose()});s.add(mesh);
   }
  }
 }
 root.updateMatrixWorld(true);return root;
}
