import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// Pixel bounds are estimates read from the official 2025 campus map, not a survey.
export const PHYSICS_CHEMISTRY_PLAN=Object.freeze({
 mapWidth:1920,mapHeight:3859,anchorPixel:[1478,2240],groundY:.2,
 westNorth:[1360,1448,2190,2215],westSouth:[1360,1448,2252,2276],
 eastNorth:[1508,1635,2195,2220],eastSouth:[1508,1635,2270,2295],
 roadPixels:[1471,1485,2140,2320],westFrontPixel:1410,eastFrontPixel:1540,
 westHeight:28.2,eastHeight:27.5,stairCount:24,landingY:4.8,
 replacedGenericBlocks:[[5,.756,.568,.04,.009,25],[5,.744,.587,.042,.009,25],[5,.818,.566,.046,.009,25],[5,.812,.589,.041,.01,25]]
});
export const PHYSICS_CHEMISTRY_EVIDENCE=Object.freeze({
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689397,checkedDate:'2026-11-17',photographyDate:null,
 referenceImages:['west-stair-base','west-stair-upper','a-facade','west-left','east-portal','c-facade','chemical-east','street-north'].map(n=>'assets/vr720/physics-'+n+'.jpg'),
 officialCrossCheck:'https://www5.zzu.edu.cn/wuli/dfiles/11240/wuli/wuli2023/img/banner01.jpg',
 mapImage:'assets/campus-map.jpg',mapSource:'https://www.zzu.edu.cn/xydt.htm',
 observed:['west east-facing open portal with broad rising stair and elevated landing','west two narrow upper windows and one storey of two open balcony bays','east west-facing ground-through portal with two rows of four narrow windows','red brick and pale panels on west wings; brick laboratory facades with six visible opening bands on east wings'],
 estimated:['all dimensions','24 display stair treads, not a measured count','wing window counts and subdivisions where vegetation obscures the view','map-derived rear shell depths and heights','local road straightening and width'],
 identityBoundary:'Only west north wing is user-confirmed Physics A; west south wing and both central connecting structures have neutral names. East north Physics C and south chemistry experiment centre are identified by visible signs.',
 excluded:['classrooms','room numbers','unseen internal stairs','unphotographed rear elevation details','precise equipment and tree positions','faculty ownership of the west stair and south wing'],
 modelIsSurveyed:false,interiorModelled:false
});

export function buildPhysicsChemistryCourt({mergeDetails=true}={}){
 const p=PHYSICS_CHEMISTRY_PLAN,root=new THREE.Group();root.name='Physics_chemistry_VR_court';
 root.position.set((p.anchorPixel[0]/p.mapWidth-.5)*1000,0,(p.anchorPixel[1]/p.mapHeight-.5)*2010);
 root.userData={...PHYSICS_CHEMISTRY_EVIDENCE,district:5,landmarkId:'physics-chemistry-court'};
 const px=x=>(x-p.anchorPixel[0])*1000/p.mapWidth,pz=y=>(y-p.anchorPixel[1])*2010/p.mapHeight;
 const group=(parent,name,data={})=>{const g=new THREE.Group();g.name=name;g.userData={district:5,estimatedDimensions:true,...data};parent.add(g);return g;};
 const west=group(root,'Physics_west_court',{facing:'east'}),east=group(root,'Physics_east_court',{facing:'west'}),land=group(root,'Physics_mingshi_landscape',{basis:'visible local road and map; dimensions estimated'});
 const colors={brick:'#ac7763',cream:'#d6d3c3',roof:'#bcbdb0',window:'#48656d',frame:'#d0d9d1',rail:'#467588',dark:'#3e494a',paving:'#bcbdb3'};
 const materials=new Map(),mat=color=>{if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:color===colors.window?.32:.9}));return materials.get(color);};
 const box=(parent,name,x0,x1,y0,y1,z0,z1,color,role='structural')=>{
  if(!(x1>x0&&y1>y0&&z1>z0))throw new Error('Invalid physics box '+name);
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat(color));m.name=name;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.castShadow=true;m.receiveShadow=true;
  m.userData={district:5,role,estimatedDimensions:true,bounds:[x0,x1,y0,y1,z0,z1]};parent.add(m);return m;
 };
 // Facade panels lie outside the simplified opaque rear shell. They do not
 // represent transparent interiors or assert hidden room divisions.
 const pane=(g,name,axis,face,dir,a0,a1,y0,y1,split=2,grille=false,horizontal=null)=>{
  const b=(n,t0,t1,v0,v1,c,depth0=.03,depth1=.10)=>axis==='x'?box(g,name+n,Math.min(face+dir*depth0,face+dir*depth1),Math.max(face+dir*depth0,face+dir*depth1),v0,v1,t0,t1,c,'facade-detail'):box(g,name+n,t0,t1,v0,v1,Math.min(face+dir*depth0,face+dir*depth1),Math.max(face+dir*depth0,face+dir*depth1),c,'facade-detail');
  b('_glass',a0,a1,y0,y1,colors.window,.012,.025);
  for(const a of [a0,a1])b('_jamb_'+a,a-.045,a+.045,y0-.045,y1+.045,colors.frame);
  for(const y of [y0,y1])b('_horizontal_'+y,a0+.045,a1-.045,y-.045,y+.045,colors.frame);
  for(let i=1;i<split;i++){const a=a0+(a1-a0)*i/split;b('_mullion_'+i,a-.025,a+.025,y0+.045,y1-.045,colors.frame);}
  for(const [i,y] of (horizontal?horizontal.map(t=>y0+t*(y1-y0)):[y1-.7]).entries())b('_transom_'+i,a0+.045,a1-.045,y-.025,y+.025,colors.frame);
  if(grille)for(let a=a0+.18;a<a1-.1;a+=.25)b('_grille_'+a,a,a+.025,y0,y1,colors.roof,.12,.14);
 };
 const wing=(parent,name,pixels,side,isWest,identity)=>{
  const g=group(parent,name,{identity,basis:'visible courtyard/street facades plus map-only hidden shell',rearStatus:'unverified simplified opaque shell',windowCountStatus:'display estimate; trees obscure exact count'});
  const [u0,u1,v0,v1]=pixels,x0=px(u0),x1=px(u1),z0=pz(v0),z1=pz(v1),face=side==='north'?z1:z0,dir=side==='north'?1:-1,h=isWest?p.westHeight:p.eastHeight;
  // Upper west court edge is recessed to make the visible open gallery air.
  const recess=isWest?1.45:0,zr0=side==='south'?z0+recess:z0,zr1=side==='north'?z1-recess:z1;
  box(g,name+'_lower_shell',x0,x1,.2,isWest?22.2:h,z0,z1,colors.brick,'map-only-shell');
  if(isWest){box(g,name+'_upper_rear_shell',x0,x1-5,22.2,h,zr0,zr1,colors.cream,'map-only-shell');box(g,name+'_upper_street_brick',x1-5,x1,22.2,h,z0,z1,colors.brick,'map-only-shell');}
  box(g,name+'_roof',x0,x1,h,h+.20,z0,z1,colors.roof,'map-only-roof');
  const start=isWest?Math.max(x0,x1-30):x0+4.8,end=isWest?x1-5:x0+38;
  const columns=isWest?7:8,spacing=(end-start)/columns;
  const rows=isWest?[[1.5,4.5],[6.8,9.2],[10.9,13.3],[15,17.4],[19.1,21.5]]:[[1.2,4.5],[6.2,9.2],[10.8,13.1],[14.8,17.1],[18.8,21.1],[22.8,25.1]];
  for(let r=0;r<rows.length;r++){
   if(isWest&&r>0)box(g,name+'_pale_band_'+r,start,end,rows[r][0]-.3,rows[r][1]+.3,Math.min(face+dir*.005,face+dir*.01),Math.max(face+dir*.005,face+dir*.01),colors.cream,'facade-detail');
   for(let i=0;i<columns;i++)pane(g,name+'_court_'+r+'_'+i,'z',face,dir,start+i*spacing+.5,start+(i+1)*spacing-.5,...rows[r],r<2&&!isWest?3:2,!isWest&&r===0);
  }
  if(isWest){
   // Visible upper gallery is recessed; separate piers, low parapet and roof.
   const f0=Math.min(face,face-dir*recess),f1=Math.max(face,face-dir*recess);
   box(g,name+'_gallery_floor',x0,x1-5,22.2,22.42,f0,f1,colors.roof);
   box(g,name+'_gallery_roof',x0,x1-5,27.0,h,f0,f1,colors.cream);
   for(let i=0;i<7;i++){const a=start+(end-start)*i/7;box(g,name+'_gallery_pier_'+i,a,a+.30,22.42,27,f0,f1,colors.cream);}
   for(let i=0;i<7;i++)box(g,name+'_gallery_parapet_'+i,start+(end-start)*i/7+.30,start+(end-start)*(i+1)/7,22.42,23.3,Math.min(face,face-dir*.12),Math.max(face,face-dir*.12),colors.rail);
   pane(g,name+'_gallery_back','z',face-dir*recess,dir,start,end,23.5,25.4,14);
  }
  // C's visible vertical glazing is at its outer north street corner, unlike
  // the west wings. The chemistry wing's outer corner is tree-occluded.
  const street=isWest?x1:x0,sd=isWest?1:-1,cornerZ=isWest?(side==='north'?z1-2.2:z0+2.2):(side==='north'?z0+2.2:z1-2.2);
  // Street corner stair-window strip and top projection are visible in the VR.
  const tx0=isWest?x1-2.6:x0,tx1=isWest?x1:x0+2.6;
  if(isWest){
   const towerZ0=side==='north'?z1-4.5:z0,towerZ1=side==='north'?z1:z0+4.5;
   box(g,name+'_street_tower_top',tx0,tx1,h+.2,31.2,towerZ0,towerZ1,colors.brick);
   // The visible street end has a narrow brick glazing tower beside a pale
   // outer face. This colour is not carried onto the unseen long rear facade.
   const paleZ0=side==='north'?z0:z0+4.5,paleZ1=side==='north'?z1-4.5:z1;
   // Separate the pale skin from the opaque shell enough to prevent depth
   // flicker in campus-distance views; this remains an estimated facade skin.
   box(g,name+'_street_pale_panel',street+.08,street+.12,6,h,paleZ0,paleZ1,colors.cream,'facade-detail');
  }
  if(isWest||side==='north')for(let r=0;r<5;r++)pane(g,name+'_street_vertical_'+r,'x',street,sd,cornerZ-.75,cornerZ+.75,3.6+r*4.8,7.9+r*4.8,2);
  if(isWest){
   pane(g,name+'_street_top','x',street,sd,cornerZ-.72,cornerZ+.72,28.2,29.5,2);
   box(g,name+'_tower_notch',Math.min(street+sd*.015,street+sd*.06),Math.max(street+sd*.015,street+sd*.06),30,31.2,cornerZ-.18,cornerZ+.18,colors.cream,'facade-detail');
  }else{
   const mid=(z0+z1)/2+(side==='north'?-.5:.5);
   for(let r=1;r<6;r++)for(let j=0;j<2;j++)pane(g,name+'_street_slit_'+r+'_'+j,'x',street,sd,mid-1.9,mid+1.9,1.8+r*4+j*.80,2.25+r*4+j*.80,4);
  }
  return g;
 };
 wing(west,'Physics_A_north_wing',p.westNorth,'north',true,'Physics A: user confirmed');
 wing(west,'West_south_wing_unverified',p.westSouth,'south',true,'Unconfirmed west south wing; do not assign a faculty');
 wing(east,'Physics_C_north_wing',p.eastNorth,'north',false,'Physics C: readable sign and official photo');
 wing(east,'Chemistry_experiment_south_wing',p.eastSouth,'south',false,'National chemistry experimental teaching demonstration centre: readable sign');
 // Hole-bearing front walls use separate jambs and spandrels, not a texture
 // on a solid block. Narrow glazing closes only the observed window itself.
 const piercedWall=(g,name,x0,x1,z0,z1,y0,y1,openings,color,front,dir)=>{
  const ys=[...new Set([y0,y1,...openings.flatMap(o=>[o[2],o[3]])])].sort((a,b)=>a-b);
  for(let j=0;j<ys.length-1;j++){
   const lo=ys[j],hi=ys[j+1],holes=openings.filter(o=>o[2]<hi&&o[3]>lo).sort((a,b)=>a[0]-b[0]);let z=z0;
   for(const o of holes){if(o[0]>z)box(g,name+'_wall_'+j+'_'+z,x0,x1,lo,hi,z,o[0],color);z=o[1];}
   if(z<z1)box(g,name+'_wall_'+j+'_end',x0,x1,lo,hi,z,z1,color);
  }
  openings.forEach((o,i)=>pane(g,name+'_window_'+i,'x',front,dir,o[0],o[1],o[2],o[3],o[4]??1,false,o[5]??[1/3,2/3]));
 };
 const wz0=pz(p.westNorth[3]),wz1=pz(p.westSouth[2]),wc=(wz0+wz1)/2,wx=px(p.westFrontPixel),wb=wx-7.8;
 const wg=group(west,'West_stair_bridge_unassigned',{ownership:'unconfirmed',facing:'east',stairDirection:'west',visibleUpperWindowColumns:2,openBalconyBays:2});
 const outer=6,inner=5,top=24;
 for(const sign of [-1,1])box(wg,'West_portal_pier_'+sign,wb,wx,.2,top+.5,wc+(sign<0?-outer:inner),wc+(sign<0?-inner:outer),colors.brick);
 box(wg,'West_portal_soffit',wb,wx,11,11.3,wc-inner,wc+inner,colors.cream);
 const wopen=[[-1.7,-.7],[.7,1.7]].map(z=>[wc+z[0],wc+z[1],12.2,16.8]);
 piercedWall(wg,'West_upper_narrow',wx-.60,wx,wc-inner,wc+inner,11.3,16.8,wopen,colors.brick,wx,1);
 for(const [a,b]of [[-inner,-1.7],[1.7,inner]])box(wg,'West_upper_red_header_'+a,wx-.6,wx,16.8,18,wc+a,wc+b,colors.brick);
 box(wg,'West_balcony_white_T_tail',wx-.6,wx,16.8,18,wc-1.7,wc+1.7,colors.cream);
 box(wg,'West_upper_back',wb,wb+.3,11.3,24,wc-inner,wc+inner,colors.brick);
 box(wg,'West_balcony_floor',wb+.3,wx,18,18.25,wc-inner,wc+inner,colors.roof);
 box(wg,'West_balcony_middle_pier',wb+.3,wx,18.25,22,wc-.45,wc+.45,colors.cream);
 box(wg,'West_balcony_top_fascia',wb+.3,wx,22,24,wc-inner,wc+inner,colors.cream);
 for(const sign of [-1,1]){
  const z0=wc+(sign<0?-inner:.45),z1=wc+(sign<0?-.45:inner);
  box(wg,'West_balcony_rail_'+sign,wx-.18,wx,18.25,19.15,z0,z1,colors.rail);
  pane(wg,'West_balcony_back_'+sign,'x',wb+.3,1,z0+.15,z1-.15,19.3,21.2,4);
 }
 // Under the portal the broad stair rises west and touches its top landing.
 const foot=wx-.35,head=foot-9.4,stairHalf=3.2,stepRun=(foot-head)/p.stairCount;
 for(let i=0;i<p.stairCount;i++){
  const x1=foot-i*stepRun,x0=x1-stepRun,y=p.groundY+(i+1)*(p.landingY-p.groundY)/p.stairCount;
  const s=box(wg,'West_stair_tread_'+(i+1),x0,x1,p.groundY,y,wc-stairHalf,wc+stairHalf,'#a5aaa3','stair');s.userData.topY=y;s.userData.inwardX=x0;s.userData.outwardX=x1;
 }
 // Two extruded slope panels give the observed continuous diagonal rail line.
 for(const side of [-1,1]){
  const z0=wc+side*(stairHalf+.1)-.1,z1=z0+.2,outline=[[foot,.2],[head,p.landingY],[head,p.landingY+.75],[foot,.95]],verts=[];
  for(const z of [z0,z1])for(const [x,y]of outline)verts.push(x,y,z);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setIndex([0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7]);geo.computeVertexNormals();
  const rail=new THREE.Mesh(geo,mat(colors.rail));rail.name='West_stair_continuous_rail_'+side;rail.userData={district:5,role:'stair-rail',estimatedDimensions:true,bounds:[head,foot,.2,p.landingY+.75,z0,z1],sloped:true};rail.castShadow=true;wg.add(rail);
 }
 box(wg,'West_stair_landing',head-3.8,head,p.groundY,p.landingY,wc-stairHalf-.2,wc+stairHalf+.2,colors.brick,'landing');
 for(const side of [-1,1]){
  const z0=wc+(side<0?-outer:stairHalf+.2),z1=wc+(side<0?-stairHalf-.2:outer);
  box(wg,'West_landing_side_connection_'+side,head-3.8,wb,p.landingY-.3,p.landingY,z0,z1,colors.roof,'landing-connection');
  box(wg,'West_landing_side_rail_'+side,wb-.18,wb,p.landingY,p.landingY+.85,z0,z1,colors.rail,'landing-rail');
 }
 pane(wg,'West_landing_visible_glazing','x',head-3.8,1,wc-2.7,wc+2.7,p.landingY+.15,9.2,4);
 // The short connector fronts sit behind the large front frame. Their
 // ground wall, elevated rail and two pale window bands are separately read.
 for(const [name,z0,z1] of [['north',wz0,wc-outer],['south',wc+outer,wz1]]){
  const front=wx-2.6,back=wb-.6;
  box(wg,'West_link_'+name+'_ground',back,front,.2,p.landingY-.3,z0,z1,colors.brick);
  pane(wg,'West_link_'+name+'_ground_window','x',front,1,z0+.4,z1-.4,1.1,3.4,2);
  box(wg,'West_link_'+name+'_floor',back,front,p.landingY-.3,p.landingY,z0,z1,colors.roof);
  box(wg,'West_link_'+name+'_rail',front-.18,front,p.landingY,p.landingY+.85,z0,z1,colors.rail);
  const holes=[[z0+.45,z1-.45,8.0,10.5,2,[.65]],[z0+.45,z1-.45,12.2,15.2,2,[.65]]];
  piercedWall(wg,'West_link_'+name,front-.35,front,z0,z1,7.5,16.4,holes,colors.cream,front,1);
  box(wg,'West_link_'+name+'_back',back,back+.25,p.landingY,16.4,z0,z1,colors.cream);
  box(wg,'West_link_'+name+'_roof',back+.25,front,16.4,16.65,z0,z1,colors.roof);
 }
 const ez0=pz(p.eastNorth[3]),ez1=pz(p.eastSouth[2]),ec=(ez0+ez1)/2,ex=px(p.eastFrontPixel),eb=ex+7;
 const eg=group(east,'East_ground_portal_unassigned',{facing:'west',groundThrough:true,ownership:'connector ownership not inferred',upperWindowRows:2,upperWindowsPerRow:4});
 for(const side of [-1,1])box(eg,'East_portal_pier_'+side,ex,eb,.2,21.4,ec+(side<0?-6.2:5.2),ec+(side<0?-5.2:6.2),colors.brick);
 box(eg,'East_portal_soffit',ex,eb,9.5,9.8,ec-5.2,ec+5.2,colors.cream);
 const eopen=[];for(const [lo,hi] of [[10.8,14.0],[14.8,18.0]])for(const z of [-3.6,-1.2,1.2,3.6])eopen.push([ec+z-.45,ec+z+.45,lo,hi]);
 piercedWall(eg,'East_upper_narrow',ex,ex+.6,ec-5.2,ec+5.2,9.8,19.9,eopen,colors.brick,ex,-1);
 box(eg,'East_upper_back',eb-.3,eb,9.8,19.9,ec-5.2,ec+5.2,colors.brick);
 box(eg,'East_upper_roof',ex+.6,eb-.3,19.7,19.9,ec-5.2,ec+5.2,colors.roof);
 for(const side of [-1,1])box(eg,'East_roof_notch_side_'+side,ex,eb,19.9,21.4,ec+(side<0?-5.2:.5),ec+(side<0?-.5:5.2),colors.brick);
 for(const [name,z0,z1] of [['north',ez0,ec-6.2],['south',ec+6.2,ez1]]){
  const front=ex+.5,back=eb;
  box(eg,'East_link_'+name+'_edge_pier',front,back,.2,9.5,z0,z0+.4,colors.brick);
  box(eg,'East_link_'+name+'_soffit',front,back,9.5,9.8,z0,z1,colors.cream);
  const mid=(z0+z1)/2,spans=name==='south'?[[z0+.5,mid-.2],[mid+.2,z1-.5]]:[[z0+.5,z1-.5]];
  const openings=[];for(const [y0,y1]of [[10.6,13.9],[14.6,17.9]])for(const [a,b]of spans)openings.push([a,b,y0,y1,3,[.55]]);
  piercedWall(eg,'East_link_'+name,front,front+.4,z0,z1,9.8,19.2,openings,colors.brick,front,-1);
  box(eg,'East_link_'+name+'_back',back-.3,back,9.8,19.2,z0,z1,colors.brick);
  box(eg,'East_link_'+name+'_roof',front+.4,back-.3,19,19.2,z0,z1,colors.roof);
 }
 // Approximate local surface only. No unsupported north/south road extension.
 const [rx0,rx1,ry0,ry1]=p.roadPixels;
 box(land,'Mingshi_local_carriageway',px(rx0),px(rx1),.10,.19,pz(ry0),pz(ry1),'#858b88','road');
 for(const [n,u0,u1] of [['west',rx0-5,rx0],['east',rx1,rx1+5]])box(land,'Mingshi_'+n+'_walk',px(u0),px(u1),.10,.20,pz(ry0),pz(ry1),colors.paving,'paving');
 box(land,'West_court_apron',wx-14,px(rx0-5),.10,.20,wz0,wz1,colors.paving,'paving');
 box(land,'East_court_apron',px(rx1+5),eb+2,.10,.20,ez0,ez1,colors.paving,'paving');
 root.userData.views={west:{position:[root.position.x+2,16,root.position.z+wc+1],target:[root.position.x+wx-2,12,root.position.z+wc]},east:{position:[root.position.x-1,15,root.position.z+ec],target:[root.position.x+ex+2,12,root.position.z+ec]}};
 // Preserve semantic wing/portal groups while batching their static pieces.
 // The unbatched option exists for geometric validation, not different detail.
 if(mergeDetails){
  const parents=[];root.traverse(o=>{if(o.isGroup&&o.children.some(c=>c.isMesh))parents.push(o);});
  for(const parent of parents){const batches=new Map();
   for(const m of [...parent.children])if(m.isMesh){m.updateMatrix();const geometry=m.geometry.clone().applyMatrix4(m.matrix);geometry.deleteAttribute('uv');const key=m.material.uuid;if(!batches.has(key))batches.set(key,{material:m.material,geometries:[],sources:[]});batches.get(key).geometries.push(geometry);batches.get(key).sources.push({name:m.name,...m.userData});parent.remove(m);m.geometry.dispose();}
   for(const {material,geometries,sources}of batches.values()){const parts=geometries.map(geo=>geo.index?geo.toNonIndexed():geo),mesh=new THREE.Mesh(mergeGeometries(parts,false),material);mesh.name=parent.name+'_batch_'+material.color.getHexString();mesh.userData={district:5,estimatedDimensions:true,sourcePieces:sources};mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);for(const geo of new Set([...geometries,...parts]))geo.dispose();}
  }
 }
 root.updateMatrixWorld(true);return root;
}
