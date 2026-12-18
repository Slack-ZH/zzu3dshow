import * as T from './vendor/three.module.js';

// Canopy belts are visible in the May 2025 imagery. Individual crowns,
// heights and trunk spacing are illustrative. Batch by site for the GLB.
export function plantBelt(parent,name,trees){
 const positions=[],colors=[];
 const leaves=new T.IcosahedronGeometry(1,0);
 const trunk=new T.CylinderGeometry(.14,.2,1,5).toNonIndexed();
 function add(geometry,center,scale,color){
  const p=geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   positions.push(center[0]+p.getX(i)*scale[0],center[1]+p.getY(i)*scale[1],center[2]+p.getZ(i)*scale[2]);
   colors.push(...color);
  }
 }
 const bark=new T.Color('#77674e').toArray(),tones=['#657f4f','#799557','#648356','#58754a','#819657'].map(c=>new T.Color(c).toArray());
 for(const [i,[x,z,r,low=false]] of trees.entries()){
  const y=low?r*.65+.52:r*1.36+1.2;
  if(!low)add(trunk,[x,(y-1)/2,z],[1,y+1,1],bark);
  const color=tones[(i*7+Math.floor(Math.abs(z)))%tones.length];
  add(leaves,[x,y,z],[r,low?r*.70:r*1.06,r*.91],color);
  if(!low)add(leaves,[x+.34*r,y+.4*r,z-.21*r],[r*.79,r*.91,r*.79],color);
 }
 leaves.dispose();trunk.dispose();
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.97}));
 m.castShadow=m.receiveShadow=true;m.name=name;m.userData={kind:'vegetation',estimated:true};parent.add(m);
}
