import * as THREE from '../vendor/three.module.js';
import {addSouth3Furniture,SOUTH3_FURNITURE_SPEC} from './south3-furniture.js';

const SOURCE='https://www5.zzu.edu.cn/sie/info/1032/2330.htm';
const FURNITURE_SOURCE='https://zhecheng.zfcg.henan.gov.cn/cmsweb81e27e/nas/webfile2024/henan/rootfiles/2025/05/26/243e00fe437c4ad0893f1ca34dc7e262.pdf#page=84';
const SCREEN_SOURCE='https://sanmenxia.zfcg.henan.gov.cn/cmsweb81e27e/nas/webfile2024/henan/rootfiles/2025/07/04/1da352774f1c40a2b77b03f14a62c999.pdf#page=97';
export const SOUTH_3103_REFERENCE={frontWallX:-3.4,frontWallHeight:3.4,zHalf:3.7,
 xMin:-3.55,xMax:1.4,firstRowX:-.75,rows:2,blocks:[{zMin:-.45,seats:4}],
 deskHeight:.76,boardWidth:2.2,boardHeight:2.02,boardZ:1.75,boardBottom:.95,
 screenDiagonalInches:150,screenRatio:[16,10],screenZ:-1.1,screenBottom:.96};
const matches=room=>room?.id==='south-3w-103'&&room.buildingId==='south-3w'&&room.floor===1&&room.number==='南3103';
export function getSouth3103Info(room){
 if(!matches(room))return null;
 return {title:'南3103 · 可见前墙与局部桌椅',viewLabel:'前区局部参考模型',
  reconstructionStatus:'仅两张当前照片可见部分；全室布局未完成',sourceUrl:SOURCE,
  description:'依据2026年7月6日中文进修生结业典礼照片，表达木饰面前墙、左侧上下绿板、右侧投影幕与前部蓝色固定桌椅。',
  notes:[
   '校方报道含北2-103预科生、南3-103中文进修生两个会场；仅采用屏幕明确写中文进修生的第三、第四张照片，不混入北核图片。',
   '南3西归属由采购部署表与南3西家具组交叉；一层依据用户确认的南核编号规则。当前模型不是整间教室或整层平面。',
   '照片能确认左侧上下两块绿色板面、右侧黑边拉线投影幕、木饰面前墙、前部蓝PP三槽椅背和长桌。右幕使用投影幕构造，未改造成南1/南4的LED墙。',
   '南3西家具规格为580mm座位中心距、350mm桌深、950mm排距、18mm桌板；固定倾复式PP椅采用425×470mm椅面、811mm总高、218×248mm地脚。尺寸宽深轴与隐藏支撑轮廓尚待照片核定。',
   '只显示两排各四椅位的连续桌片段，表示照片可见前部的一段，不是每排座数、总排数或通道平面。760mm桌高、截取边缘、板面大小和安装坐标均为估值。',
   '幕面按该组采购下限150英寸16:10参考；幕的实际型号、对角尺寸和位置未现场测量。原文投影机的16:9成像要求与幕布16:10条款分开记录，不混用。',
   '组采购与可见地面支持平层前区，模型未增加座区阶梯。照片未见完整讲桌、投影机吊装点、门窗、后墙和全室天花，这些保持未建。',
   '蓝椅背三道横槽来自实景；椅背边缘弧度、槽大小、桌下前挡板和机械连接为规格约束下的参考表达，需近景补测。'
  ]};
}
export function buildSouth3103(room){
 const info=getSouth3103Info(room);if(!info)return null;
 const p=SOUTH_3103_REFERENCE,root=new THREE.Group();root.name='classroom-south-3103-front-fragment';
 const diagonal=p.screenDiagonalInches*.0254,sh=diagonal*10/Math.hypot(16,10),sw=sh*1.6;
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'independent-south3-visible-front-fragment',sourceUrl:SOURCE,
  sources:[{title:'2026南3-103中文进修生结业典礼',url:SOURCE},{title:'南3西固定联排家具规格',url:FURNITURE_SOURCE},{title:'南3投影幕规格',url:SCREEN_SOURCE}],
  sourceImages:['assets/classrooms/research/sie-completion-2026-0706-3.jpg','assets/classrooms/research/sie-completion-2026-0706-4.jpg'],
  partialReconstruction:true,modelIsSurveyed:false,completeRoomEnvelopeKnown:false,fullFloorPlacementKnown:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',audienceFaces:'-X',greenBoardSide:'+Z',projectionScreenSide:'-Z'},
  procurementDimensions:{...SOUTH3_FURNITURE_SPEC,projectionScreenMinimumDiagonalInches:150,projectionScreenAspectRatio:'16:10',projectorImagingRequirement:'16:9'},
  estimatedParameters:{displayCrop:[p.xMin,p.xMax,-p.zHalf,p.zHalf],displayRows:2,displaySeatsPerRow:4,
   actualRows:null,actualSeatsPerRow:null,actualAisleLayout:null,deskHeight:p.deskHeight,
   boardVisibleSize:[p.boardWidth,p.boardHeight],frontWallHeight:p.frontWallHeight,screenInstallationHeight:p.screenBottom,
   chairSeatDimensionAxisVerified:false,screenActualSizeVerified:false,woodSlatSpacing:.08},
  omitted:['lectern not visible in source','projector ceiling location','room perimeter','side windows and doors','rear wall','full seating zone','actual aisles','full ceiling','unseen stairs'],
  limitation:info.notes.join(' ')};
 const m={floor:new THREE.MeshStandardMaterial({color:'#aeb4b0',roughness:.95}),
  wall:new THREE.MeshStandardMaterial({color:'#b49d79',roughness:.86}),groove:new THREE.MeshStandardMaterial({color:'#736c59',roughness:.9}),
  steel:new THREE.MeshStandardMaterial({color:'#a8b1a6',metalness:.25,roughness:.55}),
  board:new THREE.MeshStandardMaterial({color:'#2a5c4e',roughness:.95}),dark:new THREE.MeshStandardMaterial({color:'#242c2b',roughness:.8}),
  white:new THREE.MeshStandardMaterial({color:'#e6e8db',roughness:.9}),screen:new THREE.MeshStandardMaterial({color:'#e2e4dc',roughness:.88}),
  panel:new THREE.MeshStandardMaterial({color:'#9caaa3',roughness:.8})};
 function add(mesh,name,role,data={}){mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;}
 function box(name,x,y,z,w,h,d,material,role,data={}){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y+h/2,z);return add(mesh,name,role,data);}
 box('photo-crop-floor',(p.xMin+p.xMax)/2,-.16,0,p.xMax-p.xMin,.16,p.zHalf*2,m.floor,'floor',{cropOnly:true,supportY:0});
 box('visible-wood-front-wall',p.frontWallX,0,0,.24,p.frontWallHeight,p.zHalf*2,m.wall,'front-wall',{dimensionsEstimated:true});
 // Repeated grooves are a material-scale approximation, not a surveyed count.
 for(let z=-3.64;z<3.66;z+=.08)box('wood-groove-'+z.toFixed(2),p.frontWallX+.122,0,z,.004,p.frontWallHeight,.006,m.groove,'front-wall-groove',{spacingEstimated:true});
 const frameX=p.frontWallX+.17,faceX=p.frontWallX+.233;
 box('left-writing-frame',frameX,p.boardBottom-.04,p.boardZ,.10,p.boardHeight+.08,p.boardWidth+.08,m.steel,'writing-board-frame',{visibleAreaEstimated:true});
 for(let i=0;i<2;i++){
  const height=(p.boardHeight-.04)/2;
  box('left-writing-panel-'+i,faceX,p.boardBottom+i*(height+.04),p.boardZ,.026,height,p.boardWidth,m.board,'writing-board',{panelIndex:i,visibleAreaEstimated:true});
 }
 box('right-projection-black-border',frameX,p.screenBottom-.055,p.screenZ,.10,sh+.11,sw+.14,m.dark,'projection-screen-border',{actualSizeVerified:false});
 box('right-projection-matte-surface',faceX,p.screenBottom,p.screenZ,.026,sh,sw,m.screen,'projection-screen',{minimumProcurementReference:true,actualSizeVerified:false});
 const top=p.screenBottom+sh+.055,dropTop=3.22;
 box('screen-upper-black-drop',frameX,top,p.screenZ,.10,dropTop-top,sw+.14,m.dark,'projection-screen-drop',{lengthEstimated:true});
 box('screen-roller-housing',frameX,dropTop,p.screenZ,.16,.09,sw+.22,m.white,'projection-screen-housing',{mountingEstimated:true});
 for(const side of[-1,1])box('screen-tension-cord-'+side,faceX,p.screenBottom-.055,p.screenZ+side*(sw/2+.052),.01,sh+.11,.008,m.dark,'screen-tension-cord',{shapeEstimated:true});
 // The two narrow front-wall lights are visible in the source; brackets join
 // them to the wall instead of leaving unsupported floating fixtures.
 for(const [z,width]of[[p.boardZ,1.8],[p.screenZ,2.45]]){
  for(const dz of[-width*.35,width*.35])box('board-light-bracket-'+z+'-'+dz,p.frontWallX+.225,3.25,z+dz,.21,.035,.035,m.steel,'board-light-bracket',{mountingEstimated:true});
  box('board-light-'+z,p.frontWallX+.35,3.22,z,.04,.10,width,m.white,'board-light',{mountingEstimated:true});
 }
 const clock=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,.05,32),m.white);clock.rotation.z=-Math.PI/2;clock.position.set(p.frontWallX+.145,2.84,3.27);add(clock,'visible-wall-clock','wall-clock',{dimensionsEstimated:true});
 box('right-wall-service-panel',p.frontWallX+.145,1.25,-3.32,.05,.58,.36,m.panel,'wall-service-panel',{dimensionsEstimated:true});
 box('left-wall-controller',p.frontWallX+.145,1.12,3.25,.05,.34,.18,m.white,'wall-controller',{dimensionsEstimated:true});
 addSouth3Furniture(root,{firstRowX:p.firstRowX,rows:p.rows,blocks:p.blocks,deskHeight:p.deskHeight});
 root.userData.walkways={type:'clear-floor-around-cropped-furniture',actualRoomAislesKnown:false};
 root.updateMatrixWorld(true);
 return {root,info,target:[-1.2,1.2,0],suggestedDistance:16,
  interiorView:{position:[5.5,1.72,0],target:[p.frontWallX,1.65,0],fov:64}};
}
