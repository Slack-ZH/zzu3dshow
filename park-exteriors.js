import * as T from './vendor/three.module.js';
import {X,Z,plan,rect,group,batch} from './park-geometry.js';
import {plantBelt} from './campus-planting.js';
import {buildArchitectureCourt} from './architecture-court-model.js';

// North-up mapped shells, not inferred rooms. The row count samples the
// photographed window rhythm. It is not a floor register for the room picker.
const schemes={
 pale:['#d2cfc3','#e3e1d7','#4c6067','#999992','#d4ae42'],
 sand:['#c4ac88','#d9c5a4','#47515e','#727676','#404967'],
 red:['#984f40','#d2c4b2','#4b5d63','#ada294','#864839'],
 cream:['#c5b9a3','#ded3b8','#52616a','#9e978b','#a35444'],
 lab:['#aa6957','#d9c7b2','#475966','#87837c','#91483d'],
 low:['#c0b9a9','#d3d1c2','#687c7e','#aaaca4','#aba391']
};
const pxBox=(q)=>q.length===4&&typeof q[0]==='number'?rect(...q):q;
const off=(a,b,t,d=0)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);
 return [a[0]+dx*t+dz/n*d,a[1]+dz*t-dx/n*d];
};
const cw=pts=>T.ShapeUtils.area(pts.map(p=>new T.Vector2(...p)))<0?[...pts].reverse():pts;

function faces(m,pts,h,style,options={}){
 const [,trim,glass,,accent]=schemes[style],floors=Math.max(1,Math.round(h/4)),step=(h-.7)/floors;
 const ribbon=style==='pale',stone=style==='sand';
 for(let i=0;i<pts.length;i++){
  const a=pts[i],b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const at=(u,y,e=.08)=>{const [x,z]=off(a,b,u/L,e);return [x,y,z]};
  const panel=(l,r,bot,top,color,e)=>m.face([at(l,bot,e),at(l,top,e),at(r,top,e),at(r,bot,e)],color);
  m.beam(a,b,.23,h,h+.38,trim);
  if(L<3||options.blind?.includes(i))continue;
  if(options.frame&&i===3){
   // In the front photo the stair end is predominantly pale masonry.
   // Narrow slots flank the recessed glazing by the yellow blade.
   const mid=L/2;
   panel(mid-1.65,mid+1.65,.56,h-.44,'#384e51',.12);
   for(let j=0;j<6;j++){
    const y=.76+j*(h-.76)/6;
    panel(mid-1.65,mid+1.65,y,y+.21,trim,.145);
    const x=options.frame<0?1.1:L-2.57;
    panel(x,x+1.47,y+2.18,y+2.74,glass,.145);
   }
   continue;
  }
  if(options.frame&&i===(options.frame<0?2:0)){
   const base=(l,r,b,t,c,d)=>i===2?panel(L-r,L-l,b,t,c,d):panel(l,r,b,t,c,d);
   const lo=2.2,hi=L-1.3;
   base(.1,L-.1,.28,.78,'#86877d',.11);
   base(lo,hi,3.52,4.21,glass,.13);
   for(let j=0;j<5;j++){
    const y=4.79+j*(h-4.84)/5;
    base(lo,hi,y+.19,y+3.52,glass,.115);
    base(lo,hi,y+3.52,y+3.92,trim,.148);
    base(lo,hi,y+2.45,y+2.53,'#d1ad54',.20);
    const n=11;
    for(let k=0;k<n;k++){
     const x=lo+k*(hi-lo)/n;
     base(x,x+.21,y+.19,y+3.52,trim,.204);
     base(x+1.36,x+1.447,y+.19,y+3.52,'#c5c6b5',.17);
    }
   }
   continue;
  }
  const tip=L<14&&!stone;
  if(tip&&L<6.4)continue;
  const span=L-(tip?2.75:1.86),n=Math.max(1,Math.floor(span/(stone?2.38:ribbon?3.38:3.14))),pitch=span/n,l=(L-span)/2;
  panel(.1,L-.1,.16,.86,'#918d81');
  if(tip&&!ribbon)panel(.26,Math.min(2.12,l+.36),.9,h-.23,trim);
  for(let j=0;j<floors;j++){
   const y=.63+step*j,bot=y+step*(stone?.15:.22),top=y+step*(tip?.62:.84);
   if(!stone&&!tip)panel(.13,L-.13,y+step*.89,y+step*.985,trim,.072);
   for(let k=0;k<n;k++){
    const x=l+k*pitch,margin=pitch*(tip?.3:stone?.216:ribbon?.056:.148);
    const u=x+margin,v=x+pitch-margin;
    if(options.skip?.(i,k,j,(u+v)/2,L))continue;
    if(!stone&&!tip)panel(u-.079,v+.079,bot-.13,top+.115,trim,.104);
    panel(u,v,bot,top,(j+k)%5===2?'#5d7177':glass,.139);
    if(v-u>1.43)panel((u+v)/2-.043,(u+v)/2+.043,bot,top,trim,.16);
    if(!tip&&ribbon)panel(u,v,top-.56,top-.49,'#afbbb9',.185);
   }
  }
  if(!tip&&!options.skip)for(let k=0;k<=n;k+=ribbon?2:3){
   const [x,z]=off(a,b,(l+k*pitch)/L,.117);
   m.box(x,z,ribbon?.23:.29,.26,.77,h-.16,trim,Math.atan2(b[1]-a[1],b[0]-a[0]));
  }
  if(stone)m.beam(a,b,.27,h-.69,h,accent);
  if(!tip&&style==='red')m.beam(a,b,.245,h-.51,h,'#c7b798');
 }
}
function site(parent,district,key,aerial){
 const root=group(parent,key,district,{map:'assets/campus-map.jpg',aerial:'assets/campus-vr-2026-12-17/college-'+aerial+'.jpg',sources:'assets/parks18/sources.json',estimated:'map registration, facade modules, heights, rooftop details, landscaping. No room assignments.'});
 const ground=batch(),accents=batch(),trees=[];let count=0;
 // Canopy belts in the satellite may overhang roofs. Keep trunks and
 // symbolic crowns clear of the mapped walls and existing entrance groups.
 const keepOut=[];
 function clearTree([x,z,r]){
  return keepOut.every(q=>{
   let inside=false;
   for(let i=0,j=q.length-1;i<q.length;j=i++){
    const [a,b]=q[i],[c,d]=q[j],dx=c-a,dz=d-b;
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if(Math.hypot(x-a-t*dx,z-b-t*dz)<r*1.13)return false;
    if((b>z)!==(d>z)&&x<a+(z-b)*dx/dz)inside=!inside;
   }
   return !inside;
  });
 }
 const other={
  4:[[1295,1630,1395,1656],[1396,1604,1474,1657],[1347,1437,1387,1460]],
  5:[[1360,2190,1448,2276],[1508,2195,1635,2295],[1499,2343,1620,2368],[1499,2401,1598,2427]],
  6:[[1229,2785,1269,2850],[1287,2799,1345,2857],[1505,2693,1576,2749]],
  7:[[1080,515,1320,558],[[1085,644],[1202,551],[1213,566],[1099,656]]]
 };
 for(const q of other[district])keepOut.push(plan(pxBox(q)));
 const pave=(q,c='#c6bfae',y=.21)=>ground.slab(pxBox(q),y,c);
 function path(pts,width,c='#c7c3ae',y=.32){
  const points=plan(pts);for(let i=1;i<points.length;i++)ground.line(points[i-1],points[i],width,y,c);
 }
 function belt(x,z,u,v,n,r=2.72){
  for(let j=0;j<n;j++){
   const t=(j+.5)/n;
   trees.push([X(x+(u-x)*t)+.51*Math.sin(3.82*j),Z(z+(v-z)*t)+.54*Math.cos(4.5*j),r*(.91+.15*Math.sin(j*4.2+.6))]);
  }
 }
 function wing(name,q,h,style='pale',options={}){
  const m=batch(),points=cw(plan(pxBox(q))),[wall,trim,,roof,accent]=schemes[style];
  const xx=points.map(p=>p[0]),zz=points.map(p=>p[1]),a=Math.min(...xx),b=Math.min(...zz),c=Math.max(...xx),d=Math.max(...zz),w=c-a,depth=d-b;
  keepOut.push(points);m.solid(points,-.14,h,wall,roof);faces(m,points,h,style,options);
  if(options.rows){
   const turn=depth>w,W=turn?depth:w,D=turn?w:depth;
   for(let i=0;i<options.rows;i++){
    const dz=(i-(options.rows-1)/2)*D/(options.rows+.8);
    const x=(a+c)/2+(turn?dz:0),z=(b+d)/2+(turn?0:dz);
    m.box(x,z,W*.77,Math.min(1.16,D/6),h,h+.56,'#555958',turn?Math.PI/2:0,'#868b89');
    if(W>26)for(let j=-1;j<=1;j++){
     m.box(x+(turn?0:j*.215*W),z+(turn?j*.215*W:0),.145,Math.min(1.2,D/6+.05),h+.56,h+.66,'#b1b5a9',turn?Math.PI/2:0);
    }
   }
  }
  if(options.end){
   const sign=options.end==='west'?-1:1,edge=sign===-1?a:c;
   const x=edge-sign*2.16,z=(b+d)/2;
   m.box(x,z,3.7,Math.min(4.23,depth*.6),h,h+2.39,accent);
   if(!options.frame)m.box(edge+sign*.18,z,.41,1.75,.28,h+.15,accent);
   if(options.frame){
    m.box(edge+sign*1.2,z,2.39,1.32,.28,h+2.37,accent);
    m.box(edge+sign*.29,z+options.frame*2,1.44,1.64,.28,h,'#4c5d5e');
   }
   // Open white end beams frame the yellow blade at the engineering court.
   if(options.frame){
    const wallZ=z+options.frame*(depth*.5-.42),postX=edge+sign*2.38;
    m.box(postX,wallZ,.38,.36,.32,h+.28,trim);
    m.box(postX,z,.31,.58,.32,h+.28,accent);
    for(let i=0;i<=6;i++){
     const y=.38+i*(h-.38)/6;
     m.beam([postX,wallZ],[postX,z],.33,y,y+.22,trim);
     m.beam([postX,wallZ],[edge,wallZ],.32,y,y+.23,trim);
    }
   }
  }
  if(options.blue)m.box((a+c)/2,(b+d)/2,w*.57,depth*.36,h,h+.38,'#537ca2');
  m.mesh(root,name,{district,groundOutlines:[points],estimatedHeight:h,kind:'academic-wing',source:root.userData.aerial});count++;
 }
 function link(name,pts,width,y,top,cover='#bcb8a7'){
  const m=batch(),p=plan(pts);
  for(let i=0;i<p.length-1;i++){
   const a=p[i],b=p[i+1],l=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(l/3.45);
   m.beam(a,b,width,y,y+.25,'#b8b19f');m.beam(a,b,width+.12,top-.26,top,cover);
   for(const side of [-1,1]){
    const end=t=>off(a,b,t,side*(width/2-.1));
    m.beam(end(0),end(1),.139,y+.28,y+1.03,'#935848');
    for(let j=0;j<=n;j++){
     const [x,z]=end(j/n);m.box(x,z,.19,.19,j%2?y+.22:.23,top-.15,'#c8c1ac');
    }
   }
  }
  m.mesh(root,name,{district,kind:'covered-link',estimated:true});
 }
 function existing(name,style){
  const precinct=parent.getObjectByName(name);if(!precinct)throw new Error('Missing mapped wing '+name);
  for(const base of precinct.children){
   const m=batch(),h=base.userData.estimatedHeight;
   const p=cw(base.userData.footprint.map(([x,z])=>[x+precinct.position.x,z+precinct.position.z]));
   keepOut.push(p);base.material.color.set(schemes[style][0]);
   // Colour the existing extruded cap directly, with no coplanar skin.
   const roof=base.material.clone();roof.color.set(schemes[style][3]);
   base.material=[roof,base.material];faces(m,p,h,style);
   m.mesh(root,base.name+'_fenestration',{district,kind:'mapped-facade',groundOutlines:[p],photoFacadeAssigned:false});
  }
 }
 function done(){
  ground.mesh(root,key+'_landscape',{district,kind:'ground'},false);
  accents.mesh(root,key+'_features',{district,kind:'exterior details',estimated:true});
  if(trees.length)plantBelt(root,key+'_trees',trees.filter(clearTree));
  root.userData.wingCount=count;return count;
 }
 return {root,wing,pave,belt,path,link,existing,m:accents,done};
}

function engineering(parent){
 const {root,wing,pave,belt,path,link,m,done}=site(parent,6,'Engineering_park','engineering');
 pave([[1145,2510],[1648,2524],[1633,2942],[1122,2924]],'#9bac83',.145);
 pave([1184,2541,1357,2696]);pave([1204,2730,1420,2918],'#c8c1aa',.158);
 pave([1478,2541,1632,2863],'#c4bfaa');pave([1513,2852,1599,2931]);
 path([[1364,2490],[1364,2667],[1433,2720],[1438,2951]],6,'#9d9f94');
 path([[1155,2704],[1364,2712],[1450,2728]],6,'#a6a699');
 path([[1473,2505],[1483,2601],[1487,2676],[1476,2744],[1459,2829],[1454,2945]],4.6,'#a6a699');
 // The west research return has a narrow glass roof lantern and open ribs.
 m.box(X(1205),Z(2606),5.36,17.7,15.91,17.48,'#658d8c');
 for(let j=0;j<10;j++)m.box(X(1205),Z(2591+j*3.34),5.57,.149,17.48,17.71,'#c7caba');
 // West academic cluster and the ventilated roofs bordering the ring court.
 wing('Materials_research_north',[1201,2548,1311,2584],23.85,'pale',{end:'east',rows:2});
 wing('Research_west_return',[1183,2585,1230,2626],15.9,'pale',{rows:3});
 wing('Research_east_return',[1313,2556,1346,2688],14.15,'pale',{blue:true});
 wing('Electrical_technology',[1183,2647,1309,2682],24.6,'pale',{end:'west',rows:3});
 for(const v of [2570,2661])link('Research_link_'+v,[[1309,v],[1313,v]],3.1,4.3,7.5);
 wing('Engineering_service_north',[1392,2573,1436,2597],8.2,'low');
 wing('Engineering_service_south',[1385,2618,1439,2667],7.4,'low');
 wing('Physical_chemistry_experimental_centre',[[1210,2735],[1384,2735],[1351,2770],[1219,2770]],24.3,'cream',{blind:[1]});
 for(let j=0;j<6;j++)for(let i=0;i<3;i++)m.box(X(1309+j*7.45),Z(2741+i*9.8),2.17,1.65,24.3,25.05,'#898983',0,'#babbb0');
 for(let i=0;i<3;i++)m.box(X(1263),Z(2741+10*i),37.4,1.27,24.3,24.98,'#62625c');
 m.solid(plan([[1360,2736],[1381,2736],[1360,2758]]),24.3,26.35,'#995648');
 wing('Mechanics_west_body',[1212,2784,1228.4,2866],17.06,'pale',{rows:2});
 wing('Mechanics_south_return',[1229,2851,1251,2864],16.88,'pale');
 wing('Electrical_3_oblique',[[1352,2792],[1396,2751],[1418,2773],[1372,2814]],21.1,'cream');
 wing('Electrical_2',[1366,2829,1421,2863],20.9,'pale',{rows:2,end:'east'});
 wing('Electrical_1',[1276,2882,1403,2918],21.4,'pale',{rows:3,end:'east'});
 link('Electrical_east_walk',[[1370,2814],[1370,2829]],3.33,4.12,7.41);
 link('Electrical_south_walk',[[1370,2863],[1370,2882]],3.44,4.12,7.41);
 // The eastern four rows are read north to south. A narrow water strip
 // separates them from the western laboratories, with a paved crossing.
 pave([[1457,2568],[1469,2611],[1476,2662],[1472,2730],[1461,2785],[1449,2837],[1447,2806],[1457,2741],[1461,2680],[1459,2617]],'#698778',.365);
 for(const [name,q,h,frame] of [
  ['Chemical_engineering',[1482,2558,1584,2591],24.1,0],
  ['Architecture',[1505,2656,1578,2693],24.85,-1],
  ['Civil_engineering',[1505,2749,1576,2784],24.95,1],
  ['Mechanical_and_power',[1474,2834,1574,2871],24.7,0]
 ])wing(name,q,h,'pale',{rows:3,end:'west',frame});
 for(const [i,v] of [2564,2664,2754,2843].entries()){
  wing('Engineering_east_tower_'+i,[1586-i*2,v,1612-i*2,v+28],21.56,'pale');
  link('Engineering_east_link_'+i,[[[1584,1578,1576,1574][i],v+14],[1586-i*2,v+14]],3.41,4.27,8.15);
 }
 for(const [i,v] of [2615,2709,2797].entries()){
  wing('Engineering_east_office_'+i,[1579-i*3,v,1633-i*3,v+24],15.65,'pale',{rows:3});
  link('Engineering_office_gallery_'+i,[[1599-2*i,[2592,2692,2782][i]],[1599-2*i,v]],3.34,4,7.83);
 }
 wing('Mechanical_office_south',[1562,2877,1586,2933],15.6,'pale',{rows:3});
 const round=Array.from({length:40},(_,j)=>[X(1546)+7.7*Math.cos(j*Math.PI/20),Z(2911)+7.7*Math.sin(j*Math.PI/20)]);
 m.solid(round,.21,7.8,'#beb9a3','#8d8e84');m.arc(X(1546),Z(2911),7.33,.51,7.9,'#d3cfbd',0,2*Math.PI,40);
 // Use just the photographed centre of the local study. The long surrounding
 // buildings are traced here so there are no duplicate or clipped facades.
 const study=buildArchitectureCourt({mergeDetails:false}),court=group(root,'Architecture_civil_court',6,{registered:'inter-wing gap from aerial and campus map',reference:'assets/parks18/jzxy-0.jpg',estimated:'alignment, scale and endpoints of rear links'});
 study.getObjectByName('Local_study_ground').removeFromParent();
 for(const id of ['Local_ground_and_short_stair','Twin_pools_and_four_columns','Yellow_low_entry_and_platforms'])court.add(study.getObjectByName(id));
 // Leave clearance to the projected wall trims on both 22-unit pool edges.
 const clearHalf=(Z(2749)-Z(2693))/2-.25;
 court.position.set(X(1525),.15,Z(2721));court.scale.set(.76,.81,clearHalf/22);
 // The edge of each low rear landing meets the glazed connector. Resolve
 // the short open joint at the two courtyard facades at the image scale.
 for(const side of [-1,1]){
  const x=X(1525)+.76*23.25,inside=21.7*court.scale.z,outside=clearHalf+.25;
  const z=Z(2721)+side*(inside+outside)/2,depth=outside-inside;
  m.box(x,z,.38,depth,4.119,7.683,'#606f6d');
  m.box(x,z,.38,depth,7.683,7.9665,'#d5d5c7');
 }
 m.box(X(1467),Z(2721),12.35,6.65,.385,.61,'#d8cfb7');
 for(const side of [-1,1])m.box(X(1467),Z(2721)+side*3.25,12.38,.22,.61,.98,'#dad7c9');
 path([[1479,2721],[1504,2721]],7.15,'#d5cbb2',.36);
 for(const [u,v,a,b,n] of [[1146,2528,1126,2880,22],[1176,2550,1164,2881,23],[1270,2622,1298,2622,4],[1368,2521,1431,2531,6],[1457,2532,1451,2642,8],[1441,2735,1435,2810,6],[1545,2524,1621,2524,7],[1621,2557,1621,2602,5],[1499,2624,1559,2624,5],[1485,2786,1476,2821,4],[1463,2877,1467,2920,4],[1485,2915,1520,2915,4],[1265,2802,1265,2855,5],[1221,2879,1264,2879,5],[1355,2845,1355,2876,4],[1292,2929,1401,2930,8]])belt(u,v,a,b,n,3.57);
 for(const [u,v,a,b,n] of [[1163,2520,1142,2920,30],[1646,2533,1637,2926,29],[1194,2525,1350,2525,11],[1182,2692,1347,2692,12],[1196,2723,1196,2895,12],[1269,2598,1298,2598,4],[1366,2679,1435,2683,6],[1483,2609,1489,2682,6],[1448,2863,1435,2929,6],[1495,2940,1614,2941,10],[1482,2806,1550,2806,6],[1484,2634,1552,2634,6]])belt(u,v,a,b,n);
 return done();
}

function science(parent){
 const {wing,pave,belt,path,link,m,done}=site(parent,5,'Science_park','science');
 pave([[1224,1989],[1668,1997],[1657,2461],[1151,2450]],'#98af88',.13);
 pave([[1305,2154],[1357,2154],[1374,2187],[1374,2290],[1300,2290],[1284,2255],[1296,2200]],'#cdc3ab',.36);
 pave([1498,2011,1646,2437],'#b5b59e',.159);
 for(const v of [2067,2160,2244,2320,2445])path([[1488,v],[1653,v]],3.65,'#bdb9a8',.205);
 // The oblique view exposes the outer long faces behind the VR courts.
 // Only add the outward face; keep the original stair, gallery and portals.
 for(const [l,t,r,b,h,outer] of [
  [1360,2190,1448,2215,28.4,0],[1360,2252,1448,2276,28.4,2],
  [1508,2195,1635,2220,27.7,0],[1508,2270,1635,2295,27.7,2],
  [1499,2343,1620,2368,29.45,0],[1499,2401,1598,2427,15.65,2]
 ]){
  faces(m,plan(rect(l,t,r,b)),h,'red',{blind:[1,3,2-outer]});
  if(t===2195)for(let j=0;j<3;j++)m.box(X(1571.5),Z(2201+j*6.7),56,1.28,h,h+.91,'#4b5153',0,'#70716a');
  if(t===2270||t===2343)for(let j=0;j<11;j++){
   m.box(X(l+9+j*10.1),Z(t+5),2.32,1.49,h,h+.86,'#767b77',0,'#c7c6bb');
  }
  if(t===2190||t===2252){
   for(const k of [-1,1])m.box(X(1403)+k*17.2,Z(t+12.5),4.5,7.9,h,h+1.78,'#a25e50',0,'#bab5a7');
   for(let j=0;j<10;j++)m.box(X(1377+j*5.6),Z(t+12.5),.34,8.32,h+1.74,h+2.05,'#c9bcb1');
   for(const k of [-1,1])m.box(X(1403),Z(t+12.5)+k*4,34.8,.36,h+1.35,h+2.05,'#a76753');
   for(const k of [-1,1])for(const t0 of [-1,1])m.box(X(1403)+k*14.85,Z(t+12.5)+t0*4,.35,.35,h,h+1.74,'#a76753');
  }
 }
 // The existing VR portals occupy 2190-2295. Stop new links at their edges.
 for(const [v,w] of [[1982,2140],[2320,2470]])path([[1478,v],[1478,w]],7.29,'#a2a49d',.29);
 path([[1332,2004],[1334,2154],[1338,2294],[1334,2447]],3.68,'#c5bfa8');
 path([[1660,1986],[1653,2460]],4,'#a7a797');
 wing('Life_sciences_teaching',[1292,2017,1405,2049],24.55,'cream',{blue:true});
 wing('Life_sciences_return',[1268,2034,1291,2055],16.45,'lab');
 wing('Life_sciences_laboratory',[1499,2037,1614,2064],23.85,'lab',{rows:2,end:'east'});
 wing('Materials_laboratory',[1499,2096,1635,2128],25.1,'cream',{end:'west'});
 wing('Physics_east_return',[1617,2130,1634,2194],18.8,'lab');
 wing('Mechanics_experiment_east',[1618,2221,1634,2269],23.6,'lab');
 wing('Chemistry_east_return',[1614,2296,1631,2341],23.1,'lab');
 for(const [a,b] of [[2064,2096],[2128,2195],[2295,2343]])link('Science_lab_bridge_'+a,[[1512,a],[1512,b]],2.97,4.35,8.02);
 wing('Mathematics_teaching',[1251,2086,1330,2112],24.1,'lab',{rows:3,end:'east'});
 wing('Mathematics_office_west',[1245,2113,1258,2188],19.32,'red');
 wing('Mathematics_office_court',[1259,2170,1322,2188],19.3,'red');
 wing('Physics_teaching',[1356,2087,1429,2116],24.7,'cream',{end:'west'});
 wing('Physics_teaching_return',[1430,2084,1451,2135],18.5,'lab',{rows:2});
 wing('Science_inner_north',[1360,2157,1373,2189],14.5,'red');
 wing('Science_inner_gallery',[1374,2153,1412,2169],14.12,'cream');
 wing('Science_south_gallery',[1358,2277,1410,2292],14.34,'cream');
 wing('Earth_science_return',[1411,2277,1424,2306],17.23,'red');
 wing('Materials_office_court',[1256,2235,1320,2253],19.39,'red');
 wing('Materials_office_west',[1241,2235,1255,2303],19.48,'red');
 wing('Materials_teaching',[1242,2310,1329,2341],24.2,'lab',{rows:3,end:'east'});
 wing('Chemistry_teaching',[1350,2311,1424,2341],24.5,'cream',{end:'west'});
 wing('Chemistry_teaching_return',[1425,2303,1446,2358],18.3,'lab',{rows:2});
 wing('Ecology_environment_water',[1219,2371,1322,2404],23.95,'cream',{rows:3,end:'west'});
 wing('Water_transport_north',[1352,2384,1414,2403],17.32,'red');
 wing('Water_transport_east',[1400,2404,1414,2424],16.7,'red');
 wing('Water_transport_office',[1349,2425,1414,2444],17.86,'red');
 link('Math_glass_diagonal',[[1258,2126],[1301,2170]],3.14,4.33,7.37,'#7fa4a1');
 link('Materials_glass_diagonal',[[1255,2280],[1283,2253]],3.17,4.33,7.37,'#82a6a2');
 link('Science_north_angled_gallery',[[1309,2170],[1324,2157],[1360,2157]],3.31,4.45,7.64);
 link('Science_south_angled_gallery',[[1301,2253],[1325,2279],[1358,2279]],3.31,4.45,7.64);
 // A small square glazed pavilion stands free on the central landing.
 const x=X(1335),z=Z(2213);
 m.box(x,z,10.5,10.5,.36,.76,'#b9af99');
 m.box(x,z,8.9,8.9,.76,8.75,'#729191',0,'#9cb7b1');
 for(const d of [-1,1]){
  for(let j=-2;j<=2;j++){
   m.box(x+d*4.49,z+j*2.22,.126,.122,.76,8.98,'#d3d1b9');
   m.box(x+j*2.22,z+d*4.49,.122,.126,.76,8.98,'#d3d1b9');
  }
  for(let i=1;i<=4;i++){
   const y=.76+i*2;
   m.box(x+d*4.49,z,.16,9.11,y,y+.114,'#d6d2bc');
   m.box(x,z+d*4.49,9.11,.16,y,y+.114,'#d6d2bc');
  }
  for(let i=0;i<7;i++)m.box(x+d*(5.5+.44*i),z,.44,9.93,.36,.74-.05*i,'#d7cab6');
 }
 for(let j=-2;j<=2;j++){
  m.box(x+2.22*j,z,.14,9.03,8.83,8.98,'#e3dfc8');
  m.box(x,z+2.22*j,9.03,.14,8.83,8.98,'#e3dfc8');
 }
 for(const [u,v,a,b,n] of [[1346,2061,1368,2071,3],[1280,2147,1308,2132,4],[1284,2281,1305,2264,3],[1275,2298,1303,2298,3],[1535,2141,1607,2141,6],[1557,2238,1608,2238,5],[1238,2073,1241,2140,5],[1536,2384,1588,2384,5],[1260,2453,1401,2453,12],[1503,2447,1622,2447,10]])belt(u,v,a,b,n,3.49);
 for(const [u,v,a,b,n] of [[1234,2002,1225,2205,15],[1224,2209,1203,2405,14],[1266,2001,1448,2001,13],[1494,2018,1634,2018,11],[1232,2360,1400,2360,12],[1267,2068,1424,2068,11],[1460,2014,1460,2441,30],[1644,2012,1644,2443,32],[1223,2424,1328,2424,9],[1519,2080,1620,2080,8],[1532,2169,1598,2169,6],[1532,2320,1598,2320,6],[1267,2201,1296,2201,3],[1269,2220,1292,2220,3]])belt(u,v,a,b,n,2.94);
 return done();
}

function humanities(parent){
 const {wing,pave,belt,path,link,existing,m,done}=site(parent,4,'Humanities_park','arts');
 pave([1267,1419,1647,1672],'#9bac83',.143);
 pave([[1343,1532],[1452,1517],[1501,1520],[1515,1574],[1476,1601],[1347,1576]],'#c6bca6',.19);
 path([[1482,1419],[1482,1530],[1487,1597],[1487,1679]],7.26,'#9fa29b');
 path([[1250,1669],[1653,1669]],4.55,'#beb7a8');
 path([[1266,1425],[1266,1657]],4.25,'#b2b2a5');
 path([[1648,1424],[1648,1663]],4.61,'#acae9f');
 // Keep the shared entrance opening and the east-facing business portico
 // clear. These window rhythms are estimated from the oblique, not room data.
 faces(m,plan(rect(1295,1630.65,1395,1651.05)),20.32,'red',{skip:(i,k,j,t,L)=>i===2&&j<3&&Math.abs(t-L/2)<11.55});
 faces(m,plan([[1396,1604],[1458,1604],[1458,1656],[1396,1656],[1396,1642],[1445,1642],[1445,1618],[1396,1618]]),25.18,'red',{blind:[1]});
 // North-facing arts entrance remains attached to the Wencheng Road facade.
 wing('Arts_north_range',[1345,1460.72,1440,1479],24.75,'cream',{rows:1,skip:(i,k,j,t)=>i===0&&j<3&&t>3.65&&t<16.95});
 wing('Arts_west_tower',[1304,1457,1326,1492],16.3,'red',{rows:3});
 link('Arts_short_link',[[1326,1474],[1345,1474]],3.5,4.13,7.85);
 wing('Arts_west_return',[1345,1480,1359,1574],23.75,'red',{rows:1});
 wing('Arts_east_return',[1426,1480,1440,1515],22.75,'cream');
 wing('Arts_south_range',[1360,1516,1440,1531],20.55,'red');
 // Stepped plaza, side platforms and the low connecting wing over the approach.
 for(let j=0;j<5;j++){
  m.box(X(1398),Z(1532+j*1.42),39.1,.738,.19,1.13-j*.19,'#d9cdb3');
  m.box(X(1441+j*1.39),Z(1547),.723,16.45,.19,1.13-j*.19,'#d2c6af');
 }
 link('Humanities_north_crossing',[[1440,1481],[1497,1481]],7.36,4.72,9.06);
 wing('Education_west',[1497,1456,1510,1489],20.7,'cream');
 wing('Education_north_range',[1511,1452,1597,1472],21.68,'cream');
 wing('Marxism_east_range',[1582,1473,1597,1510],21.18,'red');
 existing('law_mapped_academic_wings','red');
 wing('Law_east_return',[1602,1509,1628,1575],16.53,'cream');
 wing('Law_west_return',[1535,1541,1548,1565],19.16,'red');
 wing('Politics_and_public_administration',[1534,1566,1601,1586],21.47,'red',{blue:true});
 wing('Administration_east_range',[1587,1587,1600,1624],20.36,'cream');
 wing('Information_management',[1526,1625,1600,1649],20.96,'red',{blue:true});
 link('Management_courtyard_link',[[1534,1586],[1534,1625]],3,4.22,7.68);
 wing('History_north_range',[1298,1575,1380,1596],20.61,'cream',{blue:true});
 wing('History_west_return',[1295,1597,1308,1630],20,'cream');
 wing('News_inner_return',[1365,1597,1380,1630],19.87,'red');
 link('News_business_bridge',[[1380,1611],[1396,1611]],3.6,4.23,7.94);
 pave([[1498,1542],[1523,1542],[1523,1614],[1499,1614]],'#92a777',.365);
 path([[1489,1608],[1519,1590],[1533,1590]],2.59,'#d8cfb6',.401);
 path([[1510,1595],[1511,1536]],2.56,'#dbcdb2',.399);
 for(const [u,v,a,b,n] of [[1275,1407,1434,1397,12],[1492,1404,1619,1413,10],[1319,1510,1321,1561,5],[1371,1504,1403,1504,3],[1454,1447,1464,1462,3],[1459,1499,1462,1524,3],[1466,1540,1466,1599,5],[1518,1493,1519,1519,3],[1503,1563,1506,1591,3],[1510,1603,1510,1646,5],[1547,1553,1584,1553,3],[1364,1555,1391,1556,3],[1290,1535,1290,1561,3],[1592,1435,1630,1435,4]])belt(u,v,a,b,n,3.28);
 for(const [u,v,a,b,n] of [[1281,1442,1281,1644,14],[1296,1423,1461,1423,12],[1497,1432,1634,1432,11],[1637,1447,1637,1636,14],[1288,1661,1440,1661,12],[1531,1659,1613,1659,7],[1302,1516,1324,1559,4],[1376,1499,1412,1499,4],[1375,1563,1435,1569,6],[1518,1502,1560,1491,4],[1495,1520,1498,1589,6],[1319,1614,1350,1614,3],[1549,1604,1579,1604,3]])belt(u,v,a,b,n,2.67);
 return done();
}

function medicine(parent){
 const {wing,pave,belt,path,link,existing,m,done}=site(parent,7,'Medicine_park','medicine');
 pave([1052,249,1510,729],'#99ae87',.141);
 path([[1067,232],[1061,662],[1112,690],[1160,745]],5,'#b0aea2');
 path([[1063,671],[1113,669],[1172,628],[1204,600]],5.7,'#acaea2');
 path([[1349,235],[1352,445],[1362,589],[1362,753]],4.83,'#b5b1a0');
 path([[1504,259],[1503,730]],3.88,'#adaf9f');
 path([[1076,729],[1334,735],[1499,739]],4.45,'#c1bca8');
 path([[1192,716],[1192,747]],4.52,'#c1bca8');
 path([[1072,368],[1354,368]],4.18);path([[1071,496],[1351,496]],4.67);
 pave([1095,268,1341,351],'#c1bba9');
 pave([1372,535,1494,727],'#b7b9a1');
 wing('Analysis_genome_north',[1151,274,1267,289],17.18,'sand');
 wing('Analysis_genome_south',[1146,305,1267,322],18.2,'sand');
 wing('Analysis_genome_west_bend',[[1118,273],[1139,274],[1160,304],[1145,304]],16.5,'sand');
 wing('Analysis_genome_east',[1251,290,1267,304],18.6,'sand');
 wing('Campus_hospital_north',[1303,280,1345,294],15.7,'sand');
 wing('Campus_hospital_south',[1303,311,1367,326],16.8,'sand',{rows:1});
 wing('Campus_hospital_west',[1303,295,1315,310],16.2,'sand');
 wing('Campus_hospital_east',[1346,281,1367,310],16.34,'sand');
 // Dark roof equipment and a short blue strip are visible above the
 // original A range. Leave the raised glass core exposed.
 for(const v of [525,534,543])m.box(X(1136),Z(v),50.4,1.61,29.72,30.34,'#53595b',0,'#798480');
 m.box(X(1263),Z(532),24.1,8.7,29.72,30.16,'#527bad');
 // Experimental B/C rows share a narrow north–south link before reaching A.
 for(const [id,t,r,h] of [['C',375,1238,24.38],['B',444,1277,24.52]]){
  wing('Medicine_'+id+'_laboratories',[[1094,t],[r,t+3],[r-17,t+27],[1094,t+24]],h,'sand',{blind:[1]});
  for(let i=0;i<2;i++)m.box(X(1156),Z(t+7.31+i*10),56.9,1.28,h,h+.58,'#555d5f',.021);
  m.solid(plan([[1094,t+25],[1106,t+25],[1094,t+37]]),0,h-.72,'#bba47f','#555960');
 }
 link('Medicine_C_B_link',[[1211,401.82],[1211,446]],6.72,4.32,8.05,'#7f8b8a');
 link('Medicine_B_A_link',[[1211,470.2],[1211,515]],6.72,4.32,8.05,'#7f8b8a');
 existing('publicHealth_mapped_academic_wings','sand');
 existing('pharmacy_mapped_academic_wings','sand');
 m.box(X(1294),Z(696),28.6,3.25,20,20.52,'#587ca4',.035);
 wing('Pharmacy_west_link',[1392,650.1,1405,694.65],13,'sand');
 link('Pharmacy_east_link',[[1463,653],[1463,698]],2.68,4.32,7.54);
 wing('Medicine_service_long',[1475,538,1486,616],7.25,'low');
 wing('Medicine_service_west',[1380,538,1397,584],7.96,'low');
 wing('Medicine_low_ridged_roof',[1434,535,1465,581],7.27,'low',{rows:4});
 for(const [u,v,a,b,n] of [[1096,580,1148,580,5],[1093,597,1123,597,3],[1168,624,1188,587,4],[1217,599,1257,572,4],[1244,656,1306,616,6],[1261,672,1320,646,6],[1096,687,1148,687,5],[1165,707,1176,689,3],[1382,720,1382,610,9],[1336,563,1339,659,9],[1081,249,1350,244,18],[1127,735,1221,735,6],[1235,737,1325,739,8],[1369,731,1482,731,7]])belt(u,v,a,b,n,3.95);
 for(const [u,v,a,b,n] of [[1048,257,1046,658,27],[1091,347,1327,348,17],[1085,428,1188,428,9],[1084,493,1197,493,10],[1237,418,1330,410,7],[1297,486,1340,479,5],[1394,345,1478,345,8],[1383,369,1477,406,7],[1376,415,1477,452,9],[1377,444,1483,492,10],[1377,466,1453,501,7],[1376,505,1412,516,4],[1417,675,1451,676,3],[1090,714,1164,710,6],[1211,723,1338,728,9],[1380,731,1482,732,9],[1495,543,1495,710,12]])belt(u,v,a,b,n,3.28);
 return done();
}
export function buildAcademicParks(groups){
 return humanities(groups[4])+science(groups[5])+engineering(groups[6])+medicine(groups[7]);
}


