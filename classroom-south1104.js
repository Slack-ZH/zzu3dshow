import * as THREE from './vendor/three.module.js';

const SOURCE='https://www7.zzu.edu.cn/hxx/info/1050/5933.htm';
const FURNITURE='https://zhecheng.zfcg.henan.gov.cn/cmsweb81e27e/nas/webfile2024/henan/rootfiles/2025/05/26/243e00fe437c4ad0893f1ca34dc7e262.pdf#page=70';
const CONTRACT='https://gongyi.zfcg.henan.gov.cn/cmsweb81e27e/henan/rootfiles/2025/08/06/99e440a63639451d850f35b4ba779b7f.pdf#page=9';

// An independently proportioned, open crop of the photographed front area.
// Row count, floor elevation and crop edges are not an architectural survey.
export const SOUTH_1104_REFERENCE={
 displayXMin:-5.75,displayXMax:5.3,displayHalfWidth:6.95,
 frontWallX:-5.5,frontWallHeight:3.55,firstRowX:-1.4,
 rows:6,displaySeatsPerRow:14,rowPitch:1.0,referenceRowRise:.16,seatPitch:.7,
 deskDepth:.4,deskHeight:.76,deskThickness:.04,
 chairWidth:.51,chairDepth:.48,chairHeight:.835,
 tableHalfWidth:4.9,sideAisleWidth:1.2,
 ledWidth:3.6,ledHeight:2.025,ledBottom:1.05,
 visibleWritingWidth:3.9,visibleWritingHeight:2.0,frontDisplayGap:.09,
 lecternWidth:1.8,lecternDepth:.75,lecternHeight:.99,
 suspendedScreenDiagonalInches:75,suspendedScreenBottom:2.75,suspendedScreenX:1.2,installationCutY:4.05
};
const matches=room=>room?.id==='south-1-1104'&&room.buildingId==='south-1'&&room.floor===1&&room.number==='南1104';
export function getSouth1104Info(room){
 if(!matches(room))return null;
 return {title:'南1104 · 前区与部分座区参考模型',viewLabel:'前区与部分座区参考模型',reconstructionStatus:'仅重建已见前区与部分座区；踏步形状、排数和位置待核',sourceUrl:SOURCE,
  description:'根据2026年南1104活动实景，重建左右双屏、中间深色书写区、中央吊屏与部分固定桌椅；范围和地坪高差含清楚标示的参考估值，尚未复原全室。',
  notes:[
   '2026年9月校方活动报道明确南1104；用户确认位于南核1号楼一层。前墙两块显示屏、中央深色表面和照片可见一块吊屏来自同室实景。',
   '南1其余19间阶梯教室的采购规格适用于104：排距1000mm、单人桌700×400×760mm、PP椅510×480×835mm；与105/106的1100mm排距和450mm桌深不同。',
   '照片未显示清楚座区踏步。阶梯类别依据采购清单；逐排160mm高差仅用于参考表达，不能据此确认每排一级或真实台阶形状。',
   '模型只显示6排、每排14个椅位的裁切座区；真实总排数、每排座数、走道及建筑外框均未核实。中央走道不作推定，两侧边带宽度是可调通行留白。',
   '桌椅采用独脚联体、旋转支撑臂及悬空椅座连接表达；连接臂形状和固定底板按规格作示意，没有把遮挡部件当成实测结果。',
   '每块前LED按合同3600×2025mm；中央深色可见区域按照片比例暂取3900×2000mm，不能把互联黑板整套≥4000×2000mm当成裸板可见尺寸。',
   '照片可见1块中央吊屏，按75英寸16:9可视面表达；数量来自实景，未对采购总量均分。屏幕安装点与高度为估值，上端薄条只表示剖切安装基面，非真实建筑梁。',
   '讲桌按1800×750mm、800–1180mm升降范围的990mm展示高度建成柜体加I架；照片遮挡的下部依据采购示意，前区与讲桌取同标高也尚待实测。',
   '未建未见门窗、后墙、柱阵和天花；地板边缘是显示裁切边界，不能作为房间真实长宽或整层位置。'
  ]};
}
export function buildSouth1104(room){
 const info=getSouth1104Info(room);if(!info)return null;
 const p=SOUTH_1104_REFERENCE,root=new THREE.Group();root.name='classroom-south-1104-partial';
 const screenDiagonal=p.suspendedScreenDiagonalInches*.0254,screenHeight=screenDiagonal/Math.sqrt(16**2+9**2)*9,screenWidth=screenHeight*16/9;
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'partial-photo-and-procurement-reference',sourceUrl:SOURCE,sourceUrls:[SOURCE,FURNITURE,CONTRACT],
  sourceImages:['assets/classrooms/research/south1104-hxx-2026-0905.jpeg'],modelIsSurveyed:false,fullFloorPlacementKnown:false,completeRoomEnvelopeKnown:false,partialReconstruction:true,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',audienceFaces:'-X',rear:'+X'},
  estimatedParameters:{displayXMin:p.displayXMin,displayXMax:p.displayXMax,displayHalfWidth:p.displayHalfWidth,rows:p.rows,displaySeatsPerRow:p.displaySeatsPerRow,firstRowX:p.firstRowX,referenceRowRise:p.referenceRowRise,actualRiserCountPerRow:null,stairShapePhotoVerified:false,sideAisleWidth:p.sideAisleWidth,centralAisleKnown:false,frontFloorHeight:0,frontPlatformHeightKnown:false,frontWallHeight:p.frontWallHeight,visibleWritingWidth:p.visibleWritingWidth,visibleWritingHeight:p.visibleWritingHeight,lecternDisplayHeight:p.lecternHeight,ledBottom:p.ledBottom,screenBottom:p.suspendedScreenBottom,screenX:p.suspendedScreenX,installationCutY:p.installationCutY},
  procurementDimensions:{deskModule:[.7,.4,.76],chairEnvelope:[.51,.48,.835],rowPitch:1,ledPerPanel:[3.6,2.025],interconnectedBoardWholeSystemMinimum:[4,2],lectern:[1.8,.75],lecternHeightRange:[.8,1.18],suspendedScreenDiagonalInches:75},
  estimatedParametersStatus:'部分可见座区和支撑规格参考；未实测总排数、逐排高差或完整教室范围；不得将显示椅位当作实际人数',
  omitted:['unseen doors and windows','rear wall','ceiling','unseen columns','verified stair geometry','whole-room perimeter','whole-floor location'],limitation:info.notes.join(' ')};
 const m={floor:new THREE.MeshStandardMaterial({color:'#c5c6be',roughness:.95}),tier:new THREE.MeshStandardMaterial({color:'#c2c4ba',roughness:.95}),riser:new THREE.MeshStandardMaterial({color:'#939a90',roughness:.9}),
  wall:new THREE.MeshStandardMaterial({color:'#918575',roughness:.85}),wood:new THREE.MeshStandardMaterial({color:'#bf955e',roughness:.75}),chair:new THREE.MeshStandardMaterial({color:'#e0e2d8',roughness:.78}),
  steel:new THREE.MeshStandardMaterial({color:'#8f9891',metalness:.2,roughness:.65}),dark:new THREE.MeshStandardMaterial({color:'#3e4642',roughness:.65}),board:new THREE.MeshStandardMaterial({color:'#21332f',roughness:.94}),
  screen:new THREE.MeshStandardMaterial({color:'#386a7a',emissive:'#19303b',emissiveIntensity:.2,roughness:.5}),cut:new THREE.MeshStandardMaterial({color:'#9caaa0',transparent:true,opacity:.25,roughness:.8})};
 function add(mesh,name,role,data={}){mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;}
 function box(name,x,bottom,z,width,height,depth,material,role,data={}){const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),material);mesh.position.set(x,bottom+height/2,z);return add(mesh,name,role,data);}
 function cylinder(name,x,bottom,z,rx,rz,height,material,role,data={}){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(rx,rx,height,16),material);mesh.scale.z=rz/rx;mesh.position.set(x,bottom+height/2,z);return add(mesh,name,role,data);}
 const stairMaterial=[m.riser,m.riser,m.tier,m.tier,m.riser,m.riser];
 box('partial-floor-crop',(p.displayXMin+p.displayXMax)/2,-.18,0,p.displayXMax-p.displayXMin,.18,p.displayHalfWidth*2,m.floor,'floor',{supportY:0,estimatedDisplayCrop:true});
 for(let row=0;row<p.rows;row++){
  const front=p.firstRowX+row*p.rowPitch,supportY=(row+1)*p.referenceRowRise,data={rowIndex:row,supportY,referenceElevationOnly:true,actualRiserCountPerRow:null};
  box('reference-seat-tier-'+row,front+p.rowPitch/2,0,0,p.rowPitch,supportY,p.tableHalfWidth*2,stairMaterial,'tier',data);
  for(const side of[-1,1])box(`reference-side-level-${side}-${row}`,front+p.rowPitch/2,0,side*(p.tableHalfWidth+p.sideAisleWidth/2),p.rowPitch,supportY,p.sideAisleWidth,stairMaterial,'aisle-step',{...data,aisle:side,actualStepShapeUnverified:true});
  box('desk-top-'+row,front+.08+p.deskDepth/2,supportY+p.deskHeight-p.deskThickness,0,p.deskDepth,p.deskThickness,p.tableHalfWidth*2,m.wood,'desk-top',data);
  box('desk-apron-'+row,front+.10,supportY+.375,0,.035,p.deskHeight-p.deskThickness-.375,p.tableHalfWidth*2,m.wood,'desk-apron',{...data,procurementBottomClearance:[.35,.4]});
  for(let seat=0;seat<p.displaySeatsPerRow;seat++){
   const z=(seat-(p.displaySeatsPerRow-1)/2)*p.seatPitch,name=`${row}-${seat}`,postX=front+.24,chairX=front+.75,details={...data,seatIndex:seat,sharedFixedSupport:true,connectionShapeEstimated:true};
   // One anchored support carries the desk and the chair through an arm.
   box('fixed-base-'+name,postX,supportY,z,.2,.035,.15,m.dark,'desk-foot',details);
   cylinder('fixed-post-'+name,postX,supportY+.035,z,.04,.025,p.deskHeight-p.deskThickness-.035,m.steel,'desk-leg',details);
   const armStart=postX+.04,armEnd=chairX+.025;
   box('chair-rotating-arm-'+name,(armStart+armEnd)/2,supportY+.29,z,armEnd-armStart,.06,.05,m.steel,'chair-arm',details);
   cylinder('chair-pivot-'+name,chairX,supportY+.35,z,.025,.025,.065,m.steel,'chair-support',details);
   box('chair-support-plate-'+name,chairX,supportY+.415,z,.4,.02,.4,m.steel,'chair-support-plate',details);
   box('chair-seat-'+name,chairX,supportY+.435,z,p.chairDepth,.045,p.chairWidth,m.chair,'chair-seat',details);
   box('chair-back-'+name,chairX+.215,supportY+.48,z,.05,p.chairHeight-.48,p.chairWidth,m.chair,'chair-back',details);
  }
 }
 const rearStart=p.firstRowX+p.rows*p.rowPitch;
 box('rear-crop-landing',(rearStart+p.displayXMax)/2,0,0,p.displayXMax-rearStart,p.rows*p.referenceRowRise,(p.tableHalfWidth+p.sideAisleWidth)*2,stairMaterial,'rear-walkway',{supportY:p.rows*p.referenceRowRise,estimatedDisplayCrop:true});
 // Only the photographed front-wall region is represented, without imagined doors.
 box('front-wall-reference',p.frontWallX,0,0,.22,p.frontWallHeight,p.displayHalfWidth*2,m.wall,'front-wall',{estimatedPhotoProportions:true});
 const visibleCentre=p.visibleWritingWidth/2+p.frontDisplayGap+p.ledWidth/2;
 for(const side of[-1,1]){
  box('front-led-frame-'+side,p.frontWallX+.16,p.ledBottom-.055,side*visibleCentre,.12,p.ledHeight+.11,p.ledWidth+.11,m.dark,'led-frame',{estimatedMounting:true});
  box('front-led-panel-'+side,p.frontWallX+.233,p.ledBottom,side*visibleCentre,.026,p.ledHeight,p.ledWidth,m.screen,'led-panel',{contractDimensions:[3.6,2.025],visiblePhotoCount:true,estimatedMounting:true,facing:'+X'});
 }
 box('writing-area-frame',p.frontWallX+.16,p.ledBottom-.03,0,.12,p.visibleWritingHeight+.06,p.visibleWritingWidth+.06,m.dark,'writing-board-frame',{visibleAreaEstimated:true,notWholeProcurementSystem:true});
 box('visible-dark-writing-area',p.frontWallX+.233,p.ledBottom,0,.026,p.visibleWritingHeight,p.visibleWritingWidth,m.board,'writing-board',{visibleAreaEstimated:true,notWholeProcurementSystem:true});
 // The concealed lectern frame is a specification example, not photo-measured.
 const lx=-3.7,h=p.lecternHeight,ld={supportY:0,concealedStructureFromProcurement:true,placementEstimated:true};
 box('lectern-cabinet-base',lx,0,.55,.65,.055,.65,m.dark,'lectern-base',ld);
 box('lectern-storage-cabinet',lx,.055,.55,.65,h-.105,.65,m.wood,'lectern',ld);
 box('lectern-i-foot',lx,0,-.6,.68,.055,.12,m.steel,'lectern-leg',ld);
 box('lectern-i-upright',lx,.055,-.6,.1,h-.165,.12,m.steel,'lectern-leg',ld);
 box('lectern-i-top',lx,h-.11,-.6,.68,.06,.12,m.steel,'lectern-leg',ld);
 box('lectern-front-apron',lx+.31,h-.45,-.3125,.045,.4,1.075,m.wood,'lectern-apron',ld);
 box('lectern-top',lx,h-.05,0,p.lecternDepth,.05,p.lecternWidth,m.wood,'lectern-top',ld);
 const sx=p.suspendedScreenX,top=p.suspendedScreenBottom+screenHeight;
 box('central-screen-frame',sx,p.suspendedScreenBottom-.035,0,.11,screenHeight+.07,screenWidth+.07,m.dark,'suspended-screen-frame',{photoVisibleCount:1,estimatedMounting:true});
 box('central-suspended-screen',sx+.068,p.suspendedScreenBottom,0,.026,screenHeight,screenWidth,m.screen,'suspended-screen',{nominalDiagonalInches:75,aspectRatio:[16,9],photoVisibleCount:1,estimatedMounting:true,facing:'+X'});
 cylinder('central-screen-hanger',sx,top+.035,0,.022,.022,p.installationCutY-top-.035,m.steel,'screen-hanger',{estimatedMounting:true});
 box('screen-installation-cut-plane',sx,p.installationCutY,0,.35,.035,screenWidth+.2,m.cut,'installation-cut-plane',{annotation:'仅示剖切安装基面；非真实建筑梁或天花',estimated:true});
 root.userData.walkways={sides:[[-p.tableHalfWidth-p.sideAisleWidth,-p.tableHalfWidth],[p.tableHalfWidth,p.tableHalfWidth+p.sideAisleWidth]],central:null,referenceElevationOnly:true,actualStepShapeUnverified:true,front:{floorY:0,lecternFloorY:0,measured:false}};
 root.updateMatrixWorld(true);
 return {root,info,target:[-.2,1.3,0],suggestedDistance:29,interiorView:{position:[10.2,2.0,0],target:[-5.2,1.65,0],fov:58}};
}
