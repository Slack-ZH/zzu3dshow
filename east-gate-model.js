import * as THREE from './vendor/three.module.js';

export const EAST_GATE_EVIDENCE={
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689392,
 image:'assets/vr720/east-gate-front.jpg',view:{yaw:135,pitch:-10,fov:100},
 map:'https://www.zzu.edu.cn/xydt.htm',captureDate:null,checked:'2026-11-16',
 identification:'Stone rectangular gate opposite library east entrance and Qiming Square, cross-checked against official campus map',
 observed:['large stone portal with clear central opening','dark outer vertical grilles','two stepped inner post-and-beam pairs','low side walls'],
 estimated:['scene dimensions','panel grid spacing','inner-frame depth and lantern details'],
 modelIsSurveyed:false
};
export const EAST_GATE_CENTER={x:.8955,z:.475};

export function buildEastGate(){
 const g=new THREE.Group();g.name='East_gate_VR_reference';
 g.position.set((EAST_GATE_CENTER.x-.5)*1000,0,(EAST_GATE_CENTER.z-.5)*2010);
 g.userData={...EAST_GATE_EVIDENCE,district:0,landmark:'east-gate'};
 const mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.85}));return mats.get(c)};
 // Local x points east (street); local z follows the north/south gate frontage.
 const box=(name,x0,x1,y0,y1,z0,z1,color,kind='exterior')=>{
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat(color));
  m.name=name;m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  m.userData={kind,estimatedDimensions:true};m.castShadow=true;m.receiveShadow=true;g.add(m);return m;
 };
 const stone='#cbbb9e',dark='#484b43',joints='#a0927e';
 box('Gate_paved_apron',-8,11,.56,.72,-37,37,'#d2c8b3','paving');
 for(const side of [-1,1]){
  const a=side<0?-28:18,b=side<0?-18:28;
  box(`Outer_pier_${side}`,-3,3,.72,16,a,b,stone,'pier');
  // Thin face strips indicate the observed stone grid, without fictitious rooms.
  for(let y=1.4;y<16;y+=1.25)box(`Pier_horizontal_joint_${side}_${y}`,3.015,3.035,y,y+.035,a,b,joints,'surface-joint');
  for(let z=a+1.25;z<b;z+=1.25)box(`Pier_vertical_joint_${side}_${z}`,3.04,3.06,.72,16,z,z+.035,joints,'surface-joint');
  const gr0=side<0?-27.8:25.2,gr1=gr0+2.6;
  box(`Outer_dark_grille_${side}`,3.06,3.18,9,21,gr0,gr1,dark,'grille');
  for(let y=9.3;y<21;y+=1.0)box(`Grille_bar_${side}_${y}`,3.18,3.23,y,y+.05,gr0,gr1,'#8f9485','grille-bar');
  // Two visible descending inner frames flank the open central vehicle passage.
  for(const [i,z,x,h] of [[0,side*13,-.3,12.2],[1,side*9,1.7,9.7]]){
   for(const offset of [-.75,.75]){
    const px=x+offset;
    box(`Inner_post_${side}_${i}_${offset}`,px-.45,px+.45,.72,h,z-.5,z+.5,stone,'inner-post');
    box(`Inner_cap_${side}_${i}_${offset}`,px-.44,px+.44,h,h+1.2,z-.43,z+.43,dark,'cap');
    box(`Inner_cap_inset_${side}_${i}_${offset}`,px+.44,px+.47,h+.15,h+1.03,z-.28,z+.28,'#b2b9a5','cap-face');
   }
   const outer=side*18,postEdge=z+side*.5,za=Math.min(postEdge,outer),zb=Math.max(postEdge,outer);
   box(`Inner_side_beam_${side}_${i}`,x-1.2,x+1.2,h-2.1,h-.9,za,zb,stone,'inner-beam');
  }
  const wall0=side<0?-40:28,wall1=side<0?-28:40;
  box(`Low_boundary_wall_${side}`,-2.4,-.7,.72,5.0,wall0,wall1,stone,'side-wall');
  for(let y=1.3;y<5;y+=1.0)box(`Boundary_joint_${side}_${y}`,-.68,-.65,y,y+.035,wall0,wall1,joints,'surface-joint');
 }
 box('Outer_gate_lintel',-3,3,16,21,-28,28,stone,'lintel');
 for(let y=16.3;y<21;y+=1.25)box(`Lintel_horizontal_joint_${y}`,3.015,3.035,y,y+.035,-28,28,joints,'surface-joint');
 for(let z=-26.75;z<28;z+=1.25)box(`Lintel_vertical_joint_${z}`,3.04,3.06,16,21,z,z+.035,joints,'surface-joint');
 // A recessed ceiling lattice beneath the large frame is visible in the photo.
 for(let z=-17.5;z<18;z+=1.6)box(`Portal_soffit_${z}`,-2.9,2.9,15.8,15.96,z,z+.10,dark,'soffit');
 g.updateMatrixWorld(true);return g;
}
