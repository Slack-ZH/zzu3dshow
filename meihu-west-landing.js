import * as T from './vendor/three.module.js';
import {MEIHU_OUTLINE} from './lake-layout.js';
import {ROAD_PATHS} from './road-layout.js';
import {roadSections} from './road-model.js';
import {plantBelt} from './campus-planting.js';

// West stair of the middle core, EAST bank of Meihu. The panorama looks
// west, so screen right is north. Work between real shoreline and street
// polylines, with no change to the four bridge paths or the water polygon.
export function buildWestLanding(plan){
 const g=new T.Group();g.name='Meihu_middle_west_landing';
 g.userData={district:2,reference:'assets/campus-vr-2026-12-17/teaching-around2.jpg',
  registration:'assets/road-alignment/esri-teaching.jpg',estimated:'Stone lengths, paving arcs, vegetation, extents and surface elevations.'};
 const outline=MEIHU_OUTLINE.map(([x,z])=>[(x/1920-.5)*1000,(z/3859-.5)*2010]);
 const sections=roadSections(ROAD_PATHS.find(r=>r.id==='hubin'));
 const stair=plan.features.find(f=>f.id==='middle-west-entrance').footprint;
 const end=Math.min(...stair.map(p=>p[0])),cz=stair.reduce((n,p)=>n+p[1]/stair.length,0);
 const crossX=([x,z],[u,v],t)=>x+(t-z)*(u-x)/(v-z);
 const within=(p,q,z)=>z>=Math.min(p[1],q[1])&&z<=Math.max(p[1],q[1]);
 const shore=z=>Math.max(...outline.flatMap((p,i)=>{
  const q=outline[(i+1)%outline.length];return within(p,q,z)?[crossX(p,q,z)]:[];
 }));
 const street=(z,east=false)=>{
  const [a,b]=east?[3,2]:[0,1],p=sections.find(s=>within(s.polygon[a],s.polygon[b],z)).polygon;
  return crossX(p[a],p[b],z);
 };
 const xyz=[],rgb=[];
 function quad(points,h,tint){
  const color=new T.Color(tint).toArray();
  for(const i of [0,2,1,0,3,2]){
   const [x,z]=points[i];xyz.push(x,h,z);rgb.push(...color);
  }
 }
 const span=(a,b,left,right,h,tint)=>quad([[left(a),a],[right(a),a],[right(b),b],[left(b),b]],h,tint);
 // On the image a sequence of short stone fingers projects into the lake.
 // The long central one aligns with the existing stair, not the camera.
 const shrubs=[],trees=[];
 for(let i=-33;i<33;i++){
  const a=cz+i*1.2,b=a+1.2;
  span(a,b,shore,z=>street(z),.55,'#c4bcae');
  const extent=Math.abs(i+.5)<1.5?5.3:[2.7,1.8,1.2,1.8,3.1,3.2,2.2,1.1][(i+40)%8];
  span(a,b,z=>shore(z)-extent,shore,.55,i%3===0?'#d0c4ae':'#bdb29e');
 }
 const mid=street(cz)-8.3;
 for(const r of [3,6.4,9.7,13.3,16.8,21.2,26.8,32.4]){
  const at=(a,r)=>[mid+Math.cos(a)*r,cz+Math.sin(a)*r*1.09];
  for(let i=0;i<164;i++){
   const a=i*Math.PI/82,b=(i+1)*Math.PI/82;
   const p=[at(a,r),at(a,r+.39),at(b,r+.39),at(b,r)];
   if(p.every(([x,z])=>x<street(z)-.2&&x>shore(z)+6.5))quad(p,.60,'#f2e8d4');
  }
 }
 span(cz-1.1,cz+1.1,()=>shore(cz)-5.2,z=>street(z),.64,'#b79777');
 for(let i=-7;i<=7;i++)if(i){
  const z=cz+5.05*i;shrubs.push([shore(z)+3.5,z,1.68+.25*Math.cos(i),true]);
 }
 // Pale transverse joints in the brick walk between road and stair foot.
 span(cz-9,cz+9,z=>street(z,true),()=>end,.55,'#bf9681');
 for(const f of [.18,.5,.82]){
  const joint=z=>street(z,true)*(1-f)+end*f;
  span(cz-9,cz+9,z=>joint(z)-.3,z=>joint(z)+.3,.59,'#dfd1bb');
 }
 for(const sign of [-1,1]){
  for(let i=0;i<4;i++){
   const z=cz+sign*(15+i*7.1);
   trees.push([street(z,true)+5.2,z,3.9+.45*Math.cos(i)]);
  }
  for(let i=0;i<5;i++){
   const z=cz+sign*(43+i*6.2);
   trees.push([street(z)-5.6,z,3.4+.4*Math.sin(i)]);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.computeVertexNormals();
 const paving=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide}));
 paving.name='Meihu_stone_fingers_and_concentric_inlay';paving.receiveShadow=true;g.add(paving);
 plantBelt(g,'Meihu_lakeside_planting',[...shrubs,...trees],([x,z])=>x>shore(z)+.6);
 return g;
}
