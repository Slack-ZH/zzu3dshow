import * as THREE from '../vendor/three.module.js';
import {roomParts} from './parts.js';

const SOURCE='https://www7.zzu.edu.cn/glxy/info/1041/5084.htm';
const photos=['assets/classrooms/research/south1103-glxy-2026-0905-g.jpeg','assets/classrooms/research/south1103-glxy-2026-0905-h.jpeg','assets/classrooms/research/south1103-xxgl-2026-0717-a.png','assets/classrooms/research/south1103-xxgl-2026-0717-b.png'];
export const SOUTH_1103_REFERENCE={rows:8,seatsPerBlock:7,rowPitch:1,referenceRise:.18,firstRowX:-2,frontX:-6,backCropX:7.5,halfWidth:7.1,blockOuter:5.7,aisleHalf:.8,ledWidth:3.6,ledHeight:2.025,boardWidth:3.9};
const matches=r=>r?.id==='south-1-103'&&r.buildingId==='south-1'&&r.floor===1&&r.number==='南1103';
export function getSouth1103Info(room){if(!matches(room))return null;return{
 title:'南1103 · 多视角实景参考',viewLabel:'前墙、阶梯与侧窗参考模型',reconstructionStatus:'实景核对前墙、阶梯立面、前门与侧窗；完整尺寸和通道位置待测',sourceUrl:SOURCE,
 description:'按2026年7月与9月同室多视角照片独立重建。两块前墙LED、中间四板书写面、吊屏、固定桌椅、前方双门、侧高窗及后部栏杆分别有照片依据；仍不是完整测绘。',
 notes:[
 '9月5日管理学院家长会明确南1103；7月两次信息管理学院讲座独立定位同室。前后照片交叉支持相对关系。',
 '前墙左右双LED采用合同3600×2025mm，中间深色四块书写面在7月特写中可见上下错位；只建可见面，不猜滑轨内部。吊屏只表达照片可见一台75英寸。',
 '桌面700×400×760mm、PP椅510×480×835mm、排距1000mm依据南1其他19间规格；底脚与旋转支撑臂为规格构件。',
 '座区阶梯立面由9月照片直接支持；显示8排、两组各7椅位、180mm逐排参考高差均未实测，不代表总排数/总座数或每排全部小踏步。',
 '前部桌组间可站人空隙和座区纵向台阶可见，但照片未证实走道处于房间几何中心或贯穿全室。图中1600mm连续留白仅为可调整通行参考。',
 '前墙右侧双木门、窗侧高窗蓝灰帘和后部黑栏杆按照片比例表达；门窗具体数量、尺寸、标高与整层位置仍待测量。侧墙和后区为可见范围裁切。',
 '前区讲桌与地面齐平、储物柜和I架由讲桌近景支持；设备安装高度、房间外框、完整后墙/顶棚未核定。'
 ]};}
export function buildSouth1103(room){const info=getSouth1103Info(room);if(!info)return null;
 const p=SOUTH_1103_REFERENCE,root=new THREE.Group();root.name='classroom-south-1103-reference';const {m,box,cylinder,fixedSeat02,table02,lectern,wallScreen,hangingScreen}=roomParts(root);
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',sourceUrl:SOURCE,sourceImages:photos,kind:'independent-multiview-photo-reference',modelIsSurveyed:false,partialReconstruction:true,completeRoomEnvelopeKnown:false,fullFloorPlacementKnown:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',rear:'+X',windowSide:'+Z',frontDoorSide:'-Z'},photoObserved:['two front LED panels','four dark writing panels','visible suspended display','tier faces','gap between front desk groups','front double door with transom','high side windows and curtains','rear railing'],
  procurementDimensions:{deskModule:[.7,.4,.76],chairEnvelope:[.51,.48,.835],rowPitch:1,led:[3.6,2.025]},estimatedParameters:{...p,actualRiserCountPerRow:null,fullAisleExtentKnown:false,windowCount:5,windowHeight:2.1,windowSill:2.65,doorOpening:[1.8,3.35],rearRailingPosition:6.65},omitted:['measured perimeter','complete rear wall','verified total seat count','full floor placement','complete ceiling'],limitation:info.notes.join(' ')};
 const surface=[m.riser,m.riser,m.floor,m.floor,m.riser,m.riser];
 box('display-floor-crop',.6,-.18,0,14,.18,14.6,m.floor,'floor',{estimatedDisplayCrop:true,supportY:0});
 const blocks=[[-p.blockOuter,-p.aisleHalf],[p.aisleHalf,p.blockOuter]],aisles=[[-p.halfWidth,-p.blockOuter],[-p.aisleHalf,p.aisleHalf],[p.blockOuter,p.halfWidth]];
 for(let row=0;row<p.rows;row++){const front=p.firstRowX+row,supportY=(row+1)*p.referenceRise,data={rowIndex:row,supportY,elevationEstimated:true};
  for(let b=0;b<blocks.length;b++){const[z0,z1]=blocks[b];box(`tier-${row}-${b}`,front+.5,0,(z0+z1)/2,1,supportY,z1-z0,surface,'tier',data);table02(`desk-${row}-${b}`,front,supportY,z0,z1,data);for(let seat=0;seat<7;seat++)fixedSeat02(`seat-${row}-${b}-${seat}`,front,supportY,z0+.35+seat*.7,{...data,seatIndex:seat,block:b});}
  for(let a=0;a<aisles.length;a++){const[z0,z1]=aisles[a];box(`reference-aisle-${row}-${a}`,front+.5,0,(z0+z1)/2,1,supportY,z1-z0,surface,'aisle-step',{...data,aisle:a,actualRiserCountPerRow:null,completeRouteNotSurveyed:true});}
 }
 const rear=p.firstRowX+p.rows,level=p.rows*p.referenceRise;
 box('rear-visible-crop',(rear+p.backCropX)/2,0,0,p.backCropX-rear,level,p.halfWidth*2,surface,'rear-walkway',{supportY:level,estimatedDisplayCrop:true});
 box('front-photo-wall',p.frontX,0,0,.22,3.95,p.halfWidth*2,m.wood,'front-wall',{estimatedProportions:true});
 for(const side of[-1,1])wallScreen('front-led-'+side,p.frontX+.18,1.08,side*3.83,p.ledWidth,p.ledHeight);
 box('four-board-frame',p.frontX+.18,1.05,0,.1,2.09,3.99,m.dark,'writing-board-frame');
 for(const z of[-.98,.98])for(const y of[1.08,2.105])box(`writing-panel-${z}-${y}`,p.frontX+.25,y,z,.025,.985,1.91,m.board,'writing-board',{visiblePanel:true,slidingMechanismOmitted:true});
 lectern('lectern',-4.65,0,{cabinetSide:1});hangingScreen('visible-centre-display',1.0,3.0,0,75,4.35);
 // Short -Z wall surrounds the photographed door; no wall runs through its opening.
 const dz=-p.halfWidth,doorX=-4.25,doorWidth=1.8,doorBottom=0,doorHeight=2.55;
 for(const[x0,x1]of[[p.frontX+.11,doorX-doorWidth/2],[doorX+doorWidth/2,-2.7]])box('door-wall-'+x0,(x0+x1)/2,0,dz,x1-x0,3.8,.18,m.wall,'cut-wall',{extentEstimated:true});
 box('door-header',doorX,3.35,dz,doorWidth,.45,.18,m.wall,'door-header');
 for(const side of[-1,1]){const x=doorX+side*.45;box('door-leaf-'+side,x,doorBottom,dz,.88,doorHeight,.06,m.wood,'door',{photoObserved:true,dimensionsEstimated:true});box('door-vision-'+side,x,.9,dz+.035,.11,1.15,.014,m.glass,'door-glass');box('door-handle-'+side,doorX+side*.08,1.0,dz+.052,.035,.25,.03,m.dark,'door-handle');}
 box('door-transom',doorX,2.59,dz,1.8,.76,.045,m.glass,'door-transom',{dimensionsEstimated:true});
 for(const x of[doorX-.92,doorX,doorX+.92])box('door-jamb-'+x,x,0,dz,.04,3.35,.10,m.dark,'door-frame');
 for(const y of[2.55,3.35])box('door-lintel-'+y,doorX,y,dz,1.88,.04,.1,m.dark,'door-frame');
 // +Z high window strip is cropped; its five modules are display extents, not a count survey.
 const wz=p.halfWidth;
 box('window-side-cut-wall',2.35,0,wz,10.3,1.0,.16,m.wall,'cut-wall',{cutHeightNotStoreyHeight:true});
 for(let i=0;i<5;i++){const x=-1.15+i*1.7;box('high-window-'+i,x,2.65,wz,1.22,2.1,.035,m.glass,'window-glass',{countAndDimensionsEstimated:true});
  for(const xx of[x-.63,x+.63])box(`window-jamb-${i}-${xx}`,xx,1,wz,.055,3.8,.08,m.wall,'window-frame');
  for(const y of[2.65,3.65,4.75])box(`window-rail-${i}-${y}`,x,y,wz,1.3,.055,.08,m.wall,'window-frame');
  box('window-curtain-'+i,x+.78,2.65,wz-.055,.22,2.1,.05,m.curtain,'curtain',{proportionEstimated:true});}
 // A photo shows a railing in the rear/window-side portion, not a complete rear barrier.
 for(let i=0;i<=5;i++)cylinder('rear-rail-post-'+i,6.65,level,2.0+i*.6,.025,.025,.9,m.dark,'rear-railing',{positionEstimated:true,supportY:level});
 box('rear-rail-top',6.65,level+.9,3.5,.05,.05,3.05,m.dark,'rear-railing',{positionEstimated:true});
 root.userData.walkways={aisles,referenceOnly:true,actualRiserCountPerRow:null};root.updateMatrixWorld(true);
 return{root,info,target:[.4,1.8,0],suggestedDistance:32,interiorView:{position:[9.9,3.0,0],target:[-5.8,1.9,0],fov:58}};
}
