import * as T from './vendor/three.module.js';
import {randomSource} from './landscape-mesh.js';

const {sin,cos,sqrt,PI}=Math, V=T.Vector3;
const geometryCache=new Map();
let foliage;

// One seeded leaf spray shared by every tree. The transparent gaps are cut
// out in the depth pass too. No camera-facing billboards or remote assets.
function leafSpray(){
 const size=256,data=new Uint8Array(size*size*4),rand=randomSource(6293);
 for(let i=0;i<data.length;i+=4)data.set([195,205,180,0],i);
 function leaf(x,y,a,len,w,v){
  const dx=cos(a),dy=sin(a),r=Math.ceil(len+w);
  for(let j=Math.max(3,Math.floor(y-r));j<=Math.min(252,y+r);j++)
   for(let i=Math.max(3,Math.floor(x-r));i<=Math.min(252,x+r);i++){
    const u=((i-x)*dx+(j-y)*dy)/len,t=(-(i-x)*dy+(j-y)*dx)/w;
    if(Math.abs(u)>1||Math.abs(t)>1-u*u)continue;
    const b=Math.min(255,Math.round(v*(t<0?.88:1)+8*u)),k=(j*size+i)*4;
    data[k]=b;data[k+1]=Math.min(255,b+6);data[k+2]=Math.round(b*.87);data[k+3]=255;
   }
 }
 // Short connected twigs, each with several leaf rosettes.
 for(let i=0;i<25;i++){
  const a=i*2.4,reach=51+rand()*54,x=128+cos(a)*reach,y=128+sin(a)*reach;
  leaf((128+x)/2,(128+y)/2,a,reach*.53,1.8,110);
  for(let k=0;k<7;k++){
   const t=.24+rand()*.77,angle=a+(rand()-.5)*2.7;
   const cx=128+(x-128)*t+cos(angle)*9,cy=128+(y-128)*t+sin(angle)*9;
   const value=144+rand()*65+24*t;
   for(let j=0;j<6;j++){
    const b=angle+j*2.4+rand()*.52,d=4+rand()*12;
    leaf(cx+cos(b)*d,cy+sin(b)*d,b,4+rand()*5,1.8+rand()*2.4,value+rand()*34);
   }
  }
 }
 const map=new T.DataTexture(data,size,size);
 map.name='Canopy_leaf_spray';map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.needsUpdate=true;return map;
}
export function leafMaterial(){
 return foliage??=new T.MeshStandardMaterial({map:leafSpray(),alphaTest:.225,
  vertexColors:true,roughness:1,side:T.DoubleSide});
}

// Convex tufts overlap along uneven whorls. Normals follow both the tuft and
// the greater crown, so the leaf colour reads as a volume at street level.
export function crownShape(detail=1,variant=0){
 const key='crown'+detail+'-'+variant;
 if(geometryCache.has(key))return geometryCache.get(key);
 const rand=randomSource(311+variant*543+detail*7),pos=[],norm=[],uv=[],rgb=[],ix=[];
 function tuft(center,n,r,w,tone){
  const a=rand()*2*PI;
  const u=new V(cos(a),sin(a),.3).cross(n).normalize(),v=n.clone().cross(u);
  const start=pos.length/3;
  for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1],[0,0]]){
   const p=center.clone().addScaledVector(u,s*r).addScaledVector(v,t*w);
   if(s===0)p.addScaledVector(n,r*.33);
   const len=Math.hypot(p.x,p.z);
   if(len>1.13){p.x*=1.13/len;p.z*=1.13/len}
   const N=p.clone().normalize().addScaledVector(n,.48).addScaledVector(u,s*.42).addScaledVector(v,t*.42);
   N.y+=.28;N.normalize();
   const light=tone*(.88+.29*p.y)*(s===0?1.06:.89);
   pos.push(...p.toArray());norm.push(...N.toArray());uv.push(.5+s*.5,.5+t*.5);
   rgb.push(light*(.95+.08*p.y),light,light*.93);
  }
  for(let i=0;i<4;i++)ix.push(start+i,start+(i+1)%4,start+4);
 }
 const count=[15,49,76][detail];
 for(let i=0;i<count;i++){
  const y=1-2*(i+.5)/count,a=i*2.39996+rand()*.45,b=sqrt(1-y*y);
  const n=new V(b*cos(a),y,b*sin(a)),radius=(.38+rand()*.34)*(1+.16*sin(a*3+2*y));
  const center=n.clone().multiplyScalar(radius);
  center.x+=y*.14;center.y+=.115*sin(a*4);
  const r=(detail===0?.51:.32)+rand()*.21;
  n.x+=1.5*(rand()-.5);n.z+=1.5*(rand()-.5);n.y+=1.5*(rand()-.5);n.normalize();
  tuft(center,n,r,r*(.74+rand()*.42),.92+rand()*.44);
 }
 // Crossing inner sprays keep the core dense while preserving open edges.
 for(let i=0;i<(detail?8:4);i++){
  const a=i*2.4,n=new V(cos(a),rand()*2-1,sin(a)).normalize();
  tuft(n.clone().multiplyScalar(.26),n,.73,.71,.73+rand()*.22);
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size] of [['position',pos,3],['normal',norm,3],['uv',uv,2],['color',rgb,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.setIndex(ix);geometryCache.set(key,g);return g;
}

// Vertical unit span [-.5,.5], horizontal scale in crown radii. Each fork
// tapers from its parent. Keeping bases centred preserves surveyed clearances.
export function treeFrame(variant=0){
 const key='frame'+variant;
 if(geometryCache.has(key))return geometryCache.get(key);
 const rand=randomSource(1043+variant*81),p=[],rgb=[],ix=[];
 function limb(points,sides){
  const start=p.length/3;
  for(let j=0;j<points.length;j++){
   const [x,y,z,r]=points[j];
   for(let k=0;k<sides;k++){
    const a=k*2*PI/sides,q=r*(1+.09*sin(k*13.8)),tone=.63+.34*Math.abs(sin(k*47.3+j*.38));
    p.push(x+q*cos(a),y,z+q*sin(a));rgb.push(tone,tone*.97,tone*.91);
    if(!j)continue;
    const l=start+sides*(j-1),i=l+k,h=l+(k+1)%sides;
    ix.push(i,i+sides,h,h,i+sides,h+sides);
   }
  }
 }
 limb([[0,-.5,0,.104],[0,-.4,0,.073],[.014,-.06,-.009,.061],
  [-.018,.13,.01,.052],[.026,.27,.023,.038],[.032,.5,-.048,.015]],9);
 for(let j=0;j<6;j++){
  const a=j*2.4+rand()*.73,x=cos(a),z=sin(a),h=(variant===1?.033:-.073)+j*.043,reach=.4+rand()*.18;
  const fork=[x*.22,h+.14+rand()*.05,z*.22,.021];
  limb([[0,h,0,.035],[x*.098,h+.102,z*.098,.029],fork,[x*reach,h+.44+rand()*.07,z*reach,.007]],6);
  limb([fork,[x*.31-z*.13,h+.23,z*.31+x*.13,.013],[x*.36-z*.27,h+.43+rand()*.06,z*.36+x*.27,.004]],4);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 g.setIndex(ix);g.computeVertexNormals();geometryCache.set(key,g);return g;
}
