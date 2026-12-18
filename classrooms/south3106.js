import * as THREE from '../vendor/three.module.js';
import {addSouth3Furniture,SOUTH3_FURNITURE_SPEC} from './south3-furniture.js';

const SOURCE='https://www5.zzu.edu.cn/clgc/info/1019/4360.htm';
const PHOTO='assets/classrooms/research/south3106-clgc-2026-0326.png';
export const SOUTH_3106_REFERENCE={frontX:-4.2,cropBackX:3.1,halfWidth:4.65,wallHeight:3.35,
 firstRowX:-.65,rows:3,displaySeatsPerRow:10,deskHeight:.76,screenDiagonalInches:150,screenRatio:[16,10],
 screenZ:-1.2,screenBottom:.77,screenBlackDrop:.28,boardZ:1.6,boardWidth:2.12,boardBottom:.70,boardHeight:2.12,
 lecternX:-2.65,lecternZ:2.6,lecternHeight:.99,doorX:-3.15,doorWidth:1.3,doorHeight:2.25,
 windowStartX:-3.99,windowEndX:.25,windowSill:.85,windowTop:3.25,projectorX:.35,projectorZ:-1.2,projectorBottom:3.0,installationCutY:3.45};
const matches=r=>r?.id==='south-3w-106'&&r.buildingId==='south-3w'&&r.floor===1&&r.number==='南3106';
export function getSouth3106Info(room){if(!matches(room))return null;return{
 title:'南3106 · 前区与有限座区参考模型',viewLabel:'前墙与有限座区参考模型',reconstructionStatus:'2026单室实景；地坪、完整座区及尺寸待核',sourceUrl:SOURCE,
 description:'依据2026年3月26日南3106学生干部会议实景，独立表达左侧上下绿色板、右侧投影幕、左偏讲桌、左窗青帘及右前木门。三排座区仅为参考裁切，地面高差尚未确认。',
 notes:[
 '材料学院2026年3月27日报道明确前一天会议在南3106单一场地举行；原图1342×739，屏幕文字也为3月26日。房号与一层依据用户确认的南核编号规则。',
 '本室实景显示投影幕和绿色书写板。未用其他教室的LED或吊屏替代；只表达照片可见的前区，不制造完整后墙、天花或不可见设备。',
 '南3西家具规格为580mm座位中心距、350mm桌深、950mm排距、18mm桌板；桌面高760mm为可调展示估值，未作为该组已核规格。',
 '固定前后倾复PP椅按425×470mm椅面、811mm整椅高、218×248mm底座建构件；宽深轴向未核。蓝色来自本室照片，横槽与被遮挡机构按同采购组构件参考，不能当作本室逐件测量。',
 '照片地面及通道被人员遮挡；展示地板为局部支撑基准，平地、三排十椅位、连续桌组、两侧留白都只是可调整裁切，不代表实际总排数、座位数、完整通道或已确认地坪。未添加未知阶梯。',
 '南3幕布规格为不小于150英寸、16:10；此处按150英寸下限展示（约3231×2019mm），不是本室实际幕布实测。板面可见宽高、左右相对位置和安装高度按照片比例估计。',
 '讲桌上部在图中偏左可见，宽1600mm、深750mm、高800–1180mm依据南3西采购；用990mm展示，柜体与I架被遮挡部分是规格构件参考。前部地面标高未测。',
 '左窗青帘和右前木门仅建照片可见片段；窗分格、门框及顶部木格的尺寸按比例参考，完整数量未知。投影机上方薄条表示剖切安装面，非实际建筑梁；安装坐标未测。'
 ]};}
export function buildSouth3106(room){const info=getSouth3106Info(room);if(!info)return null;
 const p=SOUTH_3106_REFERENCE,root=new THREE.Group();root.name='classroom-south-3106-partial';
 const sw=p.screenDiagonalInches*.0254*16/Math.hypot(16,10),sh=sw*10/16;
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'independent-single-room-front-photo-reference',sourceUrl:SOURCE,sourceImages:[PHOTO],
  modelIsSurveyed:false,partialReconstruction:true,fullFloorPlacementKnown:false,completeRoomEnvelopeKnown:false,displayCropIsBuildingPerimeter:false,fullSeatingLayoutKnown:false,floorElevationKnown:false,
  orientation:{front:'-X',audienceFaces:'-X',photoLeftWindow:'+Z',photoRightDoor:'-Z'},
  photoObserved:['left stacked green writing boards','right projection screen','left-offset wood lectern upper part','left window and blue-green curtain','right front wooden door','light wood tables and blue PP chair fragments','ceiling projector'],
  procurementDimensions:{...SOUTH3_FURNITURE_SPEC,lectern:[1.6,.75],lecternHeightRange:[.8,1.18],projectionScreen:{minimumDiagonalInches:150,aspectRatio:[16,10]}},
  estimatedParameters:{...p,displayFloorY:0,actualFloorElevationProfile:null,actualAisleConfiguration:null,fullSeatCount:null,screenDimensionsAreMinimumSpecReference:true,desktopHeightVerified:false,dimensionAxesVerified:false,hiddenFurnitureMechanism:'procurement type, not measured here',wallAndWindowDimensionsVerified:false,projectorInstallationMeasured:false},
  omitted:['unknown steps or slope','complete rear wall','whole room perimeter','unseen doors and windows','whole ceiling','actual total seats and aisles','whole-floor placement'],limitation:info.notes.join(' ')};
 const m={floor:new THREE.MeshStandardMaterial({color:'#c4c7ba',roughness:.96}),wood:new THREE.MeshStandardMaterial({color:'#c7ad81',roughness:.8}),slat:new THREE.MeshStandardMaterial({color:'#a48a60',roughness:.9}),
  wall:new THREE.MeshStandardMaterial({color:'#e7e4d5',roughness:.92}),dark:new THREE.MeshStandardMaterial({color:'#3a403b',roughness:.72}),green:new THREE.MeshStandardMaterial({color:'#3b674b',roughness:.98}),
  white:new THREE.MeshStandardMaterial({color:'#dddfe1',roughness:.85}),screen:new THREE.MeshStandardMaterial({color:'#cbd3e6',emissive:'#424e6a',emissiveIntensity:.12,roughness:.85}),steel:new THREE.MeshStandardMaterial({color:'#919d97',metalness:.18,roughness:.65}),
  glass:new THREE.MeshStandardMaterial({color:'#b0c1b9',transparent:true,opacity:.2,roughness:.3}),curtain:new THREE.MeshStandardMaterial({color:'#426e76',roughness:.96}),door:new THREE.MeshStandardMaterial({color:'#775b38',roughness:.85}),cut:new THREE.MeshStandardMaterial({color:'#b7c0b3',transparent:true,opacity:.22,roughness:.9})};
 const add=(g,name,x,y,z,mat,role,data={})=>{const o=new THREE.Mesh(g,mat);o.name=name;o.position.set(x,y,z);o.userData={role,...data};o.castShadow=true;o.receiveShadow=true;root.add(o);return o;};
 const box=(name,x,bottom,z,w,h,d,mat,role,data={})=>{if([w,h,d].some(v=>!(v>0)))throw new Error('Non-positive '+name);return add(new THREE.BoxGeometry(w,h,d),name,x,bottom+h/2,z,mat,role,data);};
 const assumed={estimated:true,notMeasured:true};
 box('display-support-floor',(p.frontX-.12+p.cropBackX)/2,-.15,0,p.cropBackX-p.frontX+.12,.15,p.halfWidth*2+.18,m.floor,'floor',{...assumed,notVerifiedFlatFloor:true,displayCrop:true});
 box('photographed-front-wall',p.frontX,0,0,.18,p.wallHeight,p.halfWidth*2,m.wood,'front-wall',assumed);
 // Shallow vertical grooves follow the visible wood finish; they are not columns.
 for(let i=0;i<91;i++)box('front-visible-slat-'+i,p.frontX+.094,0,-4.5+i*.1,.008,p.wallHeight,.012,m.slat,'wall-finish',assumed);
 const mountX=p.frontX+.147,faceX=p.frontX+.21;
 box('green-board-surround',mountX,p.boardBottom-.04,p.boardZ,.098,p.boardHeight+.08,p.boardWidth+.08,m.dark,'writing-board-frame',assumed);
 for(let k=0;k<2;k++)box('green-writing-board-'+k,faceX,p.boardBottom+k*(p.boardHeight/2+.01),p.boardZ,.028,p.boardHeight/2-.01,p.boardWidth,m.green,'writing-board',{...assumed,stackedPanel:true});
 box('green-board-middle-rail',faceX+.016,p.boardBottom+p.boardHeight/2-.014,p.boardZ,.018,.028,p.boardWidth,m.steel,'writing-board-rail',assumed);
 box('projection-black-border',mountX,p.screenBottom-.035,p.screenZ,.098,sh+.07,sw+.07,m.dark,'projection-screen-frame',assumed);
 box('projection-screen-face',faceX,p.screenBottom,p.screenZ,.028,sh,sw,m.screen,'projection-screen',{nominalDiagonalInches:150,aspectRatio:[16,10],minimumSpecificationOnly:true,mountingEstimated:true});
 box('projection-upper-black-drop',mountX,p.screenBottom+sh+.035,p.screenZ,.098,p.screenBlackDrop,sw+.07,m.dark,'projection-screen-drop',{...assumed,photoVisible:true});
 box('projection-roller-case',p.frontX+.17,p.screenBottom+sh+.035+p.screenBlackDrop,p.screenZ,.16,.11,sw+.16,m.white,'projection-housing',assumed);
 const lx=p.lecternX,lz=p.lecternZ,h=p.lecternHeight;
 box('lectern-cabinet-base',lx,0,lz+.45,.65,.055,.6,m.dark,'lectern-base',assumed);
 box('lectern-specification-cabinet',lx,.055,lz+.45,.65,h-.105,.6,m.steel,'lectern',{...assumed,concealedProcurementReference:true});
 box('lectern-I-foot',lx,0,lz-.5,.68,.055,.12,m.steel,'lectern-leg',assumed);
 box('lectern-I-upright',lx,.055,lz-.5,.1,h-.165,.12,m.steel,'lectern-leg',assumed);
 box('lectern-I-cross',lx,h-.11,lz-.5,.68,.06,.12,m.steel,'lectern-leg',assumed);
 box('lectern-wood-apron',lx+.31,h-.45,lz-.3,.045,.4,.9,m.wood,'lectern-apron',{...assumed,concealedProcurementReference:true});
 box('lectern-wood-top',lx,h-.05,lz,.75,.05,1.6,m.wood,'lectern-top',assumed);
 const seatWidth=p.displaySeatsPerRow*.58;
 addSouth3Furniture(root,{firstRowX:p.firstRowX,rows:p.rows,blocks:[{zMin:-seatWidth/2,seats:p.displaySeatsPerRow}],rowPitch:.95,deskHeight:p.deskHeight,chairColor:'#315e7b',woodColor:'#cdb27a'});
 // The side pieces show the photographed window/door only; the back is open.
 const wz=p.halfWidth,wx=(p.windowStartX+p.windowEndX)/2,ww=p.windowEndX-p.windowStartX;
 box('left-window-sill-wall',wx,0,wz,ww,p.windowSill,.18,m.wall,'window-side-base',assumed);
 box('left-window-head',wx,p.windowTop,wz,ww,.10,.18,m.wall,'window-side-head',assumed);
 const half=ww/2;
 for(let k=0;k<=2;k++)box('window-main-jamb-'+k,p.windowStartX+k*half,p.windowSill,wz,.055,p.windowTop-p.windowSill,.12,m.white,'window-frame',assumed);
 for(let k=0;k<2;k++){
  const x=p.windowStartX+(k+.5)*half;
  box('window-glass-fragment-'+k,x,p.windowSill+.04,wz,half-.055,p.windowTop-p.windowSill-.08,.018,m.glass,'window-glass',{...assumed,partialVisibleStrip:true});
  for(const y of[p.windowSill,p.windowSill+.85,p.windowTop-.04])box(`window-rail-${k}-${y}`,x,y,wz,half-.055,.04,.12,m.white,'window-frame',assumed);
 }
 box('left-visible-curtain',p.windowStartX+.3,p.windowSill,wz-.15,.46,p.windowTop-p.windowSill,.10,m.curtain,'curtain',assumed);
 box('curtain-header-support',p.windowStartX+.3,p.windowTop,wz-.10,.55,.04,.28,m.white,'curtain-rail',assumed);
 const dz=-p.halfWidth,doorMin=p.doorX-p.doorWidth/2,doorMax=p.doorX+p.doorWidth/2;
 box('door-near-front-wall',(p.frontX+.09+doorMin-.04)/2,0,dz,doorMin-.04-p.frontX-.09,p.wallHeight,.18,m.wall,'side-wall-fragment',assumed);
 box('door-side-cut-wall',(doorMax+.04-1.85)/2,0,dz,-1.85-doorMax-.04,p.wallHeight,.18,m.wall,'side-wall-fragment',assumed);
 for(const side of[-1,1])box('right-front-door-leaf-'+side,p.doorX+side*(p.doorWidth-.08)/4,0,dz,(p.doorWidth-.08)/2-.012,p.doorHeight,.055,m.door,'door',{...assumed,visibleFrontDoor:true});
 // The photograph shows a narrow dark vertical detail; glazing/material is unverified.
 box('door-visible-dark-strip',p.doorX+.24,1.35,dz+.029,.055,.65,.003,m.dark,'door-visible-detail',{...assumed,materialUnverified:true});
 for(const x of[doorMin,doorMax])box('door-side-jamb-'+x,x,0,dz,.08,2.95,.13,m.door,'door-frame',assumed);
 for(const y of[p.doorHeight,2.91])box('door-horizontal-frame-'+y,p.doorX,y,dz,p.doorWidth-.08,.04,.13,m.door,'door-frame',assumed);
 box('door-upper-wood-panel',p.doorX,p.doorHeight+.04,dz,p.doorWidth-.08,2.91-p.doorHeight-.04,.055,m.door,'door-transom',{...assumed,notInferredGlass:true});
 box('door-upper-divider',p.doorX,p.doorHeight+.04,dz+.04,.045,2.91-p.doorHeight-.04,.025,m.wood,'door-frame',assumed);
 box('door-header-wall',p.doorX,2.95,dz,p.doorWidth+.08,p.wallHeight-2.95,.18,m.wall,'door-header',assumed);
 const px=p.projectorX,pz=p.projectorZ;
 box('projector-body',px,p.projectorBottom,pz,.42,.15,.34,m.white,'projector-body',assumed);
 const lens=new THREE.CylinderGeometry(.045,.045,.06,20);lens.rotateZ(Math.PI/2);
 add(lens,'projector-lens',px-.24,p.projectorBottom+.075,pz-.07,m.dark,'projector-lens',assumed);
 box('projector-hanger',px,p.projectorBottom+.15,pz,.035,p.installationCutY-p.projectorBottom-.15,.035,m.steel,'projector-hanger',assumed);
 box('projector-cut-installation-face',px,p.installationCutY,pz,.55,.035,.45,m.cut,'installation-cut-plane',{...assumed,notBuildingBeam:true,annotation:'显示吊装关系的剖切面，非真实梁'});
 root.userData.walkways={referenceOnly:true,actualAisleConfiguration:null,sideDisplayMargins:[[-4.48,-seatWidth/2],[seatWidth/2,4.48]],noClaimOfContinuousActualRoute:true};
 root.updateMatrixWorld(true);
 return{root,info,target:[-.45,1.45,0],suggestedDistance:22,interiorView:{position:[6.2,1.9,0],target:[-4.0,1.8,0],fov:58}};
}
