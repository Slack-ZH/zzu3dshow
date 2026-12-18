import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
export const CLOCK_TOWER_PLAN=Object.freeze({anchor:[1150/1920,1818/3859],height:70,footprint:[11,14],poolRadius:20.9,poolInnerRadius:20.15,platformHalfWidth:8.3,walkHalfWidth:1.72});
export const CLOCK_TOWER_EVIDENCE=Object.freeze({checkedDate:'2026-11-21',photographyDate:null,referenceImages:['assets/campus-photos-2026-11-21/snow-04.jpg','assets/campus-photos-2026-11-21/sina-02.jpg','assets/aerial-video/henan-t12.jpg','assets/aerial-video/henan-t14.jpg','assets/aerial-video/henan-t26.jpg','assets/aerial-video/henan-t27.jpg','assets/photo-150-preview.jpg','assets/aerial-2026/clock-univs-1.jpg','assets/aerial-2026/clock-univs-2.jpg'],
 observed:['east four motto plaques, long vertical strip and open upper bell pavilion','north six lattice openings and one round clock','raised split crown silhouette','pale stone base and east entrance','circular water pool with four cross paths and square central platform'],
 estimated:['all scene dimensions','fine lattice subdivisions','bell silhouette and pavilion depth','pool radius and path widths','plain unverified west/south shaft faces'],excluded:['interior rooms or stairs','copied clocks on unseen faces','engraved motto glyphs','measured metric height','exact fountain equipment positions'],modelIsSurveyed:false,interiorModelled:false,mottoTextObserved:'求是 担当',mottoGlyphsModelled:false});

export function buildClockTower({mergeDetails=true}={}){
 const p=CLOCK_TOWER_PLAN,root=new THREE.Group();root.name='Clock_tower_evidence';root.position.set((p.anchor[0]-.5)*1000,0,(p.anchor[1]-.5)*2010);root.userData={...CLOCK_TOWER_EVIDENCE,district:0,landmarkId:'clock-tower',registration:p};
 const group=n=>{const g=new THREE.Group();g.name=n;g.userData={district:0,estimatedDimensions:true};root.add(g);return g;};
 const shaft=group('Clock_shaft_two_observed_faces'),crown=group('Clock_open_pavilion_and_crown'),pool=group('Clock_circular_pool_and_cross_paths');
 const colors={brick:'#ba6b4c',recess:'#a85c41',stone:'#d3d0bf',dark:'#46504c',glass:'#53645b',water:'#829d91'},mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:c===colors.water?.28:.87}));return mats.get(c);};
 const box=(g,n,x0,x1,y0,y1,z0,z1,c,role='solid')=>{const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat(c));m.name=n;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.userData={district:0,role,estimatedDimensions:true,bounds:[x0,x1,y0,y1,z0,z1]};m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const polygon=(g,n,pts,y0,y1,c,role)=>{const s=new THREE.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();const m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:y1-y0,bevelEnabled:false}),mat(c));m.rotation.x=-Math.PI/2;m.position.y=y0;m.name=n;m.userData={district:0,role,footprint:pts,estimatedDimensions:true};m.receiveShadow=true;g.add(m);return m;};
 // Four water sectors exclude the square platform and the cross paths.
 // Overhead snow-04 and the registered satellite tile show the red paved
 // half-disc centred east of the tower. Its inlay continues beneath the pool.
 const plaza=group('Clock_plaza_fan_paving');
 const pavement=(radius,angle)=>[24-radius*Math.cos(angle),radius*Math.sin(angle)];
 const arc=(r,t0,t1)=>Array.from({length:65},(_,i)=>pavement(r,t0+(t1-t0)*i/64));
 const left=-Math.PI/2,right=Math.PI/2;
 polygon(plaza,'Red_paved_semicircle',arc(58,left,right),-.4,.08,'#a98b79','paving');
 for(let r=6;r<58;r+=4.8){
  polygon(plaza,'Curved_paver_band_'+r,[...arc(r+.22,left,right),...arc(r-.22,right,left)],.081,.087,'#c8b5a0','paving-inlay');
 }
 for(let k=-8;k<=8;k++){
  const a=k*Math.PI/18,offset=[Math.sin(a)*.16,Math.cos(a)*.16];
  const u=pavement(.7,a),v=pavement(58,a);
  polygon(plaza,'Radial_paver_band_'+k,[[u[0]-offset[0],u[1]-offset[1]],[v[0]-offset[0],v[1]-offset[1]],[v[0]+offset[0],v[1]+offset[1]],[u[0]+offset[0],u[1]+offset[1]]],.088,.094,'#c8b5a0','paving-inlay');
 }
 const R=p.poolInnerRadius,h=p.walkHalfWidth,a=p.platformHalfWidth,alpha=Math.asin(h/R);
 for(let q=0;q<4;q++){
  const rotate=([x,z])=>{for(let j=0;j<q;j++)[x,z]=[-z,x];return[x,z];};
  const wr=R-.04,wa=Math.asin(h/wr),water=[[h,a],[a,a],[a,h]];for(let i=0;i<=32;i++){const t=wa+(Math.PI/2-2*wa)*i/32;water.push([wr*Math.cos(t),wr*Math.sin(t)]);}
  polygon(pool,'Water_quadrant_'+q,water.map(rotate),.12,.50,colors.water,'water');
  const path=[[a,-h]];for(let i=0;i<=8;i++){const t=-alpha+2*alpha*i/8;path.push([R*Math.cos(t),R*Math.sin(t)]);}path.push([a,h]);
  polygon(pool,'Cross_path_'+q,path.map(rotate),.50,1.30,colors.stone,'walk');
 }
 const rv=[],ri=[],N=192;for(const [r,y]of [[p.poolRadius,.12],[p.poolRadius,1.3],[R,.12],[R,1.3]])for(let i=0;i<N;i++){const t=i*2*Math.PI/N;rv.push(r*Math.cos(t),y,r*Math.sin(t));}
 for(let i=0;i<N;i++){const j=(i+1)%N;for(const [a,b,c,d]of [[i,j,N+j,N+i],[2*N+j,2*N+i,3*N+i,3*N+j],[N+i,N+j,3*N+j,3*N+i],[j,i,2*N+i,2*N+j]])ri.push(a,c,b,a,d,c);}
 const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(rv,3));rg.setIndex(ri);rg.computeVertexNormals();const ring=new THREE.Mesh(rg,mat(colors.stone));ring.name='Pool_circular_rim';ring.userData={district:0,role:'rim',radius:p.poolRadius,estimatedDimensions:true};pool.add(ring);
 box(pool,'Central_square_platform',-a,a,.50,1.30,-a,a,colors.stone,'platform');
 box(shaft,'Pale_base',-5.5,5.5,1.3,11,-7,7,colors.stone);
 box(shaft,'Red_shaft',-5.5,5.5,11,54,-7,7,colors.brick);
 // East (+X): four plaques only; their observed calligraphy is not fabricated.
 for(const [i,y] of [16,22,28,34].entries()){
  box(shaft,'East_motto_plaque_'+i,5.515,5.62,y-1.65,y+1.65,-1.65,1.65,'#e1e2cb','plaque');
  for(const edge of [-1,1])box(shaft,'Plaque_trim_'+i+'_'+edge,5.625,5.66,y-1.65,y+1.65,edge*1.65-.045,edge*1.65+.045,colors.dark,'detail');
 }
 box(shaft,'East_long_vertical_strip',5.515,5.57,38,53.7,-.70,.70,colors.glass,'detail');
 for(let y=38.4;y<53.6;y+=1.15)box(shaft,'East_strip_bar_'+y,5.58,5.64,y,y+.075,-.70,.70,colors.dark,'detail');
 box(shaft,'East_strip_sill',5.5,6.15,37.7,38,-.95,.95,colors.stone);
 // North (-Z): six perforated-looking lattice panels have individual bars.
 // The opaque recess behind them avoids claiming an accessible interior.
 for(const [i,y]of [16,22,28,34,40,46].entries()){
  box(shaft,'North_lattice_recess_'+i,-1.65,1.65,y-1.7,y+1.7,-7.025,-7.012,colors.dark,'detail');
  for(let k=0;k<=7;k++){const x=-1.65+k*3.3/7;box(shaft,'North_lattice_vertical_'+i+'_'+k,x-.045,x+.045,y-1.7,y+1.7,-7.12,-7.04,colors.stone,'detail');}
  for(let k=0;k<=8;k++){const yy=y-1.7+k*3.4/8;box(shaft,'North_lattice_horizontal_'+i+'_'+k,-1.65,1.65,yy-.045,yy+.045,-7.20,-7.13,colors.stone,'detail');}
 }
 for(const y of [13,19,25,31,37,43,49]){
  box(shaft,'East_recess_band_'+y,5.501,5.51,y,y+.55,-4.6,4.6,colors.recess,'detail');
  box(shaft,'North_recess_band_'+y,-4.8,4.8,y,y+.55,-7.01,-7.001,colors.recess,'detail');
 }
 // East base portal: simplified closed door and the photographed short stair.
 box(shaft,'East_entry_closed_door',5.515,5.56,2.4,7.0,-1.4,1.4,colors.dark,'detail');
 for(const z of [-1.7,1.4])box(shaft,'Entry_stone_jamb_'+z,5.56,5.88,2.4,7.35,z,z+.3,colors.stone);
 box(shaft,'Entry_stone_header',5.56,5.88,7,7.35,-1.4,1.4,colors.stone);
 box(shaft,'East_entry_landing',5.5,5.9,1.3,2.4,-1.5,1.5,'#b9b9ad','landing');
 for(let i=0;i<5;i++){const x1=8.5-i*.52,x0=x1-.52;const s=box(shaft,'East_entry_step_'+i,x0,x1,1.3,1.3+(i+1)*.22,-1.5,1.5,'#b9b9ad','stair');s.userData.topY=1.3+(i+1)*.22;}
 box(shaft,'North_base_visible_recess',-1.25,1.25,2.4,8.7,-7.025,-7.012,'#9da39a','detail');
 // Two tall side walls define the crown; the east opening remains real air.
 box(crown,'North_crown_wall',-5.5,5.5,54,70,-7,-5.6,colors.brick);
 box(crown,'South_crown_shell',-5.5,5.5,54,69.2,5.6,7,colors.brick);
 box(crown,'West_unverified_crown_back',-5.5,-4.5,54,62,-5.6,5.6,colors.brick);
 box(crown,'Pavilion_floor',-4.5,7.15,54,54.65,-5.6,5.6,colors.stone);
 for(const z of [-5.05,4.55])box(crown,'Pavilion_east_column_'+z,5.5,6.1,54.65,61.3,z,z+.5,colors.stone);
 box(crown,'Pavilion_east_header',5.5,6.1,61.3,61.85,-5.05,5.05,colors.stone);
 for(let z=-4.65;z<4.7;z+=.55)box(crown,'Pavilion_rail_post_'+z,6.85,6.92,54.65,56.0,z,z+.055,colors.dark,'rail');
 box(crown,'Pavilion_rail_top',6.82,6.95,56,56.1,-4.7,4.7,colors.dark,'rail');
 // A shallow sloping eave, visibly below the tall north/south crown walls.
 const roofSection=[[4.0,63.6],[5.2,63.15],[6.3,62.7],[7.5,62.5],[7.5,62.8],[6.3,63],[5.2,63.45],[4,63.9]],verts=[];
 for(const z of [-5.6,5.6])for(const [x,y]of roofSection)verts.push(x,y,z);
 const roofGeo=new THREE.BufferGeometry();roofGeo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));const indices=[];
 for(let i=1;i<7;i++){indices.push(0,i+1,i,8,8+i,9+i);}for(let i=0;i<8;i++){const j=(i+1)%8;indices.push(i,j,8+j,i,8+j,8+i);}roofGeo.setIndex(indices);roofGeo.computeVertexNormals();
 const roof=new THREE.Mesh(roofGeo,mat(colors.brick));roof.name='East_pavilion_sloping_eave';roof.userData={district:0,role:'eave',estimatedDimensions:true};crown.add(roof);
 const bellProfile=[[.72,0],[1.25,.15],[1.10,.5],[.80,1.15],[.68,2.1],[.35,2.6],[.28,2.9]].map(([r,y])=>new THREE.Vector2(r,y));
 const bell=new THREE.Mesh(new THREE.LatheGeometry(bellProfile,24),mat('#574943'));bell.position.set(3.0,56.8,0);bell.name='Visible_bell_silhouette';bell.userData={district:0,role:'visible-bell',estimatedDimensions:true};crown.add(bell);
 box(crown,'Bell_hanger',2.9,3.1,59.7,61.3,-.1,.1,colors.dark);
 // Only the evidenced north round clock, not a four-direction duplication.
 const dial=new THREE.Mesh(new THREE.CircleGeometry(1.55,48),mat('#657b76'));dial.rotation.y=Math.PI;dial.position.set(0,56.5,-7.025);dial.name='North_clock_dial';dial.userData={district:0,role:'clock',face:'north',estimatedDimensions:true};crown.add(dial);
 const rim=new THREE.Mesh(new THREE.RingGeometry(1.55,1.69,48),mat(colors.stone));rim.rotation.y=Math.PI;rim.position.set(0,56.5,-7.04);rim.name='North_clock_rim';rim.userData={district:0,role:'clock-rim'};crown.add(rim);
 box(crown,'North_clock_minute',-.035,.035,56.5,57.65,-7.11,-7.06,colors.dark,'clock-hand');
 box(crown,'North_clock_hour',0,.80,56.46,56.54,-7.11,-7.06,colors.dark,'clock-hand');
 for(const y of [65,66.5,68,69.5])box(crown,'North_crown_light_accent_'+y,-.2,.2,y,y+.3,-7.12,-7.02,colors.stone,'detail');
 if(mergeDetails)for(const parent of [shaft,crown,pool,plaza]){const batches=new Map();for(const m of [...parent.children])if(m.isMesh){m.updateMatrix();const geo=m.geometry.clone().applyMatrix4(m.matrix);geo.deleteAttribute('uv');const key=m.material.uuid;if(!batches.has(key))batches.set(key,{material:m.material,geos:[],sources:[]});batches.get(key).geos.push(geo);batches.get(key).sources.push({name:m.name,...m.userData});parent.remove(m);m.geometry.dispose();}for(const {material,geos,sources}of batches.values()){const all=geos.map(g=>g.index?g.toNonIndexed():g),m=new THREE.Mesh(mergeGeometries(all,false),material);m.name=parent.name+'_batch_'+material.color.getHexString();m.userData={district:0,sourcePieces:sources,estimatedDimensions:true};m.castShadow=true;m.receiveShadow=true;parent.add(m);for(const geo of new Set([...geos,...all]))geo.dispose();}}
 root.updateMatrixWorld(true);return root;
}
