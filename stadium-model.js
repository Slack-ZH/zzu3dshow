import * as THREE from './vendor/three.module.js';

export const STADIUM_EVIDENCE = Object.freeze({
  source: 'https://www.720yun.com/vr/4b0j5gymuw7',
  sceneId: 21022617,
  view: {yaw:270,pitch:35,fov:70},
  referenceImage: 'assets/vr720/stadium.jpg',
  map: 'https://www.zzu.edu.cn/xydt.htm',
  capturedOn: '2026-11-16',
  photographyDate: 'unknown',
  comparisonFrames: ['assets/campus-exterior-2026-11-19/BV1tYysYYEFy-0098s.jpg',
    'assets/campus-exterior-2026-11-19/BV1LWdGY3E9b-0230s.jpg',
    'assets/campus-exterior-2026-11-19/dy-aerial-102s.jpg',
    'assets/campus-exterior-2026-11-19/dy-aerial-115s.jpg',
    'assets/campus-exterior-2026-11-20/dy7680434231596113317-075.jpg'],
  observed: ['north-south long axis','straight track sides and curved ends',
    'low uncovered east stand','higher west grandstand','white curved canopy on west side only',
    'blue upper and violet lower west seating divided by pale radial aisles',
    'displays on north and south bends facing infield, exposed red run-off beyond football pitch and splayed canopy supports'],
  estimated: ['all scene dimensions','terrace and lane counts','roof curvature and rib spacing',
    'seat colour boundaries and aisle count','display dimensions and distance from track',
    'pitch markings and runoff extent'],
  units: 'normalized campus scene units; not surveyed metres',
  modelIsSurveyed: false
});

export const STADIUM_PLAN = Object.freeze({
  center: {x:.254,z:.46},
  // Keep the south edge below z=.501 so the existing z=.505 avenue remains clear.
  halfStraight:18,
  trackInnerRadius:36,
  trackOuterRadius:45,
  apronOuterRadius:48,
  lowerRows:14,
  lowerRowDepth:.95,
  lowerFirstHeight:3.5,
  lowerRise:.55,
  upperRows:20,
  upperRowDepth:.62,
  upperRise:.58,
  roofInnerRadius:51.5,
  roofOuterRadius:76,
  laneCount:8,
  pitchWidth:52,
  pitchLength:82
});

// The July 2025 campus map labels the round hall northwest of the stadium.
// Its ring roof and the tall openings of its stadium-facing arc are visible
// in two successive frames of the same fly-over.
export function buildCentralGym(){
  const group=new THREE.Group();
  group.name='Central_gymnasium';
  group.position.set((378/1920-.5)*1000,0,(1444/3859-.5)*2010);
  group.userData={district:3,landmarkId:'central-gym',modelIsSurveyed:false,
    referenceImages:['assets/campus-exterior-2026-11-19/BV1tYysYYEFy-0098s.jpg','assets/campus-exterior-2026-11-19/BV1tYysYYEFy-0104s.jpg'],
    mapCenterPixels:[378,1444],observed:['round arena','concentric roof bands','tall repeated openings on stadium-facing elevation'],
    estimated:['radius and height','spacing of openings and roof strips','far-side massing']};
  const materials=new Map();
  function add(name,geometry,color,x,y,z){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.86}));
    const mesh=new THREE.Mesh(geometry,materials.get(color));
    mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;
    group.add(mesh);return mesh;
  }
  const disc=(name,r,bottom,top,color)=>add(name,new THREE.CylinderGeometry(r,r,top-bottom,96),color,0,(bottom+top)/2,0);
  const ringWall=(name,start,end,inner,outer,bottom,top)=>{
    const count=Math.max(2,Math.ceil((end-start)*32/Math.PI));
    const arc=r=>Array.from({length:count+1},(_,i)=>{
      const angle=start+(end-start)*i/count;
      return [r*Math.cos(angle),r*Math.sin(angle)];
    });
    add(name,ribbonGeometry(arc(inner),arc(outer),bottom,top,{closed:false}),'#d0cbbb',0,0,0);
  };
  disc('Gym_plinth',33.7,.55,2.25,'#b9b8ae');
  disc('Gym_recessed_window_band',32.25,2.25,12.8,'#566066');
  // Only the photographed half receives the pattern. The rest remains a plain
  // drum, and backs of the visible openings use a recessed dark surface.
  ringWall('Gym_far_wall',Math.PI,2*Math.PI,32.25,33,2.25,12.8);
  const bays=22;
  for(let i=0;i<bays;i++){
    const angle=i*Math.PI/bays;
    ringWall('Gym_arc_pier_'+i,angle,angle+.61*Math.PI/bays,32.25,33,2.25,12.8);
  }
  disc('Gym_upper_lintel',33,12.8,14.1,'#d0cbbb');
  disc('Gym_roof_base',32.7,14.1,15.55,'#8f938c');
  disc('Gym_perimeter_coping',33.25,15.55,16.1,'#c4c4ba');
  disc('Gym_outer_roof',32.85,16.1,16.28,'#b0b2a8');
  disc('Gym_middle_roof_band',21.4,16.28,16.55,'#9fa298');
  disc('Gym_central_roof_plate',12.6,16.55,16.9,'#b3b4a9');
  // Eight pairs of short radial panels in the north-up image, not one
  // equally spaced ring of solitary bars.
  group.userData.referenceImages.push('assets/parks18/ju-south.jpg');
  for(let i=0;i<8;i++)for(const sign of [-1,1]){
    const angle=2*Math.PI*i/8+.15+sign*.126,r=16.47;
    const strip=add('Gym_radial_roof_strip_'+(2*i+(sign>0?1:0)),new THREE.BoxGeometry(1.71,.29,4.63),'#737e7c',r*Math.sin(angle),16.704,r*Math.cos(angle));
    strip.rotation.y=angle;
  }
  group.updateMatrixWorld(true);
  return group;
}

// The 115 s frame resolves the pair east of the parking gap. The 102 s
// overview and the campus map locate the gap between the two court clusters.
export function buildStadiumTennis(){
  const group=new THREE.Group();
  group.name='Stadium_south_tennis_courts';
  group.position.set((537/1920-.5)*1000,0,(2010/3859-.5)*2010);
  group.rotation.y=-.055;
  group.userData={district:3,landmarkId:'stadium-south-tennis',modelIsSurveyed:false,
    referenceImages:['assets/campus-exterior-2026-11-19/dy-aerial-102s.jpg','assets/campus-exterior-2026-11-19/dy-aerial-115s.jpg'],
    mapCenterPixels:[537,2010],observed:['two adjacent blue courts with green runoff','separate centre nets and green perimeter fencing','east of parking gap, north of Jingji Road'],
    estimated:['dimensions and orientation','linework','post intervals and fence heights']};
  const materials=new Map();
  function box(name,width,height,depth,x,y,z,color){
    if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.9}));
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),materials.get(color));
    mesh.name=name;mesh.position.set(x,y,z);mesh.receiveShadow=true;group.add(mesh);
    return mesh;
  }
  const width=29,depth=25,playWidth=9.1,playDepth=18.4;
  box('Tennis_green_runoff',width,.22,depth,0,.28,0,'#71a478');
  for(const [index,x] of [-width/4,width/4].entries()){
    const prefix='Tennis_'+(index+1);
    box(prefix+'_blue_play',playWidth,.04,playDepth,x,.41,0,'#6c9bad');
    function line(name,w,d,lx,lz){
      box(prefix+'_'+name,w,.016,d,x+lx,.44,lz,'#ebeee1');
    }
    for(const side of [-1,1]){
      line('baseline_'+side,playWidth,.065,0,side*playDepth/2);
      line('doubles_'+side,.065,playDepth,side*playWidth/2,0);
      line('singles_'+side,.065,playDepth,side*playWidth*.375,0);
      line('service_'+side,playWidth*.75,.065,0,side*playDepth*.27);
      box(prefix+'_net_post_'+side,.1,.85,.1,x+side*(playWidth/2+.35),.83,0,'#486354');
    }
    line('centre_service',.065,playDepth*.54,0,0);
    box(prefix+'_net',playWidth+.7,.57,.045,x,.77,0,'#506961');
    box(prefix+'_net_tape',playWidth+.7,.045,.065,x,1.077,0,'#e6eadb');
  }
  // Open rails suggest the visible fence at campus viewing distances.
  for(const z of [-depth/2,depth/2]){
    for(const h of [.62,2.24])box('Tennis_end_rail_'+z+'_'+h,width,.065,.07,0,h,z,'#386656');
    for(let i=0;i<=6;i++)box('Tennis_end_post_'+z+'_'+i,.09,1.95,.09,width*(i/6-.5),1.33,z,'#386656');
  }
  for(const x of [-width/2,0,width/2]){
    for(const h of [.62,2.24])box('Tennis_side_rail_'+x+'_'+h,.07,.065,depth,x,h,0,'#386656');
    for(let i=1;i<=4;i++)box('Tennis_side_post_'+x+'_'+i,.09,1.95,.09,x,1.33,depth*(i/5-.5),'#386656');
  }
  group.updateMatrixWorld(true);
  return group;
}

// A common perimeter parameter keeps every tier edge coincident with its
// neighbour. Unlike the old ellipse this has genuinely straight track sides.
function perimeter(radius,westOnly=false) {
  const h=STADIUM_PLAN.halfStraight,points=[];
  const arc=(start,end,cz,n)=>{
    for(let i=0;i<=n;i++){
      const a=start+(end-start)*i/n;
      points.push([radius*Math.cos(a),cz+radius*Math.sin(a)]);
    }
  };
  const line=(x,start,end,n)=>{
    for(let i=1;i<=n;i++)points.push([x,start+(end-start)*i/n]);
  };
  if(westOnly){
    arc(Math.PI*.78,Math.PI,h,12);
    line(-radius,h,-h,20);
    // Skip the already emitted tangent point.
    for(let i=1;i<=12;i++){
      const a=Math.PI+Math.PI*.22*i/12;
      points.push([radius*Math.cos(a),-h+radius*Math.sin(a)]);
    }
  }else{
    arc(0,Math.PI,h,32);
    line(-radius,h,-h,16);
    for(let i=1;i<=32;i++){
      const a=Math.PI+Math.PI*i/32;
      points.push([radius*Math.cos(a),-h+radius*Math.sin(a)]);
    }
    // The closing edge completes the final east-side straight segment.
    line(radius,-h,h,16);
    points.pop();
  }
  return points;
}

function ribbonGeometry(inner,outer,bottom,top,{closed=true,aisles,colorAt}={}) {
  const position=[],index=[],colors=[];
  let color;
  const vertex=p=>{position.push(...p);if(color)colors.push(color.r,color.g,color.b);return position.length/3-1;};
  const quad=(a,b,c,d)=>{
    const ids=[a,b,c,d].map(vertex);
    index.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);
  };
  const n=inner.length,count=closed?n:n-1;
  const at=(path,i,y)=>[path[i][0],typeof y==='function'?y(i/(n-1),path===outer):y,path[i][1]];
  for(let i=0;i<count;i++){
    const j=(i+1)%n;
    if(colorAt)color=colorAt(i);
    const startsAisle=aisles?.has(i),endsAisle=aisles?.has(j);
    const segment=(path,height)=>{
      const a=at(path,i,height),b=at(path,j,height);
      const blend=t=>a.map((v,k)=>v+(b[k]-v)*t);
      return [startsAisle?blend(.22):a,endsAisle?blend(.78):b];
    };
    const [ib,jb]=segment(inner,bottom),[ob,kb]=segment(outer,bottom);
    const [it,jt]=segment(inner,top),[ot,kt]=segment(outer,top);
    quad(it,jt,kt,ot);quad(ib,ob,kb,jb);
    quad(ib,jb,jt,it);quad(ob,ot,kt,kb);
    if(startsAisle||(!closed&&i===0))quad(ib,it,ot,ob);
    if(endsAisle||(!closed&&i===count-1))quad(jb,kb,kt,jt);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));
  if(colors.length)g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(index);g.computeVertexNormals();return g;
}

/** Public-photo exterior reference, positioned in the existing campus frame. */
export function buildStadium() {
  const p=STADIUM_PLAN;
  const group=new THREE.Group();group.name='Benyuan_stadium_VR_reference';
  group.position.set((p.center.x-.5)*1000,0,(p.center.z-.5)*2010);
  group.userData={...STADIUM_EVIDENCE,district:3,referenceKind:'exterior-photo-proportions'};
  const materials=new Map();
  const material=(color,vertexColors)=>{
    const key=color+vertexColors;
    if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,vertexColors,roughness:.88,side:THREE.DoubleSide}));
    return materials.get(key);
  };
  const add=(name,geometry,color,data={})=>{
    const m=new THREE.Mesh(geometry,material(color,geometry.hasAttribute('color')));m.name=name;
    m.castShadow=true;m.receiveShadow=true;m.userData={district:3,estimated:true,...data};group.add(m);return m;
  };
  const band=(name,r0,r1,bottom,top,color,westOnly=false,data={})=>add(name,
    ribbonGeometry(perimeter(r0,westOnly),perimeter(r1,westOnly),bottom,top,{closed:!westOnly}),color,data);
  const slab=(name,width,depth,height,x,y,z,color)=>{
    const m=add(name,new THREE.BoxGeometry(width,height,depth),color);m.position.set(x,y+height/2,z);return m;
  };
  const disk=(name,radius,y,color)=>{
    const points=perimeter(radius).map(([x,z])=>new THREE.Vector2(x,-z));
    const shape=new THREE.Shape(points);shape.closePath();
    const m=add(name,new THREE.ShapeGeometry(shape),color);m.rotation.x=-Math.PI/2;m.position.y=y;return m;
  };

  disk('Stadium_forecourt',64,.55,'#c9c6bb');
  band('West_grandstand_forecourt',64,78,.4,.55,'#c9c6bb',true);
  disk('Track_infield',p.trackInnerRadius,1.01,'#91a883');
  // The Bilibili fly-over sees the inner bend surfaced in red up to the
  // pitch end. Keep the run-off clipped to the very same polygon as the track.
  const boundary=perimeter(p.trackInnerRadius);
  for(const side of [-1,1]){
    const corners=[],end=p.pitchLength/2;
    for(let i=0;i<boundary.length;i++){
      const a=boundary[i],b=boundary[(i+1)%boundary.length],za=side*a[1],zb=side*b[1];
      if(za>=end)corners.push(a);
      if((za<end)!==(zb<end))corners.push([a[0]+(b[0]-a[0])*(end-za)/(zb-za),side*end]);
    }
    const shape=new THREE.Shape(corners.map(([x,z])=>new THREE.Vector2(x,-z)));
    const pad=add('Track_runoff_'+side,new THREE.ShapeGeometry(shape),'#b37461',{kind:'runoff'});
    pad.rotation.x=-Math.PI/2;pad.position.y=1.045;
  }
  band('Running_track',p.trackInnerRadius,p.trackOuterRadius,.55,1,'#aa7466');
  band('Track_outer_apron',p.trackOuterRadius,p.apronOuterRadius,.55,1,'#8daba3');
  for(let lane=0;lane<=p.laneCount;lane++){
    const r=p.trackInnerRadius+(p.trackOuterRadius-p.trackInnerRadius)*lane/p.laneCount;
    band(`Track_lane_${lane}`,r-.055,r+.055,1.012,1.032,'#e2d3c5',false,{kind:'track-marking',countVerified:false});
  }
  slab('Football_pitch',p.pitchWidth,p.pitchLength,.08,0,1.02,0,'#819b72');
  const line=(name,width,depth,x,z)=>slab(name,width,depth,.025,x,1.103,z,'#e4e7d9');
  line('Pitch_west_touchline',.16,p.pitchLength,-p.pitchWidth/2,0);
  line('Pitch_east_touchline',.16,p.pitchLength,p.pitchWidth/2,0);
  for(const side of [-1,1]){
    line(`Pitch_goal_line_${side}`,p.pitchWidth,.16,0,side*p.pitchLength/2);
    const z=side*p.pitchLength/2;
    for(const x of [-3,3])slab(`Goal_post_${side}_${x}`,.12,.12,1.96,x,1.13,z,'#e5e7df');
    slab(`Goal_crossbar_${side}`,6.12,.12,.12,0,3.09,z,'#e5e7df');
    line(`Pitch_penalty_front_${side}`,35,.16,0,side*(p.pitchLength/2-14));
    for(const x of [-17.5,17.5])line(`Pitch_penalty_side_${side}_${x}`,.16,14,x,side*(p.pitchLength/2-7));
  }
  line('Pitch_halfway',p.pitchWidth,.16,0,0);
  const centerCircle=add('Pitch_centre_circle',new THREE.RingGeometry(7.92,8.08,64),'#e4e7d9');
  centerCircle.rotation.x=-Math.PI/2;centerCircle.position.y=1.13;

  // The close aerial also shows a very narrow, low EAST straight stand;
  // the curved end stands are deeper. Sample that silhouette without claiming
  // measured seat counts. The profile reaches its full width on the west side.
  const innerPath=perimeter(p.apronOuterRadius);
  const lowerAisles=new Set(innerPath.map((_,i)=>i).filter(i=>i%5===0));
  const upperAisles=new Set([3,9,15,21,27,33,39]);
  const paleBlue=new THREE.Color('#a1b8c9'),violet=new THREE.Color('#67569e');
  const lowerSeatColor=i=>innerPath[i][0]<-.73*p.apronOuterRadius?violet:paleBlue;
  const eastFactor=innerPath.map(([x])=>1-.7*Math.pow(Math.max(0,x/p.apronOuterRadius),4));
  const lowerPath=radius=>perimeter(radius).map((point,i)=>point.map((value,axis)=>
    innerPath[i][axis]+(value-innerPath[i][axis])*eastFactor[i]));
  const lowHeight=(row,t)=>p.lowerFirstHeight+row*p.lowerRise*eastFactor[Math.round(t*(innerPath.length-1))];
  // Layered treads replace the old pair of solid uniform rings. The transition
  // from end stands down to the east straight is a silhouette estimate.
  // Counts are visual sampling, never an assertion about actual seating capacity.
  for(let row=0;row<p.lowerRows;row++){
    const r=p.apronOuterRadius+row*p.lowerRowDepth;
    add(`Lower_bowl_tread_${row+1}`,ribbonGeometry(lowerPath(r),lowerPath(r+p.lowerRowDepth),.55,t=>lowHeight(row,t)),
      '#c8c9c3',{kind:'seating-tread',row,zone:'lower',eastProfile:'photo-estimate'});
    add(`Lower_bowl_seat_band_${row+1}`,ribbonGeometry(lowerPath(r+.19),lowerPath(r+.82),t=>lowHeight(row,t)+.025,t=>lowHeight(row,t)+.17,{aisles:lowerAisles,colorAt:lowerSeatColor}),
      '#ffffff',{kind:'seat-band',row,zone:'lower',capacityUnknown:true});
  }
  const outer=p.apronOuterRadius+p.lowerRows*p.lowerRowDepth;
  const lowerTop=p.lowerFirstHeight+(p.lowerRows-1)*p.lowerRise;
  for(let row=0;row<p.upperRows;row++){
    const r=outer+row*p.upperRowDepth,top=lowerTop+(row+1)*p.upperRise;
    // The ground-floor entrance sits beneath the outer upper rows in the
    // middle of the straight. The neighbouring end stands retain full bases.
    const soffit=(t)=>row>=p.upperRows-9 && t>.30 && t<.70 ? 8.7 : .55;
    band(`West_grandstand_tread_${row+1}`,r,r+p.upperRowDepth,soffit,top,'#bec5c1',true,{kind:'seating-tread',row,zone:'west-upper'});
    add(`West_grandstand_seat_band_${row+1}`,ribbonGeometry(perimeter(r+.1,true),perimeter(r+.52,true),top+.025,top+.17,{closed:false,aisles:upperAisles}),'#426d92',{kind:'seat-band',row,zone:'west-upper',capacityUnknown:true});
  }

  // The round gym locates the north display. Across from it the south
  // display is backed by the tennis courts and the Heyuan residences.
  for(const [end,direction] of [['North',-1],['South',1]]){
    const screenZ=direction*(p.halfStraight+outer+1.4);
    for(const x of [-5.5,5.5])slab(end+'_display_post_'+x,.55,.6,12.9,x,.55,screenZ,'#a6aaa4');
    slab(end+'_display_surround',20,.64,7.6,0,13.45,screenZ,'#bbbcb5');
    slab(end+'_display_face',19.35,.06,6.85,0,13.85,screenZ-direction*.35,'#343e44');
  }

  // The photograph and official map show only a WEST canopy. Its shallow
  // longitudinal arch and short end returns are estimated from the silhouette.
  // No roof is generated over the east stand, track or field.
  const roofTop=(t,outerEdge)=>26.4+5.8*Math.sin(Math.PI*t)+(outerEdge?1.0:0)+.65*Math.abs(Math.sin(11*Math.PI*t));
  const roofBottom=(t,outerEdge)=>roofTop(t,outerEdge)-.38;
  band('West_curved_canopy',p.roofInnerRadius,p.roofOuterRadius,roofBottom,roofTop,'#eeeee7',true,{kind:'canopy',side:'west',curvature:'photo-estimate'});
  const roofInner=perimeter(p.roofInnerRadius,true),roofOuter=perimeter(p.roofOuterRadius,true);
  const member=(name,a,b,r,color,data={})=>{
    const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),delta=bv.clone().sub(av);
    const m=add(name,new THREE.CylinderGeometry(r,r,delta.length(),8),color,data);
    m.position.copy(av.add(bv).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
  };
  for(let i=0;i<roofInner.length;i+=4){
    const t=i/(roofInner.length-1),a=roofInner[i],b=roofOuter[i];
    member(`Roof_rib_${i}`,[a[0],roofBottom(t,false)-.14,a[1]],[b[0],roofBottom(t,true)-.14,b[1]],.18,'#a4aaa6',{kind:'roof-rib',spacing:'estimated'});
    const y=roofBottom(t,true)-.14;
    member(`West_rear_support_${i}`,[b[0],.55,b[1]],[b[0],y,b[1]],.38,'#d4d6cc',{kind:'roof-support',spacing:'estimated'});
    for(const j of [i-2,i+2].filter(j=>j>=0&&j<roofInner.length)){
      const tip=roofInner[j].map((v,k)=>v*.66+roofOuter[j][k]*.34);
      member(`West_canopy_fork_${i}_${j}`,[b[0],y-4.6,b[1]],[tip[0],roofBottom(j/(roofInner.length-1),false),tip[1]],.16,'#c8cbc5',{kind:'roof-brace'});
    }
  }
  // The street-facing west elevation in the 1:15 frame has a pale fascia
  // and divided blue glazing above a recessed entrance. Use the band behind
  // this face as its backing; the entry underneath stays open between piers.
  const rearRadius=outer+p.upperRows*p.upperRowDepth;
  const faceX=-rearRadius-.20;
  slab('West_entrance_fascia',.38,36.0,11.9,faceX,8.7,0,'#bdb6ae');
  for(let i=-4;i<=4;i++){
    const width=i===0?5.8:1.60;
    const z=i===0?0:Math.sign(i)*(3.3+(Math.abs(i)-1)*2.3+.8);
    slab('West_blue_window_'+i,.10,width,6.85,faceX-.24,11.35,z,'#446875');
    if(i===0)for(const dz of [-1.43,0,1.43])slab('Window_mullion_'+dz,.05,.075,6.85,faceX-.305,11.35,z+dz,'#848883');
    for(const y of [13.62,15.9])slab('West_transom_'+i+'_'+y,.05,width,.065,faceX-.306,y,z,'#8a9899');
  }
  for(const z of [-14.7,-7.6,7.6,14.7])slab('West_entry_pier_'+z,.92,.85,8.15,faceX+.56,.55,z,'#b2aea5');
  // The splayed openings at the base are represented by two short flights.
  for(const side of [-1,1]){
    for(let i=0;i<9;i++)
      slab('West_entrance_step_'+side+'_'+i,.55,3.9,.24*(i+1),faceX-5.2+i*.55,.55,side*9.6,'#bfbcb3');
    slab('West_entrance_landing_'+side,3.25,3.9,2.16,faceX+1.1,.55,side*9.6,'#bfbcb3');
  }
  for(let i=0;i<10;i++){
    const z=-18+i*3.6;
    const roofT=(12+(p.halfStraight-z-1.75)/(2*p.halfStraight)*20)/(roofOuter.length-1);
    const crown=[-p.roofOuterRadius,roofBottom(roofT,true),z+1.75];
    member('Street_canopy_diagonal_'+i,[faceX,20.6,z],crown,.125,'#95968e',{kind:'street-truss'});
    member('Street_canopy_return_'+i,crown,[faceX,20.6,z+3.6],.125,'#95968e',{kind:'street-truss'});
  }
  slab('Athletics_forecourt_lawn',20.5,32,.60,faceX-19,-1.0,.6,'#91a275');
  const stone=add('Athletics_forecourt_stone',new THREE.DodecahedronGeometry(1,0),'#aa9180',{kind:'landscape-stone',estimated:true});
  stone.scale.set(1.36,2.5,.95);stone.rotation.z=-.14;stone.position.set(faceX-15.7,1.77,1.4);
  group.updateMatrixWorld(true);
  return group;
}
