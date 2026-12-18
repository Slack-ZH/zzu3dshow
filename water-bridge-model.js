import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

export const WATER_BRIDGE_PLAN=Object.freeze({
 mapWidth:1920,mapHeight:3859,anchorPixel:[1511,2384.5],district:5,facing:'west',
 northWing:[1499,1620,2343,2368],southWing:[1499,1598,2401,2427],
 mapUncertaintyPixels:8,groundY:.22,deckY:5.2,roofY:9.7,
 replacedGenericBlocks:[[5,.813,.61,.04,.009,24]],
});
export const WATER_BRIDGE_EVIDENCE=Object.freeze({
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689405,checkedDate:'2026-11-17',photographyDate:null,
 referenceImages:['water-bridge-front','water-chemical-wing','water-laboratory-wing','water-official-exterior'].map(n=>'assets/vr720/'+n+'.jpg'),
 mapSource:'https://www.zzu.edu.cn/xydt.htm',mapImage:'assets/campus-map.jpg',secondaryMapImage:'assets/campus-map-2019.png',
 officialSource:'https://www7.zzu.edu.cn/shsyzx/info/1127/1096.htm',
 observed:['high chemical wing north / low water laboratory wing south','west-facing open one-storey bridge and real ground-level passage','red brick portal with central roof notch and ten light-colour blocks','sixteen square blocks on water wing west end','exposed bridge beams, posts and horizontal metal railing','water west projecting stair-window strip'],
 estimated:['all dimensions and levels','wing footprint coordinates within roughly 8 map pixels','back shell lengths and depth from partially labelled map','window subdivisions where occluded','displayed north window rows do not certify floor numbering'],
 excluded:['interior rooms','hidden building wings','rear facade window layouts','bridge faculty ownership','temporary bicycles and cars','unreadable signs or letters'],
 modelIsSurveyed:false,interiorModelled:false,
});

export function buildWaterBridgeCourt({mergeDetails=true}={}){
 const p=WATER_BRIDGE_PLAN,root=new THREE.Group();root.name='Chemical_water_open_bridge';
 root.position.set((p.anchorPixel[0]/1920-.5)*1000,0,(p.anchorPixel[1]/3859-.5)*2010);
 root.userData={...WATER_BRIDGE_EVIDENCE,district:5,landmarkId:'waterBridge'};
 const px=u=>(u-p.anchorPixel[0])*1000/1920,pz=v=>(v-p.anchorPixel[1])*2010/3859;
 const group=name=>{const g=new THREE.Group();g.name=name;g.userData={district:5};root.add(g);return g;};
 const north=group('Chemical_north_visible_wing'),south=group('Water_south_visible_wing'),bridge=group('Shared_open_bridge_ownership_unknown'),land=group('Water_bridge_approach');
 const c={brick:'#b37b60',pale:'#d1d2c7',roof:'#aeb8af',glass:'#48636a',frame:'#ced9d5',rail:'#655d52',ground:'#bcb9aa',louvre:'#856656'};
 const mats=new Map(),mat=color=>{if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:color===c.glass?.3:.88}));return mats.get(color);};
 const box=(parent,name,x0,x1,y0,y1,z0,z1,color,role='structural')=>{
  if(!(x1>x0&&y1>y0&&z1>z0))throw Error('Invalid water bridge box '+name);
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat(color));m.name=name;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData={district:5,role,bounds:[x0,x1,y0,y1,z0,z1],estimatedDimensions:true};m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 };
 const panel=(g,name,axis,face,dir,a0,a1,y0,y1,cols=2,rows=1)=>{
  const faceBox=(s,u0,u1,v0,v1,co,d0,d1)=>axis==='x'?box(g,name+s,Math.min(face+dir*d0,face+dir*d1),Math.max(face+dir*d0,face+dir*d1),v0,v1,u0,u1,co,'facade-detail'):box(g,name+s,u0,u1,v0,v1,Math.min(face+dir*d0,face+dir*d1),Math.max(face+dir*d0,face+dir*d1),co,'facade-detail');
  faceBox('_glass',a0,a1,y0,y1,c.glass,.025,.045);
  for(const a of [a0,a1])faceBox('_edge_'+a,a-.04,a+.04,y0-.04,y1+.04,c.frame,.05,.12);
  for(let i=1;i<cols;i++){const a=a0+(a1-a0)*i/cols;faceBox('_mullion_'+i,a-.035,a+.035,y0+.04,y1-.04,c.frame,.05,.12);}
  for(let i=0;i<=rows;i++){const y=y0+(y1-y0)*i/rows;faceBox('_transom_'+i,a0+.04,a1-.04,y-.04,y+.04,c.frame,.05,.12);}
 };
 const N=p.northWing,S=p.southWing,nz=pz(N[3]),sz=pz(S[2]),wx=px(N[0]),nx=px(N[1]),sx=px(S[1]);
 box(north,'Chemical_map_shell',wx,nx,p.groundY,29.2,pz(N[2]),nz,c.brick,'map-only-shell');
 box(north,'Chemical_roof',wx,nx,29.2,29.45,pz(N[2]),nz,c.roof,'map-only-roof');
 box(south,'Water_map_shell',wx,sx,p.groundY,15.4,sz,pz(S[3]),c.brick,'map-only-shell');
 box(south,'Water_roof',wx,sx,15.4,15.65,sz,pz(S[3]),c.roof,'map-only-roof');
 north.userData={district:5,identity:'north chemical wing by readable VR sign',rearStatus:'plain unverified map shell'};
 south.userData={district:5,identity:'south water laboratory by VR stone and official photograph',rearStatus:'plain unverified map shell'};
 // Only the photographed west ends and a short length of court-facing wall receive facade details.
 for(let r=0;r<6;r++){
  const y=1.6+r*4.45;
  panel(north,'Chemical_west_stair_'+r,'x',wx,-1,pz(N[2])+3.8,pz(N[2])+6.0,y,y+3.35,2,2);
  for(let j=0;j<2;j++)panel(north,'Chemical_paired_slit_'+r+'_'+j,'z',nz,1,wx+1.5,wx+5.1,y+1.2+j*.72,y+1.65+j*.72,4);
  if(r!==1){panel(north,'Chemical_projecting_window_'+r,'z',nz+.3,1,wx+7.5,wx+10.2,y,y+3.2,2,2);
  box(north,'Chemical_window_sill_'+r,wx+7.35,wx+10.35,y-.2,y,nz,nz+.63,c.pale,'facade-detail');}
  for(let j=0;j<5;j++)panel(north,'Chemical_court_window_'+r+'_'+j,'z',nz,1,wx+13+j*4.8,wx+16.1+j*4.8,y+.4,y+2.7,2,2);
 }
 // Water wing has three visible opening bands, not six copies of the north facade.
 for(let r=0;r<3;r++)for(let j=0;j<6;j++){
  if(r===1&&j===1)continue; // The photographed bridge-end door occupies this bay.
  const y=1.3+r*4.65,x=wx+2+j*4.9;
  panel(south,'Water_court_window_'+r+'_'+j,'z',sz,-1,x,x+2.3,y,y+2.8,2,1);
  box(south,'Water_louvre_panel_'+r+'_'+j,x+2.55,x+3.9,y,y+2.8,sz-.075,sz-.04,c.louvre,'facade-detail');
  for(let k=1;k<11;k++)box(south,'Water_louvre_'+r+'_'+j+'_'+k,x+2.55,x+3.9,y+k*.25,y+k*.25+.035,sz-.12,sz-.075,c.brick,'facade-detail');
 }
 // Official west photograph shows a broad brick strip separating the 4x4
 // ornament group from the recessed vertical windows. Keep it clear in 3D,
 // including an allowance for the projecting blocks under oblique viewing.
 for(let row=0;row<4;row++)for(let col=0;col<4;col++)box(south,'Water_square_'+row+'_'+col,wx-.38,wx-.1,9.0+row*1.18,9.65+row*1.18,sz+1.1+col*.90,sz+1.75+col*.90,c.pale,'facade-detail');
 const tower0=sz+7.1,tower1=sz+10.8;
 box(south,'Water_west_stair_projection',wx-.72,wx,p.groundY,18.9,tower0,tower1,c.brick);
 box(south,'Water_west_stair_coping',wx-.77,wx+.05,18.9,19.1,tower0-.05,tower1+.05,c.roof);
 for(let r=0;r<3;r++)panel(south,'Water_west_stair_glazing_'+r,'x',wx-.72,-1,tower0+1.3,tower1-.15,2+r*4.65,6.15+r*4.65,2,2);
 for(let r=0;r<2;r++)panel(south,'Water_west_recess_window_'+r,'x',wx,-1,sz+6.0,sz+7.0,6.0+r*4.65,8.95+r*4.65,3,2);
 // Bridge section: one elevated floor, open air above/below, actual brick piers.
 const outer=5.7,inner=4.75,front=0,back=6.4,fy=4.8,deck=5.2,roofBottom=9.1;
 for(const sign of [-1,1])box(bridge,'Portal_brick_pier_'+sign,front,front+1.05,p.groundY,12.4,sign<0?-outer:inner,sign<0?-inner:outer,c.brick);
 box(bridge,'Portal_header_base',0,1.05,9.7,11.0,-inner,inner,c.brick);
 for(const [a,b]of [[-inner,-.23],[.23,inner]]){
  box(bridge,'Portal_header_notched_'+a,0,1.05,11,12.4,a,b,c.brick);
  box(bridge,'Portal_coping_'+a,-.06,1.1,12.4,12.52,a,b,c.roof);
 }
 box(bridge,'Portal_notch_low_cap',-.10,1.12,10.9,11.08,-.36,.36,c.pale,'facade-detail');
 for(const side of [-1,1])for(let i=0;i<5;i++){
  const z=side*(.95+i*.77);box(bridge,'Portal_ornament_'+side+'_'+i,-.18,-.04,11.2,11.92,z-.14,z+.14,c.pale,'facade-detail');
 }
 const spans=[[-inner,inner],[nz,-outer],[outer,sz]];
 for(let i=0;i<spans.length;i++){
  const [a,b]=spans[i];
  box(bridge,'Bridge_floor_'+i,-.42,back,fy,deck,a,b,c.pale);
  box(bridge,'Bridge_roof_'+i,1.05,back,roofBottom,9.7,a,b,c.pale);
  // The central front roof beam is inside, not filling the red arch opening.
  if(i>0)box(bridge,'Bridge_side_front_roof_'+i,-.42,1.05,roofBottom,9.7,a,b,c.pale);
  const cols=i===0?[a+.18,b-.58]:[i===1?a+.06:b-.46];
  for(const z of cols){
   for(const x of [1.15,back-.45]){
    box(bridge,'Bridge_lower_post_'+i+'_'+z+'_'+x,x,x+.4,p.groundY,fy,z,z+.4,c.pale);
    box(bridge,'Bridge_upper_post_'+i+'_'+z+'_'+x,x,x+.4,deck,roofBottom,z,z+.4,c.pale);
   }
  }
  box(bridge,'Bridge_soffit_beam_'+i,1.15,1.55,4.45,fy,a+.58,b-.58,c.pale);
  for(let k=0;k<5;k++)box(bridge,'Bridge_horizontal_rail_'+i+'_'+k,-.32,-.26,deck+.15+k*.22,deck+.19+k*.22,a+.06,b-.06,c.rail,'railing');
  const count=Math.max(2,Math.round((b-a)/1.5));
  for(let k=0;k<=count;k++){
   const z=a+.08+(b-a-.16)*k/count;
   box(bridge,'Bridge_rail_post_'+i+'_'+k,-.34,-.24,deck,deck+1.12,z-.028,z+.028,c.rail,'railing');
  }
 }
 // Continuous deck behind the red piers joins the three spans without embedding them.
 for(const [a,b]of [[-outer,-inner],[inner,outer]]){
  box(bridge,'Bridge_floor_behind_pier_'+a,1.05,back,fy,deck,a,b,c.pale);
  box(bridge,'Bridge_roof_behind_pier_'+a,1.05,back,roofBottom,9.7,a,b,c.pale);
 }
 // Visible bridge-end door panels. No inferred room or interior corridor is added.
 panel(north,'Chemical_bridge_door','z',nz,1,1.5,4.4,deck,8.45,2,1);
 panel(south,'Water_bridge_door','z',sz,-1,1.5,4.4,deck,8.45,2,1);
 // Approach lies in the real gap and ends at the mapped west sides, leaving road clearance.
 box(land,'Bridge_approach',px(1481),back+14,.02,p.groundY,nz+.6,sz-.6,c.ground,'landscape');
 root.userData.view={position:[root.position.x-32,10,root.position.z+3],target:[root.position.x+2,7.3,root.position.z]};
 if(mergeDetails)for(const parent of [north,south,bridge,land]){
  const batches=new Map();for(const m of [...parent.children])if(m.isMesh){m.updateMatrix();const geo=m.geometry.clone().applyMatrix4(m.matrix);geo.deleteAttribute('uv');const key=m.material.uuid;if(!batches.has(key))batches.set(key,{material:m.material,geometries:[],sourcePieces:[]});const data=batches.get(key);data.geometries.push(geo);data.sourcePieces.push({name:m.name,...m.userData});parent.remove(m);m.geometry.dispose();}
  for(const {material,geometries,sourcePieces}of batches.values()){
   const pieces=geometries.map(g=>g.index?g.toNonIndexed():g),m=new THREE.Mesh(mergeGeometries(pieces,false),material);m.name=parent.name+'_batch_'+material.color.getHexString();m.userData={district:5,sourcePieces,estimatedDimensions:true};m.castShadow=true;m.receiveShadow=true;parent.add(m);for(const g of new Set([...geometries,...pieces]))g.dispose();
  }
 }
 root.updateMatrixWorld(true);return root;
}
