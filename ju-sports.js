import {X,Z,plan,rect,group,batch} from './park-geometry.js';
import {plantBelt} from './campus-planting.js';

const chalk='#fff6dd',steel='#285f57',net='#364f4e',brick='#c68168',edge='#dcd4bc';
const ground=.38,paint=.46;
// Court boundaries and breaks follow the north-up view. Marking widths,
// equipment and fencing are scaled representations, not a facility survey.
function court(parent,type,col,row,u,v){
 const x=X(u),z=Z(v),s=batch(),basket=type==='Basketball',tennis=type==='Tennis';
 const w=basket?10.6:tennis?8.1:6.45,d=basket?19.4:tennis?17.35:12.9;
 const stroke=(a,b,c,e,y=paint,width=.106)=>s.line([x+a,z+b],[x+c,z+e],width,y,chalk);
 const outline=(a,b,c,e,y)=>{stroke(a,b,c,b,y);stroke(c,b,c,e,y);stroke(c,e,a,e,y);stroke(a,e,a,b,y)};
 s.plate(x,z,w+.24,d+.24,.418,basket?'#4b856d':tennis?'#688665':'#5e8c61');
 outline(-w/2,-d/2,w/2,d/2);stroke(-w/2,0,w/2,0);
 if(basket){
  s.arc(x,z,1.28,.105,paint+.005,chalk);
  for(const k of [-1,1]){
   const end=d/2,ft=end-4.02,goal=end-1.06;
   s.plate(x,z+k*(end-2.01),3.45,4,.436,'#b97d63');
   outline(-1.725,k*end,1.725,k*ft,paint+.008);
   s.arc(x,z+k*ft,1.27,.096,paint+.013,chalk);
   const r=4.66,a=.29;
   s.arc(x,z+k*goal,r,.108,paint+.016,chalk,k<0?a:Math.PI+a,k<0?Math.PI-a:2*Math.PI-a);
   for(const h of [-1,1])stroke(h*Math.cos(a)*r,k*end,h*Math.cos(a)*r,k*(goal-r*Math.sin(a)));
   const pole=z+k*(end+.68),board=z+k*(end-.74);
   s.box(x,pole,.58,.79,ground,.67,steel);
   s.box(x,pole,.19,.21,.67,2.69,steel);
   s.box(x,(board+pole)/2,.18,Math.abs(board-pole),2.51,2.7,steel);
   s.box(x,board,1.48,.095,2.3,3.19,'#e4e8db');
   for(const sign of [-1,1])s.box(x+sign*.68,board-k*.058,.066,.035,2.3,3.19,steel);
   s.box(x,board-k*.055,1.46,.03,3.11,3.19,steel);
   s.box(x,board-k*.061,.50,.036,2.58,2.64,'#a74f33');
   // Closed metal rim has a visible underside in orbit view.
   const rz=board-k*.27,pt=i=>[x+.214*Math.cos(i*Math.PI/6),rz+.214*Math.sin(i*Math.PI/6)];
   for(let i=0;i<12;i++)s.beam(pt(i),pt(i+1),.052,2.38,2.434,'#c74a2d');
   s.box(x,board-k*.072,.14,.15,2.36,2.43,'#b5482b');
   // Tapered, open basket mesh below the rim. No solid disc across the hoop.
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,c=Math.cos(a),d=Math.sin(a);
    const top=[x+c*.2,2.385,rz+d*.2],low=[x+c*.129,2.094,rz+d*.129];
    const shift=p=>[p[0]-.019*d,p[1],p[2]+.019*c];
    s.face([top,shift(top),shift(low),low],chalk);s.face([low,shift(low),shift(top),top],chalk);
    const v=(i+1)*Math.PI/4;
    s.beam([low[0],low[2]],[x+.129*Math.cos(v),rz+.129*Math.sin(v)],.019,2.08,2.1,chalk);
   }
  }
 }else{
  if(tennis){
   for(const k of [-1,1]){stroke(k*3.03,-d/2,k*3.03,d/2);stroke(-3.03,k*4.61,3.03,k*4.61)}
   stroke(0,-4.61,0,4.61);
  }else for(const k of [-1,1])stroke(-w/2,k*2.15,w/2,k*2.15);
  const top=tennis?1.26:2.25,span=w+1.08,bot=tennis?.53:1.52;
  for(const k of [-1,1])s.box(x+k*span/2,z,.102,.11,ground,top+.12,steel);
  for(let i=0;i<=3;i++)s.box(x,z,span,.031,bot+(top-bot)*i/3,bot+(top-bot)*i/3+.028,net);
  for(let i=1;i<18;i++)s.box(x-span/2+span*i/18,z,.022,.026,bot,top,net);
  s.box(x,z,span+.05,.06,top,top+.066,chalk);
 }
 s.mesh(parent,type+'_'+(row+1)+'_'+(col+1),{district:3,sport:type,row:row+1,column:col+1,centerPixels:[u,v],courtSize:[w,d],equipment:basket?'two goals':'net',dimensions:'estimated'});
}

function fence(s,u0,v0,u1,v1,height,gate=false){
 const [[x,z],[a,b]]=plan([[u0,v0],[u1,v1]]),L=Math.hypot(a-x,b-z),n=Math.ceil(L/3.25);
 const xy=t=>[x+(a-x)*t,z+(b-z)*t];
 if(gate){
  const h=(u1-u0)*.021,k=(v1-v0)*.021;
  fence(s,u0,v0,(u0+u1)/2-h,(v0+v1)/2-k,height);
  fence(s,(u0+u1)/2+h,(v0+v1)/2+k,u1,v1,height);return;
 }
 for(let i=0;i<=n;i++)s.box(...xy(i/n),.09,.09,ground,height+.11,steel);
 for(let i=0;i<=5;i++){
  const y=.51+(height-.51)*i/5;s.beam([x,z],[a,b],i===5?.079:.033,y,y+(i===5?.072:.028),steel);
 }
 for(let i=1;i<n*5;i++)if(i%5)s.box(...xy(i/(n*5)),.024,.024,.51,height,steel);
}
function gymWings(parent){
 const g=group(parent,'Gym_low_wings',3,{basis:'satellite + campus map',estimated:'annex uses, storeys and roof heights'});
 const s=batch(),cx=X(378),cz=Z(1444),outlines=[];
 // Clip the low roofs to the round hall instead of embedding rectangles in its drum.
 for(const side of [-1,1]){
  const a=side<0?X(300):X(454),x0=side<0?X(316):X(440);
  const t=Z(1359),b=Z(side<0?1494:1506),h=side<0?6.8:5.85;
  const shape=[[a,t],[cx+side*7.5,t]];
  const start=Math.acos(7.5/34.18),end=Math.asin((b-cz)/34.18);
  for(let i=0;i<=28;i++){
   const r=-start+(start+end)*i/28;
   shape.push([cx+side*34.18*Math.cos(r),cz+34.18*Math.sin(r)]);
  }
  shape.push([a,b]);outlines.push(shape);
  s.solid(shape,.24,h,'#c7bfaa','#c1bdae');
  const span=Math.abs(a-shape.at(-2)[0]);
  for(let i=0;i<Math.floor(span/2.48);i++){
   const tx=a-side*(1.39+i*2.48);
   for(const y of [1.3,3.99])s.box(tx,b+.045,1.64,.125,y,y+1.11,'#607070');
  }
  for(let j=0;j<shape.length;j++)s.beam(shape[j],shape[(j+1)%shape.length],.21,h,h+.29,'#e7deca');
  for(let y=1.3;y<h-1;y+=2.65)for(let z=t+2;z<b-1;z+=3.1)s.box(a+side*.037,z,.12,2.17,y,y+1.3,'#56676b');
  for(let i=0;i<3;i++)s.box((a+x0)/2,t+3.6+i*3.5,4.1,1.62,h,h+.37,'#9a9c93');
 }
 s.mesh(g,'Gym_side_buildings',{district:3,groundOutlines:outlines,label:'中心体育馆两侧低楼 · 西侧为校图就业指导中心一带'});
}
export function buildJuSports(parent){
 const root=group(parent,'Ju_south_sports',3,{sources:['assets/parks18/ju-south.jpg','assets/campus-map.jpg','assets/campus-vr-2026-12-17/dorm-ju.jpg'],counts:{volleyball:10,basketball:9,tennis:9},estimated:'equipment dimensions and intervals, roof heights and planting'});
 const p=batch(),s=batch(),trees=[];
 p.slab([[288,1347],[707,1347],[694,1545],[276,1537]],.19,'#96a77f');
 p.slab([[293,1351],[460,1351],[465,1511],[432,1538],[307,1535],[284,1501]],.27,'#c7c1b1');
 p.slab([[461,1343],[472,1343],[469,1553],[458,1553]],.32,'#b9b5a8');
 p.slab(rect(474,1357,605,1544),.28,'#c0b59f');
 p.slab(rect(477,1361,602,1439),ground,brick);
 p.slab([[501,1443],[602,1443],[602,1541],[478,1541],[478,1489],[501,1489]],ground,'#c88b6f');
 p.slab(rect(608,1362,689,1533),ground,'#b1816c');
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){
  court(root,'Volleyball',i,j,490+i*24.85,1380+j*39.5);
  if(j||i) court(root,'Basketball',i,j,490+i*24.85,1464.7+j*51.4);
 }
 for(let j=0;j<3;j++)for(let i=0;i<3;i++){
  const u=622+i*26.4,v=1390.5+j*56.2;
  p.plate(X(u),Z(v),12.18,26.9,.401,'#859070');court(root,'Tennis',i,j,u,v);
 }
 for(const [l,t,r,b,h] of [[477,1361,602,1439,2.89],[478,1443,602,1541,3.52],[608,1362,689,1533,4.48]]){
  fence(s,l,t,r,t,h,true);fence(s,l,b,r,b,h,true);fence(s,l,t,l,b,h,true);fence(s,r,t,r,b,h,true);
 }
 for(const v of [1418.6,1474.6])fence(s,608,v,689,v,3.48,true);
 for(const u of [635.2,661.6])fence(s,u,1362,u,1533,3.48,true);
 for(const u of [477.5,502.5,527.4,552.3,577.2,602])for(const v of [1400,1489]){
  if(v===1489&&u===477.5)continue;
  s.box(X(u),Z(v),.13,.13,.36,6.88,'#d8d9cd');
  s.box(X(u),Z(v),.95,.29,6.68,7.06,'#697678');
  s.box(X(u),Z(v)+.16,.83,.052,6.73,7.012,'#f9ecd1');
 }
 // Pale awnings on the north fence and the separate white roof south of Jianti Road.
 for(let i=0;i<5;i++){
  const x=X(490+i*24.85),z=Z(1359);
  s.box(x,z,9.7,1.64,2.32,2.5,'#e7e8dd');
  for(const k of [-1,1])s.box(x+k*4.46,z,.11,.11,.18,2.32,steel);
 }
 const canopy=plan(rect(480,1573,525,1594));
 for(const [x,z] of canopy)s.box(x,z,.24,.24,-1,3.34,edge);
 s.solid(canopy,3.34,3.72,'#d0d5cf','#f4f3e9');
 for(let u=485;u<525;u+=5)s.box(X(u),Z(1583.5),.07,10.86,3.72,3.79,'#c4cfcf');
 for(let i=0;i<24;i++)trees.push([X(302+16.7*i),Z(1351+Math.sin(i)*1.54),2.7+.57*Math.sin(2*i)]);
 for(let i=0;i<16;i++)trees.push([X(698+Math.sin(i)),Z(1366+i*11),2.7+.5*Math.cos(i)]);
 for(let i=0;i<17;i++)trees.push([X(474+i*13.65),Z(1547+Math.sin(i)*1.4),2.25+.52*Math.sin(3*i)]);
 for(let i=0;i<10;i++)trees.push([X(459-.55*Math.sin(3*i)),Z(1366+17*i),1.79+.29*Math.sin(i)]);
 for(let i=0;i<4;i++)trees.push([X(487),Z(1448+i*10),2.04]);
 for(const u of [315,327,339,410,422,434])trees.push([X(u),Z(1516+4*Math.sin(u)),2.31]);
 p.mesh(root,'Ju_sports_paving',{district:3,kind:'ground'},false);
 s.mesh(root,'Ju_court_enclosures_and_lights',{district:3,kind:'sports equipment'});
 gymWings(root);plantBelt(root,'Ju_court_tree_belts',trees);return root;
}
