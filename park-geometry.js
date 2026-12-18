import * as T from './vendor/three.module.js';

// The source map is north-up. Keep all traced plans in its 1920 x 3859 frame.
// Render in the same normalized units as campus-model, including in the GLB.
export const X=u=>(u-960)*1000/1920, Z=v=>(v-1929.5)*2010/3859;
export const plan=pts=>pts.map(([u,v])=>[X(u),Z(v)]);
export const rect=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
export const group=(parent,name,district,extra={})=>{
 const g=new T.Group();g.name=name;g.userData={district,...extra};parent.add(g);return g;
};
const palette=new Map();
function rgb(c){
 if(!palette.has(c))palette.set(c,new T.Color(c).toArray());
 return palette.get(c);
}
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
material.name='Campus_exterior_colours';
export function batch(){
 const pos=[],colors=[],ix=[];
 function face(vertices,c){
  const start=pos.length/3,col=rgb(c);
  for(const p of vertices){pos.push(...p);colors.push(...col)}
  for(let i=2;i<vertices.length;i++)ix.push(start,start+i-1,start+i);
 }
 // Positive signed area in x,z winds downward in Three.js.
 function solid(points,y0,y1,c,top=c){
  const p=points.slice();
  if(T.ShapeUtils.area(p.map(([x,z])=>new T.Vector2(x,z)))<0)p.reverse();
  const at=(i,y)=>[p[i][0],y,p[i][1]];
  const tri=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const [i,j,k] of tri){
   face([at(k,y1),at(j,y1),at(i,y1)],top);
   if(y0<y1)face([at(i,y0),at(j,y0),at(k,y0)],c);
  }
  if(y0<y1)for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length;
   face([at(i,y0),at(i,y1),at(j,y1),at(j,y0)],c);
  }
 }
 function slab(pts,y,c){solid(plan(pts),y,y,c)}
 function plate(x,z,w,d,y,c){face([[x-w/2,y,z-d/2],[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2]],c)}
 function box(x,z,w,d,lo,hi,c,angle=0,top=c){
  const cs=Math.cos(angle),sn=Math.sin(angle);
  const p=rect(-w/2,-d/2,w/2,d/2).map(([a,b])=>[x+a*cs-b*sn,z+a*sn+b*cs]);
  const a=p.map(([x,z])=>[x,lo,z]),b=p.map(([x,z])=>[x,hi,z]);
  face(a,c);face([...b].reverse(),top);
  for(let i=0;i<4;i++){const j=(i+1)%4;face([a[i],b[i],b[j],a[j]],c)}
 }
 function beam([x,z],[u,v],width,lo,hi,c){
  box((x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),width,lo,hi,c,Math.atan2(v-z,u-x));
 }
 function line([x,z],[u,v],w,y,c){
  const len=Math.hypot(u-x,v-z);if(len<1e-6)return;
  const dx=(z-v)*w/(2*len),dz=(u-x)*w/(2*len);
  face([[x-dx,y,z-dz],[x+dx,y,z+dz],[u+dx,y,v+dz],[u-dx,y,v-dz]],c);
 }
 function arc(x,z,r,w,y,c,a=0,b=2*Math.PI,n=32){
  const pt=(i,d)=>[x+d*Math.cos(a+(b-a)*i/n),y,z+d*Math.sin(a+(b-a)*i/n)];
  for(let i=0;i<n;i++)face([pt(i,r-w/2),pt(i+1,r-w/2),pt(i+1,r+w/2),pt(i,r+w/2)],c);
 }
 function mesh(parent,name,data={},shadow=true){
  if(!pos.length)return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(ix);
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const m=new T.Mesh(geo,material);m.name=name;m.userData=data;m.castShadow=shadow;m.receiveShadow=true;parent.add(m);return m;
 }
 return {face,solid,slab,plate,box,beam,line,arc,mesh};
}

