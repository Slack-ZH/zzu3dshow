import * as THREE from '../vendor/three.module.js';
import {roomParts} from './parts.js';

const SOURCE='https://www5.zzu.edu.cn/student/info/1005/13214.htm';
const photos=['assets/classrooms/research/south1101-student-2026-1108-a.jpg','assets/classrooms/research/south1101-student-2026-1108-b.jpg'];
export const SOUTH_1101_REFERENCE={rows:6,seatsPerVisibleRow:12,rowPitch:1,referenceRise:.16,firstRowX:-1.8,frontX:-5.4,rearCropX:5.4,displayHalfWidth:6.3,seatHalfWidth:4.2,ledWidth:3.6,ledHeight:2.025,boardWidth:2.05,boardHeight:2.025,auxiliaryWidth:1.65,auxiliaryHeight:.928125,lecternZ:2.95};
const matches=room=>room?.id==='south-1-101'&&room.buildingId==='south-1'&&room.floor===1&&room.number==='南1101';
export function getSouth1101Info(room){if(!matches(room))return null;return{
 title:'南1101 · 前墙与部分座区实景参考',viewLabel:'前墙和部分座区参考模型',sourceUrl:SOURCE,
 reconstructionStatus:'两张改造后单间实景核对前墙；完整座区、踏步、门窗和尺寸待采集',
 description:'根据2026年11月8日省医临床医学院在南1-101的学习经验分享会两幅实景，独立表达中央大屏、两侧上下书写板、边侧辅助屏和偏左讲桌。',
 notes:[
  '校方正文明确南1-101，照片屏幕活动名相符。前墙中央一块大屏、左右各上下两块深色板面，外侧两块辅助屏部分入镜。',
  '中央LED采用南1101所属采购类型的3600×2025mm参考规格；照片只支持安装相对位置，安装高度未测量。书写板尺寸与辅助屏外框均按可见比例估值，辅助屏未确认型号。',
  '讲桌按照片位于观看前墙的左侧，桌面和显示器支臂可见；柜体、底架使用南1其余19间采购构件参考，地面关系和内部支撑被人群遮挡，未实地确认。',
  '长木桌、浅色座椅有实景支持。桌面700×400×760mm、PP椅510×480×835mm、排距1000mm采用南1其余19间采购规格；不是实测本间座位数。',
  '本次只显示6个示意排、每排12个椅位。阶梯教室类型来自采购分组，照片未显示清楚踏步立面；160mm逐排高差和单级表达仅为可调整参考，真实高差、每排小级数、完整排数未知。',
  '照片未证实中央通道或完整左右边界，座区中央不臆造断开；左右通行带仅用于部分模型观看，不代表实测全程通道。',
  '未入镜的门窗、后墙、完整顶棚及吊屏暂不建。当前地板和前墙边界为展示裁切，不是实际教室轮廓。'
 ]};}
export function buildSouth1101(room){const info=getSouth1101Info(room);if(!info)return null;
 const p=SOUTH_1101_REFERENCE,root=new THREE.Group();root.name='classroom-south-1101-photo-reference';
 const{m,box,cylinder,fixedSeat02,table02,lectern,wallScreen}=roomParts(root);
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',sourceUrl:SOURCE,sourceImages:photos,
  kind:'independent-front-photo-reference',modelIsSurveyed:false,partialReconstruction:true,completeRoomEnvelopeKnown:false,fullFloorPlacementKnown:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',rear:'+X',photoLeft:'+Z'},
  photoObserved:['one central display','two dark writing panels on each side','two partially visible outer auxiliary displays','photo-left lectern','long wood desktops','light seat backs'],
  procurementDimensions:{deskModule:[.7,.4,.76],chairEnvelope:[.51,.48,.835],rowPitch:1,centralLED:[3.6,2.025],lecternTop:[1.8,.75]},
  estimatedParameters:{...p,actualRiserCountPerRow:null,stairShapePhotoVerified:false,fullAisleExtentKnown:false,auxiliaryScreenSizeSurveyed:false,boardSizeSurveyed:false,lecternGroundRelationSurveyed:false},
  omitted:['unseen hanging display','doors','windows','rear wall','complete ceiling','measured room perimeter','verified total seat count','full floor placement'],limitation:info.notes.join(' ')};
 const surface=[m.riser,m.riser,m.floor,m.floor,m.riser,m.riser];
 box('display-floor-crop',0,-.18,0,11.7,.18,13,m.floor,'floor',{estimatedDisplayCrop:true});
 const aisles=[[-p.displayHalfWidth,-p.seatHalfWidth],[p.seatHalfWidth,p.displayHalfWidth]];
 for(let row=0;row<p.rows;row++){
  const front=p.firstRowX+row*p.rowPitch,supportY=(row+1)*p.referenceRise,data={rowIndex:row,supportY,elevationEstimated:true,actualRiserCountPerRow:null};
  box('reference-tier-'+row,front+.5,0,0,1,supportY,p.seatHalfWidth*2,surface,'tier',data);
  table02('desk-'+row,front,supportY,-p.seatHalfWidth,p.seatHalfWidth,data);
  for(let seat=0;seat<p.seatsPerVisibleRow;seat++)fixedSeat02(`seat-${row}-${seat}`,front,supportY,-p.seatHalfWidth+.35+seat*.7,{...data,seatIndex:seat});
  for(let a=0;a<aisles.length;a++){const[z0,z1]=aisles[a];box(`reference-side-band-${row}-${a}`,front+.5,0,(z0+z1)/2,1,supportY,z1-z0,surface,'aisle-step',{...data,aisle:a,routeNotSurveyed:true});}
 }
 const rear=p.firstRowX+p.rows*p.rowPitch,level=p.rows*p.referenceRise;
 box('rear-display-crop',(rear+p.rearCropX)/2,0,0,p.rearCropX-rear,level,p.displayHalfWidth*2,surface,'rear-walkway',{estimatedDisplayCrop:true,supportY:level});
 box('front-visible-wall',p.frontX,0,0,.22,3.85,p.displayHalfWidth*2,m.wood,'front-wall',{estimatedDisplayCrop:true});
 wallScreen('central-led',p.frontX+.18,1.05,0,p.ledWidth,p.ledHeight);
 for(const side of[-1,1]){
  const z=side*2.95;
  box('writing-frame-'+side,p.frontX+.18,1.005,z,.10,2.115,2.14,m.dark,'writing-board-frame',{dimensionsEstimated:true});
  for(let panel=0;panel<2;panel++)box(`writing-panel-${side}-${panel}`,p.frontX+.243,1.05+panel*1.025,z,.026,1,2.05,m.board,'writing-board',{dimensionsEstimated:true,slidingMechanismOmitted:true});
  const aux=wallScreen('outer-auxiliary-'+side,p.frontX+.18,1.22,side*4.94,p.auxiliaryWidth,p.auxiliaryHeight,'auxiliary-screen');
  aux.userData={...aux.userData,dimensionsEstimated:true,partiallyVisibleInSource:true,modelNotIdentified:true};
  // Directly observed wall-mounted writing lights. Their scale is illustrative.
  box('board-light-'+side,p.frontX+.34,3.24,z,.12,.055,1.3,m.chair,'writing-light',{dimensionsEstimated:true});
  box('board-light-mount-'+side,p.frontX+.20,3.25,z,.22,.035,.06,m.steel,'light-support',{dimensionsEstimated:true});
 }
 lectern('photo-left-lectern',-4.10,p.lecternZ,{cabinetSide:1});
 box('lectern-monitor-base',-4.1,.99,p.lecternZ,.28,.025,.36,m.dark,'lectern-monitor-base',{positionEstimated:true});
 box('lectern-monitor-post',-4.1,1.015,p.lecternZ,.055,.25,.055,m.steel,'lectern-monitor-support',{positionEstimated:true});
 box('lectern-monitor',-4.1,1.265,p.lecternZ,.04,.32,.55,m.dark,'lectern-monitor',{positionEstimated:true,facing:'-X'});
 const clock=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.035,32),m.chair);clock.name='visible-wall-clock';clock.rotation.z=Math.PI/2;clock.position.set(p.frontX+.145,3.45,0);clock.userData={role:'wall-clock',dimensionsEstimated:true};root.add(clock);
 box('clock-hour',p.frontX+.166,3.45,0,.012,.085,.012,m.dark,'clock-hand');
 box('clock-minute',p.frontX+.166,3.445,.055,.012,.012,.11,m.dark,'clock-hand');
 root.userData.walkways={sides:aisles,referenceOnly:true,centralAisleConfirmed:false,actualRiserCountPerRow:null};
 root.updateMatrixWorld(true);
 return{root,info,target:[-.2,1.4,0],suggestedDistance:29,interiorView:{position:[7.8,2.6,0],target:[-5.35,1.9,0],fov:58}};
}
