import * as THREE from './vendor/three.module.js';
import {ROAD_PATHS,ROAD_EVIDENCE} from './road-layout.js';

// Adjacent sections share a miter edge; no overlapping box ends or gaps at
// bends. All footprint widths are in scene units and remain image estimates.
export function roadSections(path){
 const p=path.points.map(([u,v])=>[(u/1920-.5)*1000,(v/3859-.5)*2010]);
 const unit=([x,z])=>{const n=Math.hypot(x,z);if(n<1e-8)throw Error(path.id+' duplicate road point');return[x/n,z/n]};
 const directions=p.slice(1).map((q,i)=>unit([q[0]-p[i][0],q[1]-p[i][1]]));
 const edges=p.map((q,i)=>{
  const cap=i===0?path.startTangent:i===p.length-1?path.endTangent:null;
  const prev=cap?unit(cap):directions[Math.max(0,i-1)],next=cap?unit(cap):directions[Math.min(directions.length-1,i)];
  const n0=[-prev[1],prev[0]],n1=[-next[1],next[0]],m=unit([n0[0]+n1[0],n0[1]+n1[1]]);
  const extent=path.width/2/(m[0]*n1[0]+m[1]*n1[1]);
  if(!Number.isFinite(extent)||extent>path.width*2)throw Error(path.id+' sharp road join');
  return [[q[0]+m[0]*extent,q[1]+m[1]*extent],[q[0]-m[0]*extent,q[1]-m[1]*extent]];
 });
 return p.slice(1).map((q,i)=>({polygon:[edges[i][0],edges[i+1][0],edges[i+1][1],edges[i][1]],start:p[i],end:q,index:i}));
}
export function buildRoadNetwork(){
 const root=new THREE.Group();root.name='Campus_road_network';root.userData={...ROAD_EVIDENCE};
 const materials=new Map();
 for(const path of ROAD_PATHS){
  if(!materials.has(path.color))materials.set(path.color,new THREE.MeshStandardMaterial({color:path.color,roughness:.96}));
  const group=new THREE.Group();group.name=path.name;root.add(group);
  for(const section of roadSections(path)){
   const shape=new THREE.Shape();section.polygon.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
   const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.35,bevelEnabled:false}),materials.get(path.color));
   mesh.name=`Road_${path.id}_${section.index}`;mesh.rotation.x=-Math.PI/2;mesh.position.y=.225;mesh.receiveShadow=true;
   mesh.userData={kind:'road',transportMode:path.kind,roadId:path.id,roadName:path.name,segmentIndex:section.index,width:path.width,source:path.basis,
    polygon:section.polygon,start:section.start,end:section.end,estimatedDimensions:true};group.add(mesh);
  }
 }
 return root;
}
