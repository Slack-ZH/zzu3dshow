import * as T from './vendor/three.module.js';
import {crownShape,leafMaterial,treeFrame} from './tree-geometry.js';
import {randomSource,inFootprint} from './landscape-mesh.js';
import {ROAD_PATHS} from './road-layout.js';
import {roadSections} from './road-model.js';

const roads=ROAD_PATHS.flatMap(road=>roadSections(road).map(({polygon})=>{
 const xs=polygon.map(p=>p[0]),zs=polygon.map(p=>p[1]);
 return {polygon,x0:Math.min(...xs)-1,x1:Math.max(...xs)+1,z0:Math.min(...zs)-1,z1:Math.max(...zs)+1};
}));
function onPavement(x,z){
 return roads.some(p=>x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&inFootprint(x,z,p.polygon,.8));
}
// New road traces cross several earlier, approximate belts. Keep unaffected
// stems fixed. Find the nearest open verge, respecting site-specific setbacks.
function fitVerge(trees,clear){
 const fixed=trees.filter(([x,z])=>!onPavement(x,z));
 const moved=[];
 const result=trees.map(tree=>{
  const [x,z,r]=tree;
  if(!onPavement(x,z))return tree;
  for(let d=.5;d<=8.5;d+=.5)for(let i=0;i<24;i++){
   const a=i*Math.PI/12,u=x+d*Math.cos(a),v=z+d*Math.sin(a);
   if(onPavement(u,v)||!clear([u,v,r]))continue;
   const apart=([px,pz,s])=>Math.hypot(px-u,pz-v)>.64*(r+s);
   if(!fixed.every(apart)||!moved.every(apart))continue;
   const placed=[u,v,r];moved.push(placed);return placed;
  }
 }).filter(Boolean);
 return {result,moved:moved.length,omitted:trees.length-result.length};
}

// May 2025 canopy belts. Keep the original layout and low shrubs separate.
// Reuse the same meshes across sites, without baking every vertex into GLB.
const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
const tones=['#63854c','#719353','#608350','#537847','#829855','#597941','#698f4d'];
export function plantBelt(parent,name,trees,clear=()=>true){
 const {result:tall,moved,omitted}=fitVerge(trees.filter(t=>!t[3]),clear);
 const low=trees.filter(t=>t[3]);
 const d=new T.Object3D(),rand=randomSource(2012+trees.length);
 function layer(suffix,kind,g,mat,count){
  const m=new T.InstancedMesh(g,mat,count);
  m.name=name+suffix;m.castShadow=m.receiveShadow=true;
  m.userData={kind,estimated:true,inventoryCount:count};parent.add(m);return m;
 }
 function place(mesh,i,x,y,z,w,h,l,angle,color){
  d.position.set(x,y,z);d.scale.set(w,h,l);d.rotation.y=angle;d.updateMatrix();
  mesh.setMatrixAt(i,d.matrix);mesh.setColorAt(i,new T.Color(color));
 }
 if(tall.length){
  const trunks=layer('_trunks','vegetation-trunk',treeFrame(),bark,tall.length);
  Object.assign(trunks.userData,{moved,omitted});
  const crowns=layer('','vegetation',crownShape(2,1),leafMaterial(),tall.length);
  const sides=layer('_boughs','vegetation-detail',crownShape(0,2),leafMaterial(),tall.length*3);
  tall.forEach(([x,z,r],i)=>{
   const a=rand()*Math.PI*2,y=1.58+r*(1.33+.22*rand()),h=r*(.82+.25*rand());
   const tint=tones[Math.floor(rand()*tones.length)];
   place(trunks,i,x,(y-1)/2,z,r*.88,y+1,r*.88,a,i%3?'#78624c':'#82715e');
   place(crowns,i,x,y+.16*r,z,r*.91,h,r*(.76+.16*rand()),a,tint);
   for(let k=0;k<3;k++){
    const b=a+k*2.4,reach=r*(.51+.14*rand()),q=r*(.42+.13*rand());
    place(sides,3*i+k,x+reach*Math.cos(b),y+h*(rand()*.79-.39),z-reach*Math.sin(b),
     q,q*(.85+rand()*.32),q*.93,b,tint);
   }
  });
 }
 if(low.length){
  const shrubs=layer('_shrubs','understory',crownShape(1,2),leafMaterial(),low.length);
  low.forEach(([x,z,r],i)=>place(shrubs,i,x,r*.59+.45,z,r,.75*r,r*.91,rand()*6.28,tones[i%tones.length]));
 }
}
