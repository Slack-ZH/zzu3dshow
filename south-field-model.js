import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

const scaleX=1000/1920, scaleZ=2010/3859;
const anchor=[277,3045];
const sources='assets/campus-exterior-2026-11-20/';
export const SOUTH_FIELD_EVIDENCE={
  map:'assets/campus-map.jpg',mapRevision:'2025-07',
  standFaces:'east across the western track',westTrack:[279,3046],eastTrack:[446,3120],
  grandstand:[198,3043],gym:[468,2956],
  referenceImages:['nov-00.jpg','nov-12.jpg','nov-01.jpg','field-01.jpg','BV1Ra4y1S7dv-092.jpg','BV1Ra4y1S7dv-106.jpg'].map(f=>sources+f).concat('assets/campus-vr-2026-12-17/west-field.jpg'),
  standPhotoDate:'2026-11-15',poolAerialPublicationYear:2023,
  observed:'Two staggered fields on the official map. The central cantilever canopy over the west stand has five principal blue ribs and open seating wings. A pair of pool rectangles are behind it. South gym lies beyond the eastern track.',
  estimated:'Map-traced horizontal extents, simplified field markings, seat pitch, stair and railing intervals, canopy span and rise, gym height.',
  poolStatus:'Historical outline only. Current water level, use, condition, and water depth unknown.',
  modelIsSurveyed:false
};

// Most geometry is laid out directly in the official map pixel frame. The
// two sports grounds, stand and pools each have their own image trace.
const materials=new Map();
function finish(color){
  if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:.91}));
  return materials.get(color);
}
function batch(parent){
  const buckets=new Map();
  function add(name,geometry,material){
    const m=typeof material==='string'?finish(material):material;
    if(!buckets.has(m))buckets.set(m,new Map());
    const groups=buckets.get(m);
    if(!groups.has(name))groups.set(name,[]);
    if(geometry.index){
      const expanded=geometry.toNonIndexed();geometry.dispose();geometry=expanded;
    }
    geometry.deleteAttribute('uv');
    groups.get(name).push(geometry);
  }
  function box(name,color,x0,x1,y0,y1,z0,z1){
    const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);
    g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
    add(name,g,color);
  }
  function tube(name,color,start,end,radius,sides=6){
    const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),v=b.clone().sub(a);
    const g=new THREE.CylinderGeometry(radius,radius,v.length(),sides,1,false);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));
    const mid=a.lerp(b,.5);g.translate(mid.x,mid.y,mid.z);add(name,g,color);
  }
  function publish(){
    for(const [material,groups] of buckets)for(const [name,parts] of groups){
      const mesh=new THREE.Mesh(mergeGeometries(parts,false),material);
      mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
      parts.forEach(geometry=>geometry.dispose());
    }
  }
  return {add,box,tube,publish};
}

function outline(points,Type=THREE.Shape){
  const path=new Type();
  points.forEach(([x,z],i)=>i?path.lineTo(x,-z):path.moveTo(x,-z));
  path.closePath();return path;
}
function surface(points,holes=[],height=.12){
  const shape=outline(points);
  shape.holes=holes.map(points=>outline(points,THREE.Path));
  const g=new THREE.ShapeGeometry(shape);
  g.rotateX(-Math.PI/2);g.translate(0,height,0);return g;
}
function rectangle(x0,x1,z0,z1){
  return [[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
}
function capsule(radius,halfStraight){
  const points=[];
  for(const [offset,begin] of [[halfStraight,0],[-halfStraight,Math.PI]]){
    for(let i=0;i<=44;i++){
      const t=begin+Math.PI*i/44;
      points.push([radius*Math.cos(t),offset+radius*Math.sin(t)]);
    }
  }
  return points;
}

function buildField(group,west){
  const p=batch(group);
  const radius=west?69:74,straight=west?68:54;
  const length=west?165:162,width=west?105:104;
  const grass=rectangle(-width/2,width/2,-length/2,length/2);
  p.add('Track_and_end_aprons',surface(capsule(radius,straight),[grass]),west?'#a36154':'#ad6959');
  // The striped rectangular turf ends before both track curves. The number
  // of tonal bands and the lane striping are graphical approximations.
  const bands=12;
  for(let i=0;i<bands;i++){
    const z0=-length/2+length*i/bands;
    p.add('Striped_turf',surface(rectangle(-width/2,width/2,z0,z0+length/bands)),i%2?'#52695c':'#5a7061');
  }
  const stripe='#d6ba9f';
  for(let i=0;i<=8;i++){
    const r=radius-12+i*1.4;
    p.add('Track_lane_striping',surface(capsule(r+.10,straight),[capsule(r-.10,straight)],.17),stripe);
  }
  // Football markings and open goals appear in the overhead 92 s / 106 s frames.
  const marking='#d7d6ba',x=width/2-2.4,z=length/2-2.4,w=.30;
  const line=(x0,x1,z0,z1)=>p.add('Pitch_markings',surface(rectangle(x0,x1,z0,z1),[],.16),marking);
  line(-x,-x+w,-z,z);line(x-w,x,-z,z);
  line(-x+w,x-w,-z,-z+w);line(-x+w,x-w,z-w,z);line(-x+w,x-w,-w/2,w/2);
  const circle=(r)=>Array.from({length:48},(_,i)=>[r*Math.cos(i*Math.PI/24),r*Math.sin(i*Math.PI/24)]);
  p.add('Pitch_markings',surface(circle(12.4),[circle(12.1)],.185),marking);
  for(const end of [-1,1]){
    const back=z*end,front=(z-20)*end,far=(z+2.9)*end;
    const z0=Math.min(front,back)+w,z1=Math.max(front,back)-w;
    line(-26,-26+w,z0,z1);line(26-w,26,z0,z1);line(-26,26,front-w/2,front+w/2);
    for(const side of [-1,1]){
      const px=side*5.2;
      p.tube('Goal_frames','#dedcd0',[px,.14,back],[px,3.55,back],.13);
      p.tube('Goal_frames','#dedcd0',[px,3.55,back],[px,.18,far],.10);
    }
    p.tube('Goal_frames','#dedcd0',[-5.2,3.55,back],[5.2,3.55,back],.14);
    p.tube('Goal_frames','#dedcd0',[-5.2,.18,far],[5.2,.18,far],.11);
  }
  p.publish();
}

function buildStand(group){
  const p=batch(group),back=-8.9,front=9.1;
  const length=190,half=length/2,roofHalf=26;
  const rowCount=8,going=2.08,rise=.90,firstTier=.60;
  const stepsZ=[-73,-50,-22,22,50,73],aisleWidth=1.65;
  const concrete=['#a99f8e','#aca493','#ada797'],steel='#68747a',rib='#306482';
  const ends=[-half,...stepsZ.flatMap(z=>[z-aisleWidth/2,z+aisleWidth/2]),half];
  for(let row=0;row<rowCount;row++){
    const x1=front-row*going,x0=x1-going,y=firstTier+row*rise;
    for(let i=0;i<ends.length-1;i++){
      if(i%2){
        p.box('Stepped_gangways','#b6af9e',x0,x0+going/2,0,y,ends[i],ends[i+1]);
        p.box('Stepped_gangways','#b6af9e',x0+going/2,x1,0,Math.max(.18,y-rise*.5),ends[i],ends[i+1]);
      }else p.box('Open_concrete_terraces',concrete[row%3],x0,x1,0,y,ends[i],ends[i+1]);
    }
  }
  const rearY=firstTier+(rowCount-1)*rise;
  p.box('Rear_walkway',concrete[0],back,front-rowCount*going,0,rearY,-half,half);
  for(const z of [-roofHalf,roofHalf]){
    // Sloping end cheeks alongside the covered central block.
    const profile=new THREE.Shape();
    profile.moveTo(back,0);profile.lineTo(front,0);profile.lineTo(front,1.12);
    profile.lineTo(back,rearY+2.12);profile.closePath();
    const g=new THREE.ExtrudeGeometry(profile,{depth:.42,bevelEnabled:false});g.translate(0,0,z-.21);
    p.add('Sloped_flank_walls',g,'#bcb7a6');
  }
  // The November side view resolves a front wall and flat central dais.
  p.box('Central_dais','#bdb6a8',front,front+1.92,0,1.96,-roofHalf+.24,roofHalf-.24);
  p.box('Dais_fascia','#b0a793',front+1.92,front+2.18,0,2.15,-roofHalf+.24,roofHalf-.24);
  for(let i=0;i<=64;i++){
    const z=-half+length*i/64;
    p.tube('Rear_guardrail',steel,[back+.3,rearY,z],[back+.3,rearY+1.60,z],i%4===0?.12:.065);
  }
  for(const y of [rearY+.29,rearY+1.57])
    p.tube('Rear_guardrail',steel,[back+.3,y,-half],[back+.3,y,half],.095);

  // Five primary cantilever ribs in both frontal photographs. Their rear
  // bearings sit above the top tier. The curve rises and flattens to the
  // field-facing lip, keeping the front of the stand open.
  const mastX=back+.62,bearing=15.1;
  const arch=t=>[mastX+21.15*(1-Math.cos(Math.PI*t/2)),bearing+6.65*Math.sin(Math.PI*t/2)];
  const rail=(name,color,z,r)=>{
    for(let i=0;i<14;i++){
      const [ax,ay]=arch(i/14),[bx,by]=arch((i+1)/14);
      p.tube(name,color,[ax,ay,z],[bx,by,z],r);
    }
  };
  for(let i=0;i<=4;i++){
    const z=(i-2)*roofHalf/2;
    p.box('Canopy_piers','#9c9c90',mastX-.44,mastX+.44,rearY,bearing,z-.45,z+.45);
    rail('Blue_primary_ribs',rib,z,.30);
  }
  p.box('Rear_concrete_tie','#96978d',mastX-.35,mastX+.35,bearing-1.45,bearing-.82,-roofHalf,roofHalf);
  for(let i=1;i<40;i++){
    if(i%10===0)continue;
    rail('Roof_glazing_bars','#77858a',-roofHalf+2*roofHalf*i/40,.067);
  }
  for(const t of [0,.23,.48,.74,1]){
    const [x,y]=arch(t);p.tube('Blue_longitudinal_purlins',rib,[x,y,-roofHalf-.25],[x,y,roofHalf+.25],.18);
  }
  const roof=new THREE.BufferGeometry(),verts=[],indices=[];
  for(let i=0;i<=20;i++){
    const [x,y]=arch(i/20);
    for(const z of [-roofHalf-.24,roofHalf+.24])verts.push(x-.09,y+.16,z);
    if(i<20){const j=2*i;indices.push(j,j+1,j+2,j+2,j+1,j+3);}
  }
  roof.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));roof.setIndex(indices);roof.computeVertexNormals();
  p.add('Translucent_canopy_skin',roof,new THREE.MeshStandardMaterial({color:'#c4c9be',roughness:.67,side:THREE.DoubleSide,transparent:true,opacity:.59,depthWrite:false}));
  p.publish();
}

export function buildSouthField(){
  const root=new THREE.Group();root.name='South_field_and_west_pools';
  root.position.set((anchor[0]/1920-.5)*1000,0,(anchor[1]/3859-.5)*2010);
  root.scale.set(scaleX,scaleX,scaleZ);
  root.userData={district:3,landmarkId:'south-field',...SOUTH_FIELD_EVIDENCE};
  const child=(name,centre,angle)=>{
    const group=new THREE.Group();group.name=name;
    group.position.set(centre[0]-anchor[0],0,centre[1]-anchor[1]);group.rotation.y=angle;
    group.userData.mapCentre=centre;root.add(group);return group;
  };
  // Pool and stand extend west of the legacy campus base. The continuous
  // site beneath them reaches the mapped boundary south of Chunhua Road.
  const soil=[[129,2915],[207,2915],[220,2905],[340,2910],[405,2925],[538,2933],
    [539,3140],[530,3257],[377,3257],[278,3226],[195,3158],[131,3116]]
    .map(([x,z])=>[x-anchor[0],z-anchor[1]]);
  const foundation=new THREE.ExtrudeGeometry(outline(soil),{depth:16.8,bevelEnabled:false});
  foundation.rotateX(-Math.PI/2);foundation.translate(0,-16.8,0);
  const base=new THREE.Mesh(foundation,finish('#adb89c'));base.name='Sports_precinct_ground';base.receiveShadow=true;root.add(base);
  buildField(child('South_west_track',SOUTH_FIELD_EVIDENCE.westTrack,-.037),true);
  buildField(child('South_east_track',SOUTH_FIELD_EVIDENCE.eastTrack,-.033),false);
  buildStand(child('West_stand_and_canopy',SOUTH_FIELD_EVIDENCE.grandstand,-.037));

  // Both rectangular surfaces can be traced. They are drawn at grade
  // without a water volume or a model of the unobserved bottom.
  const pools=child('West_open_pool_enclosures',[161,3016],-.033),pb=batch(pools);
  pools.userData.currentUseKnown=false;pools.userData.depth=null;
  const basins=[rectangle(-18,18,-81.5,-7.8),rectangle(-18,18,4.2,80.6)];
  for(const [i,a,b] of [[0,-90.2,-6.8],[1,3.2,88.8]]){
    pb.add('Light_pool_surround',surface(rectangle(-22.4,24.6,a,b),[basins[i]],.14),'#c6b89a');
  }
  // Historical colours only. Narrow coping frames touch the surround,
  // the separate divider stays above the same continuous dry base.
  for(const [i,basin] of basins.entries()){
    pb.add('Historical_pool_footprints',surface(basin,[],.14),i?'#63908b':'#829179');
    const [a,b]=i?[4.2,80.6]:[-81.5,-7.8];
    pb.add('Pool_edge_coping',surface(rectangle(-19,19,a-1,b+1),[basin],.18),'#e5d8bc');
  }
  pb.add('Light_pool_surround',surface(rectangle(-22.4,24.6,-6.8,3.2),[],.17),'#bda078');
  pb.publish();
  const hall=child('South_gym_map_envelope',SOUTH_FIELD_EVIDENCE.gym,-.046),hb=batch(hall);
  hall.userData.facades='Unverified. Map outline and simplified roof only.';
  hb.box('South_gym_mass','#c3c0b1',-63,63,0,25,-27,27);
  hb.box('South_gym_light_roof','#ced0c5',-64,64,25,25.8,-28,28);
  hb.publish();
  return root;
}
