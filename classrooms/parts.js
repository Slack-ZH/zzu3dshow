import * as THREE from '../vendor/three.module.js';

// Geometry primitives and specified furniture only. Room layouts are supplied
// independently by their own evidence-backed modules.
export function roomParts(root){
 const m={floor:new THREE.MeshStandardMaterial({color:'#cfcec3',roughness:.95}),riser:new THREE.MeshStandardMaterial({color:'#899084',roughness:.9}),wall:new THREE.MeshStandardMaterial({color:'#e2e2d5',roughness:.9}),wood:new THREE.MeshStandardMaterial({color:'#c49a61',roughness:.7}),chair:new THREE.MeshStandardMaterial({color:'#dde0d5',roughness:.8}),steel:new THREE.MeshStandardMaterial({color:'#889187',roughness:.62,metalness:.2}),dark:new THREE.MeshStandardMaterial({color:'#303c36',roughness:.7}),board:new THREE.MeshStandardMaterial({color:'#203b30',roughness:.95}),screen:new THREE.MeshStandardMaterial({color:'#2e6573',emissive:'#17343c',emissiveIntensity:.22,roughness:.5}),glass:new THREE.MeshStandardMaterial({color:'#bdcfcb',transparent:true,opacity:.16,roughness:.3}),curtain:new THREE.MeshStandardMaterial({color:'#416779',roughness:.9}),cut:new THREE.MeshStandardMaterial({color:'#a6b3a4',transparent:true,opacity:.25})};
 function mesh(geometry,name,x,y,z,material,role,data={}){const object=new THREE.Mesh(geometry,material);object.name=name;object.position.set(x,y,z);object.userData={role,...data};object.castShadow=true;object.receiveShadow=true;root.add(object);return object;}
 function box(name,x,bottom,z,width,height,depth,material,role,data={}){if([width,height,depth].some(v=>v<=0))throw new Error('Non-positive solid '+name);return mesh(new THREE.BoxGeometry(width,height,depth),name,x,bottom+height/2,z,material,role,data);}
 function cylinder(name,x,bottom,z,rx,rz,height,material,role,data={}){const g=new THREE.CylinderGeometry(rx,rx,height,16);g.scale(1,1,rz/rx);return mesh(g,name,x,bottom+height/2,z,material,role,data);}
 function fixedSeat02(name,front,supportY,z,data={}){
  const d={...data,supportY,connectionShapeEstimated:true},post=front+.24,cx=front+.75;
  box(name+'-base',post,supportY,z,.2,.035,.15,m.dark,'desk-foot',d);
  cylinder(name+'-post',post,supportY+.035,z,.04,.025,.685,m.steel,'desk-leg',d);
  box(name+'-arm',(post+.04+cx+.025)/2,supportY+.29,z,cx+.025-post-.04,.06,.05,m.steel,'chair-arm',d);
  cylinder(name+'-pivot',cx,supportY+.35,z,.025,.025,.065,m.steel,'chair-support',d);
  box(name+'-plate',cx,supportY+.415,z,.4,.02,.4,m.steel,'chair-support-plate',d);
  box(name+'-seat',cx,supportY+.435,z,.48,.045,.51,m.chair,'chair-seat',d);
  box(name+'-back',cx+.215,supportY+.48,z,.05,.355,.51,m.chair,'chair-back',d);
 }
 function table02(name,front,supportY,z0,z1,data={}){
  const d={...data,supportY};box(name+'-top',front+.28,supportY+.72,(z0+z1)/2,.4,.04,z1-z0,m.wood,'desk-top',d);
  box(name+'-apron',front+.10,supportY+.375,(z0+z1)/2,.035,.345,z1-z0,m.wood,'desk-apron',d);
 }
 function lectern(name,x,z,{width=1.8,height=.99,cabinetSide=1,supportY=0}={}){
  const d={supportY,placementEstimated:true},cabZ=z+cabinetSide*(width/2-.35),legZ=z-cabinetSide*(width/2-.3);
  box(name+'-base',x,supportY,cabZ,.65,.055,.65,m.dark,'lectern-base',d);
  box(name+'-cabinet',x,supportY+.055,cabZ,.65,height-.105,.65,m.steel,'lectern',d);
  box(name+'-foot',x,supportY,legZ,.68,.055,.12,m.steel,'lectern-leg',d);
  box(name+'-upright',x,supportY+.055,legZ,.1,height-.165,.12,m.steel,'lectern-leg',d);
  box(name+'-cross',x,supportY+height-.11,legZ,.68,.06,.12,m.steel,'lectern-leg',d);
  box(name+'-apron',x+.31,supportY+height-.45,z,.045,.4,width,m.wood,'lectern-apron',d);
  box(name+'-top',x,supportY+height-.05,z,.75,.05,width,m.wood,'lectern-top',d);
 }
 function wallScreen(name,x,bottom,z,width,height,role='led-panel'){
  box(name+'-frame',x,bottom-.045,z,.10,height+.09,width+.09,m.dark,role+'-frame',{mountingEstimated:true});
  return box(name+'-face',x+.063,bottom,z,.026,height,width,m.screen,role,{mountingEstimated:true,facing:'+X'});
 }
 function hangingScreen(name,x,bottom,z,inches,cutY){
  const h=inches*.0254/Math.hypot(16,9)*9,w=h*16/9;
  wallScreen(name,x,bottom,z,w,h,'suspended-screen');
  cylinder(name+'-hanger',x,bottom+h+.045,z,.022,.022,cutY-bottom-h-.045,m.steel,'screen-hanger',{mountingEstimated:true});
  box(name+'-cut',x,cutY,z,.35,.035,w+.2,m.cut,'installation-cut-plane',{notBuildingBeam:true});
 }
 return {m,mesh,box,cylinder,fixedSeat02,table02,lectern,wallScreen,hangingScreen};
}
