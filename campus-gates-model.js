import * as THREE from './vendor/three.module.js';

const W=(x,z,y=0)=>new THREE.Vector3(x,y,z);
const M=(c,rough=.86)=>new THREE.MeshStandardMaterial({color:c,roughness:rough});
function b(parent,name,x,y,z,w,h,d,color,role='gate'){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(color));m.position.set(x,y,z);m.name=name;m.castShadow=m.receiveShadow=true;m.userData={role,estimatedDimensions:true};parent.add(m);return m;
}
function floor(parent,name,points,y,color,role='apron'){
 const s=new THREE.Shape();points.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
 const m=new THREE.Mesh(new THREE.ShapeGeometry(s),M(color));m.rotation.x=-Math.PI/2;m.position.y=y;m.name=name;m.userData={role,estimatedDimensions:true};m.receiveShadow=true;parent.add(m);return m;
}
function gateRoot(name,x,z,evidence,landmarkId){
 const g=new THREE.Group();g.name=name;g.position.set(x,0,z);g.userData={...evidence,landmarkId,modelIsSurveyed:false};return g;
}

export const NORTH_GATE_EVIDENCE={
 source:'https://yuqing.hnr.cn/yxwjcsy/article/1/1959973399157944322',
 references:['models/gates-trees-houshan-review/references/broadcast-north-info.png','assets/campus-photo-gaps-2026-11-21/回传/gateframes25-06.jpg','models/gates-trees-houshan-review/references/north-welcome-2023.jpg'],
 observed:['两侧浅色柱梁','深色格栅灯柱','中央车辆通道'],
 estimated:['门体精确尺寸、背面和闸机数量']
};
export function buildNorthGate(){
 const g=gateRoot('North_gate_2025',18,-884,NORTH_GATE_EVIDENCE,'north-gate');
 floor(g,'North_gate_apron',[[-29,-17],[29,-17],[29,17],[-29,17]],.24,'#707875','road');
 floor(g,'North_gate_walk_left',[[-29,-17],[-22,-17],[-22,17],[-29,17]],.31,'#d3c8b1','walk');
 floor(g,'North_gate_walk_right',[[22,-17],[29,-17],[29,17],[22,17]],.31,'#d3c8b1','walk');
 // Two open pergolas flank the central lane. The lamp boxes bear on
 // the piers and all four sides of each beam frame meet at the corners.
 floor(g,'North_gate_carriageway',[[-7.7,-2.12],[7.7,-2.12],[7.7,17],[-7.7,17]],.582,'#777b76','road');
 const stone='#d8cfba',dark='#323f42',z0=8;
 for(const side of [-1,1]){
   const mid=side*15.5;
   for(const edge of [-1,1]){
     const x=mid+edge*5.4,z=z0+edge*3.3;
     b(g,'North_gate_lintel',mid,7.65,z,12.94,.8,.76,stone,'cap');
     b(g,'North_gate_side_cap',x,7.65,z0,.79,.81,8.61,stone,'cap');
     for(const dz of [-3.3,3.3]){
       b(g,'North_gate_pale_pier',x,4.53,z0+dz,1.25,8.68,1.27,stone,'pier');
       b(g,'North_gate_dark_lamp',x,9.63,z0+dz,1.05,1.55,1.06,dark,'lamp');
       for(const f of [-1,1])for(const dx of [-.206,.206]){
         b(g,'North_gate_lamp_glazing',x+dx,9.63,z0+dz+f*.535,.31,1.18,.034,'#9faeaa','glazing');
       }
       if(edge===-side)b(g,'North_gate_inset',x,4.62,z0+dz-.655,.84,4.14,.06,'#46565b','inset');
     }
   }
   for(let j=-4;j<=4;j++)b(g,'North_gate_lattice_'+side,mid+j*1.06,7.65,z0,.24,.35,6.55,stone,'lattice');
   b(g,'North_gate_pedestrian_walk',mid,.38,z0,14.55,.27,16.4,'#bdb8a9','walk');
   for(let j=0;j<5;j++)b(g,'North_gate_lane_dash',side*4,.601,15-j*3.87,.11,.028,2.2,'#ece6d8','road-marking');
 }
 return g;
}

export const NORTHWEST_GATE_EVIDENCE={
 source:'https://yuqing.hnr.cn/yxwjcsy/article/1/1959973399157944322',
 references:['assets/new-gates/broadcast-northwest-open.png','assets/new-gates/broadcast-northwest-info.png'],
 observed:['环岛','低砖墙','单层岗亭','步行带','秋实路接河园西路'],
 estimated:['精确红绿灯、闸机和道路尺寸']
};
export function buildNorthwestGate(){
 // The marked aerial is west-up. The driveway runs east from the ring
 // road into the junction with Heyuan West Road at the end of Qiushi.
 const g=gateRoot('Northwest_gate_2025',-380,-636,NORTHWEST_GATE_EVIDENCE,'northwest-gate');
 floor(g,'Northwest_Qiushi_join',[[17,-4.59],[29,-4.75],[29,4.25],[17,4.41]],.57,'#b6b9ad','road');
 const brick='#914f40',trim='#c5bca9',steel='#637377',white='#e5e6da';
 floor(g,'Northwest_gate_local_apron',[[-17,-11],[19,-11],[19,11],[-17,11]],.23,'#686b68','road');
 const island=new THREE.Mesh(new THREE.CylinderGeometry(2.12,2.25,.44,36),M('#607c40'));
 island.name='Northwest_roundabout_island';island.position.set(7.25,.47,0);island.userData={role:'roundabout',estimatedDimensions:true};g.add(island);
 const curb=new THREE.Mesh(new THREE.CylinderGeometry(2.38,2.45,.16,36),M('#bdb6a2'));
 curb.position.set(7.25,.32,0);curb.name='Northwest_island_kerb';g.add(curb);
 b(g,'Northwest_guard_booth',.35,2.26,8.05,4.85,4,4.81,brick,'guard-booth');
 b(g,'Northwest_booth_roof',.35,4.31,8.05,5.32,.26,5.25,trim,'roof');
 b(g,'Northwest_booth_window',.35,2.69,5.62,3.8,1.65,.08,'#385560','window');
 b(g,'Northwest_booth_side',-2.1,2.69,8.07,.08,1.65,3.41,'#385560','window');
 b(g,'Northwest_low_brick_wall',1.14,1.54,-8.29,1.4,2.62,4.63,brick,'low-wall');
 b(g,'Northwest_low_wall_cap',1.14,2.92,-8.29,1.68,.22,4.9,steel,'cap');
 for(const side of [-1,1]){
   b(g,'Northwest_walk_strip_'+side,-6.4,.31,side*8.18,20.6,.14,5.62,trim,'walk');
   b(g,'Northwest_road_edge',-7.1,.255,side*5.18,19.54,.028,.12,white,'road-marking');
   b(g,'Northwest_low_fence_base',-9.1,.67,side*10.74,14.8,.94,.46,brick,'low-wall');
   for(let j=0;j<=24;j++)b(g,'Northwest_fence_post',-16.3+j*.59,1.71,side*10.74,.075,1.19,.087,steel,'fence');
   b(g,'Northwest_fence_rail',-9.18,2.33,side*10.74,14.61,.12,.15,steel,'fence');
   for(let j=0;j<=9;j++)b(g,'Northwest_lane_post',-9.8+j,1,side*5.14,.078,1.43,.081,white,'fence');
   for(const y of [.52,1.63])b(g,'Northwest_lane_rail',-5.3,y,side*5.14,9.21,.1,.1,white,'fence');
   b(g,'Northwest_barrier',-.74,1.34,side*2.6,.16,.13,4.7,white,'barrier');
   b(g,'Northwest_barrier_hinge',-.74,.93,side*5.02,.37,1.34,.36,'#555b54','barrier');
   for(let i=0;i<4;i++)b(g,'Northwest_turnstile',-8.8,1,side*(6.25+i*1.16),1.62,1.21,.26,steel,'turnstile');
 }
 b(g,'Northwest_gate_lane_mark',-8.8,.25,0,15.45,.023,.13,'#e3c582','road-marking');
 return g;
}
