import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

export const SOUTH_AXIS_EVIDENCE={
 source:'https://www.720yun.com/vr/4b0j5gymuw7',inspected:'2026-11-16',photographyDate:null,
 scenes:{southGate:31689393,square:31689395,fountain:31689402,administration:31689406},
 views:{southGate:{yaw:165,pitch:-8,fov:110},administration:{yaw:315,pitch:-12,fov:110},fountain:{yaw:130,pitch:-5,fov:100}},
 landscapingBasis:'Five star path traced from visible official overhead-map lines, not inferred from square name',
 map:'https://www.zzu.edu.cn/xydt.htm',
 locationBasis:'South gate opening faces the same administration facade visible across the fountain; this matches the official map south axis.',
 observed:['red-brick gate side portals and perforated walls','central open gate approach',
  'administration broad south stair and recessed glazed entrance','two glazed roof-end caps',
  'rectangular fountain north of the Five-Star Square lawn'],
 estimated:['all dimensions and exact step counts','facade window subdivisions','gate wall perforation counts','roof pitch','fountain nozzle arrangement'],
 unmodelled:['administration interior and unobserved rear facade details','gate interior','temporary gates, cars and security equipment'],
 modelIsSurveyed:false,units:'normalized campus scene units; not measured metres'
};
export const SOUTH_AXIS_PLAN={
 administration:{x:.476,z:.727,width:104,depth:26.13},
 gate:{x:.477,z:.85,width:100},
 pool:{x:.478,z:.772,width:56,depth:27},
 lawn:{x:.478,z:.807,width:62,depth:98},
 adminFrontZ:(.727-.5)*2010+26.13/2,
 crossStreetZ:(.755-.5)*2010,crossStreetWidth:10
};
const world=(x,z,y=0)=>new THREE.Vector3((x-.5)*1000,y,(z-.5)*2010);

export function buildSouthAxis({mergeFacade=true}={}){
 const root=new THREE.Group();root.name='South_axis_VR_reference';
 root.userData={...SOUTH_AXIS_EVIDENCE,district:10};
 const palette={brick:'#b45b3c',sand:'#cbb39a',stone:'#d6d1c3',glass:'#668487',frame:'#cbd0c6',roof:'#a4afb1',dark:'#455c61',lawn:'#92a77b',water:'#779b96',paving:'#cfc4ae',warmFrame:'#b99576',windowGlass:'#526b6c'};
 const mats=Object.fromEntries(Object.entries(palette).map(([k,color])=>[k,new THREE.MeshStandardMaterial({color,roughness:k==='glass'?.35:.86})]));
 const group=(name,x,z)=>{const g=new THREE.Group();g.name=name;g.position.copy(world(x,z));g.userData={district:10,source:SOUTH_AXIS_EVIDENCE.source,estimated:true};root.add(g);return g;};
 const add=(g,name,geometry,material)=>{const m=new THREE.Mesh(geometry,mats[material]);m.name=name;m.castShadow=true;m.receiveShadow=true;m.userData={district:10,estimated:true};g.add(m);return m;};
 const box=(g,name,x0,x1,y0,y1,z0,z1,material)=>{if(x1<=x0||y1<=y0||z1<=z0)throw Error(`Invalid south-axis cell ${name}`);const m=add(g,name,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),material);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return m;};
 const strip=(g,name,a,b,width,y,material)=>{const d=new THREE.Vector3(b[0]-a[0],0,b[1]-a[1]);const m=add(g,name,new THREE.BoxGeometry(width,.06,d.length()),material);m.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);m.rotation.y=Math.atan2(d.x,d.z);return m;};
 // An actual gridded glazed plane inside an opening, with nonoverlapping frames.
 const glazing=(g,name,x0,x1,y0,y1,z,cols,rows,glassMaterial='glass')=>{
  const w=.10;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const a=x0+(x1-x0)*c/cols,b=x0+(x1-x0)*(c+1)/cols;
   const u=y0+(y1-y0)*r/rows,v=y0+(y1-y0)*(r+1)/rows;
   box(g,`${name}_pane_${r}_${c}`,a+w,b-w,u+w,v-w,z,z+.08,glassMaterial);
  }
  for(let c=0;c<=cols;c++){const x=x0+(x1-x0)*c/cols;box(g,`${name}_mullion_${c}`,x-w,x+w,y0-w,y1+w,z-.04,z+.12,'frame');}
  for(let r=0;r<=rows;r++){const y=y0+(y1-y0)*r/rows;for(let c=0;c<cols;c++){
   const a=x0+(x1-x0)*c/cols+w,b=x0+(x1-x0)*(c+1)/cols-w;
   box(g,`${name}_transom_${r}_${c}`,a,b,y-w,y+w,z-.04,z+.12,'frame');
  }}
 };

 const admin=group('Administration_south_front',SOUTH_AXIS_PLAN.administration.x,SOUTH_AXIS_PLAN.administration.z);
 admin.userData.sceneId=31689406;admin.userData.referenceImage='assets/vr720/administration-front.jpg';
 const front=26.13/2,back=-front;
 // Retain map depth as a conservative exterior shell; no floor plan is inferred.
 box(admin,'Admin_west_shell',-52,-51.65,.6,28.3,back,front,'stone');
 box(admin,'Admin_east_shell',51.65,52,.6,28.3,back,front,'stone');
 box(admin,'Admin_unverified_rear_shell',-51.65,51.65,.6,28.3,back,back+.35,'stone');
 box(admin,'Admin_roof_slab',-52,52,28.3,28.6,back,front,'stone');
 box(admin,'Admin_base_slab',-52,52,.35,.6,back,front,'stone');
 // The central portal is cut out, not painted on a solid block.
 box(admin,'Admin_portal_top',-11,11,16.2,26.4,front,front+.7,'sand');
 box(admin,'Admin_portal_clerestory_sill',-11,11,26.4,26.9,front,front+.7,'sand');
 glazing(admin,'Admin_portal_clerestory',-8.5,8.5,27.05,27.55,front+.03,12,1);
 box(admin,'Admin_portal_clerestory_left',-11,-8.6,26.9,27.7,front,front+.7,'sand');
 box(admin,'Admin_portal_clerestory_right',8.6,11,26.9,27.7,front,front+.7,'sand');
 box(admin,'Admin_portal_upper_wall',-11,11,27.7,30.0,front,front+.7,'sand');
 box(admin,'Admin_central_raised_eave',-13.2,13.2,30.0,30.4,front-2.5,front+2.1,'sand');
 box(admin,'Admin_portal_left_jamb',-11,-9.8,4.8,16.2,front,front+.7,'sand');
 box(admin,'Admin_portal_right_jamb',9.8,11,4.8,16.2,front,front+.7,'sand');
 box(admin,'Admin_portal_below_landing',-11,11,.6,4.8,front,front+.7,'sand');
 glazing(admin,'Admin_glazed_portal',-9.7,9.7,4.9,16.1,front-.15,6,4);
 // Two narrow vertical glazed strips bracket the centre, as visible in VR.
 for(const side of [-1,1]){
  const a=side<0?-15:11.2,b=side<0?-11.2:15;
  glazing(admin,`Admin_vertical_strip_${side}`,a,b,.8,27.8,front+.03,2,10);
 }
 // Front wings: tall lower openings, three inset rectangular window tiers,
 // two slimmer rows above. These are facade bands, not asserted floor labels.
 const rows=[[.9,7.4],[9.0,11.8],[13.2,16.0],[17.4,20.2],[22.2,23.35],[25.35,27.0]];
 for(const side of [-1,1]){
  const lo=side<0?-49:15.3,hi=side<0?-15.3:49;
  let last=.6;
  rows.forEach(([y0,y1],r)=>{
   const boxed=r<4,frameMaterial=boxed?'warmFrame':'stone';
   const frameFront=front+(boxed?1.25:.35),frameBack=front-.72;
   if(r===4){
    box(admin,`Admin_wing_${side}_box_top_beam`,lo,hi,last,21.38,frameBack,front+1.25,'warmFrame');
    box(admin,`Admin_wing_${side}_spandrel_${r}`,lo,hi,21.38,y0-.12,frameBack,frameFront,frameMaterial);
   }else box(admin,`Admin_wing_${side}_spandrel_${r}`,lo,hi,last,y0-.12,frameBack,frameFront,frameMaterial);
   const count=boxed?4:11,pitch=(hi-lo)/count;
   for(let col=0;col<count;col++){
    const x0=lo+col*pitch,x1=x0+pitch,pier=boxed?1.4:r===5?1.7:.55;
    const edge=col===count-1?(boxed?1.4:.5):.16;
    box(admin,`Admin_wing_${side}_pier_${r}_${col}`,x0,x0+pier,y0-.12,y1+.12,frameBack,frameFront,frameMaterial);
    box(admin,`Admin_wing_${side}_right_pier_${r}_${col}`,x1-edge,x1,y0-.12,y1+.12,frameBack,frameFront,frameMaterial);
    const a=x0+pier+.11,b=x1-edge-.11,windowZ=front-.55;
    if(boxed){
     // Each photographed large bay contains smaller ordinary windows, not one
     // curtain-wall panel. Thick inner dividers and an apron remain solid.
     const sideLight=Math.min(.78,(b-a)*.14),divider=.38,apron=r===0?.5:.24;
     box(admin,`Admin_wing_${side}_apron_${r}_${col}`,a-.1,b+.1,y0-.12,y0+apron,frameBack,front+.08,'stone');
     const leftEnd=a+sideLight,rightStart=b-sideLight;
     box(admin,`Admin_wing_${side}_inner_pier_left_${r}_${col}`,leftEnd+.1,leftEnd+divider+.1,y0+apron,y1+.12,frameBack,front+.08,'stone');
     box(admin,`Admin_wing_${side}_inner_pier_right_${r}_${col}`,rightStart-divider-.1,rightStart-.1,y0+apron,y1+.12,frameBack,front+.08,'stone');
     const wy=y0+apron+.11;
     glazing(admin,`Admin_wing_${side}_sidelight_left_${r}_${col}`,a,leftEnd,wy,y1,windowZ,1,r===0?3:2,'windowGlass');
     glazing(admin,`Admin_wing_${side}_window_${r}_${col}`,leftEnd+divider+.2,rightStart-divider-.2,wy,y1,windowZ,3,r===0?3:2,'windowGlass');
     glazing(admin,`Admin_wing_${side}_sidelight_right_${r}_${col}`,rightStart,b,wy,y1,windowZ,1,r===0?3:2,'windowGlass');
    }else{
     glazing(admin,`Admin_wing_${side}_window_${r}_${col}`,a,b,y0,y1,windowZ,1,r===5?2:1,'windowGlass');
    }
   }
   last=y1+.12;
  });
  box(admin,`Admin_wing_${side}_top`,lo,hi,last,28.3,front-.72,front+.35,'stone');
  const tx=side*50.5;
  box(admin,`Admin_end_tower_${side}`,tx-1.5,tx+1.5,.6,30.1,front-3,front+.45,'stone');
  // Four glazed faces at the two roof ends, not opaque caps.
  const cap=new THREE.Group();cap.name=`Admin_glazed_roof_cap_${side}`;cap.position.set(tx,0,front-1.3);admin.add(cap);
  for(let face=0;face<4;face++){const pane=new THREE.Group();pane.rotation.y=face*Math.PI/2;cap.add(pane);glazing(pane,`Admin_roof_cap_${side}_${face}`,-1.75,1.75,30.1,33.8,1.75,2,3);}
 }
 // Shallow roof wings: upward edges and a central shallow slope follow the
 // observed silhouette; exact roofing section is not measured.
 const roof=add(admin,'Admin_shallow_roof',new THREE.BoxGeometry(99,.35,10),'roof');
 roof.rotation.x=-.055;roof.position.set(0,29.0,front-4.8);
 for(const side of [-1,1])box(admin,`Admin_roof_end_lip_${side}`,side<0?-50:48,side<0?-48:50,29.1,29.6,front-10,front+.2,'stone');
 // Broad external staircase rises to the recessed front entrance.
 const stairStart=front+13.4,stairEnd=front+.7,steps=26,base=1.2,top=4.8;
 for(let i=0;i<steps;i++){
  const za=stairStart+(stairEnd-stairStart)*i/steps,zb=stairStart+(stairEnd-stairStart)*(i+1)/steps;
  box(admin,`Admin_main_stair_${i+1}`,-10.9,10.9,base,base+(top-base)*(i+1)/steps,zb,za,'sand');
 }
 for(const side of [-1,1])for(let k=0;k<8;k++){
  const za=stairEnd+(stairStart-stairEnd)*k/8,zb=stairEnd+(stairStart-stairEnd)*(k+1)/8;
  const y=top-(top-base)*k/8;
  box(admin,`Admin_stair_side_${side}_${k}`,side<0?-11.7:10.9,side<0?-10.9:11.7,base,y+.55,za,zb,'stone');
 }
 box(admin,'Admin_front_terrace',-54,54,.2,1.2,front+.7,stairStart+2,'paving');
 for(let i=0;i<3;i++)box(admin,`Admin_terrace_step_${i}`,-54,54,.2,.2+(3-i)/3,stairStart+2+i*.65,stairStart+2+(i+1)*.65,'paving');

 const gate=group('South_gate_red_brick',SOUTH_AXIS_PLAN.gate.x,SOUTH_AXIS_PLAN.gate.z);
 gate.userData.sceneId=31689393;gate.userData.referenceImage='assets/vr720/south-gate-front.jpg';
 const perforatedWall=(name,x0,x1,z0,z1,height)=>{
  const cols=3,rows=5,hole=.65,margin=1.25,pitchX=(x1-x0-2*margin)/(cols-1),pitchY=(height-4.6)/(rows-1);
  const holes=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)holes.push({x:x0+margin+c*pitchX,y:1.9+r*pitchY});
  const ys=[.3,...new Set(holes.flatMap(h=>[h.y-hole/2,h.y+hole/2])),height].sort((a,b)=>a-b);
  for(let r=0;r<ys.length-1;r++){
   const a=ys[r],b=ys[r+1],mid=(a+b)/2,visible=holes.filter(h=>mid>h.y-hole/2&&mid<h.y+hole/2).sort((a,b)=>a.x-b.x);
   let x=x0;for(const h of visible){box(gate,`${name}_${r}_${x}`,x,h.x-hole/2,a,b,z0,z1,'brick');x=h.x+hole/2;}box(gate,`${name}_${r}_end`,x,x1,a,b,z0,z1,'brick');
  }
 };
 for(const side of [-1,1]){
  const g=new THREE.Group();g.name=`South_gate_side_${side}`;g.scale.x=side;gate.add(g);
  // The pair of inner posts leaves the central approach open; their high
  // crossheads cover only the side passage, never the central carriageway.
  box(g,`Gate_inner_post_${side}`,12,15,.3,20,-2,2,'brick');
  box(g,`Gate_name_plaque_${side}`,12.45,14.55,4.7,16,2,2.12,'dark');
  // Hollow lattice crown: front/back AND side faces have real openings.
  for(const z of [-2,2]){
   for(let c=0;c<=3;c++)box(g,`Gate_crown_vertical_${side}_${z}_${c}`,12+c-.10,12+c+.10,20,24,z-.10,z+.10,'brick');
   for(let r=0;r<=4;r++)for(let c=0;c<3;c++)box(g,`Gate_crown_horizontal_${side}_${z}_${r}_${c}`,12+c+.10,13+c-.10,20+r-.10,20+r+.10,z-.10,z+.10,'brick');
  }
  for(const x of [12,15]){
   for(const z of [-1,0,1])box(g,`Gate_crown_side_vertical_${side}_${x}_${z}`,x-.1,x+.1,20,24,z-.1,z+.1,'brick');
   for(let r=0;r<=4;r++)for(let k=0;k<4;k++)box(g,`Gate_crown_side_horizontal_${side}_${x}_${r}_${k}`,x-.1,x+.1,20+r-.1,20+r+.1,-1.9+k,-1.1+k,'brick');
  }
  // The western pair of posts is directly visible in the left-side view.
  // Its spacing is estimated; the obscured eastern rear post is not mirrored.
  if(side===-1){
   box(g,'Gate_visible_west_rear_post',12,15,.3,20,-12,-8,'brick');
   box(g,'Gate_visible_west_post_link',12,15,14.2,16.2,-8,-2,'brick');
   for(const piece of [...g.children].filter(o=>o.name.startsWith('Gate_crown_'))){const rear=piece.clone();rear.name='Rear_'+piece.name;rear.position.z-=10;g.add(rear);}
  }
  box(g,`Gate_side_crosshead_${side}`,15,25,14.2,16.2,-2,2,'brick');
 }
 // Side masses are built independently in world-local positions; no hidden
 // office divisions are inferred. The front perforations remain real holes.
 for(const side of [-1,1]){
  const reflect=(a,b)=>side<0?[-b,-a]:[a,b];
  for(let panel=0;panel<3;panel++){
   const lo=25+panel*8.4,hi=lo+6.4,[a,b]=reflect(lo,hi);
   perforatedWall(`Gate_perforated_${side}_${panel}`,a,b,-2,2,18.5+panel*.45);
   if(panel<2){const [ga,gb]=reflect(hi+.1,lo+8.3);glazing(gate,`Gate_vertical_glazing_${side}_${panel}`,ga,gb,.5,18.3,1.85,1,8);}
  }
 }

 const square=group('Five_star_square_and_fountain',.478,.807);
 square.userData.sceneIds=[31689395,31689402];square.userData.referenceImage='assets/vr720/south-fountain.jpg';
 box(square,'Square_lawn',-31,31,.0,.22,-49,49,'lawn');
 for(const side of [-1,1])box(square,`Square_side_walk_${side}`,side<0?-36:31,side<0?-31:36,.0,.3,-58,58,'paving');
 // The star paths are read from the official overhead map. Their widths and
 // detailed landscaping remain approximate rather than an individual survey.
 const star=[[0,-46],[28,38],[-29,-15],[29,-15],[-28,38],[0,-46]];
 for(let i=1;i<star.length;i++)strip(square,`Square_star_path_${i}`,star[i-1],star[i],1.7,.29,'paving');
 box(square,'Square_gate_approach',-16,16,.0,.3,49,82,'paving');
 const pool=group('South_axis_rectangular_fountain',SOUTH_AXIS_PLAN.pool.x,SOUTH_AXIS_PLAN.pool.z);
 pool.userData.sceneId=31689402;pool.userData.operatingState='Water only; jet operation and nozzle count are not assumed current.';
 const w=SOUTH_AXIS_PLAN.pool.width/2,d=SOUTH_AXIS_PLAN.pool.depth/2,r=.55;
 box(pool,'Fountain_basin_floor',-w,w,.0,.18,-d,d,'stone');
 box(pool,'Fountain_water',-w+r,w-r,.18,.24,-d+r,d-r,'water');
 box(pool,'Fountain_north_rim',-w,w,.18,.72,-d,-d+r,'stone');
 box(pool,'Fountain_south_rim',-w,w,.18,.72,d-r,d,'stone');
 box(pool,'Fountain_west_rim',-w,-w+r,.18,.72,-d+r,d-r,'stone');
 box(pool,'Fountain_east_rim',w-r,w,.18,.72,-d+r,d-r,'stone');
 // Three poles appear in the fountain scene; no text or flag design is invented.
 for(const x of [-5,0,5]){
  const pole=add(pool,`Fountain_flagpole_${x}`,new THREE.CylinderGeometry(.06,.09,17,10),'frame');pole.position.set(x,8.6,-d-2.8);
 }
 // Collapse only repeated facade pieces. The source-cell mode is retained
 // for geometric probes; stairs, portals, towers and all named outer groups stay.
 if(mergeFacade){
  const buckets=new Map();
  for(const mesh of [...admin.children].filter(o=>o.isMesh&&o.name.startsWith('Admin_wing_'))){
   mesh.updateMatrix();const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrix);
   if(!buckets.has(mesh.material))buckets.set(mesh.material,[]);buckets.get(mesh.material).push(geometry);
   admin.remove(mesh);mesh.geometry.dispose();
  }
  for(const [material,geometries] of buckets){const merged=new THREE.Mesh(mergeGeometries(geometries,false),material);
   merged.name='Admin_wing_batched_'+material.color.getHexString();merged.castShadow=true;merged.receiveShadow=true;
   merged.userData={district:10,estimated:true,sourcePieces:geometries.length};admin.add(merged);geometries.forEach(g=>g.dispose());
  }
 }
 root.updateMatrixWorld(true);return root;
}
