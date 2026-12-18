import * as THREE from '../vendor/three.module.js';

// Shared South3-west procurement furniture only. Callers supply the photographed
// crop and row locations; no room, aisle, wall or platform is inferred here.
export const SOUTH3_FURNITURE_SPEC={seatPitch:.58,rowPitch:.95,deskDepth:.35,deskThickness:.018,
 chairSeatUnoriented:[.425,.470],chairHeight:.811,chairBaseUnoriented:[.218,.248],
 deskFoot:[.285,.1],deskColumn:[.1,.05],desktopHeightVerified:false,dimensionAxesVerified:false};

export function addSouth3Furniture(root,{firstRowX=0,rows=2,blocks=[{zMin:-1.16,seats:4}],rowPitch=.95,deskHeight=.76,
 chairColor='#386b88',woodColor='#caa571'}={}){
 const m={wood:new THREE.MeshStandardMaterial({color:woodColor,roughness:.73}),
  chair:new THREE.MeshStandardMaterial({color:chairColor,roughness:.72}),
  steel:new THREE.MeshStandardMaterial({color:'#9ba5a1',metalness:.22,roughness:.57}),
  dark:new THREE.MeshStandardMaterial({color:'#4b5552',roughness:.65})};
 const added=[];
 function add(mesh,name,role,data){mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);added.push(mesh);return mesh;}
 function box(name,x,y,z,w,h,d,material,role,data){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y+h/2,z);return add(mesh,name,role,data);
 }
 function roundedRect(path,x,y,w,h,r){
  path.moveTo(x+r,y);path.lineTo(x+w-r,y);path.quadraticCurveTo(x+w,y,x+w,y+r);
  path.lineTo(x+w,y+h-r);path.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  path.lineTo(x+r,y+h);path.quadraticCurveTo(x,y+h,x,y+h-r);
  path.lineTo(x,y+r);path.quadraticCurveTo(x,y,x+r,y);path.closePath();
 }
 for(let row=0;row<rows;row++)for(let blockIndex=0;blockIndex<blocks.length;blockIndex++){
  const block=blocks[blockIndex],front=firstRowX+row*rowPitch,width=block.seats*.58,z0=block.zMin,z1=z0+width,cz=(z0+z1)/2;
  const data={rowIndex:row,blockIndex,supportY:0,referenceCrop:true,desktopHeightEstimated:true,hiddenConnectionShapeEstimated:true};
  const id=`south3-${row}-${blockIndex}`;
  box(id+'-desktop',front+.175,deskHeight-.018,cz,.35,.018,width,m.wood,'desk-top',data);
  box(id+'-apron',front+.05,.30,cz,.018,deskHeight-.018-.30,width,m.wood,'desk-apron',data);
  box(id+'-rail',front+.175,deskHeight-.058,cz,.1,.04,width,m.steel,'desk-rail',data);
  for(const[z,label]of[[z0+.05,'left-L'],[cz,'middle-T'],[z1-.05,'right-L']]){
   box(id+'-foot-'+label,front+.175,0,z,.285,.035,.1,m.steel,'desk-foot',{...data,sectionType:label});
   box(id+'-upright-'+label,front+.175,.035,z,.1,deskHeight-.093,.05,m.steel,'desk-leg',{...data,sectionType:label});
  }
  for(let seat=0;seat<block.seats;seat++){
   const z=z0+(seat+.5)*.58,cx=front+.65,sid=id+'-seat-'+seat,sd={...data,seatIndex:seat,
    fixedTiltingChair:true,unorientedSeatDimensions:[.425,.470],unorientedBaseDimensions:[.218,.248],axesVerified:false};
   box(sid+'-base',cx,0,z,.218,.025,.248,m.steel,'chair-foot',sd);
   for(const dz of[-.085,.085])box(sid+'-U-'+dz,cx,.025,z+dz,.11,.28,.012,m.steel,'chair-support',sd);
   const hinge=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.22,16),m.dark);
   hinge.rotation.x=Math.PI/2;hinge.position.set(cx,.305,z);add(hinge,sid+'-tilt-pivot','chair-hinge',sd);
   box(sid+'-upper',cx,.33,z,.06,.075,.06,m.steel,'chair-upper-support',sd);
   box(sid+'-plate',cx,.405,z,.32,.02,.38,m.steel,'chair-support-plate',sd);
   box(sid+'-seat',cx,.425,z,.425,.025,.470,m.chair,'chair-seat',sd);
   const backShape=new THREE.Shape();roundedRect(backShape,-.235,0,.47,.361,.045);
   for(const y of[.08,.15,.22]){
    const hole=new THREE.Path();roundedRect(hole,-.14,y,.28,.025,.012);backShape.holes.push(hole);
   }
   const geom=new THREE.ExtrudeGeometry(backShape,{depth:.05,bevelEnabled:false,curveSegments:5,steps:1});
   geom.rotateY(Math.PI/2);
   const back=new THREE.Mesh(geom,m.chair);back.position.set(cx+.1625,.45,z);
   add(back,sid+'-three-slot-back','chair-back',{...sd,visibleSlotCount:3,slotDimensionsEstimated:true});
  }
 }
 return {meshes:added,materials:m};
}
