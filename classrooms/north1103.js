import * as THREE from '../vendor/three.module.js';

const PHYSICS='https://www5.zzu.edu.cn/student/info/1005/13111.htm';
const MANAGEMENT='https://www7.zzu.edu.cn/glxy/info/1034/5201.htm';
// Photo proportions only. No South-core furniture or project-level North-core
// procurement size is used as a measured single-room dimension.
export const NORTH_1103_REFERENCE={
 wallX:-5.8,wallHeight:4.2,zHalf:7.2,xMin:-5.96,xMax:2.5,
 boardWidth:5.6,boardHeight:2.15,boardBottom:.9,projectionWidth:3.25,projectionHeight:1.81,
 projectionZ:4.505,firstDeskX:-.9,referenceRows:2,displaySeatsPerRow:9,
 rowPitch:1.02,seatPitch:.57,deskDepth:.42,deskHeight:.74,deskThickness:.035,
 seatDepth:.43,seatWidth:.45,seatHeight:.445,chairHeight:.84,
 lecternX:-4.1,lecternZ:0,lecternWidth:1.25,lecternDepth:.75,lecternHeight:.93,
 suspendedX:-1.95,suspendedZ:4.8,suspendedCenterY:3.2,suspendedWidth:1.65,suspendedHeight:.94,
 screenTiltDegrees:12,installationCutY:4.15,
 rightWallEndX:-1,doorX:-4.86,doorWidth:.94,doorHeight:3,
 interiorWindowX:-2.7,interiorWindowWidth:1.5,interiorWindowBottom:1.57,interiorWindowHeight:.82
};
const matches=r=>r?.id==='north-1-103'&&r.buildingId==='north-1'&&r.floor===1&&r.number==='北1103';
export function getNorth1103Info(room){
 if(!matches(room))return null;
 return {title:'北1103 · 当前实景前区参考',viewLabel:'前区与桌椅片段',sourceUrl:PHYSICS,
  reconstructionStatus:'六面绿板、双投影与双吊屏已见；尺寸、地坪高差及全室排布待核',
  description:'依据2026年9月23日物理学院和10月15日管理学院开班照片，独立表达北1103前墙、讲台及有限木色桌椅片段。',
  notes:[
   '物理学院报道明确北核心1103唯一会场；管理学院开班首图明确北1-103。后一报道的其余培训照片未自动归入本室。北核1号楼1层依据用户确认的北核编号规则。',
   '前墙中央为三列上下两层共六块绿色板面，两侧各一幅投影；前部左右各一块吊屏。讲台在中央前区。深红色门及其旁边高窗沿右侧墙延伸，与前墙形成转角；左侧窗列可在照片中对应。',
   '木色长桌、木色椅背和深色钢架依据本室10月首图；不沿用南核蓝PP椅、旋转单柱或2025家具采购尺寸。桌高、排距、座距及支架隐藏部分均为照片比例估值。',
   '只显示两排各九椅位的一段连续桌椅，属于可调展示片段，不代表实际总排数、每排座数或通道位置。没有依据活动人数推算容量。',
   '照片中的地面被人遮挡，尚不能核定阶梯或地坪高差。当前水平基面只是局部物件的展示支承面，不是“本室为平层”的判断；未造阶梯和完整通道。',
   '所有板面、投影幕、吊屏、讲台和门窗尺寸及安装坐标均为比例估值。2026北核56套投影采购没有逐室分配，不将150英寸或特定型号套入北1103。',
   '两吊屏略向观众下倾；吊杆连接剖切安装基面，薄条不表示实际建筑梁。仅表达可见左侧两个窗段，未恢复完整天花、后墙、全部门窗或整层位置。',
   '讲台按可见浅色柜式外形作参考，柜体底部、面板和尺寸未实测。木椅钢架采用连续支撑的简化表达，折叠机构和隐蔽紧固件待近景核定。'
  ]};
}
export function buildNorth1103(room){
 const info=getNorth1103Info(room);if(!info)return null;
 const p=NORTH_1103_REFERENCE,root=new THREE.Group();root.name='classroom-north-1103-visible-front';
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'independent-north1-photo-reference',sourceUrl:PHYSICS,
  sourceImages:['assets/classrooms/research/north1103-wuli-2026-0923.png','assets/classrooms/research/north1103-management-2026-1015.jpeg'],
  sources:[{title:'2026-09-23北1103物理学院活动实景',url:PHYSICS},{title:'2026-10-15北1-103开班首图',url:MANAGEMENT}],
  partialReconstruction:true,modelIsSurveyed:false,completeRoomEnvelopeKnown:false,fullFloorPlacementKnown:false,displayCropIsBuildingPerimeter:false,
  floorGeometryVerified:false,levelBaseIsDisplaySupportOnly:true,procurementDimensions:{},singleRoomEquipmentAssignmentKnown:false,
  orientation:{front:'-X',audienceFaces:'-X',visibleWindows:'+Z',visibleFrontDoor:'-Z side wall near -X front',doorFacesIntoRoom:'+Z'},
  estimatedParameters:{...p,actualRows:null,actualSeatsPerRow:null,actualAisleLayout:null,actualFloorProfile:null,
   allDimensionsEstimated:true,seatFrameConstruction:'simplified grounded steel support; hidden geometry unverified'},
  omitted:['unverified stairs and floor elevations','complete seating and aisle layout','full ceiling','rear wall','whole-floor placement','folding mechanisms','hidden connections'],
  limitation:info.notes.join(' ')};
 const m={base:new THREE.MeshStandardMaterial({color:'#bbbeb5',roughness:.95}),wall:new THREE.MeshStandardMaterial({color:'#e4e0d1',roughness:.88}),
  wood:new THREE.MeshStandardMaterial({color:'#d0b485',roughness:.75}),steel:new THREE.MeshStandardMaterial({color:'#4c5552',roughness:.63,metalness:.13}),
  frame:new THREE.MeshStandardMaterial({color:'#a7afa0',roughness:.55,metalness:.15}),board:new THREE.MeshStandardMaterial({color:'#234b39',roughness:.96}),
  dark:new THREE.MeshStandardMaterial({color:'#252d29',roughness:.8}),projection:new THREE.MeshStandardMaterial({color:'#e0e4d6',roughness:.92}),
  display:new THREE.MeshStandardMaterial({color:'#406e92',roughness:.55,emissive:'#102435',emissiveIntensity:.15}),
  lectern:new THREE.MeshStandardMaterial({color:'#c7cbb4',roughness:.74}),door:new THREE.MeshStandardMaterial({color:'#713e3b',roughness:.82}),
  glass:new THREE.MeshStandardMaterial({color:'#aabdb8',transparent:true,opacity:.22,roughness:.25}),curtain:new THREE.MeshStandardMaterial({color:'#a89878',roughness:.98}),
  cut:new THREE.MeshStandardMaterial({color:'#9ca99e',transparent:true,opacity:.22,roughness:.9})};
 function add(mesh,name,role,data={},parent=root){mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function box(name,x,bottom,z,w,h,d,material,role,data={},parent=root){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,bottom+h/2,z);return add(mesh,name,role,data,parent);}
 function cylinder(name,x,bottom,z,r,h,material,role,data={}){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),material);mesh.position.set(x,bottom+h/2,z);return add(mesh,name,role,data);}
 box('unmeasured-level-display-support',(p.xMin+p.xMax)/2,-.16,0,p.xMax-p.xMin,.16,p.zHalf*2,m.base,'display-support-base',{notVerifiedFloor:true,supportY:0});
 box('front-wall',p.wallX,0,0,.24,p.wallHeight,p.zHalf*2,m.wall,'front-wall',{dimensionsEstimated:true});
 // The door and adjacent high window recede along the right side wall in the
 // original photo. The front board wall turns through 90 degrees before them.
 // Only this visible side section is retained; it is not the whole room shell.
 const rightZ=-p.zHalf+.12,sideStart=p.wallX+.12,
  doorMin=p.doorX-p.doorWidth/2,doorMax=p.doorX+p.doorWidth/2,
  windowMin=p.interiorWindowX-p.interiorWindowWidth/2,windowMax=p.interiorWindowX+p.interiorWindowWidth/2,
  sideData={photoVisible:true,partialWallSection:true,dimensionsEstimated:true},frameT=.055;
 const sideWall=(name,lo,hi,bottom,height)=>box(name,(lo+hi)/2,bottom,rightZ,hi-lo,height,.24,m.wall,'right-side-wall',sideData);
 for(const [lo,hi]of[[sideStart,doorMin],[doorMax,windowMin],[windowMax,p.rightWallEndX]])
  sideWall('right-wall-pier-'+lo,lo,hi,0,p.wallHeight);
 sideWall('side-door-header',doorMin,doorMax,p.doorHeight,p.wallHeight-p.doorHeight);
 sideWall('side-high-window-sill-wall',windowMin,windowMax,0,p.interiorWindowBottom);
 sideWall('side-high-window-header',windowMin,windowMax,p.interiorWindowBottom+p.interiorWindowHeight,p.wallHeight-p.interiorWindowBottom-p.interiorWindowHeight);
 for(const x of[doorMin+frameT/2,doorMax-frameT/2])
  box('red-door-jamb-'+x,x,0,rightZ,frameT,p.doorHeight,.16,m.door,'door-frame',sideData);
 const doorInnerWidth=p.doorWidth-2*frameT,doorLeafHeight=2.16,transomBottom=doorLeafHeight+frameT;
 box('red-door-frame-top',p.doorX,p.doorHeight-frameT,rightZ,doorInnerWidth,frameT,.16,m.door,'door-frame',sideData);
 box('red-door-transom-divider',p.doorX,doorLeafHeight,rightZ,doorInnerWidth,frameT,.16,m.door,'door-frame',sideData);
 box('visible-red-side-door',p.doorX,0,rightZ+.035,doorInnerWidth,doorLeafHeight,.055,m.door,'door',{...sideData,doorStateEstimated:true});
 const transomHeight=p.doorHeight-frameT-transomBottom;
 box('door-transom-mullion',p.doorX,transomBottom,rightZ,frameT,transomHeight,.12,m.door,'door-frame',sideData);
 for(const sign of[-1,1])box('door-transom-glass-'+sign,p.doorX+sign*(doorInnerWidth+frameT)/4,transomBottom,rightZ+.035,(doorInnerWidth-frameT)/2,transomHeight,.015,m.glass,'door-glass',sideData);
 const windowTop=p.interiorWindowBottom+p.interiorWindowHeight,windowInnerHeight=p.interiorWindowHeight-2*frameT,
  paneWidth=(p.interiorWindowWidth-4*frameT)/3;
 for(const bottom of[p.interiorWindowBottom,windowTop-frameT])
  box('interior-high-window-horizontal-'+bottom,p.interiorWindowX,bottom,rightZ,p.interiorWindowWidth,frameT,.12,m.frame,'interior-window-frame',sideData);
 for(let i=0;i<4;i++)box('interior-high-window-upright-'+i,windowMin+frameT/2+i*(paneWidth+frameT),p.interiorWindowBottom+frameT,rightZ,frameT,windowInnerHeight,.12,m.frame,'interior-window-frame',sideData);
 for(let i=0;i<3;i++)box('interior-high-window-glass-'+i,windowMin+frameT+paneWidth/2+i*(paneWidth+frameT),p.interiorWindowBottom+frameT,rightZ+.035,paneWidth,windowInnerHeight,.015,m.glass,'interior-window-glass',sideData);
 const frameX=p.wallX+.17,faceX=p.wallX+.233;
 box('six-green-board-frame',frameX,p.boardBottom-.04,0,.10,p.boardHeight+.08,p.boardWidth+.08,m.frame,'writing-board-frame',{dimensionsEstimated:true});
 const bw=(p.boardWidth-.08)/3,bh=(p.boardHeight-.035)/2;
 for(let col=0;col<3;col++)for(let row=0;row<2;row++){
  const z=(col-1)*(bw+.04),bottom=p.boardBottom+row*(bh+.035);
  box(`green-board-${col}-${row}`,faceX,bottom,z,.026,bh,bw,m.board,'writing-board',{col,row,photoVisible:true,dimensionsEstimated:true});
 }
 for(const side of[-1,1]){
  const z=side*p.projectionZ;
  box('projection-black-border-'+side,frameX,p.boardBottom-.045,z,.10,p.boardHeight+.09,p.projectionWidth+.09,m.dark,'projection-border',{dimensionsEstimated:true});
  box('projection-matte-face-'+side,faceX,p.boardBottom,z,.026,p.projectionHeight,p.projectionWidth,m.projection,'projection-screen',{photoVisible:true,dimensionsEstimated:true,nominalDiagonalInches:null});
  box('projection-roll-housing-'+side,frameX,p.boardBottom+p.boardHeight+.045,z,.14,.07,p.projectionWidth+.14,m.wall,'projection-housing',{mountingEstimated:true});
 }
 // Three local board lights are visible; short brackets connect them to the wall.
 for(const z of[-1.86,0,1.86]){
  for(const dz of[-.42,.42])box('board-light-bracket-'+z+'-'+dz,p.wallX+.225,3.27,z+dz,.21,.025,.035,m.frame,'board-light-bracket',{estimated:true});
  box('board-light-'+z,p.wallX+.35,3.24,z,.04,.08,1.35,m.frame,'board-light',{estimated:true});
 }
 // The cabinet-style lectern is centred in the physical room photograph.
 const lx=p.lecternX,lz=p.lecternZ,ld={placementEstimated:true,dimensionsEstimated:true,supportY:0};
 box('lectern-plinth',lx,0,lz,.66,.045,1.12,m.steel,'lectern-base',ld);
 box('lectern-main-cabinet',lx,.045,lz,.64,p.lecternHeight-.105,1.10,m.lectern,'lectern',ld);
 box('lectern-top',lx,p.lecternHeight-.06,lz,p.lecternDepth,.06,p.lecternWidth,m.lectern,'lectern-top',ld);
 box('lectern-front-lip',lx+.345,p.lecternHeight,lz,.06,.09,p.lecternWidth,m.lectern,'lectern-lip',ld);
 // A limited straight desk fragment. Its support plane and widths do not imply
 // the unseen room's elevation profile, actual row count or aisle layout.
 const tableWidth=p.displaySeatsPerRow*p.seatPitch,z0=-tableWidth/2;
 for(let row=0;row<p.referenceRows;row++){
  const front=p.firstDeskX+row*p.rowPitch,rd={rowIndex:row,supportY:0,dimensionsEstimated:true,notCompleteRow:true};
  box('wood-desktop-'+row,front+p.deskDepth/2,p.deskHeight-p.deskThickness,0,p.deskDepth,p.deskThickness,tableWidth,m.wood,'desk-top',rd);
  box('wood-front-apron-'+row,front+.045,.18,0,.025,p.deskHeight-p.deskThickness-.18,tableWidth,m.wood,'desk-apron',rd);
  box('desk-under-rail-'+row,front+.23,p.deskHeight-p.deskThickness-.045,0,.10,.045,tableWidth,m.steel,'desk-rail',rd);
  for(let stand=0;stand<=3;stand++){
   const z=z0+.08+(tableWidth-.16)*stand/3;
   box(`desk-foot-${row}-${stand}`,front+.23,0,z,.34,.035,.08,m.steel,'desk-foot',rd);
   box(`desk-upright-${row}-${stand}`,front+.23,.035,z,.07,p.deskHeight-p.deskThickness-.045-.035,.07,m.steel,'desk-leg',rd);
  }
  for(let seat=0;seat<p.displaySeatsPerRow;seat++){
   const z=z0+(seat+.5)*p.seatPitch,cx=front+.705,id=`${row}-${seat}`,sd={...rd,seatIndex:seat,frameShapeEstimated:true};
   // Photo-visible dark steel under wood seats is represented as a simple
   // paired support; no unverified folding or rotating mechanism is added.
   for(const dz of[-.16,.16]){
    box('chair-foot-'+id+'-'+dz,cx,0,z+dz,.40,.03,.055,m.steel,'chair-foot',sd);
    box('chair-upright-'+id+'-'+dz,cx,.03,z+dz,.055,p.seatHeight-.065,.045,m.steel,'chair-leg',sd);
   }
   box('chair-seat-rail-'+id,cx,p.seatHeight-.035,z,.12,.035,.40,m.steel,'chair-seat-rail',sd);
   box('wood-chair-seat-'+id,cx,p.seatHeight,z,p.seatDepth,.028,p.seatWidth,m.wood,'chair-seat',sd);
   const backHeight=p.chairHeight-p.seatHeight-.028;
   // Rounded solid wood backs match the visible material and broad outline;
   // curvature and fasteners remain deliberately unmeasured.
   const shape=new THREE.Shape(),w=p.seatWidth,h=backHeight,r=.035;
   shape.moveTo(-w/2+r,0);shape.lineTo(w/2-r,0);shape.quadraticCurveTo(w/2,0,w/2,r);
   shape.lineTo(w/2,h-r);shape.quadraticCurveTo(w/2,h,w/2-r,h);shape.lineTo(-w/2+r,h);
   shape.quadraticCurveTo(-w/2,h,-w/2,h-r);shape.lineTo(-w/2,r);shape.quadraticCurveTo(-w/2,0,-w/2+r,0);shape.closePath();
   const geom=new THREE.ExtrudeGeometry(shape,{depth:.028,bevelEnabled:false,curveSegments:4});geom.rotateY(Math.PI/2);
   const back=new THREE.Mesh(geom,m.wood);back.position.set(cx+p.seatDepth/2-.028,p.seatHeight+.028,z);
   add(back,'wood-chair-back-'+id,'chair-back',sd);
  }
 }
 for(const side of[-1,1]){
  const group=new THREE.Group();group.name='inclined-suspended-screen-'+side;
  group.position.set(p.suspendedX,p.suspendedCenterY,side*p.suspendedZ);group.rotation.z=-THREE.MathUtils.degToRad(p.screenTiltDegrees);root.add(group);
  box('suspended-screen-case-'+side,0,-p.suspendedHeight/2-.035,0,.10,p.suspendedHeight+.07,p.suspendedWidth+.07,m.steel,'suspended-screen-frame',{dimensionsEstimated:true},group);
  box('suspended-screen-face-'+side,.063,-p.suspendedHeight/2,0,.026,p.suspendedHeight,p.suspendedWidth,m.display,'suspended-screen',{photoVisible:true,dimensionsEstimated:true},group);
  group.updateMatrixWorld(true);
  const top=new THREE.Vector3(0,p.suspendedHeight/2+.035,0).applyMatrix4(group.matrixWorld);
  cylinder('suspended-screen-hanger-'+side,top.x,top.y,top.z,.02,p.installationCutY-top.y,m.steel,'screen-hanger',{mountingEstimated:true});
  box('screen-cut-installation-'+side,top.x,p.installationCutY,top.z,.30,.035,1.85,m.cut,'installation-cut-plane',{notActualBuildingBeam:true});
 }
 // Only the visible front left window section is represented, at a cut boundary.
 const wz=7.08,start=-5.65,end=-1.0,mid=(start+end)/2,base=.68,head=3.67;
 box('visible-window-wall-base',mid,0,wz,end-start,base,.24,m.wall,'window-wall-base',{partialWindowSection:true,estimated:true});
 for(const x of[start,(start+end)/2,end])box('window-wall-pier-'+x,x,base,wz,.14,head-base,.24,m.wall,'window-wall-pier',{estimated:true});
 box('window-wall-head',mid,head,wz,end-start+.14,.10,.24,m.wall,'window-wall-head',{estimated:true});
 for(const x of[(start+mid)/2,(mid+end)/2]){
  const width=(end-start)/2-.14;
  box('window-sill-'+x,x,base,wz,width,.04,.14,m.frame,'window-frame',{estimated:true});
  for(const dx of[-width/2+.025,0,width/2-.025])box('window-mullion-'+x+'-'+dx,x+dx,base+.04,wz,.05,head-base-.04,.14,m.frame,'window-frame',{estimated:true});
  box('window-glass-'+x,x,base+.04,wz,width-.08,head-base-.06,.015,m.glass,'window-glass',{estimated:true});
  for(const dx of[-width/2+.12,width/2-.12])box('beige-curtain-'+x+'-'+dx,x+dx,.35,wz-.13,.21,head-.35,.055,m.curtain,'curtain',{estimated:true});
 }
 box('window-curtain-rail',mid,head,6.95,end-start+.14,.025,.04,m.frame,'curtain-rail',{estimated:true});
 root.userData.walkways={type:'display-fragment-clearance-only',actualRoomAislesKnown:false};
 root.updateMatrixWorld(true);
 return {root,info,target:[-1.7,1.6,0],suggestedDistance:25,
  interiorView:{position:[9,2.4,0],target:[p.wallX,1.9,0],fov:70}};
}
