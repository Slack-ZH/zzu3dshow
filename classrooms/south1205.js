import * as THREE from '../vendor/three.module.js';

const SOURCE='https://www7.zzu.edu.cn/geoscience/info/1185/3285.htm';
// Independently proportioned from the two 2026-07-03 South1205 photos.
// All room extents, row counts and elevations remain adjustable reference values.
export const SOUTH_1205_REFERENCE={
 xMin:-6.75,xMax:5.7,zMin:-7.8,zMax:6.9,frontWallX:-6.5,frontWallHeight:4.05,
 firstRowX:-2.2,rows:7,rowPitch:1,referenceRowRise:.16,seatPitch:.7,
 blocks:[{name:'wide-left',zMin:-2.1,zMax:5.6,seats:11},{name:'narrow-right',zMin:-6.3,zMax:-3.5,seats:4}],
 aisles:[[-7.6,-6.3],[-3.5,-2.1],[5.6,6.7]],
 deskDepth:.4,deskHeight:.76,deskThickness:.04,chairWidth:.51,chairDepth:.48,chairHeight:.835,
 ledWidth:3.6,ledHeight:2.025,ledBottom:1.05,visibleBoardWidth:3.9,visibleBoardHeight:2,displayGap:.09,
 lecternWidth:1.8,lecternDepth:.75,lecternHeight:.99,
 screenDiagonalInches:75,screenX:.4,screenZ:[4.7,-4.9],screenBottom:3.1,installationCutY:4.4
};
const matches=room=>room?.id==='south-1-205'&&room.buildingId==='south-1'&&room.floor===2&&room.number==='南1205';
export function getSouth1205Info(room){
 if(!matches(room))return null;
 return {title:'南1205 · 前区与可见座区参考模型',viewLabel:'前区与可见座区参考模型',reconstructionStatus:'左右座区与偏侧通道按实景；排数、踏步和尺寸待实测',sourceUrl:SOURCE,
  description:'依据2026年7月3日南1205两张校方实景独立重建前墙双屏、四面书写板、两块吊屏、偏侧通道与可见固定桌椅；未取得完整建筑平面。',
  notes:[
   '校方报道明确上午活动位于主校区南1205；仅使用该段之后的前两张课堂照片，未把下午座谈的第三张图归入本教室。二层依据用户确认的南核编号规则。',
   '照片可见左座区宽、右座区窄，通道位于观众视角右侧；模型保留这一关系，左右分块宽度和通道1400mm宽、偏移位置为比例估值。',
   '前墙左右各一块LED、中央四面深色书写板，左右两块吊屏、左窗蓝帘及右前木门来自本教室照片；未将照片可见数量当作全室清点结果。',
   '桌700×400×760mm、PP椅510×480×835mm、排距1000mm依据南1其余19间阶梯教室采购规格；固定独脚与旋转支撑臂按该规格表达。',
   '显示7排、左11位右4位只是部分座区的可调复原，不是实际排数或座位统计。采购支持阶梯类别，但照片未核定具体踏步级数；逐排160mm仅为参考高差。',
   '每块前LED按合同3600×2025mm；四面书写板的可见总范围暂取3900×2000mm，不把整套互联黑板采购外径直接当裸板宽度。',
   '照片可见两块吊屏，按75英寸16:9规格参考；安装坐标、高度和吊杆长度为估值，上端薄条仅为剖切安装基面，非真实建筑梁。',
   '讲桌前挡板、储物支撑柜和I形脚可在特写中核对；尺寸用1800×750mm、800–1180mm升降范围内的990mm。讲桌与前区平齐，安装位置和展示高度仍未实测。',
   '门窗及蓝帘只表达照片可见的前部构造，尺寸为比例估值；未建未见后墙、柱阵或天花。地板边缘是显示裁切边界，不是房间实测轮廓或整层定位。'
  ]};
}
export function buildSouth1205(room){
 const info=getSouth1205Info(room);if(!info)return null;
 const p=SOUTH_1205_REFERENCE,root=new THREE.Group();root.name='classroom-south-1205-partial';
 const screenHeight=p.screenDiagonalInches*.0254/Math.sqrt(16**2+9**2)*9,screenWidth=screenHeight*16/9;
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:2,units:'metres',kind:'independent-partial-photo-reference',sourceUrl:SOURCE,
  sourceImages:['assets/classrooms/research/south1205-geoscience-2026-0703-a.jpg','assets/classrooms/research/south1205-geoscience-2026-0703-b.jpg'],
  modelIsSurveyed:false,partialReconstruction:true,fullFloorPlacementKnown:false,completeRoomEnvelopeKnown:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',audienceFaces:'-X',windowSide:'+Z',rightFrontDoorSide:'-Z'},
  estimatedParameters:{displayCrop:[p.xMin,p.xMax,p.zMin,p.zMax],rows:p.rows,displaySeatsPerBlock:p.blocks.map(b=>b.seats),referenceRowRise:p.referenceRowRise,actualRiserCountPerRow:null,stairShapePhotoVerified:false,aisles:p.aisles,mainAisleCenter:-2.8,frontWallHeight:p.frontWallHeight,visibleBoardWidth:p.visibleBoardWidth,visibleBoardHeight:p.visibleBoardHeight,lecternDisplayHeight:p.lecternHeight,ledBottom:p.ledBottom,screenX:p.screenX,screenZ:p.screenZ,screenBottom:p.screenBottom,installationCutY:p.installationCutY,doorWindowDimensions:'photo-proportional, not measured'},
  procurementDimensions:{deskModule:[.7,.4,.76],chairEnvelope:[.51,.48,.835],rowPitch:1,ledPerPanel:[3.6,2.025],wholeInterconnectedBoardMinimum:[4,2],lectern:[1.8,.75],lecternHeightRange:[.8,1.18],suspendedScreenDiagonalInches:75},
  estimatedParametersStatus:'部分实景参考；显示排数、椅位、高差和建筑范围尚未逐项核实',
  omitted:['unseen rear wall','unseen columns','complete ceiling','verified full perimeter','actual riser counts','whole-floor location'],limitation:info.notes.join(' ')};
 const m={floor:new THREE.MeshStandardMaterial({color:'#bcbfb9',roughness:.95}),tier:new THREE.MeshStandardMaterial({color:'#bdc1b8',roughness:.95}),riser:new THREE.MeshStandardMaterial({color:'#89948c',roughness:.9}),
  wall:new THREE.MeshStandardMaterial({color:'#b29b77',roughness:.84}),wood:new THREE.MeshStandardMaterial({color:'#c9a06b',roughness:.7}),chair:new THREE.MeshStandardMaterial({color:'#dedfd4',roughness:.8}),
  steel:new THREE.MeshStandardMaterial({color:'#8b9791',metalness:.18,roughness:.6}),dark:new THREE.MeshStandardMaterial({color:'#37423d',roughness:.6}),board:new THREE.MeshStandardMaterial({color:'#23332e',roughness:.94}),
  screen:new THREE.MeshStandardMaterial({color:'#3f6579',emissive:'#1c2c3c',emissiveIntensity:.22,roughness:.5}),door:new THREE.MeshStandardMaterial({color:'#89613c',roughness:.75}),
  curtain:new THREE.MeshStandardMaterial({color:'#315766',roughness:.96}),glass:new THREE.MeshStandardMaterial({color:'#b4c9c0',transparent:true,opacity:.18,roughness:.25}),cut:new THREE.MeshStandardMaterial({color:'#9aaa9f',transparent:true,opacity:.25,roughness:.8})};
 function add(mesh,name,role,data={}){mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;}
 function box(name,x,bottom,z,w,h,d,material,role,data={}){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,bottom+h/2,z);return add(mesh,name,role,data);}
 function cylinder(name,x,bottom,z,rx,rz,h,material,role,data={}){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rx,rx,h,16),material);mesh.scale.z=rz/rx;mesh.position.set(x,bottom+h/2,z);return add(mesh,name,role,data);}
 const sm=[m.riser,m.riser,m.tier,m.tier,m.riser,m.riser];
 box('independent-reference-floor',(p.xMin+p.xMax)/2,-.18,(p.zMin+p.zMax)/2,p.xMax-p.xMin,.18,p.zMax-p.zMin,m.floor,'floor',{supportY:0,estimatedDisplayCrop:true});
 for(let row=0;row<p.rows;row++){
  const front=p.firstRowX+row*p.rowPitch,y=(row+1)*p.referenceRowRise,rd={rowIndex:row,supportY:y,referenceElevationOnly:true,actualRiserCountPerRow:null};
  for(let a=0;a<p.aisles.length;a++){const[z0,z1]=p.aisles[a];box(`reference-aisle-${a}-${row}`,front+.5,0,(z0+z1)/2,1,y,z1-z0,sm,'aisle-step',{...rd,aisle:a,actualStepShapeUnverified:true});}
  for(const block of p.blocks){
   const width=block.zMax-block.zMin,cz=(block.zMin+block.zMax)/2,bd={...rd,block:block.name};
   box(`seat-tier-${block.name}-${row}`,front+.5,0,cz,1,y,width,sm,'tier',bd);
   box(`desk-top-${block.name}-${row}`,front+.08+p.deskDepth/2,y+p.deskHeight-p.deskThickness,cz,p.deskDepth,p.deskThickness,width,m.wood,'desk-top',bd);
   box(`desk-apron-${block.name}-${row}`,front+.1,y+.375,cz,.035,p.deskHeight-p.deskThickness-.375,width,m.wood,'desk-apron',bd);
   for(let seat=0;seat<block.seats;seat++){
    const z=block.zMin+(seat+.5)*p.seatPitch,id=`${block.name}-${row}-${seat}`,px=front+.24,cx=front+.75,sd={...bd,seatIndex:seat,sharedFixedSupport:true,connectionShapeEstimated:true};
    box('fixed-base-'+id,px,y,z,.2,.035,.15,m.dark,'desk-foot',sd);
    cylinder('fixed-post-'+id,px,y+.035,z,.04,.025,p.deskHeight-p.deskThickness-.035,m.steel,'desk-leg',sd);
    const armStart=px+.04,armEnd=cx+.025;
    box('chair-arm-'+id,(armStart+armEnd)/2,y+.29,z,armEnd-armStart,.06,.05,m.steel,'chair-arm',sd);
    cylinder('chair-pivot-'+id,cx,y+.35,z,.025,.025,.065,m.steel,'chair-support',sd);
    box('chair-plate-'+id,cx,y+.415,z,.4,.02,.4,m.steel,'chair-support-plate',sd);
    box('chair-seat-'+id,cx,y+.435,z,.48,.045,.51,m.chair,'chair-seat',sd);
    box('chair-back-'+id,cx+.215,y+.48,z,.05,.355,.51,m.chair,'chair-back',sd);
   }
  }
 }
 const rear=p.firstRowX+p.rows*p.rowPitch;
 box('rear-crop-landing',(rear+p.xMax)/2,0,-.45,p.xMax-rear,p.rows*p.referenceRowRise,14.3,sm,'rear-walkway',{supportY:p.rows*p.referenceRowRise,estimatedDisplayCrop:true});
 // Asymmetric front crop, including only the right-front door seen in photo A.
 const doorZ=-6.9,doorWidth=1.2,doorHeight=2.35;
 for(const[z0,z1]of[[-7.6,doorZ-doorWidth/2],[doorZ+doorWidth/2,6.7]])box('front-wall-'+z0,p.frontWallX,0,(z0+z1)/2,.22,p.frontWallHeight,z1-z0,m.wall,'front-wall',{estimatedPhotoProportions:true});
 box('door-header',p.frontWallX,doorHeight,doorZ,.22,p.frontWallHeight-doorHeight,doorWidth,m.wall,'front-wall',{estimatedPhotoProportions:true});
 box('visible-right-front-door',p.frontWallX+.025,0,doorZ,.1,doorHeight,doorWidth-.035,m.door,'door',{photoVisible:true,dimensionsEstimated:true});
 const ledZ=p.visibleBoardWidth/2+p.displayGap+p.ledWidth/2;
 for(const side of[-1,1]){
  box('front-led-frame-'+side,p.frontWallX+.16,p.ledBottom-.055,side*ledZ,.12,p.ledHeight+.11,p.ledWidth+.11,m.dark,'led-frame',{estimatedMounting:true});
  box('front-led-'+side,p.frontWallX+.233,p.ledBottom,side*ledZ,.026,p.ledHeight,p.ledWidth,m.screen,'led-panel',{contractDimensions:[3.6,2.025],estimatedMounting:true});
 }
 box('four-board-frame',p.frontWallX+.16,p.ledBottom-.03,0,.12,p.visibleBoardHeight+.06,p.visibleBoardWidth+.06,m.dark,'writing-board-frame',{visibleAreaEstimated:true});
 for(let col=0;col<2;col++)for(let row=0;row<2;row++){
  const width=(p.visibleBoardWidth-.04)/2,height=(p.visibleBoardHeight-.04)/2,z=(col-.5)*(width+.04);
  box(`visible-writing-panel-${row}-${col}`,p.frontWallX+.233,p.ledBottom+row*(height+.04),z,.026,height,width,m.board,'writing-board',{photoVisiblePanel:true,visibleAreaEstimated:true,slidingMechanismOmitted:true});
 }
 const lx=-4.7,h=p.lecternHeight,ld={supportY:0,photoVisibleStructure:true,dimensionsFromProcurement:true,placementEstimated:true};
 box('lectern-base',lx,0,.55,.65,.055,.65,m.dark,'lectern-base',ld);
 box('lectern-cabinet',lx,.055,.55,.65,h-.105,.65,m.steel,'lectern',ld);
 box('lectern-i-foot',lx,0,-.6,.68,.055,.12,m.dark,'lectern-leg',ld);
 box('lectern-i-upright',lx,.055,-.6,.1,h-.165,.12,m.steel,'lectern-leg',ld);
 box('lectern-i-top',lx,h-.11,-.6,.68,.06,.12,m.dark,'lectern-leg',ld);
 box('lectern-front-apron',lx+.31,h-.45,-.3125,.045,.4,1.075,m.wood,'lectern-apron',ld);
 box('lectern-top',lx,h-.05,0,p.lecternDepth,.05,p.lecternWidth,m.wood,'lectern-top',ld);
 // Two visible high windows and blue curtain strips, only in the photographed front side.
 const wz=6.8;box('window-side-base',-3.9,0,wz,3.58,.9,.2,m.wall,'window-side-base',{estimated:true});
 for(const x of[-5.6,-3.9,-2.2])box('window-side-pier-'+x,x,.9,wz,.18,2.15,.2,m.wall,'window-side-pier',{estimated:true});
 box('window-side-head',-3.9,3.05,wz,3.58,.06,.2,m.wall,'window-side-head',{estimated:true});
 for(const x of[-4.75,-3.05]){
  box('window-sill-'+x,x,.9,wz,1.52,.05,.16,m.steel,'window-frame',{estimated:true});
  for(const dx of[-.73,0,.73])box(`window-frame-${x}-${dx}`,x+dx,.95,wz,.045,2.1,.16,m.steel,'window-frame',{estimated:true});
  box('window-glass-'+x,x,.95,wz,1.44,2.1,.018,m.glass,'window-glass',{estimated:true});
 }
 box('curtain-rail',-3.9,3.08,6.59,3.58,.025,.035,m.steel,'curtain-rail',{estimated:true});
 for(const x of[-5.6,-3.9,-2.2]){
  box('curtain-bracket-'+x,x,3.08,6.7,.035,.025,.22,m.steel,'curtain-bracket',{estimated:true});
  box('visible-blue-curtain-'+x,x,.15,6.59,.26,2.93,.06,m.curtain,'curtain',{photoVisible:true,dimensionsEstimated:true});
 }
 const top=p.screenBottom+screenHeight;
 box('screen-installation-cut',p.screenX,p.installationCutY,-.1,.35,.035,11.8,m.cut,'installation-cut-plane',{annotation:'剖切安装关系参考面，非真实建筑梁',estimated:true});
 for(let i=0;i<p.screenZ.length;i++){
  const z=p.screenZ[i];
  box('suspended-frame-'+i,p.screenX,p.screenBottom-.035,z,.11,screenHeight+.07,screenWidth+.07,m.dark,'suspended-screen-frame',{photoVisible:true,estimatedMounting:true});
  box('suspended-screen-'+i,p.screenX+.068,p.screenBottom,z,.026,screenHeight,screenWidth,m.screen,'suspended-screen',{nominalDiagonalInches:75,photoVisible:true,estimatedMounting:true});
  cylinder('screen-hanger-'+i,p.screenX,top+.035,z,.022,.022,p.installationCutY-top-.035,m.steel,'screen-hanger',{estimatedMounting:true});
 }
 root.userData.walkways={visibleOffsetAisle:{zMin:-3.5,zMax:-2.1},sides:[[-7.6,-6.3],[5.6,6.7]],referenceElevationOnly:true,actualStepShapeUnverified:true,front:{floorY:0,lecternFloorY:0}};
 root.updateMatrixWorld(true);
 return {root,info,target:[-.4,1.5,-.4],suggestedDistance:31,interiorView:{position:[5.25,2.9,.35],target:[-6.1,1.65,-.3],fov:70}};
}
