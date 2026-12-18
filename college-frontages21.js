import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const photoDir='assets/campus-photos-2026-11-21/';
const scaleX=1000/1920,scaleZ=2010/3859;
const stone='#d3ccc0',metal='#474c4c',glass='#597077',cream='#cebfa5',brick='#985f56',trim='#9b9c92';

export const COLLEGE_FRONTAGES_21={
 literature:{name:'Literature_and_journalism_shared_entry',district:4,anchor:[1345,1651],
  photos:['xwycbxy-00.jpg','garden-02.png'],source:'https://www5.zzu.edu.cn/arts/info/1052/10106.htm',
  placement:'South wing facing Yuxiu Road; approximate entrance along the July 2025 map edge and approach.',
  details:'Both vertical names on one stone pier, suspended glass canopy, deep two-bay stone opening, recessed doors and front stair.'},
 law:{name:'Law_school_railed_steps',district:4,anchor:[1569,1530],
  photos:['law-01.jpg'],source:'https://www5.zzu.edu.cn/newlaw/info/1031/7452.htm',
  placement:'The bar at the north of the law courtyard is traceable. The photographed stair location and azimuth within the court are unresolved.',
  details:'Gold lettering on a tall brown sign, dark handrail on left and silver balusters above a retaining wall on right, planted court behind.'},
 publicHealth:{name:'Public_health_signed_glass_entry',district:7,anchor:[1272,674],
  photos:['sph-00.png'],source:'https://sph.zzu.edu.cn/info/1210/4408.htm',
  placement:'Map shows a diagonal B wing and southern A wing. The photographed doorway cannot yet be tied to a wing.',
  details:'Dark entrance frame and bilingual canopy below a vertical curtain-wall strip; two columns of tall windows to the right, low entry treads.'},
 pharmacy:{name:'Pharmacy_name_stone_and_corner',district:7,anchor:[1427,667],
  photos:['pharm-00.jpg'],source:'https://ao.zzu.edu.cn/info/2451/4677.htm',
  placement:'Separate north and south wings of the pharmacy are visible on the map. Which wing carries the name stone is unknown.',
  details:'Pale end frame open to the sky, glazed side wall, tall narrow slots, recessed lower bays and inscribed lawn stone.'}
};

function study(key,mapped=false){
 const evidence=COLLEGE_FRONTAGES_21[key],root=new T.Group(),materials=new Map(),parts=new Map();
 root.name=evidence.name;
 root.userData={district:evidence.district,referenceImages:evidence.photos.map(file=>photoDir+file),source:evidence.source,
  registration:mapped?evidence.placement:'Local photo view. '+evidence.placement,estimatedDimensions:true,observed:evidence.details};
 if(mapped)root.position.set((evidence.anchor[0]-960)*scaleX,0,(evidence.anchor[1]-1929.5)*scaleZ);
 function add(name,color,geometry){
  if(geometry.index){const converted=geometry.toNonIndexed();geometry.dispose();geometry=converted;}
  geometry.deleteAttribute('uv');
  const id=name+color;if(!parts.has(id))parts.set(id,{name,color,geometries:[]});
  parts.get(id).geometries.push(geometry);
 }
 function box(name,c,x0,x1,y0,y1,z0,z1){
  add(name,c,new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x1+x0)/2,(y1+y0)/2,(z1+z0)/2));
 }
 function rod(name,c,a,b,r){
  const begin=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(begin);
  const g=new T.CylinderGeometry(r,r,v.length(),10);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  const p=begin.lerp(end,.5);add(name,c,g.translate(p.x,p.y,p.z));
 }
 function window(name,x0,x1,y0,y1,z,nx,ny,frame=metal,pane=glass){
  const w=(x1-x0)/nx,h=(y1-y0)/ny,f=.049;
  for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)
   box(name,pane,x0+w*ix+f/2,x0+w*(ix+1)-f/2,y0+h*iy+f/2,y0+h*(iy+1)-f/2,z-.07,z);
  for(let i=0;i<=nx;i++)box(name,frame,x0+i*w-f/2,x0+i*w+f/2,y0,y1,z-.08,z+.028);
  for(let i=0;i<=ny;i++)box(name,frame,x0,x1,y0+i*h-f/2,y0+i*h+f/2,z-.08,z+.028);
 }
 function stairs(name,c,x0,x1,headZ,landing,run,count){
  for(let i=0;i<count;i++){
   const near=headZ+i*run;box(name,c,x0,x1,.005,landing*(count-i)/(count+1),near,near+run);
  }
 }
 // Approximate readable lettering in the observed positions. Flat glyph meshes
 // need no browser fonts, linked images or GLB texture support.
 function sign(name,key,c,cx,y,z,w,h){
  const [cols,rows,data]=glyphMasks[key],bits=atob(data),stride=Math.ceil(cols/8),pos=[];
  for(let row=0;row<rows;row++){
   let start=-1;
   for(let col=0;col<=cols;col++){
    const dark=col<cols&&(bits.charCodeAt(row*stride+(col>>3))&(128>>(col%8)));
    if(dark&&start<0)start=col;
    if(!dark&&start>=0){
     const l=cx+(start/cols-.5)*w,r=cx+(col/cols-.5)*w,
      b=y+(1-(row+1)/rows)*h,t=y+(1-row/rows)*h;
     pos.push(l,b,z,r,b,z,r,t,z,l,b,z,r,t,z,l,t,z);start=-1;
    }
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();add(name,c,g);
 }
 function finish(){
  for(const {name,color,geometries} of parts.values()){
   if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}));
   const mesh=new T.Mesh(mergeGeometries(geometries,false),materials.get(color));mesh.name=name;
   mesh.receiveShadow=mesh.castShadow=true;root.add(mesh);geometries.forEach(g=>g.dispose());
  }
  return root;
 }
 return {root,box,add,window,stairs,rod,sign,finish};
}

export function buildLiteratureJournalismEntry(){
 const m=study('literature',true),{box,rod,window,sign}=m;
 // South academic wing. Roof extent follows the map; only the photographed
 // ground-level frontage is detailed. The existing business courtyard is east.
 const edgeL=(1295-1345)*scaleX,edgeR=(1395-1345)*scaleX;
 box('Shared_wing_back',brick,edgeL,edgeR,.02,20,-10.6,-3.85);
 box('Shared_wing_upper',brick,edgeL,edgeR,10.9,20,-3.85,.02);
 box('Shared_wing_roof','#beb9ae',edgeL,edgeR,20,20.32,-10.6,.02);
 box('West_plain_wing',brick,edgeL,-10.2,.02,10.9,-3.85,0);
 box('East_plain_wing',brick,9.65,edgeR,.02,10.9,-3.85,0);
 window('Glazing_left_of_portal',-10.2,-7.65,.72,10.7,-.15,3,4);
 window('Glazing_right_of_portal',7.9,9.65,.72,10.7,-.15,2,4);
 box('Portal_west_return',stone,-7.65,-6.65,.02,10.9,-3.85,.4);
 box('Portal_east_return',stone,7.05,7.9,.02,10.9,-3.85,.4);
 box('Portal_head',stone,-6.65,7.05,9.72,10.9,-3.85,.4);
 box('Portal_dividing_pier',stone,1.95,3.05,.02,9.72,-3.85,.4);
 box('Inscribed_stone_face',stone,3.05,5.88,.02,5.4,-1.18,.4);
 box('Small_east_portal_lintel',stone,5.88,7.05,4.32,5.4,-1.18,.4);
 window('Recessed_entrance_glass',-6.64,1.94,.75,3.82,-3.68,5,1);
 window('Portal_upper_glass',-6.64,1.94,3.85,9.7,-3.68,5,3);
 window('Secondary_high_glass',3.06,7.04,5.42,9.7,-3.68,2,2);
 box('Portal_message_display','#353330',-5.8,1.33,3.64,4.06,-3.46,-3.36);
 box('Pale_entry_landing','#bdbbb2',-7.65,7.9,.02,.74,-3.85,1.12);
 m.stairs('Shared_entry_treads','#c4c2ba',-7.65,7.9,1.12,.74,.38,4);
 for(const x of [-6.54,2.19,7.82])for(let y=1.86;y<9.7;y+=1.4){
  box('Visible_stone_joints','#b7b1a9',x-.20,x+.20,y,y+.015,.401,.407);
 }
 const left=-6.62,right=1.78,back=-3.65,front=1.44,top=4.9;
 for(let i=0;i<=5;i++){
  const x=left+(right-left)*i/5;
  box('Glass_canopy_steel',metal,x-.048,x+.048,top-.14,top,back,front);
 }
 for(let j=0;j<=3;j++){
  const z=back+(front-back)*j/3;
  box('Glass_canopy_steel',metal,left,right,top-.10,top,z-.048,z+.048);
 }
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const x=left+(right-left)*i/5,z=back+(front-back)*j/3;
  box('Canopy_glass','#9aaead',x+.05,x+(right-left)/5-.05,top-.025,top,z+.05,z+(front-back)/3-.05);
 }
 for(const x of [-5.77,.63])rod('Canopy_hangers',metal,[x,9.65,-2.40],[x,top,front-.24],.041);
 for(const x of [-7.27,7.50]){
  for(const z of [.72,2.51])rod('Stair_rail','#5c6060',[x,z<1?.74:.14,z],[x,z<1?1.78:1.18,z],.044);
  rod('Stair_rail','#5c6060',[x,1.81,.69],[x,1.14,2.62],.057);
 }
 sign('Literature_pier_inscription','lit','#8e7e68',2.56,1.94,.411,1.08,3.13);
 sign('Journalism_pier_inscription','news','#958773',4.63,1.33,.411,.76,3.84);
 return m.finish();
}

export function buildLawEntry(){
 const m=study('law'),{box,rod,sign,add}=m;
 box('Lower_approach','#8a8a82',-4.8,4.8,-.13,.01,3.90,6.15);
 box('Courtyard_landing','#a6a59c',-4.26,4.27,.01,1.32,-2.85,1.1);
 m.stairs('Granite_stair','#a09f98',-4.25,4.27,1.1,1.32,.405,7);
 box('Left_sign_pier','#cdc6b8',-4.91,-3.78,.01,6.70,-.52,.45);
 box('Law_wooden_plaque','#704936',-4.73,-3.96,1.06,6.75,.45,.52);
 sign('Law_vertical_name','law','#d2ad68',-4.347,1.31,.524,.57,5.25);
 for(const z of [.41,1.31,2.66,3.96]){
  const h=z<=1.1?1.32:Math.max(.06,1.32-(z-1.1)*.44);
  rod('Left_black_uprights','#363d3d',[-4.17,h,z],[-4.17,h+1.15,z],.046);
 }
 for(const h of [.30,.55,.80,1.15]){
  rod('Left_dark_horizontal_cables','#373e3e',[-4.17,1.32+h,.4],[-4.17,1.32+h,1.1],h>1?.063:.014);
  rod('Left_dark_horizontal_cables','#373e3e',[-4.17,1.32+h,1.1],[-4.17,.06+h,3.96],h>1?.063:.014);
 }
 // The silver guard sits on a solid cheek beside the steps.
 box('Right_stone_cheek','#9ca09d',4.27,4.59,.01,1.26,-1.74,4.05);
 for(let i=0;i<13;i++){
  const z=-1.55+i*.445;rod('Right_silver_balusters','#aeb3ad',[4.44,1.26,z],[4.44,2.14,z],.042);
 }
 rod('Right_polished_handrail','#b4b8b1',[4.44,2.15,-1.72],[4.44,2.15,4.06],.064);
 box('Rear_red_court_wall','#9b6459',-5.5,5.9,1.32,7.15,-5.32,-5.02);
 for(let i=0;i<5;i++)m.window('Rear_windows',-3.8+1.62*i,-3.12+1.62*i,4.87,6.59,-4.99,1,2);
 box('Shrub_bed','#aaa99a',-4.08,4.1,1.32,1.74,-4.99,-3.0);
 const shrubs=[[-3.8,1.08,1.08],[-2.8,1.38,1.31],[-1.62,1.48,1.32],[-.37,1.25,1.15],[.78,1.62,1.22],[2.02,1.42,1.13],[3.2,1.27,1.25]];
 for(const [x,h,r] of shrubs){
  const g=new T.IcosahedronGeometry(1,2).scale(r,h,.86).translate(x,1.83+h*.76,-4.1);
  add('Courtyard_hedges','#5d7353',g);
 }
 return m.finish();
}

export function buildPublicHealthEntry(){
 const m=study('publicHealth'),{box,window,sign}=m;
 const yellow='#c9b588',dark='#3c444c',blue='#536574';
 box('Yellow_tile_facade',yellow,-7.2,8.5,0,10.95,-1.55,-.35);
 box('West_side_pier',yellow,-7.2,-4.98,0,10.95,-.35,.16);
 box('East_side_pier',yellow,.66,1.53,0,10.95,-.35,.18);
 window('Overdoor_reflective_glass',-4.97,.64,4.24,10.95,-.14,3,6,dark,'#82959d');
 for(let i=0;i<8;i++){
  const y=i*1.36;box('Yellow_tile_coursing','#b6a47e',1.53,8.5,y,y+.018,-.35,-.315);
 }
 for(const [a,b] of [[1.96,3.18],[3.94,5.24],[6.04,6.49],[7.27,8.36]])for(const [bottom,top] of [[.58,3.56],[4.78,8.17],[8.76,10.95]])
  window('Tall_paired_side_windows',a,b,bottom,top,-.26,2,2,dark,blue);
 box('Entry_landing','#b7b4a8',-7.16,5.44,0,.50,-.34,1.68);
 m.stairs('Shallow_steps','#c1bbaa',-7.16,5.44,1.68,.5,.38,3);
 box('Dark_portal_piers',dark,-6.31,-5.98,.5,4.44,.23,.64);
 box('Dark_portal_piers',dark,1.39,1.75,.5,4.44,.23,.64);
 window('Entry_doors',-5.97,1.38,.54,3.57,.32,6,1,dark,'#435255');
 window('Door_transom',-5.97,1.38,3.59,4.43,.32,3,1,dark,'#737e81');
 box('Flat_dark_rain_canopy',dark,-6.83,2.19,4.44,5.06,-.34,1.70);
 sign('English_canopy_legend','english','#e1ddcc',-2.30,4.57,1.706,6.88,.31);
 sign('Chinese_roof_letters','health','#efe8d4',-2.23,5.07,1.35,5.56,.65);
 return m.finish();
}

export function buildPharmacyFacade(){
 const m=study('pharmacy'),{box,window,sign}=m;
 const buff='#d4c3a4',edge='#e4d6ba',reveal='#829093';
 box('Pale_facade_back',buff,-10.1,16.6,0,11.05,-5.4,-.34);
 for(const [a,b] of [[-10.14,-9.60],[-4.61,-3.83],[-1.92,-1.33],[1.72,2.36],[6.33,7.15],[11.17,11.88],[16,16.61]])
  box('Facade_pilasters',buff,a,b,0,12.0,-.34,.12);
 box('Corner_name_lintel',buff,-9.64,-4.63,3.55,4.67,-.34,.11);
 sign('Pharmacy_wall_name','pharmacy','#82735f',-7.22,3.77,.121,3.36,.70);
 for(const [a,b] of [[-9.57,-7.52],[-7.35,-4.67],[-3.79,-2.05],[2.44,4.19],[4.32,6.26],[7.23,8.87],[9.03,11.08],[12,13.81],[13.97,15.9]])
  window('Recessed_ground_bays',a,b,.33,3.46,-.27,2,2,trim,'#5c7273');
 for(let i=0;i<4;i++)for(const [lo,hi] of [[4.94,7.80],[8.21,10.70]]){
  const x=-9.01+i*1.05;window('Narrow_vertical_slots',x,x+.143,lo,hi,-.26,1,1,trim,reveal);
 }
 for(const [a,b] of [[-3.66,-2.24],[-1.16,.0],[.24,1.44],[2.69,3.72],[4.31,5.53],[7.52,8.66],[9.20,10.44],[12.15,13.27],[13.87,15.02]])
  for(const [lo,hi] of [[4.02,7.98],[8.32,10.91]])window('Tall_upper_window_bays',a,b,lo,hi,-.26,1,2,trim,reveal);
 box('Upper_head_trim',edge,-10.14,16.61,11.10,11.59,-5.46,.14);
 // Corner frame projects above the wing; the sky slot is open on both sides.
 for(const [x,z] of [[-10.1,-5.42],[-10.1,-.05],[-4.48,-.05],[-4.48,-5.42]])
  box('Sky_slot_piers',buff,x,x+.43,11.59,13.64,z,z+.39);
 box('Upper_open_frame_front',edge,-10.1,-4.05,13.64,14.03,-.05,.34);
 box('Upper_open_frame_back',edge,-10.1,-4.05,13.64,14.03,-5.42,-5.03);
 box('Upper_open_frame_west',edge,-10.1,-9.67,13.64,14.03,-5.03,-.05);
 box('Upper_open_frame_east',edge,-4.48,-4.05,13.64,14.03,-5.03,-.05);
 for(let i=0;i<5;i++){
  box('Glazed_end_strips','#92a09e',-10.20,-10.15,3.14+i*1.61,4.69+i*1.61,-5.05,-.19);
 }
 box('Name_stone_planting','#94a075',-15.9,13.5,-.16,.035,.4,8.95);
 const profile=new T.Shape();
 profile.moveTo(-2.42,0);profile.bezierCurveTo(-2.15,.52,-2.32,2.30,-1.58,2.77);
 profile.bezierCurveTo(-1.17,3.18,-.69,3.28,-.19,3.12);profile.bezierCurveTo(.45,3.02,.73,3.26,1.34,3.05);
 profile.bezierCurveTo(2.12,2.82,2.08,1.1,2.54,0);profile.closePath();
 const rock=new T.ExtrudeGeometry(profile,{depth:.86,bevelEnabled:true,bevelThickness:.13,bevelSize:.14,bevelSegments:3,curveSegments:9});
 m.add('Pale_name_stone','#dacbb6',rock.translate(-9.35,.13,5.15));
 sign('Red_stone_name','pharmacy','#ae695b',-9.28,.92,6.147,2.90,.80);
 for(const [x,z,w,h] of [[-11.1,6.25,.8,.55],[-8.40,6.52,.77,.53],[-6.36,5.75,.85,.69],[3.55,3.10,1.32,1.12]]){
  const geo=new T.IcosahedronGeometry(1,2).scale(w,h,w*.69).translate(x,.04+h*.57,z);
  m.add('Shrubs_by_name_stone','#718656',geo);
 }
 return m.finish();
}

// Plan-only footprints around the three local studies. Heights are approximate.
// The local studies remain detached until their host doors can be registered.
function precinct(key,polygons){
 const e=COLLEGE_FRONTAGES_21[key],root=new T.Group();root.name=key+'_mapped_academic_wings';
 root.userData={district:e.district,registration:e.placement,map:'assets/campus-map.jpg',photoFacadeAssigned:false};
 root.position.set((e.anchor[0]-960)*scaleX,0,(e.anchor[1]-1929.5)*scaleZ);
 for(const [name,poly,h,color] of polygons){
  const outline=new T.Shape(poly.map(([u,v])=>new T.Vector2((u-e.anchor[0])*scaleX,-(v-e.anchor[1])*scaleZ)));
  const mesh=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),
   new T.MeshStandardMaterial({color,roughness:.91}));
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
  mesh.userData={footprint:poly.map(([u,v])=>[(u-e.anchor[0])*scaleX,(v-e.anchor[1])*scaleZ]),estimatedHeight:h};
  root.add(mesh);
 }
 return root;
}
export const buildLawGrounds=()=>precinct('law',[
 ['Law_courtyard_north_bar',[[1540,1512],[1601,1517],[1600,1541],[1536,1536]],19,brick]]);
export const buildPublicHealthGrounds=()=>precinct('publicHealth',[
 ['Public_health_A',[[1196,701],[1211,686],[1336,691],[1337,712],[1196,708]],20,cream],
 ['Public_health_B_diagonal',[[1212,678],[1307,588],[1328,571],[1329,600],[1235,680]],20,cream]]);
export const buildPharmacyGrounds=()=>precinct('pharmacy',[
 ['Pharmacy_A',[[1390,695],[1468,699],[1468,720],[1390,716]],20,cream],
 ['Pharmacy_B',[[1392,626],[1474,631],[1474,653],[1392,649]],20,cream]]);

// Glyph masks generated from readable impressions of the inscriptions. Typeface
// and spacing are approximate; campus signs are stored as geometry for GLB.
const glyphMasks={
 "lit": [
  29,
  101,
  "AHwAAAA+AAAADgAAAAYAAAAAAAAAAD4AAAP/AAA/4AAD/gAAP8YAAAgHAAAABgAABg4AAAOOAAABzgAAAMwAAAB8AAAAPAAAABwAAAA+AAAAfwAAAeOAAAPB4AAfAPgA/AB/gAAAP/gAAB/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQAAAAHAAACBwAAwwcAAOOOAABxjAAAcYwAADCYAAAAEPAAAH/8DH/wPg/4AD4MAABwHAHgwDj/+AA4+HgAMADgAAAAgAAAAwAAAAH/8AAf//g//8AAP8HAAAAAwAAAAMAAAADAAAAAwAAAAMAAAAHAAAABwAAAH8AAAAeAAAAHAAAAAgAAAAAAAAAAAAAAAAAAAABgAABAeAAB8DgAH+AIABjAAeAYwh/wGIf4eAiGAPAIhgCACMwAAAjMHgAIwfwACeHgAAjgAAAIYB+AGAH/ABgP+AAYAMwAGADIABgBiAAYA5gAGAMYAhgGGAY4DBgGOBgYDhgwD/4YAA/+AAAB4A="
 ],
 "news": [
  34,
  250,
  "ADAAAAAAHAAAAAAOACAAAAYAcAAAAAD4AAAPgeAAAf8HAAAD5hwAAAAHHAAAAIYcAAAAzBwAAABNmB8AAH+Z/4A/8B/gAD8wGGAAEDgYYAAAP5hgAA/8GGAAD5gYYAAAHBhgAAYfOGAABhuwYAAOGTBgAAw4cGAADDhgYAAIeMBgAAAwwGAAABEAYAAAAABgAAAAAGAAAAAAQAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAADwAPAAAHH/+AAEMPA8AAYAABwABwAAGAAGAAAYAAYAfxgABj/4GAAGHjAYAAYMMBgABg+wGAAGDzAYAAYMMBgABgwwGAAGD7AYAAYMMBgABgw/mAAGH/+YAAb/MBgADgAwGAAOADAYAAwAMBgADAAwGAAMADA4AAwAMPgAAAAw+AAAAAB4AAAAADAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAADwAAAAAOAAAAAA4AAAAADgAAAAAOA+AAAAw/wAAAD/4AAAANwAAAAAwAAAAAHAAAAAAYAAAAABgA4AAAOB/4AAA///wAAD+AOAAAMAA4AAAAADgAAAAAOAAAAPwwAAB//jAAH//gMAAPwAAwAAAAAHAAAAAAcAAAAABwAAAAAOAAAAAP4AAAAAfAAAAAA8AAAAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAcAAAAwBwAAADgHAAAAOAcAAABwBgAAAHAGAAAAYAfwAADgf/gAAMH/AAABwAwAAAGADAAAA4AMHgAHwB//AAbB//AADN/4AAAYxBgAADDAMAAAYMAw4AAAwDfwAADAfvgAAMDw4AAAwGDgAADAAcAAAMABgAABwHMAAAHAPwAAAcAfAAABwA+AAACAB4AAAAADgAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAADgA4AAAOAHgAAAwA5gAADAOHAAAMBM4AAAwYyAAADBzAAAAMCM8AAA8A/4AAPx/4AAH8f+AAAMwD+AAADQbMAAAODscAAAwMw8AAPBjB/ABsMMD4AcxAfwAHjH/jgA8MeMOABgwwwwAADDPzAAAMM8MAAAwYwwAAfBjfAAA8H/8AABgcBgAAGAgGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAADgAAAAQOAAABhg4AAAHHHAAAAOMYAAAA4xgAAABhMAAAAAAh4AAAAP/4ABj/4HwAH/AAfAAYAADgADgDwYAAcf/wAABx8PAAAGABwAAAAAEAAAAABgAAAAAD/+AAAD//8AB//4AAAH+DgAAAAAGAAAAAAYAAAAABgAAAAAGAAAAAAYAAAAADgAAAAAOAAAAAP4AAAAAPAAAAAA4AAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAwAAAAIDwAAAD4HAAAD/AEAAAMYADwAAxhD/gADEP8PAAEQwB4AARDAEAABGYAAAAEZg8AAARg/gAABPDwAAAEcAAAAAQwD8AADAD/gAAMB/wAAAwAZgAADABkAAAMAMQAAAwBzAAADAGMAQAMAwwDABwGDAMAHAwMBwAMGAf/AAwAB/8AAAAA8AA="
 ],
 "law": [
  31,
  249,
  "AAYAAAAHAAAABgAABA4AAAcMACADCAD4AxBn+AAAfvAAHnDgA/4wwA/gMYAA4DEAAMAxAADPsYAB/zDgP+AwcP/AMDBhwDA4AeAwOAG4MzwDnDH8Aw4wfAYGMDgGBjAYDAAwABgAMAAgADAAAAAwAAAAMAAAADAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAcAAAAHgAAABwAODAMADg4DAA4OAwAGBgMABgYDAAYGAwAGBkMARsZjAEbGcwDGZjMAxmYzAc5mAwHOBgMBjAYDAAwOAwAMDgMADA4DAAwOAwAYDAMAGAwDADAEAwAwAAMAYAAHAMAABwGAAAMBAAADAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAADwAAAA8AAAAHAAAABgAAAAYAAAAGAAAABgAAAAYAAAAGAAAABh/AAA//wA//8AAP/gAAAg4AAAAOAAAADgAAAA8AAAANgAAAHcAAABjAAAA4YAAAMHAAAHA4AADgPAABwB8AA4APwAcAD/AcAAf+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAAOAAAEDgABhg4AAcccAADjGAAA4xgAAGEwAAAAIeAAAP/4GP/gfB/wAHwYAADgOAPBgHH/8ABx8PAAYAHAAAABAAAABgAAAAP/4AA///B//4AAf4OAAAABgAAAAYAAAAGAAAABgAAAAYAAAAOAAAADgAAAP4AAAA8AAAAOAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAPAAAABwAAIAcAAHgHAAA8BgAAHAYAAAwGMAAAB/gAAD/wBwB/AAOABgABwAYAAIAGAAAABh/AEA//4BP//gAn/AAAYBwAAEAcQADAOHABwDA4B4BgPAeB//wDg/8eAwfgDgEHAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAA4AAAQOAAGGDgABxxwAAOMYAADjGAAAYTAAAAAh4AAA//gY/+B8H/AAfBgAAOA4A8GAcf/wAHHw8ABgAcAAAAEAAAAGAAAAA//gAD//8H//gAB/g4AAAAGAAAABgAAAAYAAAAGAAAABgAAAA4AAAAOAAAA/gAAADwAAAA4AAAAEAAAAAAAAAAAAAAAAAAAAAMAAAIDwAAPgcAA/wBAAMYADwDGEP+AxD/DwEQwB4BEMAQARmAAAEZg8ABGD+AATw8AAEcAAABDAPwAwA/4AMB/wADABmAAwAZAAMAMQADAHMAAwBjAEMAwwDHAYMAxwMDAcMGAf/DAAH/wAAAPA"
 ],
 "pharmacy": [
  112,
  37,
  "AAAAAAAAAAwAAAAAAAAAABwAAAAADwAAAAAAAADAHgAAAAQPAAAAAAAAAOAcAAADBg8AAAAAwAAA8BwAAAOHDgAAAQDwAABwHHgAAccMAAADwHgAAHD//gABwxwAAP/AOAAA///+AADjGAAAc4AAwP//MAAAAEAwAABjAAfwfzAwAAAAADf4AGMM//gAMCAAACAD//wAYw/gfAGQfAAAM//APgBjDADgAcAeAAA/4AA+AGMcAIABwBwAAHAAAHgAYxgAAAOAHAAAcAHA4ABjGB4AAxg4AADgf/AAAGOA/gAGHHH4AOP48AAAb4PwAAY8f/wAwcDgAABjgAAADDj4PACAAYAAAGGAB4A4cYAYAAAHAAAAYIB/wH/jABgAAAcA4ABgB/4AecYAGAAAA//4AGAf+AABgHAYAAB///gAYAGYAAMAOBgB//+AAABgAdgABng8OAH/g4AAAGADmAAf4Bw4ACABgAAAYAcQAD+AGDgAAAGAAABgBhACPAAAOAAAAYAAAOAMEAIQHAAwAAABgAAA4BgQAgHwADAAAAGAAADgOBAGP8AAcAAAA4AAAOBgGA9/AAzwAAADgAAA4MAf/zwAB+AAAAOAAABAAA/+AAAD4AAAP4AAAAAAA/AAAAPAAAAfAAAAAAAAAAAAAYAAAA4AAAAAAAAAAAAAAAAADAAAAAAAAAA="
 ],
 "health": [
  235,
  37,
  "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAHgAAAAAAAAAAAAAAAAABwAAAAAAAAAAAB4AAAAAIHgAAAAAAAAAADAAAAAAA8AAAAAAAAAAAB4AAAAYMHgAAAAGAAAAADgAAAAAA8AAAAAAMAAAAB4AAAAcOHAAAAgHgAAAABwAAAAAA4AAAAAB/AAAABwAAAAOOGAAAB4DwAAAAA4AAAAHA4AAAAB//gAAABwAAAAOGOAAB/4BwAAAAAYAAAADg4AAAH/8PgAADBwAAAAHGMAAA5wABgAAAAMAAAADw4AAAD/gHAAADhwAAAACAYAAAxgAP4AADAOAAAADg4AAAADwHAAADhwAAAAAAb/AAxhn/8AADgGAAAADg/wAAABwHAAADhwAAAEAH//gAxh/A+AADwHAAAABn/wAAABwGAAAHBwAAAGf/gHwAxhgBwAADwDgAAAD/+AAAABwGAAAGB34AAH/AAHwAxjgBAAADgBwAAA//4AAAABwOAAAOD/4AAOAAAPAAxjAAAAAHAB4AAA/gwAAAABwOAAAP//AAAOADgcAAxjA8AAAHAA8AAABgwAAAABwOAAAP/wAAAcD/4AAAxwH8AAAOAAeAAABgwAAAABwOAAAYBwAAAcfx4AAA3wfgAAAcAAfgAABgwAAAABwOAAA4BwAAAYOBwAAAxwAAAAAcAAPwAABgwAAAAByeAAAwBwAAAQADAAAAwwAPAAA4HAH8AABgwfwAABz8AABgBwAAAAAOAAAAwQD/gABwHgH/AABj//4AABx8AABAB3wAAAAOAcAAwA/8AADgHgA4AAH///8AABw4AAAAD/wAAAAH//AAwD/wAADAHAAAAP//AAAAABwQAAAB//AAAAD///AAwAMwAAOAOAAAD/+AAAAAABgAAAAD/wAAA///AAAAwAOwAAcAMEAAB+AAAAAAABgAAAAABwAAA/8HAAAAwAcwAAwAcHAAAABAAAAAABgAAAAABwAAAEADAAAAwA4gAAAA4DgAAADwcAAAABgAAAAABwAAAAADAAAAwAwgBAAAwDwAAAD4PAAAABgD8AAABwAAAAADAAABwBggBAABh/4AAADwHwAAAB///AAABwAAAAADAAABwDAgBAAD/54AAAHAD4AAP////AAABz/8AAADAAABwHAgDAAH+B4AAAOAB8AH//4AAAAA///+AAAHAAABwMAwHgAPwA4AAAcAA8AD+AAAAAP//+H+AAAHAAABwYA//gAPAA4AAA4AAcAAAAAAAAP/gAAAAAAHAAAAgAAf/AAMAAYAABwAAMAAAAAAAAHgAAAAAAB/AAAAAAAH4AAAAAAAADAAAAAAAAAAAAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAA"
 ],
 "english": [
  362,
  16,
  "B/ID+B/wH/Af/4B/k//wAD+B//gP/h/z//8P+A/4H8gP+/3/+AEA/4B//v+/wA8eDx4HwAfAB8OB8fD4cADx4Hw4A++HwMPnw+AD4Dx4A+D4fDgBgD4AY8Y+D4A8Bh4PB8AHwAPBg8BweDAB4PA8GAHnx8DD48PgAeDwGAHg8DwYA4A+AEPCHg8AeAY8B4PAA8ADxIeAMHiQA8B4PEgB48fAQePh4AHh4BgB4PA8SAPAHgADwB4PAHgCfAeDwAPAA8yHgDB5kAfAeDxIAePHwEHj4eAB4eAIAeDwPMgHwB4AA8AeDwD4AnwHw8ADwAPMD4AQeYAHwHw8QAHjx8BB48HgAePgCAHg8DzAB8AeAAPAHg8A8AB4B8PAA8AD3A8AAHuAB4B8PMAB58fAQeeB4AHjwAAB4PA9wAXgHgADwB4PAPAAeAfDwAPAA/wPAAB/gAeAfD/AAe+HwEH/AeAB48AAAf/wP8AJ4B4AA8Af/wDwAHgHw8ADwAPcDwAAe4AHgHw9wAH+B8BB58HgAePAAAHg8D3ACfAeAAPAHg8A8AB4B8PAA8ADzA8D/HmAB4B8PEAB4AfAQePh4AHjwAAB4PA8wBjwHgADwB4PAPgAfAfDwEPAQ8wPgfB5gAfAfDxAAeAHwMHh4eAh4+AAAeDwPMAQ+B4CA8AeDwD4ADwHg8BDwEPER4DweIgDwHg8QAHgA8DB4eHgIePgAAHg8DxEP/geAgPAHg8AeAI8B4PAQ8BDwEeA8HgIA8B4PAAB4APAweHh4CHh4AgB4PA8BCB4HgIDwB4PADwGHg8HwMfAw8DDwPB4GAHg8DwAAeADwIPj4+Bh4PAYAeDwPAxgPD4GA8AeDwAfHA8eB8HHwcfDwfHw+HgA8eB8AAPgAeMD58Pg4+B8cAPg+Hw84D4+DgfAPg+AB/AD+B//3//f/4B/w//wAD+B/wAP+AD+D/8P/+/4H8AP+/3/+fj///4P8P+/wA=="
 ]
};
