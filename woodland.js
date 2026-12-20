import * as T from './vendor/three.module.js';
import {randomSource,inFootprint} from './landscape-mesh.js';
import {ROAD_PATHS} from './road-layout.js';
import {roadSections} from './road-model.js';
import {crownShape,leafMaterial} from './tree-geometry.js';

const {floor,hypot,sin,cos,min,max}=Math;
const deep=new T.Color('#385f45'),lit=new T.Color('#93a650');
let topMaterial;
function crownSurface(){
 // Outward facing leaf sprays over the double-sided primary crowns.
 if(!topMaterial){
  topMaterial=leafMaterial().clone();topMaterial.side=T.FrontSide;
  topMaterial.name='Forest_outer_foliage';
 }
 return topMaterial;
}
const sections=ROAD_PATHS.flatMap(road=>roadSections(road).map(({polygon})=>{
 const xs=polygon.map(p=>p[0]),zs=polygon.map(p=>p[1]);
 return {polygon,l:min(...xs),r:max(...xs),t:min(...zs),b:max(...zs)};
}));
export function nearRoad(x,z,d){
 return sections.some(s=>x>s.l-d&&x<s.r+d&&z>s.t-d&&z<s.b+d&&inFootprint(x,z,s.polygon,d));
}

// Continuous stands. Height, canopy overlap and tint depend on surrounding
// stems and on the local cover, not on a separate random colour per tree.
// The field is sampled in world space, never in screen or camera coordinates.
export function woodland(parent,name,trees,{seed,ground=()=>.18,excluded=()=>false,spacing=3.15}){
 if(!trees.length)return;
 const rand=randomSource(seed),bin=12,cells=new Map();
 const key=(a,b)=>a*4096+b;
 const bounds=[Infinity,Infinity,-Infinity,-Infinity];
 for(const t of trees){
  const k=key(floor(t.x/bin),floor(t.z/bin));
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push(t);
  bounds[0]=min(bounds[0],t.x);bounds[1]=min(bounds[1],t.z);
  bounds[2]=max(bounds[2],t.x);bounds[3]=max(bounds[3],t.z);
 }
 const cover=[],edge=[],points=[],colors=[],indices=[],grid=new Map();
 const matrix=new T.Object3D(),c=new T.Color();
 const [x0,z0,x1,z1]=bounds;
 for(let j=-3;z0+j*spacing<z1+10;j++)for(let i=-3;x0+i*spacing<x1+10;i++){
  const x=x0+(i+.62*(rand()-.5))*spacing,z=z0+(j+.62*(rand()-.5))*spacing;
  const a=floor(x/bin),b=floor(z/bin);
  let sum=0,top=0,closest=99,needle=0,count=0,reach=0;
  for(let u=a-1;u<=a+1;u++)for(let v=b-1;v<=b+1;v++){
   const list=cells.get(key(u,v));if(!list)continue;
   for(const t of list){
    const d=hypot(t.x-x,t.z-z),r=t.r,range=min(11.9,r*2.25+1.8);
    if(d>=range)continue;
    const w=(1-d/range)**2*(t.density??1);
    sum+=w;top+=w*t.top;needle+=w*(t.evergreen?1:0);count++;
    closest=min(closest,d/r);reach=max(reach,(t.density??1)*(1-d/range));
   }
  }
  if(!sum||closest>1.92||nearRoad(x,z,1.05)||excluded(x,z,1.05))continue;
  const thick=min(1,sum*1.09+.24*reach);
  const y=ground(x,z);
  const k=key(i,j),n=points.length/3;
  grid.set(k,n);points.push(x,y+.055,z);
  colors.push(.038,.079,.033,min(.77,thick*.77));
  const left=grid.get(key(i-1,j)),up=grid.get(key(i,j-1)),corner=grid.get(key(i-1,j-1));
  if(left!=null&&up!=null&&corner!=null){
   indices.push(corner,left,n,corner,n,up);
  }
  if((count<2&&closest>.88)||sum<.205||closest>1.65)continue;
  const wave=.5*sin(x*.105+sin(z*.17))+.32*cos(.134*z+.04*x)+.18*sin(.28*z-.25*x);
  const swell=sin(x*.17+.87*cos(z*.24))*cos(z*.19-x*.027);
  const radius=(1.54+1.36*thick+rand()*.96)*spacing/3.15;
  let r=radius;
  while(r>1.2&&(nearRoad(x,z,r*1.16)||excluded(x,z,r*1.16)))r-=.64;
  if(r<=1.2)continue;
  const f=needle/sum;
  // Adjacent branches meet at a shared ceiling, dipping at glade margins.
  const h=max(y+3.3,top/sum-1.65+wave*1.95+swell*1.46+1.83*(rand()-.5)-2.46*(1-thick));
  const tint=c.set('#4f7546').lerp(deep,f);
  tint.lerp(lit,max(0,.14+.29*wave+.14*swell+rand()*.29-.12*f));
  tint.multiplyScalar(.71+rand()*.43+.1*wave+.14*swell);
  cover.push([x,h,z,r,r*(.45+.21*rand()+.16*f),r*(.74+rand()*.26),rand()*6.283,tint.getHex()]);
  if((closest>1.1||thick<.56)&&rand()<.54){
   const q=min(r,1.1+rand()*1.45);
   edge.push([x,y+q*.56,z,q,q*.8,q*.91,rand()*6.283,tint.multiplyScalar(.78).getHex()]);
  }
 }
 function layer(data,suffix,variant){
  if(!data.length)return;
  const mesh=new T.InstancedMesh(crownShape(0,variant),data===cover?crownSurface():leafMaterial(),data.length);
  mesh.name=name+suffix;mesh.userData={kind:'woodland-foliage',estimated:true,stand:name,supportTrees:trees.length};
  mesh.receiveShadow=true;mesh.castShadow=true;
  data.forEach(([x,y,z,w,h,d,yaw,tint],i)=>{
   matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.y=yaw;matrix.updateMatrix();
   mesh.setMatrixAt(i,matrix.matrix);mesh.setColorAt(i,c.set(tint));
  });
  parent.add(mesh);
 }
 layer(cover,'_joined_canopy',7);layer(edge,'_woodland_margin',6);
 if(indices.length){
  // Fade the ragged ground contact out to the actual clearing. The edge
  // vertices would otherwise draw a hard polygon at the end of the shade.
  for(const [k,n] of grid){
   if([-4097,-4096,-4095,-1,1,4095,4096,4097].some(d=>!grid.has(k+d)))colors[n*4+3]=0;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,4));
  g.setIndex(indices);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  mesh.name=name+'_dappled_ground';mesh.userData={kind:'woodland-floor',estimated:true};
  parent.add(mesh);
 }
}
