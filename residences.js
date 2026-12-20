import * as T from './vendor/three.module.js';
import {buildSongyuanPlaza} from './songyuan-plaza.js';
import {buildHeyuanCanteen} from './heyuan-canteen-model.js';
import {plantBelt} from './campus-planting.js';
import {ROAD_PATHS} from './road-layout.js';

// Digitised on the 2026-01-11 north-up crops. Oblique VR leader lines
// identify roofs, never distances. The local affine fits go to campus-map.jpg
// (1920 × 3859), then to the existing scene. Heights are visual estimates.
export const gardens={song:'松园',ju:'菊园',he:'荷园',liu:'柳园'};
export const residenceEvidence={
  index:'assets/campus-vr-2026-12-17/sources.json',satellite:'assets/dorm-aerial-2026-11-22/sources.json',
  guide:'https://www.720yun.com/vr/297j57sOen9',captureDate:null,
  registration:'Local image alignment, approximate wall positions and facade rhythm. No surveyed heights or interiors.',
  unresolved:['柳园18号楼位置','柳园22号楼与招待所的关系','各楼入口、实测高度和内部布局']
};
const fits={
 song:(u,v)=>[550+.739*(u-416)-.007*(v-723),899+.719*(v-723)+.026*(u-416)],
 ju:(u,v)=>[236+.743*u-.022*(v-150),1128+.704*v+.017*(u-400)],
 he:(u,v)=>[141+.739*u-.008*v,1991+.71*v+.021*(u-200)],
 liu:(u,v)=>[97+.714*u-.009*(v-330),2465+.704*v+.023*(u-350)]
};
const toWorld=([u,v])=>[(u/1920-.5)*1000,(v/3859-.5)*2010];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]];
// Traces on the leaf-on image. A point is admitted only outside all wall
// outlines and beyond the radius of the corresponding crown.
const treeBands={
 song:[[163,150,481,149],[152,247,480,246],[149,340,485,340],[130,104,111,337],
  [118,561,390,557],[250,590,394,586],[475,555,742,563],[533,626,743,627],
  [250,692,356,691],[256,757,352,753],[250,841,402,851],[250,874,389,878],
  [237,956,686,956],[552,886,692,887],[558,706,720,709],[559,754,713,746],
  [157,453,381,453],[113,488,96,824],[714,575,701,615],[432,464,433,580]],
 ju:[[102,25,660,31],[232,104,393,105],[460,111,662,119],[237,188,394,193],[454,197,645,197],
  [211,268,649,276],[214,45,206,242],[420,44,416,254],[685,58,669,247],[74,39,66,239]],
 he:[[85,96,693,100],[213,114,205,293],[207,411,200,583],[238,180,473,180],[533,186,665,187],
  [238,211,358,215],[246,284,331,287],[373,324,635,326],[364,382,646,382],[490,120,485,550],
  [234,477,464,464],[218,513,475,512],[524,523,670,523],[532,445,630,444],[221,595,700,604],[710,139,699,321],
  [57,115,237,109],[65,131,48,284],[43,294,36,388],[35,401,22,524],[40,594,222,591],
  [191,121,184,309],[183,394,173,557],[170,528,212,571],[213,275,248,312],[217,407,251,386]],
 liu:[[263,46,825,54],[269,136,529,137],[583,138,843,139],[268,218,844,219],[271,289,845,296],
  [271,355,700,355],[270,431,694,429],[276,507,880,506],[266,586,893,586],
  [266,90,264,574],[406,80,400,568],[549,65,544,573],[720,76,710,566],
  [858,105,875,312],[708,408,870,414]]
};
function addGardenTrees(root,garden,map,all){
 const trees=[],walls=all.filter(g=>g.userData.garden===garden).flatMap(g=>g.userData.footprints);
 const margin=garden==='he'?ROAD_PATHS.find(r=>r.id==='west-boundary'):null;
 const boundary=margin?.points.map(toWorld);
 function clear(x,z,r,checkSpacing=true){
  if(boundary){
   const i=boundary.findIndex(p=>p[1]>=z);
   if(i>0){
    const a=boundary[i-1],b=boundary[i],roadX=lerp(a,b,(z-a[1])/(b[1]-a[1]))[0];
    if(Math.abs(x-roadX)<margin.width/2+.65)return false;
   }
  }
  for(const p of walls){
   let inside=false;
   for(let j=0;j<p.length;j++){
    const [a,b]=p[j],[c,d]=p[(j+1)%p.length],dx=c-a,dz=d-b;
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    if(Math.hypot(a+t*dx-x,b+t*dz-z)<r+.55)return false;
    if((b>z)!==(d>z)&&x<a+(z-b)*dx/dz)inside=!inside;
   }
   if(inside)return false;
  }
  return !checkSpacing||trees.every(([a,b,s])=>Math.hypot(a-x,b-z)>(r+s)*.68);
 }
 for(const [a,b,c,d] of treeBands[garden]){
  const n=Math.max(1,Math.round(Math.hypot(c-a,d-b)/19));
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,[x,z]=map([a+(c-a)*t+2.1*Math.sin(i*9.2),b+(d-b)*t+2.7*Math.cos(i*2.2)]);
   const radius=3.4+.87*Math.sin(x*14+z*5);
   if(clear(x,z,radius))trees.push([x,z,radius]);
  }
 }
 plantBelt(root,gardens[garden]+'_绿化带',trees,([x,z,r])=>clear(x,z,r,false));
}
const colors=new Map();
// Each segment is a single indexed colour mesh. Roof patches and glass
// are separate faces and use the same wall coordinates as the shell.
function batch(parent,name,material){
 const positions=[],indices=[],rgb=[];
 const point=(p,y,c)=>{
  if(!colors.has(c))colors.set(c,new T.Color(c).toArray());
  positions.push(p[0],y,p[1]);rgb.push(...colors.get(c));return positions.length/3-1;
 };
 function face(p,y,c,up=true){
  const ii=p.map(v=>point(v,y,c));
  for(const [a,b,d] of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]))
   indices.push(ii[a],ii[up?d:b],ii[up?b:d]);
 }
 function panel(a,b,y,h,c){
  const i=point(a,y,c);point(a,y+h,c);point(b,y+h,c);point(b,y,c);
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 function solid(poly,y,top,c,roof=c){
  const p=T.ShapeUtils.isClockWise(poly.map(v=>new T.Vector2(...v)))?[...poly].reverse():poly;
  for(let i=0;i<p.length;i++)panel(p[i],p[(i+1)%p.length],y,top-y,c);
  if(roof)face(p,top,roof);
  face(p,y,c,false);
 }
 function finish(){
  const g=new T.BufferGeometry();
  for(const [k,a] of [['position',positions],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));
  g.setIndex(indices);g.computeVertexNormals();
  const m=new T.Mesh(g,material);m.name=name;m.castShadow=m.receiveShadow=true;parent.add(m);return m;
 }
 return {panel,solid,face,finish};
}
// Offset polyline with mitred corners. Adjoining wings share their end line.
function ribbon(axis,depth){
 const normals=axis.slice(1).map(([x,z],i)=>{
  const dx=x-axis[i][0],dz=z-axis[i][1],s=Math.hypot(dx,dz);return [-dz/s,dx/s];
 });
 const edge=sign=>axis.map(([x,z],i)=>{
  const a=normals[Math.max(0,i-1)],b=normals[Math.min(normals.length-1,i)];
  const k=sign*depth/2/(1+a[0]*b[0]+a[1]*b[1]);return [x+k*(a[0]+b[0]),z+k*(a[1]+b[1])];
 });
 return [...edge(-1),...edge(1).reverse()];
}
function shell(parent,name,mat,p,opt){
 const {height:h,wall,kind,roofBands=false,balconies=false}=opt;
 const q=batch(parent,name,mat),light='#e7decf',glass='#536970',shop=kind==='shops',food=kind==='canteen';
 const center=p.reduce((s,v)=>[s[0]+v[0]/p.length,s[1]+v[1]/p.length],[0,0]);
 q.solid(p,-1,h,wall,null);
 // Roof fields are inset from the parapet. Interpolate between corresponding
 // north/south edges so the rows follow the two bent Ju balconies.
 if(opt.ribbon){
  const n=p.length/2;
  for(let i=0;i<n-1;i++){
   const at=(u,v)=>lerp(lerp(p[i],p[i+1],u),lerp(p[p.length-i-1],p[p.length-i-2],u),v);
   const strip=(a,b,c,d)=>[at(a,c),at(b,c),at(b,d),at(a,d)];
   const left=i===0?.025:0,right=i===n-2?.975:1;
   // Tile the field and coping in the same plane. Two stacked roof faces
   // cause depth-buffer stripes in wide campus views.
   q.face(strip(left,right,.055,.945),h,'#aaa394');
   for(const [a,b,c,d] of [[0,1,0,.055],[0,1,.945,1],[0,left,.055,.945],[right,1,.055,.945]])
    if(b>a)q.face(strip(a,b,c,d),h,'#dedace');
   if(roofBands){
    // Liuyuan has a compact dark rectangle, offset differently by roof.
    // Songyuan 16 has two separate groups. The contents are unidentified.
    const fields=Array.isArray(roofBands)?[roofBands]:[[.06,.54],[.75,.95]];
    for(const [a,b] of fields)for(let k=0;k<6;k++){
     const u=a+(b-a)*k/6;
     q.solid(strip(u,u+(b-a)*.158,.16,.79),h,h+.29,'#8e9087','#4c6063');
    }
   }else if(!opt.low)for(const k of [.18,.80]){
    q.solid(strip(k-.036,k+.036,.18,.49),h,h+.73,wall,'#d8cfb9');
   }
  }
 }else{
  const inner=p.map(v=>lerp(v,center,.074));
  if(shop)q.face(p,h,'#b9ad9c');
  else{
   q.face(inner,h,food?'#b9b29e':'#aaa495');
   for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length;
    q.face([p[i],p[j],inner[j],inner[i]],h,'#dedace');
   }
  }
  if(food)for(let i=0;i<9;i++){
   const band=(u,v)=>lerp(lerp(p[0],p[1],u),lerp(p[3],p[2],u),v);
   const a=.09+i*.095,b=a+.046;
   for(const [l,r] of [[.1,.43],[.55,.92]])
    q.solid([band(l,a),band(r,a),band(r,b),band(l,b)],h,h+.48,'#ada995','#636862');
  }
 }
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  const at=(t,off)=>[a[0]+dx*t+dz/len*off,a[1]+dz*t-dx/len*off];
  const line=(t0,t1,y,height,off,c)=>q.panel(at(t0,off),at(t1,off),y,height,c);
  line(0,1,h-.39,.39,.029,light);line(0,1,.04,.67,.03,'#b5a995');
  if(len<1.1&&!shop)continue;
  const levels=shop?2:food?3:opt.low?4:6,dh=(h-.9)/levels,bays=Math.max(1,Math.round(len/(shop?3.35:food?4.25:3)));
   if(opt.shortHe){
    // West-facing pale gables of 11 and 12 have only a vertical slit row.
    if(i===1||i===3){
     for(let j=0;j<levels;j++)line(.47,.535,.84+dh*j,dh*.49,.068,glass);
    }else{
     for(let j=0;j<bays;j++){
      const u=j/bays,v=(j+1)/bays;
      line(u+.025/bays,v-.025/bays,.72,h-1.11,.054,j%3===1?'#af6156':j%3===0?'#a8a69d':'#d2c7b9');
      for(let k=0;k<levels;k++){
       line(u+.145/bays,v-.145/bays,1.06+k*dh,dh*.7,.086,glass);
       line(u+.465/bays,u+.53/bays,1.06+k*dh,dh*.7,.099,'#b8c4c2');
      }
     }
    }
    continue;
   }
  if(opt.ribbon&&(i===p.length/2-1||i===p.length-1))continue;
  if(shop&&len<1.1){
   for(let j=0;j<levels;j++)line(.02,.98,.72+dh*j,dh*.83,.04,'#324e55');
   continue;
  }
  for(let k=0;k<bays;k++){
   const a0=(k+.095)/bays,b0=(k+.905)/bays;
   if(opt.piers&&k%4===0)line(k/bays,(k+.32)/bays,.72,h-1.12,.05,'#ad6655');
   for(let j=0;j<levels;j++){
    const y=.61+dh*j,low=y+dh*(shop?.04:.21),height=dh*(shop?.87:.59);
    line(a0,b0,low,height,.082,light);
    line(a0+.04/bays,b0-.04/bays,low+.095,height-.19,.117,shop?'#324e55':glass);
    line((k+.482)/bays,(k+.518)/bays,low+.095,height-.19,.135,'#b9c3bc');
   }
  }
  for(let j=1;j<levels;j++){
   const y=.61+dh*j;
   line(0,1,y-.12,.14,.054,light);
   if(balconies&&dx<0&&Math.abs(dx)>Math.abs(dz)){
    const count=Math.max(1,Math.round(len/5));
    for(let k=0;k<count;k++){
     const rim=Array.from({length:9},(_,l)=>at((k+.025+.95*l/8)/count,.17+1.13*Math.sin(Math.PI*l/8)));
     q.solid(rim,y,y+.19,'#efe6d4');
     for(let l=0;l<8;l++){
      q.panel(rim[l],rim[l+1],y+.19,.61,'#cdbda5');
      q.panel(rim[l],rim[l+1],y+.8,.1,'#fff6df');
     }
    }
   }
  }
 }
 q.finish();
}
export function buildResidences(groups){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.83});
 const all=[];
 for(const [garden,title] of Object.entries(gardens)){
  const district=['song','ju'].includes(garden)?8:9,root=new T.Group();
  root.name=title;root.userData={garden,district,reference:'assets/campus-vr-2026-12-17/dorm-'+garden+'.jpg'};
  groups[district].add(root);
  const map=([u,v])=>toWorld(fits[garden](u,v));
  function place(number,kind='residence',label=title+number+'号楼',existing=null){
   const g=existing??new T.Group();
   if(!existing){g.name=label;root.add(g)}
   g.userData={...g.userData,residenceId:garden+'-'+number,garden,number,kind,district,label,
    reference:root.userData.reference,footprints:g.userData.footprints??[],surveyed:false};
   all.push(g);return g;
  }
  function piece(g,p,options={},name='主体'){
   const {kind,number:n,label}=g.userData;
   const wall=garden==='he'&&n>=10&&n<=13?'#ddd3c1':garden==='he'&&n>=2&&n<=9&&n!==6?'#ca8c80':
    garden==='liu'?'#c78674':garden==='ju'?'#b5725b':'#ab6653';
   g.userData.footprints.push(p);
   const patch=({1:[.20,.40],2:[.22,.41],3:[.235,.475],4:[.46,.72],6:[.45,.72],
    7:[.29,.55],8:[.28,.54],9:[.30,.56],10:[.45,.71],11:[.28,.54],12:[.47,.73],
    13:[.26,.52],14:[.28,.54],15:[.29,.55],19:[.26,.52],20:[.26,.52],21:[.26,.52],23:[.46,.72],24:[.47,.73]})[n];
   shell(g,label+'_'+name,mat,p,{kind,wall,piers:garden==='he'&&n>=10&&n<=13,shortHe:garden==='he'&&(n===11||n===12),
    height:garden==='ju'?18.6:19.4,roofBands:garden==='liu'?patch:garden==='song'&&n===16,...options});
  }
  function bar(g,a,b,c,d,options,name){
   piece(g,box(a,b,c,d).map(map),{ribbon:true,...options},name);
  }
  const bars=rows=>{for(const [n,...bounds] of rows)bar(place(n),...bounds)};
  function bent(n,axis,depth,balconies=false){
   piece(place(n),ribbon(axis,depth).map(map),{ribbon:true,balconies},'折线楼体');
  }
  function service(id,name,extent,kind='canteen'){
   piece(place(id,kind,name),box(...extent).map(map),{height:kind==='canteen'?12.2:8.2,wall:'#b78b77'});
  }
  function corner(n,a,b,c,d,side,sign,delta){
   const g=place(n),u=side==='W'?a:b-23;
   bar(g,a,b,c,d);
   const v=sign>0?d:c-delta;
   bar(g,u,u+23,v,v+delta,{roofBands:false},'端翼');
  }
  const site=batch(root,title+'_步道和广场',mat);
  const pavement=(p,y=.14,tint='#d2c4a9')=>site.face(p.map(map),y,tint);
  const walk=(a,b,c,d,y=.15)=>pavement(box(a,b,c,d),y);
  if(garden==='song'){
   const plaza=buildSongyuanPlaza();root.add(plaza);
   for(const [n,start,end] of [[7,-75,-13],[6,16,75]]){
    const g=place(n,'residence',title+n+'号楼',plaza.getObjectByName('Songyuan_'+n));
    const arc=r=>Array.from({length:33},(_,i)=>{
     const t=(start+(end-start)*i/32)*Math.PI/180;
     return [plaza.position.x+r*Math.cos(t),plaza.position.z+r*Math.sin(t)];
    });
    g.userData.footprints.push([...arc(42.5),...arc(53.5).reverse()]);
   }
   corner(20,170,312,80,120,'W',1,13);corner(21,350,496,80,121,'E',1,13);
   bent(18,[[165,202],[199,187],[260,205],[295,198]],34);
   bent(19,[[356,201],[391,205],[451,187],[485,201]],34);
   corner(16,156,295,276,315,'W',-1,13);corner(17,345,485,273,314,'E',-1,13);
   bars([[13,134,235,494,532],[12,265,396,496,535],[8,454,582,505,538],
    [15,543,681,574,608],[3,597,737,640,676],[11,274,401,615,651],[10,268,393,780,815],
    [2,590,699,776,810],[14,535,652,838,873],[9,255,384,898,933],[5,441,539,900,936],[1,570,678,903,939]]);
   corner(4,620,759,510,543,'E',1,16);
   service('jingge','竞舸园餐厅',[110,210,596,824]);
   walk(319,334,65,369);walk(224,242,477,985);walk(417,431,479,640);walk(401,416,804,974);
   walk(243,729,551,562,.13);walk(242,398,848,858,.13);
  }
  if(garden==='ju'){
   for(const [n,left,right] of [[6,[238,333,44,79],[345,412,45,80]],[3,[456,561,50,87],[573,672,55,90]],
    [4,[235,321,207,242],[333,405,213,247]],[1,[452,547,215,249],[560,645,218,252]]]){
    const g=place(n);bar(g,...left,{},'西段');bar(g,...right,{},'东段');
    bar(g,left[1],right[0],Math.max(left[2],right[2])+4,Math.min(left[3],right[3])-3,
     {height:12.5,low:true,wall:'#ba826d'},'中间连接体');
   }
   bent(5,[[231,151],[275,140],[349,162],[389,151]],34,true);
   bent(2,[[478,153],[519,146],[592,166],[635,157]],34,true);
   service('qiusui','秋穗园餐厅',[94,178,45,198]);
   service('bath','菊园洗浴中心',[86,174,206,240],'service');
   walk(192,210,16,270);walk(424,440,33,274);
   walk(210,661,105,116,.13);walk(210,664,190,200,.13);
  }
  if(garden==='he'){
   bars([[13,245,471,119,157],[6,526,667,122,160],[9,407,487,205,229],[5,524,646,209,232],
    [12,245,332,228,259],[4,522,643,282,306],[3,519,639,400,424],[11,237,323,426,455],
    [2,517,677,471,496],[10,231,457,535,573],[1,514,689,542,582]]);
   for(const [n,west,east] of [[8,[364,404,267,289],[404,485,280,302]],[7,[359,399,408,432],[399,480,397,420]]]){
    const g=place(n);bar(g,...west,{},'西段');bar(g,...east,{},'东段');
   }
   // West forecourt. Read the four labels on dorm-he.jpg from left (S)
   // to right (N). The footprints below use the north-up January crop.
   const canteen=buildHeyuanCanteen();root.add(canteen);
   place('canteen1','canteen','荷园一餐厅',canteen);
   function westSite(key,title,kind,build){
    const g=place(key,kind,title),q=batch(g,title+'_临广场立面',mat);
    const red='#a45750',light='#e2d4c1',dark='#48535a';
    const solid=(a,b,c,d,y,h,color,roof=color)=>q.solid(box(a,b,c,d).map(map),y,h,color,roof);
    function block(a,b,c,d,h,wall=red,roof='#b9ac99'){
     const p=box(a,b,c,d).map(map);
     g.userData.footprints.push(p);
     q.solid(p,-1,h-.21,wall);q.solid(p,h-.21,h,light,roof);
     for(const x of [a,b-.66])solid(x,x+.66,c,d,h,h+.31,wall,light);
     for(const z of [c,d-.66])solid(a+.66,b-.66,z,z+.66,h,h+.31,wall,light);
    }
    // Render the entrance on the east edge, preserving solid red piers.
    function front(x,a,b,lo,hi,n){
     const pitch=(b-a)/n;
     for(let i=0;i<n;i++){
      const c=a+i*pitch+.58,d=a+(i+1)*pitch-.58;
      q.panel(map([x+.082,c]),map([x+.082,d]),lo,hi-lo,dark);
      for(const t of [c,(c+d)/2,d])solid(x,x+.32,t-.09,t+.09,lo,hi,light);
      solid(x,x+.37,c-.1,d+.1,lo-.11,lo,light);
     }
    }
    build({block,solid,front,red,light,dark});
    q.finish();return g;
   }
   const zheng=westSite('zhengwei','正味居','canteen',({block,solid,front,dark})=>{
    block(36,134,548,575,5.36,'#944e49','#9e9180');
    front(134,551,572,.6,3.9,3);
    solid(134,136,550,573,3.96,4.22,dark);
    for(const v of [46,73,96,116])solid(v,v+4,555,561,5.36,5.94,'#bcb4a8',dark);
   });
   const mobile=westSite('mobile','移动营业厅所在楼','service',({block,solid,front,light})=>{
    block(61,92,296,387,10.6);
    block(92,124,299,386,7.54,'#a86559');
    block(124,136,313,337,7.54);
    front(136,314,336,.72,3.31,3);
    front(124,338,382,.57,3.67,7);
    // The leader line identifies a shop here, not the use of the whole roof.
    solid(124,127.95,341,378,3.77,4.66,'#2780ac');
    solid(124,128,338,382,4.66,4.93,light);
    solid(124,126,342,378,.13,.39,'#b2a38f');
    for(const z of [305,324,343,362])solid(98,117,z,z+.68,7.54,7.59,light);
    for(const x of [98,116.32])solid(x,x+.68,305.68,362,7.54,7.58,light);
   });
   mobile.userData.scope='航拍引线仅确认临街营业厅，整栋用途及洗浴中心内部边界待核。';
   const second=westSite('canteen2','荷园二餐厅 · 惠生园','canteen',({block,solid,front,light,dark})=>{
    block(81,113,132,269,11.05);
    block(113,153,130,269,8.02);
    block(153,158,132,146,8.02);
    block(153,161,168,192,8.02);
    front(158,133,145,1,3.04,2);
    front(153,147,167,.86,3.15,3);front(153,147,167,4.84,6.74,3);
    front(153,194,265,.71,3.52,9);front(153,194,265,4.84,6.74,9);
    solid(153,156.8,193,266,3.56,3.88,light);
    for(let i=0;i<10;i++){
     const v=137+12.64*i;
     solid(83.8,110.4,v,v+5.62,11.05,11.68,'#736d62','#42484b');
     solid(113,113.25,v,v+6.8,8.93,10.31,dark);
    }
    for(const u of [119,126,133])for(const v of [234,244]){
     solid(u,u+5.4,v,v+7,8.02,8.75,light,'#898d88');
    }
   });
   for(const g of [zheng,canteen,mobile,second])Object.assign(g.userData,{
    westForecourt:true,roofTrace:'assets/dorm-aerial-2026-11-22/he-20260111.jpg',
    crossCheck:'assets/dorm-aerial-2026-11-22/he-20250516.jpg'});
   const arc=(u,v,r,start)=>Array.from({length:15},(_,i)=>[u+r*Math.cos(start+i*Math.PI/14),v+r*Math.sin(start+i*Math.PI/14)]);
   for(const [n,shape] of [[22,[[673,138],[698,138],[698,258],[654,258],[654,239],[673,239]]],
    [23,[[648,263],[668,263],...arc(658,314,10,0)]],
    [24,[...arc(657,407,12,Math.PI),[669,461],[645,461]]],[25,box(693,716,487,588)]]){
    piece(place(n,'shops','荷园商业街 '+n+' 号'),shape.map(map),{height:7.6,wall:'#91624c'});
   }
   walk(492,507,105,614);walk(193,686,349,369,.13);
   pavement([[163,118],[182,118],[176,299],[207,316],[222,356],[204,392],[178,407],[166,584],
    [134,584],[134,546],[149,543],[149,406],[124,403],[124,338],[136,338],[136,312],
    [123,312],[123,278],[153,269],[153,192],[161,192],[161,168],[153,168],[153,146],[158,146],[158,130]],.105,'#c9bca6');
   const ring=r=>Array.from({length:40},(_,k)=>[195+r*Math.cos(k*Math.PI/20),356+r*Math.sin(k*Math.PI/20)]);
   pavement(ring(33),.165,'#bdad97');pavement(ring(28),.175,'#e1d3be');
   site.solid(ring(23.5).map(map),.175,.51,'#a49c86','#79905d');
   plantBelt(root,'荷园西侧花坛',[[195,356,4.7],[185,362,3.1],[206,349,2.8]].map(([u,v,r])=>[...map([u,v]),r]));
   // The small end faces west, towards the canteens. The broad arc is east.
   const fan=r=>Array.from({length:25},(_,i)=>{
    const t=(i/24-.5)*.89;return [195+r*Math.cos(t),356+r*Math.sin(t)];
   });
   const band=(a,b)=>[...fan(a),...fan(b).reverse()];
   pavement(band(32,132),.19,'#cbb79c');pavement(band(139,166),.19,'#78988c');
   for(const r of [32,61,94,130,137,166])pavement(band(r,r+2.3),.23,'#efe2c9');
   for(let i=0;i<=24;i+=6)pavement(ribbon([fan(33)[i],fan(130)[i]],1.65),.24,'#efe2c9');
  }
  if(garden==='liu'){
   bars([[22,285,400,74,110],[17,431,547,74,110],[11,590,710,74,110],[5,729,830,74,110],
    [24,282,400,157,195],[16,424,541,157,195],[10,588,705,157,195],[4,728,846,157,195],
    [21,280,398,300,337],[15,420,538,300,337],[9,583,701,300,337],
    [20,277,395,375,410],[14,416,535,375,410],[8,581,699,375,410],
    [19,274,392,450,481],[13,414,533,450,481],[7,579,696,450,481],
    [23,271,390,530,570],[12,410,530,530,570],[6,577,694,530,570]]);
   corner(3,729,877,330,372,'E',1,14);corner(2,724,887,450,481,'E',-1,14);
   corner(1,722,901,530,570,'E',-1,14);
   service('fenghua','柳园风华园餐厅',[107,224,61,231]);service('juying','柳园聚英园餐厅',[98,215,256,423]);
   walk(237,256,54,594);walk(553,569,58,591);walk(256,851,232,247,.13);walk(256,851,269,281,.13);
   walk(377,414,247,269,.14);walk(690,731,247,269,.14);
  }
  site.finish();
  addGardenTrees(root,garden,map,all);
 }
 return all;
}
