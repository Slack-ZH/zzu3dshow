import {woodland} from './woodland.js';
import * as T from './vendor/three.module.js';
import {group,plan,X,Z,rect,batch} from './park-geometry.js';
import {roadSections} from './road-model.js';
import {ROAD_PATHS} from './road-layout.js';
import {randomSource,inFootprint} from './landscape-mesh.js';
import {crownShape,leafMaterial,treeFrame} from './tree-geometry.js';
import {cover} from './east-canopy.js';

export const EAST_WOODS={
 reference:'assets/northeast19/satellite.json',summer:'assets/northeast19/woods-older.json',
 campusMap:'assets/campus-map.jpg',roofDate:'2026-01-11',canopyDate:'2025-05-16',
 basis:'Local tie points on Qiushi, Tianjian, Mingshi and Tingyun. Roof colours, courtyards and planting envelopes from imagery.',
 estimated:'Heights, pitches, wall returns, individual trees and land relief. No per-roof function, interior or underground equipment inferred.'
};
const interpol=(t,p)=>{
 for(let i=1;i<p.length;i++)if(t<=p[i][0]){
  const [a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*(t-a)/(c-a);
 }
 return p.at(-1)[1];
};
// Tie both sides of the image to the existing junctions, allowing for the
// bend in Tianjian Avenue. All recorded roof corners use the winter crop.
export function toMap([x,y]){
 const w=interpol(y,[[92,117],[185,145],[480,190],[715,219],[979,240],[1247,260]]);
 const u=interpol(y,[[92,1080],[185,1128],[480,1150],[715,1181],[979,1203],[1247,1212]]);
 const m=interpol(y,[[92,730],[360,741],[730,717],[1247,697]]);
 const v=interpol(y,[[92,1503],[345,1502],[535,1494],[727,1488],[1247,1480]]);
 const e=1110-(y-100)*.034;
 return [x<m?u+(x-w)*(v-u)/(m-w):v+(x-m)*(1698-v)/(e-m),
  interpol(y,[[92,744],[360,911],[715,1139],[805,1186],[942,1260],[1220,1403],[1247,1420]])+.013*(x-116)];
}
const trace=pts=>plan(pts.map(toMap));
const roads=ROAD_PATHS.flatMap(p=>roadSections(p).map(s=>s.polygon)).filter(p=>p.some(([x,z])=>x>25&&z< -210));
const blocked=(x,z,r)=>roads.some(p=>inFootprint(x,z,p,r));
const material={wall:'#c8baa2'};
const path=(b,pts,width,y,color)=>{
 for(let i=1;i<pts.length;i++)b.line(pts[i-1],pts[i],width,y,color);
};
const outline=(b,p,w,y,h,c)=>{for(let i=1;i<p.length;i++)b.beam(p[i-1],p[i],w,y,h,c)};
const yards=[
 [[522,249],[690,238],[716,263],[721,349],[692,365],[516,363]],
 [[519,377],[711,393],[715,527],[657,534],[645,513],[513,505]],
 [[753,417],[863,433],[873,551],[949,559],[954,639],[919,646],[918,696],[747,693],[734,671],[737,628],[750,599]]
];
// Adjacent roof sections count as masses, not independent buildings.
// Parapets and low ridges express roof type only. No imaginary doors or windows.
const roofs=[
 [544,275,565,294,3.3,'#dddcd1'],[565,275,592,293,3.6,'#c9ccc0'],
 [542,300,560,338,3.6,'#8999a2'],[560,307,580,328,3.2,'#aab9ba'],
 [528,342,553,353,3.1,'#d7d5c4'],[562,330,592,341,3.5,'#d1cfbe'],
 [619,259,637,278,3,'#a4aca8'],[658,443,679,498,4.1,'#587da0'],
 [699,455,715,499,3.9,'#496e95'],[662,513,694,525,3.2,'#858e89'],
 [755,435,799,450,4.4,'#77766b'],[799,439,858,455,4.2,'#888274'],
 [753,450,770,492,3.7,'#bcc7c8'],[791,488,843,506,4.4,'#757364'],
 [776,602,854,621,4.3,'#ba5c4c'],[737,637,754,666,4.6,'#b96554'],
 [755,637,774,688,5.9,'#686b62'],[774,643,822,681,7.7,'#5c6059'],
 [822,652,855,686,6.4,'#737469'],[855,640,906,686,7.3,'#696a61']
];
function serviceCompounds(parent){
 const apron=batch(),walls=batch(),buildings=batch();
 yards.forEach((p,i)=>{
  const q=trace(p);apron.solid(q,.18,.41,i===1?'#b6ae96':'#c5bead');
 });
 for(const [a,b,w] of [[[675,323],[742,323],6],[[689,416],[738,416],4.3],[[727,552],[794,552],6.1],[[735,584],[764,584],4.2]]){
  path(apron,trace([a,b]),w,.46,'#b9b3a5');
 }
 for(const p of [
  [[521,359],[521,263],[620,247],[690,243],[712,261],[712,306]],
  [[520,382],[519,497],[650,506]],[[574,497],[581,394],[657,398]],
  [[751,512],[754,428],[859,435],[866,557],[947,565],[949,635],[916,639],[913,692]],
  [[747,572],[759,595],[763,636]],[[855,596],[860,563]]
 ])outline(walls,trace(p),.32,.24,1.88,'#a49b85');
 for(const [l,t,r,b,h,c] of roofs){
  const q=trace(rect(l,t,r,b));
  buildings.solid(q,.22,.73,'#928a79');
  buildings.solid(q,.73,h-.18,material.wall);
  buildings.solid(q,h-.18,h,'#706b61',c);
  const [a,d,e,f]=q,mid=(u,v)=>[(u[0]+v[0])/2,(u[1]+v[1])/2];
  if(c==='#ba5c4c'||c==='#b96554'||c==='#587da0'||c==='#496e95'){
   const side=r-l>b-t?[a,d,e,f]:[d,e,f,a], [p,q,r0,s]=side;
   const at=(v,y=h)=>[v[0],y,v[1]],u=at(mid(p,s),h+.85),v=at(mid(q,r0),h+.85);
   buildings.face([at(p),u,v,at(q)],c);
   buildings.face([at(s),at(r0),v,u],c);
   buildings.face([at(p),at(s),u],c);buildings.face([at(q),v,at(r0)],c);
  }else{
   outline(buildings,[a,d,e,f,a],.17,h,h+.23,'#aaa696');
  }
 }
 // Different paving tones are visible around the blue roofs and the eastern forecourt.
 for(const [l,t,r,d,c] of [[526,388,571,491,'#a89e84'],[585,401,654,429,'#cbc5b4'],[776,455,847,485,'#b4af95'],[878,569,940,631,'#b8b39f']])
  apron.solid(trace(rect(l,t,r,d)),.432,.432,c);
 for(const points of [[[522,359],[590,359]],[[574,496],[654,496]],[[875,557],[943,563],[944,629]],[[773,511],[848,516]]])
  outline(apron,trace(points),.38,.41,.54,'#a39d8c');
 apron.mesh(parent,'East_service_yards_and_driveways',{kind:'paving'},false);
 walls.mesh(parent,'East_service_yard_walls',{estimated:true});
 buildings.mesh(parent,'East_service_roof_masses',{kind:'roof-group',roofMasses:roofs.length,estimatedHeights:true});
}
function medicalEdge(parent){
 const b=batch(),relief=batch();
 b.slab([[1509,223],[1689,223],[1689,771],[1509,761]],.19,'#a5b37e');
 b.slab([[1510,734],[1561,718],[1637,683],[1663,596],[1690,560],[1689,765],[1511,759]],.25,'#7f9463');
 // The two pale, uneven earth banks remain open. Heights are illustrative.
 for(const [u,v,rx,rz,h] of [[1540,449,23,43,4.2],[1631,554,39,59,5.2]]){
  const n=26,rings=[];
  for(let k=0;k<6;k++){
   const ring=[],f=1-k/6;
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n,d=f*(1+.12*Math.sin(3*a+.7)+.09*Math.sin(5*a));
    ring.push([X(u+rx*d*Math.cos(a)+k*.8),.2+h*(1-f**1.6)*(.91+.09*Math.cos(3*a)*f),Z(v+rz*d*Math.sin(a))]);
   }
   rings.push(ring);
  }
  for(let k=0;k<6;k++)for(let i=0;i<n;i++){
   const j=(i+1)%n,ring=rings[k],inner=rings[k+1];
   relief.face(inner?[ring[i],inner[i],inner[j],ring[j]]:[ring[i],[X(u+5),.2+h,Z(v)],ring[j]],['#a5aa70','#b3ad76','#c0af7d','#c2b283','#c1b387','#b5b078'][k]);
  }
 }
 const x=X(1504),z=Z(514);
 b.arc(x,z,10.1,5.2,.53,'#aaa99b',0,Math.PI*2,44);
 b.arc(x,z,7.4,.48,.57,'#d0cab7');
 b.solid(Array.from({length:32},(_,i)=>[x+7.18*Math.cos(i*Math.PI/16),z+7.18*Math.sin(i*Math.PI/16)]),.35,.61,'#bdb9a6','#829b5b');
 b.mesh(parent,'Medical_east_verge_and_roundabout',{kind:'landscape'},false);
 relief.mesh(parent,'Medical_east_earth_banks',{heightEstimated:true});
}
function greenway(parent){
 const b=batch(),marks=batch();
 b.slab([[1085,751],[1503,763],[1696,772],[1696,1417],[1214,1405],[1199,1283],[1176,1113],[1152,951],[1126,807]],.17,'#a4b582');
 for(const [p,c] of [
  [[[151,146],[380,122],[563,144],[486,308],[379,362],[235,310]],'#8da36f'],
  [[[211,530],[370,464],[611,535],[706,535],[702,716],[243,709]],'#839c68'],
  [[[755,119],[1095,132],[1080,335],[960,344],[948,394],[764,381]],'#809661'],
  [[[254,809],[708,823],[696,934],[511,926],[266,958]],'#829e6a'],
  [[[747,829],[1067,836],[1058,1082],[875,987],[744,939]],'#95aa73']
 ])b.solid(trace(p),.21,.21,c);
 for(const [l,t,r,d] of [[1201,1145,1480,1180],[1496,1159,1620,1193]]){
  const pts=plan([[l,t],[r,t+6],[r+23,t+18],[r,d+6],[l,d]]);
  b.solid(pts,.21,.38,'#b7b696','#96ac70');
 }
 // Crossing positions follow the two satellite dates. Widths are estimates.
 for(const [u,v] of [[1197,1140],[1208,1187],[1476,1151],[1500,1197],[1680,1179]]){
  for(let k=-3;k<=3;k++)marks.plate(X(u),Z(v)+k*.84,3.4,.38,.603,'#dfddca');
 }
 for(const [u,v] of [[1180,1123],[1196,1208],[1699,1154],[1699,1206]]){
  for(let k=-4;k<=4;k++)marks.plate(X(u)+k*.9,Z(v),.44,3.46,.604,'#dfddca');
 }
 // Short, broken ribbons north of Wencheng Road, traced as low planted beds.
 for(const pts of [
  [[370,1178],[420,1159],[460,1147],[512,1151],[566,1143]],
  [[473,1183],[531,1186],[590,1172],[619,1149],[648,1099],[665,1108],[658,1147]],
  [[698,1196],[728,1161],[768,1148],[810,1157],[853,1181],[896,1179]]
 ]){
  path(b,trace(pts),4.6,.31,'#778e50');
  outline(b,trace(pts),2.64,.33,1.17,'#637f45');
 }
 b.mesh(parent,'East_woodland_floor_and_Tingyun_medians',{kind:'landscape'},false);
 marks.mesh(parent,'Tingyun_crosswalks',{estimated:true},false);
}
function forest(parent,med){
 const rnd=randomSource(170519),reserved=yards.map(trace),trees=[],cells=new Map(),stand=[];
 const add=(x,z,r,evergreen=false,base=.15,density=1)=>{
  if(blocked(x,z,r*1.18+.22)||reserved.some(p=>inFootprint(x,z,p,r*1.2)))return;
  const i=Math.floor(x/6),j=Math.floor(z/6);
  for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++)
   for(const p of cells.get(a+':'+b)||[])if(Math.hypot(p.x-x,p.z-z)<(r+p.r)*(.76-.17*density))return;
  const p={x,z,r,evergreen,base,density},key=i+':'+j;
  if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);trees.push(p);
 };
 if(med){
  for(let i=0;i<2300;i++){
   const u=1515+rnd()*171,v=243+rnd()*514;
   if(u<1666&&v<744-(u-1515)*.35&&!(u>1634&&v>668))continue;
   if((u-1631)**2/46**2+(v-554)**2/67**2<1)continue;
   add(X(u),Z(v),2.8+rnd()*1.7,true);
  }
  for(let i=0;i<6;i++)add(X(1504)+3.8*Math.cos(i*Math.PI/3),Z(514)+3.8*Math.sin(i*Math.PI/3),1.65,false,.61);
 }else{
  // Grid stores summer canopy fraction, not literal tree counts. Winter
  // evergreen belts get a tighter, taller habit than deciduous glades.
  for(let pass=0;pass<5;pass++)for(let j=7;j<76;j++)for(let i=8;i<69;i++){
   const k=Number(cover[j][i])/9;
   // Preserve gaps across adjacent low-cover cells, including the two
   // clearings west of the yards and the open area near the east boundary.
   const neighbours=[cover[j-1][i],cover[j+1][i],cover[j][i-1],cover[j][i+1]].reduce((v,n)=>v+Number(n),0)/36;
   const fill=.55*k+.45*neighbours;
   if(k<.23||fill<.42||rnd()>fill*fill*(pass===0?1:.63))continue;
   const x=(i+rnd())*16,y=(j+rnd())*16,[u,v]=toMap([x,y]);
   const left=interpol(v,[[744,1080],[800,1128],[950,1150],[1100,1174],[1170,1184],[1288,1203],[1404,1212]]);
   if(u<left+12||u>1681||v<759||v>1391)continue;
   if((y>706&&y<833)||(x>344&&x<915&&y>1100))continue;
   if((y>270&&y<355&&x>680&&x<760)||(y>378&&y<605&&x>681&&x<787))continue;
   const pine=y<347&&x>760||y>817&&y<930&&x<707||x<423&&y<309;
   add(X(u),Z(v),2.27+rnd()*1.65+1.11*fill,pine,.15,fill*fill);
  }
  // Smaller trees seen in the leaf-on view along the south and west yard edges.
  for(const [x,y] of [[545,372],[567,371],[596,376],[653,377],[680,373],[537,433],[540,460],[540,484],[797,709],[835,710],[861,708],[893,707],[908,707],[780,574]]){
   const [u,v]=toMap([x,y]);
   if(!blocked(X(u),Z(v),3))trees.push({x:X(u),z:Z(v),r:2.4,evergreen:false,base:.41});
  }
  for(const [a,b,n] of [[[1213,1163],[1467,1174],17],[[1508,1175],[1613,1178],8]]){
   for(let i=0;i<n;i++)add(X(a[0]+(b[0]-a[0])*i/(n-1)),Z(a[1]+(b[1]-a[1])*i/(n-1)),3.2+rnd()*.85);
  }
 }
 const label=med?'Medical_east':'East_woods',n=trees.length;
 function layer(geo,suffix,kind,count=n){
  const m=new T.InstancedMesh(geo,geo.attributes.color&&geo.attributes.uv?leafMaterial():new T.MeshStandardMaterial({vertexColors:!!geo.attributes.color,roughness:.97}),count);
  m.name=label+'_'+suffix;m.castShadow=m.receiveShadow=true;m.userData={kind,estimated:true};parent.add(m);return m;
 }
 const trunks=layer(treeFrame(2),'trunks','vegetation-trunk');
 const crowns=layer(crownShape(1),'canopy','vegetation');
 const boughs=layer(crownShape(0),'boughs','vegetation-detail',n*2);
 const under=layer(crownShape(0),'understory','understory');
 const d=new T.Object3D();
 const place=(m,i,x,y,z,w,h,l,c,angle)=>{
  d.position.set(x,y,z);d.rotation.y=angle;d.scale.set(w,h,l);d.updateMatrix();
  m.setMatrixAt(i,d.matrix);m.setColorAt(i,new T.Color(c));
 };
 const tones=['#567843','#60834b','#5e7d4c','#76944f','#4b7143','#728952','#3f6c43','#416943','#385f40','#497451'];
 trees.forEach(({x,z,r,evergreen,base,density},i)=>{
  const yaw=rnd()*6.28,h=r*(evergreen?1.42:1.07),y=base+h+1.9+rnd()*2.1+(base===.15?.88*Math.sin(x*.105)*Math.cos(z*.21):0);
  if(base===.15&&density!=null)stand.push({x,z,r,evergreen,density,top:y+h*.91});
  const tint=tones[Math.floor(rnd()*(evergreen?4:6))+(evergreen?6:0)];
  place(trunks,i,x,(base+y)*.5-.14,z,r*.93,y-base+.32,r*.93,'#78634d',yaw);
  place(under,i,x+r*.42*Math.cos(yaw),base+.59,z+r*.42*Math.sin(yaw),r*.46,.62+.48*Math.sin(i)**2,r*.31,i%2?'#78944d':'#718951',yaw);
  place(crowns,i,x,y,z,r*.96,h,r*.89,tint,yaw);
  for(let k=0;k<2;k++){
   const a=yaw+2.8*k;
   place(boughs,2*i+k,x+Math.cos(a)*r*.49,y-h*(.15+.28*rnd()),z+Math.sin(a)*r*.49,r*.57,h*.67,r*.55,tint,a);
  }
 });
 woodland(parent,label,stand,{seed:med?2987:4229,ground:()=>med?.19:.21,
  excluded:(x,z,d)=>reserved.some(p=>inFootprint(x,z,p,d+.65))});
 return n;
}
export function buildEastWoods(){
 const root=new T.Group();root.name='Northeast_woodland_and_service_quarter';
 const grove=group(root,'East_of_Houshan',11,{landmark:'eastWoods'});
 const plots=group(root,'Mingshi_service_courts',11,{landmark:'eastYards'});
 const north=group(root,'East_of_Medicine',11,{landmark:'eastMeadow'});
 greenway(grove);serviceCompounds(plots);medicalEdge(north);
 root.userData={...EAST_WOODS,roofMasses:roofs.length,treeCount:forest(grove,false)+forest(north,true)};
 return root;
}
