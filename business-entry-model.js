import * as THREE from './vendor/three.module.js';

export const BUSINESS_ENTRY_PLAN=Object.freeze({
 mapWidth:1920,mapHeight:3859,anchorPixel:[1458,1644],
 // Read from the visible roof edges of the official map; not a cadastral survey.
 shellPixels:{west:1396,east:1458,north:1604,south:1656,eastWingWest:1445,northWingSouth:1618,southWingNorth:1642},
 hostHeight:25,groundY:.2,landingY:1.3,stairCount:6,
 stairFoot:7.2,stairHead:2.9,stairSouth:5.15,stairNorth:-4.95,
 roadWestPixel:1477,
 adjacentGenericReplacements:[
  {old:[4,.716,.426,.05,.008,25],replacement:[4,.704,.426,.026,.008,25],reason:'Retain the western news/media mass separately from the mapped business courtyard'},
  {old:[4,.779,.426,.055,.008,25],replacement:[4,.802,.426,.041,.008,25],reason:'Keep the information-management southern mass east of the road, as visible on the map'}
 ]
});
export const BUSINESS_ENTRY_EVIDENCE=Object.freeze({
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689400,checkedDate:'2026-11-16',photographyDate:null,
 referenceImages:['assets/vr720/business-entry-front.jpg','assets/vr720/business-entry-upper.jpg','assets/vr720/business-library-reverse.jpg','assets/vr720/information-entry-location.jpg'],
 map:'https://www.zzu.edu.cn/xydt.htm',mapImage:'assets/campus-map.jpg',
 mapReadout:'assets/vr720/business-map-boundaries.jpg',
 identity:'Business School name on the entrance pier; opposite entrance independently reads Information Management School.',
 orientation:'East-facing entrance on west side of Mingshi Road, cross-checked with the library southwest and official map faculty positions.',
 facing:'east',orientationStatus:'cross-view-and-map-supported',
 observed:['recessed glazed entrance with a short broad stair','thin dark glass canopy','tall pale stone outer frame with three high beams','recessed cream and red brick wall with narrow windows behind the open frame'],
 estimated:['all scene dimensions and opening subdivisions','6 display treads, not a measured stair count','exact horizontal door position','rear and courtyard wings are map-only simplified masses'],
 excluded:['room plans','unseen rear facade details','hidden ramp continuation','temporary banners, cars, plants and furniture','precise decorative rock shapes'],
 floorsSource:'https://www7.zzu.edu.cn/ztb/info/1125/14463.htm',
 floorsSourceScope:'2023 official refurbishment notice says five storeys; no room plan or surveyed dimensions supplied.',
 modelIsSurveyed:false,interiorModelled:false
});

export function buildBusinessEntry(){
 const p=BUSINESS_ENTRY_PLAN,g=new THREE.Group();g.name='Business_east_entry_VR';
 g.position.set((p.anchorPixel[0]/p.mapWidth-.5)*1000,0,(p.anchorPixel[1]/p.mapHeight-.5)*2010);
 g.userData={...BUSINESS_ENTRY_EVIDENCE,district:4,landmarkId:'business-entry'};
 const mats=new Map();
 const mat=(color,glass=false)=>{const key=color+glass;if(!mats.has(key))mats.set(key,new THREE.MeshStandardMaterial({color,roughness:glass?.25:.88,transparent:glass,opacity:glass?.72:1}));return mats.get(key)};
 const box=(name,x0,x1,y0,y1,z0,z1,color,role,glass=false)=>{
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat(color,glass));
  m.name=name;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=true;m.receiveShadow=true;
  m.userData={district:4,role,estimatedDimensions:true,bounds:[x0,x1,y0,y1,z0,z1]};g.add(m);return m;
 };
 const px=x=>(x-p.anchorPixel[0])*1000/p.mapWidth,pz=y=>(y-p.anchorPixel[1])*2010/p.mapHeight;
 const m=p.shellPixels,brick='#a57667',cream='#c9c7b5',stone='#c8c5b8',joint='#a8a89c',glass='#3c5558',dark='#303e3d';
 // Three adjoining map-derived volumes keep the courtyard open; they do not
 // assert a verified complete floor plan or invent an unphotographed west wing.
 const shell=(name,x0,x1,z0,z1)=>{
  const wall=box(name,px(x0),px(x1),.12,p.hostHeight,pz(z0),pz(z1),brick,'map-only-shell');
  wall.userData.basis='official-map approximate roof outline; rear facade not reconstructed';
  box(name+'_roof',px(x0),px(x1),p.hostHeight,p.hostHeight+.18,pz(z0),pz(z1),'#b7b4a6','map-only-roof');
 };
 shell('Business_east_map_wing',m.eastWingWest,m.east,m.north,m.south);
 shell('Business_north_map_wing',m.west,m.eastWingWest,m.north,m.northWingSouth);
 shell('Business_south_map_wing',m.west,m.eastWingWest,m.southWingNorth,m.south);
 // The visible east facade is cream brick toward the south and red toward
 // the north. Narrow dark windows are separate panels on this retained skin.
 box('Entry_cream_wall',.015,.095,6.2,19.5,-2.7,5.15,cream,'observed-facade');
 // The top visible band is pale brick on both sides of its small window;
 // the red northern strip terminates below this band in the source photograph.
 box('Entry_top_cream_wall',.015,.095,19.5,25.0,-6.5,5.15,cream,'observed-facade');
 const windowBands=[[7.0,10.85,-3.05,-1.1],[11.35,12.95,-2.5,-1.1],[16.0,18.6,-2.5,-1.1],[20.9,23.4,-2.5,-1.1]];
 for(let i=0;i<windowBands.length;i++){
  const [y0,y1,z0,z1]=windowBands[i];
  box(`Entry_upper_window_${i}`,.10,.15,y0,y1,z0,z1,glass,'window');
  for(const z of [z0,z1])box(`Entry_window_jamb_${i}_${z}`,.155,.205,y0,y1,z-.045,z+.045,dark,'window-frame');
  box(`Entry_window_sill_${i}`,.155,.205,y0-.045,y0+.045,z0+.045,z1-.045,dark,'window-frame');
  box(`Entry_window_head_${i}`,.155,.205,y1-.045,y1+.045,z0+.045,z1-.045,dark,'window-frame');
  box(`Entry_window_middle_${i}`,.155,.205,(y0+y1)/2-.025,(y0+y1)/2+.025,z0+.045,z1-.045,dark,'window-frame');
 }
 // The tall front frame remains physically separated from the recessed wall.
 // Beams are not infilled with curtain wall: the sky/side openings are real.
 for(const side of [-1,1]){
  const z0=side<0?-6.5:5.25,z1=side<0?-5.25:6.5;
  box(`Outer_frame_pier_${side}`,3.1,4.15,p.groundY,26.0,z0,z1,stone,'outer-frame-pier');
  for(let y=.6;y<25.8;y+=1.2)box(`Pier_joint_${side}_${y}`,4.155,4.17,y,y+.025,z0,z1,joint,'stone-joint');
 }
 for(const [i,y] of [13.1,19.5,25.0].entries()){
  box(`Outer_frame_beam_${i}`,3.1,4.15,y,y+1,-5.25,5.25,stone,'outer-frame-beam');
  // North side returns are visible in the oblique panorama.
  box(`Outer_frame_north_return_${i}`,.10,3.1,y,y+1,-6.5,-5.25,stone,'frame-return');
  for(let z=-5.1;z<5.15;z+=1.2)box(`Beam_joint_${i}_${z}`,4.155,4.17,y,y+1,z,z+.025,joint,'stone-joint');
 }
 box('Entry_apron',.001,8.2,.12,p.groundY,-7.3,7.0,'#c5c5b8','paving');
 box('Entry_landing',.10,p.stairHead,p.groundY,p.landingY,p.stairNorth,p.stairSouth,'#aeb1a5','landing');
 const going=(p.stairFoot-p.stairHead)/p.stairCount,rise=(p.landingY-p.groundY)/p.stairCount;
 for(let i=0;i<p.stairCount;i++){
  const x1=p.stairFoot-i*going,x0=x1-going,top=p.groundY+(i+1)*rise;
  const step=box(`Entry_step_${i+1}`,x0,x1,p.groundY,top,p.stairNorth,p.stairSouth,'#afb3aa','stair');
  step.userData={...step.userData,topY:top,inwardX:x0,outwardX:x1};
 }
 // Entrance glass is closed, with no guessed interior behind it.
 const doorZ=[-3.9,-1.7,.5,2.7,4.9],y0=p.landingY,y1=5.1,bar=.075;
 for(let i=0;i<doorZ.length-1;i++)box(`Door_glass_${i}`,.14,.20,y0+.04,y1-.04,doorZ[i]+bar/2,doorZ[i+1]-bar/2,glass,'entrance-glazing');
 for(const z of doorZ)box(`Door_mullion_${z}`,.205,.29,y0,y1,z-bar/2,z+bar/2,dark,'door-frame');
 for(let i=0;i<doorZ.length-1;i++)for(const y of [y0,y1])box(`Door_transom_${i}_${y}`,.205,.29,y===y0?y:y-.07,y===y0?y+.07:y,doorZ[i]+bar/2,doorZ[i+1]-bar/2,dark,'door-frame');
 box('Door_dark_sign_header',.18,.36,5.15,5.62,-3.95,4.95,'#372e2c','observed-sign-header');
 const plaque=box('Business_name_pier',.11,1.15,p.landingY,5.65,-5.10,-4.05,stone,'entrance-name-pier');
 plaque.userData.observedText='商学院';
 box('Entrance_side_stone_head',.015,.095,5.65,6.2,-5.10,4.95,stone,'entrance-stone-head');
 // Thin canopy with three depth cells and four front ribs.
 const cz=[-4.0,-1.0,2.0,5.0],cx=[.36,1.4,2.5],rib=.075;
 for(const z of cz)box(`Canopy_depth_rib_${z}`,.32,2.54,5.77,5.92,z-rib/2,z+rib/2,dark,'canopy-frame');
 for(const x of cx)for(let i=0;i<cz.length-1;i++)box(`Canopy_crossbar_${x}_${i}`,x-rib/2,x+rib/2,5.77,5.92,cz[i]+rib/2,cz[i+1]-rib/2,dark,'canopy-frame');
 for(let i=0;i<cx.length-1;i++)for(let j=0;j<cz.length-1;j++)box(`Canopy_glass_${i}_${j}`,cx[i]+rib/2,cx[i+1]-rib/2,5.81,5.87,cz[j]+rib/2,cz[j+1]-rib/2,'#6c8584','canopy-glass',true);
 g.updateMatrixWorld(true);return g;
}
