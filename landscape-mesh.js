import * as T from './vendor/three.module.js';

// Small repeated landscape pieces share a draw call per architectural part.
// Vertex colours and all placements survive a binary glTF round trip.
export function parts(parent,name,data={}){
 const p=[],c=[],ix=[],paint=new Map();
 function point(x,y,z,tint){
  if(!paint.has(tint))paint.set(tint,new T.Color(tint).toArray());
  c.push(...paint.get(tint));p.push(x,y,z);return p.length/3-1;
 }
 function face(a,b,d,e,color){
  const k=point(...a,color);point(...b,color);point(...d,color);
  ix.push(k,k+1,k+2);
  if(e){point(...e,color);ix.push(k,k+2,k+3)}
 }
 function geometry(g,color){
  const a=g.attributes.position,base=p.length/3;
  for(let i=0;i<a.count;i++)point(a.getX(i),a.getY(i),a.getZ(i),color);
  if(g.index){for(const v of g.index.array)ix.push(base+v)}
  else for(let i=0;i<a.count;i++)ix.push(base+i);
  g.dispose();
 }
 function box(x,y,z,w,h,d,color,angle=0){
  const q=new T.BoxGeometry(w,h,d);if(angle)q.rotateY(angle);
  geometry(q.translate(x,y,z),color);
 }
 function strip(x1,z1,x2,z2,y,w,h,color){
  box((x1+x2)/2,y,(z1+z2)/2,Math.hypot(x2-x1,z2-z1),h,w,color,-Math.atan2(z2-z1,x2-x1));
 }
 function finish(){
  if(!p.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.91}));
  m.name=name;m.castShadow=m.receiveShadow=true;m.userData={estimatedDimensions:true,...data};parent.add(m);return m;
 }
 return {box,strip,geometry,face,finish};
}
export const clamp=x=>Math.max(0,Math.min(1,x));
export function smooth(t){t=clamp(t);return t*t*(3-2*t)}
export function randomSource(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
}
export function segmentDistance(x,z,[ax,az],[bx,bz]){
 const u=bx-ax,v=bz-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v||1));
 return Math.hypot(x-ax-t*u,z-az-t*v);
}
export function inFootprint(x,z,poly,margin=0){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const [a,b]=poly[i],[d,e]=poly[j];
  if(margin>0&&segmentDistance(x,z,poly[i],poly[j])<margin)return true;
  if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)inside=!inside;
 }
 return inside;
}
