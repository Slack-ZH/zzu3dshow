import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const evidenceDir='assets/campus-exterior-2026-11-20/';

// Horizontal coordinates follow the July 2025 map. The photographs do not
// identify which of its two labelled academic buildings contains the entrance.
export function buildNursingGrounds(){
 const group=new T.Group();group.name='Nursing_health_campus_south_of_Kexue';
 group.userData={district:7,map:'assets/campus-map.jpg',mapAnchor:[822,3620],
  school:'护理与健康学院',heights:'estimated',photoFacadeAssigned:false};
 group.position.set((822/1920-.5)*1000,0,(3620/3859-.5)*2010);
 const materials=new Map();
 function block(name,x0,z0,x1,z1,bottom,top,color){
   if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.96}));
   const mesh=new T.Mesh(new T.BoxGeometry((x1-x0)*1000/1920,top-bottom,(z1-z0)*2010/3859),materials.get(color));
   mesh.position.set(((x0+x1)/2-822)*1000/1920,(bottom+top)/2,((z0+z1)/2-3620)*2010/3859);
   mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=bottom>=-1;group.add(mesh);
 }
 block('Mapped_academic_parcel',575,3464,1006,3822,-9,-1,'#a7b997');
 function wing(name,x0,z0,x1,z1,h){
   block(name,x0,z0,x1,z1,-1,h,'#c7bca6');
   block(name+'_roof',x0,z0,x1,z1,h,h+.5,'#c4c3b8');
 }
 // Wings share end faces at their junctions; the courtyards remain open.
 wing('Central_academic_bar',762,3582,889,3613,15);
 wing('Central_west_return',765,3613,789,3635,15);
 wing('Central_east_return',859,3613,885,3635,15);
 wing('Northeast_north_bar',911,3468,1002,3491,11);
 wing('Northeast_spine',927,3491,953,3541,11);
 wing('Northeast_south_return',913,3541,982,3564,11);
 return group;
}

export function buildNursingEntry(){
 const root=new T.Group();root.name='Nursing_college_glazed_entry';
 root.userData={source:evidenceDir+'nurse-01.jpg',registration:'local photo frame; specific building and azimuth unknown',
   observed:'Red piers, blue divided glazing, two pairs of canopy stays, grey side walls and wide front steps.',
   estimated:'Visible frontage crop and steps reconstructed in relative proportions; heights and count unmeasured.'};
 const palette={brick:'#9b5c4d',glass:'#547381',edge:'#596466',stone:'#a5a39b',doors:'#40524f',tile:'#8c857b'};
 const mats=Object.fromEntries(Object.entries(palette).map(([key,color])=>[key,new T.MeshStandardMaterial({color,roughness:.8})]));
 mats.roofGlass=new T.MeshStandardMaterial({color:'#94b6b3',transparent:true,opacity:.65,side:T.DoubleSide,roughness:.4});
 function part(name,geometry,x,y,z,mat){
   const m=new T.Mesh(geometry,mats[mat]);m.name=name;m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=mat!=='roofGlass';root.add(m);return m;
 }
 function box(name,x,y,z,w,h,d,mat){return part(name,new T.BoxGeometry(w,h,d),x,y+h*.5,z,mat);}
 box('Square_paving_slice',0,-.15,3.3,15,.15,9,'tile');
 const landing=1.62,canopy=5.25;
 for(let i=0;i<9;i++)box('Entry_tread_'+i,0,0,5.8-i*.42,12.3,(i+1)*.18,.42,'stone');
 box('Entry_top_landing',0,0,1.1,12.3,landing,2.26,'stone');
 for(const s of [-1,1]){
   for(let i=0;i<3;i++)box('Flanking_wall_'+s+'_'+i,s*6.4,0,4.95-i*1.73,.5,1.45+i*.56,1.73,'stone');
   box('Brick_pier_'+s,s*3.91,landing,-.03,.63,8,.68,'brick');
   box('Outer_brick_'+s,s*5.89,landing,-.04,.82,8,.67,'brick');
 }
 function paneBand(key,x0,x1,y0,y1,nx,ny,mat){
   const w=(x1-x0)/nx,h=(y1-y0)/ny;
   for(let ix=0;ix<nx;ix++)for(let iy=0;iy<ny;iy++)
     box(key+'_'+ix+'_'+iy,x0+(ix+.5)*w,y0+iy*h+.021,-.065,w-.05,h-.045,.10,mat);
   for(let i=0;i<=nx;i++)box(key+'_mullion_'+i,x0+i*w,y0,-.05,.048,y1-y0,.14,'edge');
   for(let j=0;j<=ny;j++)box(key+'_transom_'+j,(x0+x1)/2,y0+j*h-.02,-.05,x1-x0,.04,.14,'edge');
 }
 paneBand('Upper_glazing',-3.6,3.6,4.45,9.62,9,6,'glass');
 paneBand('Entry_glazed_doors',-3.6,3.6,landing,4.44,7,1,'doors');
 for(const s of [-1,1])paneBand('Side_glass_'+s,s===1?4.24:-5.48,s===1?5.48:-4.24,landing,9.62,2,8,'glass');
 for(let i=0;i<=5;i++)box('Canopy_longitudinal_'+i,-4.12+i*1.648,canopy-.14,1.68,.075,.14,3.4,'edge');
 for(let j=0;j<=4;j++)box('Canopy_cross_member_'+j,0,canopy-.09,j*.84,8.28,.09,.06,'edge');
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)box('Canopy_pane_'+i+'_'+j,-4.12+(i+.5)*1.648,canopy,.42+j*.84,1.62,.025,.815,'roofGlass');
 for(const x of [-1.88,1.88])for(const sign of [-1,1]){
   const a=new T.Vector3(x,6.74,.05),b=new T.Vector3(x+sign*.92,canopy,3.33),axis=b.clone().sub(a);
   const mid=a.clone().add(b).multiplyScalar(.5);
   const m=part('Canopy_tie_'+x+'_'+sign,new T.CylinderGeometry(.034,.034,axis.length(),10),mid.x,mid.y,mid.z,'edge');
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
 }
 return root;
}

// A local study of the photographed face of the square. Its geographic
// orientation and distance from the glass entrance are unmeasured.
export function buildNightingalePlaza(){
 const group=new T.Group();group.name='Nightingale_square_photo_study';
 group.userData={referenceImages:['nurse-07.jpg','nurse-06.jpg'].map(n=>evidenceDir+n),
  registration:'local photo frame',subject:'南丁格尔像、石基座、坐凳与砖铺地',
  estimated:'Sculpture silhouette, individual paving stones, dimensions, back and obscured features.'};
 const palette={mortar:'#aaa69c',paving:'#84827c',slate:'#73726d',inset:'#c0bdb0',stone:'#d0c3ac',
  granite:'#ae9179',wood:'#8d5939',trim:'#635145',green:'#748550',border:'#a9aa96',marble:'#e7e5dc',hair:'#d9d7ce'};
 const batches=new Map();
 function part(key,geometry){
   if(geometry.index){const flat=geometry.toNonIndexed();geometry.dispose();geometry=flat;}
   geometry.deleteAttribute('uv');
   if(!batches.has(key))batches.set(key,[]);batches.get(key).push(geometry);
 }
 const box=(k,x,y,z,w,h,d)=>part(k,new T.BoxGeometry(w,h,d).translate(x,y+h/2,z));
 function ellipsoid(k,x,y,z,rx,ry,rz){
   part(k,new T.SphereGeometry(1,24,16).scale(rx,ry,rz).translate(x,y,z));
 }
 function sleeve(a,b,r0,r1){
   const v=new T.Vector3(...a),w=new T.Vector3(...b),axis=w.clone().sub(v);
   const g=new T.CylinderGeometry(r1,r0,axis.length(),20);
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize()));
   const mid=v.add(w).multiplyScalar(.5);part('marble',g.translate(mid.x,mid.y,mid.z));
 }
 box('mortar',0,-.18,0,9.4,.18,6.5);
 // Brick tones and bond taken from the foreground of the 8 November frame.
 for(let row=0;row<16;row++)for(let col=-1;col<19;col++){
   const x0=Math.max(-4.7,-4.7+(col+(row%2)*.5)*.52),x1=Math.min(4.7,-4.7+(col+1+(row%2)*.5)*.52);
   if(x1-x0<.04)continue;
   const tone=(col*7+row*13+43)%9;
   box(tone<2?'inset':tone<5?'slate':'paving',(x0+x1)/2,0,-3.25+(row+.5)*.405,x1-x0-.012,.015,.39);
 }
 box('border',0,.015,-2.18,9.15,.18,1.8);box('green',0,.195,-2.18,8.98,.56,1.66);
 // Only the visible bench, right of the statue in the photograph.
 box('trim',3.05,.14,-.93,2.36,.29,.61);
 for(const x of [1.74,4.36])box('stone',x,.015,-.93,.36,.47,.69);
 for(let i=0;i<20;i++){
   const x=1.95+i*.116;box('wood',x,.43,-.93,.09,.07,.69);
   box('wood',x,.045,-.63,.09,.385,.08);
 }
 box('granite',-.45,.015,-.62,1.18,.64,1.03);
 box('stone',-.45,.655,-.62,1.25,.12,1.07);
 const figure=new T.Vector3(-.45,.775,-.62);
 // Splayed hem, gathered waist and the fall of the cloth, using the observed
 // frontal silhouette. The folds describe the material, not a scanned likeness.
 const levels=[[0,.44,.31],[.09,.46,.32],[.48,.40,.28],[1.1,.29,.215],[1.43,.23,.18],[1.51,.25,.19],[1.82,.32,.21],[1.96,.29,.20],[2.05,.12,.12]];
 const pos=[],segments=96;
 function vertex(j,i){const [y,w,d]=levels[j],a=i*Math.PI*2/segments;
   const fold=1+(.044-.012*y)*Math.cos(14*a+.28*y);
   return [figure.x+w*fold*Math.cos(a),figure.y+y,figure.z+d*fold*Math.sin(a)];}
 for(let j=0;j<levels.length-1;j++)for(let i=0;i<segments;i++){
   const a=vertex(j,i),b=vertex(j+1,i),c=vertex(j+1,i+1),d=vertex(j,i+1);
   pos.push(...a,...b,...c,...a,...c,...d);
 }
 const gown=new T.BufferGeometry();gown.setAttribute('position',new T.Float32BufferAttribute(pos,3));gown.computeVertexNormals();part('marble',gown);
 const p=(x,y,z)=>[figure.x+x,figure.y+y,figure.z+z];
 for(const s of [-1,1]){
   const shoulder=p(s*.24,1.91,.015),elbow=p(s*.35,1.60,.13),wrist=p(s*.070,1.48,.24);
   sleeve(shoulder,elbow,.11,.10);ellipsoid('marble',...elbow,.10,.10,.10);sleeve(elbow,wrist,.10,.068);
   ellipsoid('marble',...wrist,.075,.073,.062);
 }
 ellipsoid('marble',...p(0,2.06,.005),.085,.115,.085);
 ellipsoid('hair',...p(0,2.24,-.047),.151,.192,.14);
 ellipsoid('marble',...p(0,2.234,.022),.134,.171,.131);
 ellipsoid('marble',...p(0,2.23,.144),.030,.047,.028);
 for(const s of [-1,1])ellipsoid('hair',...p(s*.127,2.18,-.018),.037,.092,.086);
 for(const [key,geoms] of batches){
   const m=new T.Mesh(mergeGeometries(geoms),new T.MeshStandardMaterial({color:palette[key],roughness:.9}));
   m.name='Nightingale_'+key;m.castShadow=true;m.receiveShadow=true;group.add(m);geoms.forEach(g=>g.dispose());
 }
 return group;
}
