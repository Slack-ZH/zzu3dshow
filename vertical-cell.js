import * as THREE from './vendor/three.module.js';

// Scene coordinates: polygon vertices are [x,z]; a height plane is [a,b,c]
// with y = a*x + b*z + c. No geometry is built at module import time.
const EPS=1e-9;
export const planeAt=(plane,p)=>plane[0]*p[0]+plane[1]*p[1]+plane[2];
const signedArea=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2;
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0]);
function planeCheck(plane){if(!Array.isArray(plane)||plane.length!==3||!plane.every(Number.isFinite))throw new TypeError('Expected a finite [a,b,c] height plane');}
function cleanPolygon(p){
 if(!Array.isArray(p))throw new TypeError('Expected an array of [x,z] vertices');
 const out=[];
 for(const v of p){
  if(!Array.isArray(v)||v.length!==2||!v.every(Number.isFinite))throw new TypeError('Expected finite [x,z] polygon vertices');
  const last=out.at(-1);if(!last||Math.hypot(v[0]-last[0],v[1]-last[1])>EPS)out.push([v[0],v[1]]);
 }
 if(out.length>1&&Math.hypot(out[0][0]-out.at(-1)[0],out[0][1]-out.at(-1)[1])<=EPS)out.pop();
 return out;
}
function ccw(p){const q=cleanPolygon(p);return signedArea(q)<0?q.reverse():q;}
function usable(p){return p.length>=3&&Math.abs(signedArea(p))>EPS*EPS;}
function convex(p){return p.every((a,i)=>turn(a,p[(i+1)%p.length],p[(i+2)%p.length])>=-EPS);}
function triangles(p){return THREE.ShapeUtils.triangulateShape(p.map(v=>new THREE.Vector2(v[0],v[1])),[]);}

/** Half-plane boundary clipping, preserving vertex order. Use on convex
 * polygons, or on concave polygons whose retained portion stays connected.
 * splitCappedPrism handles arbitrary simple concave footprints by decomposing
 * them before clipping, so disconnected retained portions become separate cells.
 */
export function clipPolygon(polygon,plane,keepPositive=true){
 planeCheck(plane);const p=cleanPolygon(polygon);if(p.length<3)return [];
 const sign=keepPositive?1:-1,output=[];
 const distance=v=>{const d=sign*planeAt(plane,v);return Math.abs(d)<=EPS?0:d;};
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],da=distance(a),db=distance(b),insideA=da>=0,insideB=db>=0;
  if(insideA)output.push(a);
  if(insideA!==insideB){
   const t=Math.max(0,Math.min(1,da/(da-db)));output.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);
  }
 }
 const result=cleanPolygon(output);return usable(result)?result:[];
}

/** Closed, nonindexed mesh with outward normals, including nonhorizontal caps.
 * top may touch bottom at an edge or vertex; it must never cross below bottom.
 */
export function triangulateCell(polygon,bottom,top){
 planeCheck(bottom);planeCheck(top);const p=ccw(polygon),positions=[];
 const geometry=new THREE.BufferGeometry();
 function finish(){geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geometry.computeVertexNormals();return geometry;}
 if(!usable(p))return finish();
 const thickness=p.map(v=>planeAt(top,v)-planeAt(bottom,v));
 if(Math.min(...thickness)<-EPS*10)throw new RangeError('Cell top crosses below its bottom; clip the footprint first');
 if(Math.max(...thickness)<=EPS)return finish();
 const lower=p.map(v=>[v[0],planeAt(bottom,v),v[1]]),upper=p.map(v=>[v[0],Math.max(planeAt(bottom,v),planeAt(top,v)),v[1]]);
 function emit(a,b,c){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)<=EPS*EPS)return;
  positions.push(...a,...b,...c);
 }
 // Counterclockwise in x/z points down in the right-handed x/y/z system.
 for(const [a,b,c] of triangles(p)){emit(lower[a],lower[b],lower[c]);emit(upper[a],upper[c],upper[b]);}
 for(let i=0;i<p.length;i++){
  const j=(i+1)%p.length;
  emit(lower[i],upper[i],upper[j]);emit(lower[i],upper[j],lower[j]);
 }
 return finish();
}

/** Intersect a flat prism with y <= ceilingPlane. Returns nonoverlapping cells
 * whose positive height is bounded by affine bottom/top planes. Splitting at
 * ceiling=y1 preserves the exact common boundary between flat and cut portions.
 */
export function splitCappedPrism(polygon,y0,y1,ceilingPlane){
 planeCheck(ceilingPlane);
 if(!Number.isFinite(y0)||!Number.isFinite(y1))throw new TypeError('Prism levels must be finite');
 if(y1<y0-EPS)throw new RangeError('Prism top is below bottom');
 const p=ccw(polygon);if(!usable(p)||y1-y0<=EPS)return [];
 const elevations=p.map(v=>planeAt(ceilingPlane,v));
 if(Math.max(...elevations)<=y0+EPS)return [];
 if(Math.min(...elevations)>=y1-EPS)return [{polygon:p,bottom:[0,0,y0],top:[0,0,y1]}];
 const pieces=convex(p)?[p]:triangles(p).map(ids=>ids.map(i=>p[i]));
 const aboveBottom=[ceilingPlane[0],ceilingPlane[1],ceilingPlane[2]-y0];
 const aboveTop=[ceilingPlane[0],ceilingPlane[1],ceilingPlane[2]-y1],result=[];
 for(const piece of pieces){
  const retained=clipPolygon(piece,aboveBottom);if(!retained.length)continue;
  const flat=clipPolygon(retained,aboveTop),sloped=clipPolygon(retained,aboveTop,false);
  if(flat.length)result.push({polygon:flat,bottom:[0,0,y0],top:[0,0,y1]});
  if(sloped.length&&sloped.some(v=>planeAt(ceilingPlane,v)>y0+EPS))result.push({polygon:sloped,bottom:[0,0,y0],top:[...ceilingPlane]});
 }
 return result;
}
