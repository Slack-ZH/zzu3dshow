import * as THREE from './vendor/three.module.js';

const SOURCE='https://www5.zzu.edu.cn/net/info/1023/2645.htm';
// Independent photographic reconstruction. These extents are a display crop,
// not the measured perimeter of 1106 or geometry inherited from another room.
export const SOUTH_1106_REFERENCE={
 displayXMin:-8.5,displayXMax:8.8,displayHalfWidth:7.1,
 rows:10,rowPitch:1.1,smallStepRise:.16,stepsPerRow:2,
 firstRowX:-3.5,rowBow:.75,centralAisleWidth:1.4,
 seatZoneHalfWidth:6,sideAisleOuter:7.1,tableOuterZ:5.6,seatsPerBlock:7,seatPitch:.7,
 deskDepth:.45,deskHeight:.76,chairWidth:.51,chairDepth:.48,chairHeight:.835,
 lecternWidth:1.8,lecternDepth:.75,lecternHeight:.99,
 ledWidth:8.4,ledHeight:2.3625,ledBottom:1.0,
 frontWallX:-8.25,frontWallHeight:4.35,
 suspendedScreenWidth:1.34,suspendedScreenHeight:.78,screenBottom:4.05,installationCutY:5.65
};
function matches(room){return room?.id==='south-1-1106'&&room.buildingId==='south-1'&&room.floor===1&&room.number==='南1106';}
export function getSouth1106Info(room){
 if(!matches(room))return null;
 return {title:'南1106 · 实景参考重建',viewLabel:'2026实景参考模型',reconstructionStatus:'按实景独立建模；长宽、准确排数与安装位置待实测',sourceUrl:SOURCE,
  description:'根据已定位的2026年南1106实景和采购规格重建阶梯、固定桌椅、平齐前区、讲桌与显示设备。模型含可调整估值，尚非完整实测房间。',
  notes:[
   '2026年3月南1106活动报道与10月两张同室照片提供形态依据；用户确认南1106位于南核1号楼一层。',
   '阶梯采用每座排两小级、连续弧形木桌、浅色座椅和固定圆底脚；前区与讲桌同一地面标高，没有另设凸起讲台。',
   '桌700×450×760mm、椅510×480×835mm、前后排距1100mm依据采购规格；固定底脚和连接形状按照片比例表达。',
   '显示10排、每排左右各7椅位只是可调布置；实际总排数、逐排座位数尚未核实，未把两间436套采购数均分。',
   '每小级160mm、中央通道1400mm、弧形曲率和座区范围均为照片比例估值；相邻座排显示高差320mm，待现场测量。',
   'LED按合同8400×2362.5mm，讲桌按1800×750mm、800–1180mm升降范围的990mm展示高度；规格不等于实际安装位置。',
   '4块吊屏的可见关系来自实景，尺寸、间距、高度为比例估值；上端薄条仅表示剖切安装基面，不代表真实建筑梁。',
   '侧墙、前部门窗与地板范围是便于看清已知构造的参考剖切；未取得独立建筑平面，未推定完整外轮廓、后门、柱阵或整层位置。'
  ]};
}
export function buildSouth1106(room){
 const info=getSouth1106Info(room);if(!info)return null;
 const p=SOUTH_1106_REFERENCE,rowRise=p.smallStepRise*p.stepsPerRow;
 const root=new THREE.Group();root.name='classroom-south-1106';
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'independent-photo-and-procurement-reference',sourceUrl:SOURCE,
  sourceImages:['assets/classrooms/research/south1106-net-ai4s-2026-0317.jpg','assets/classrooms/research/jwc-2026-1012-a.jpg','assets/classrooms/research/jwc-2026-1012-b.jpg'],
  modelIsSurveyed:false,fullFloorPlacementKnown:false,completeRoomEnvelopeKnown:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',audienceFaces:'-X',rear:'+X',exteriorWindowSide:'+Z',corridorSide:'-Z'},
  estimatedParameters:{displayXMin:p.displayXMin,displayXMax:p.displayXMax,displayHalfWidth:p.displayHalfWidth,rows:p.rows,displaySeatsPerRow:p.seatsPerBlock*2,smallStepRise:p.smallStepRise,stepsPerRow:p.stepsPerRow,rowBow:p.rowBow,centralAisleWidth:p.centralAisleWidth,sideAisleWidth:p.sideAisleOuter-p.seatZoneHalfWidth,firstRowX:p.firstRowX,frontWallHeight:p.frontWallHeight,lecternDisplayHeight:p.lecternHeight,ledBottom:p.ledBottom,suspendedScreenWidth:p.suspendedScreenWidth,suspendedScreenHeight:p.suspendedScreenHeight,screenBottom:p.screenBottom,installationCutY:p.installationCutY,doorWindowPlacement:'photo-proportional; not measured'},
  procurementDimensions:{deskModule:[.7,p.deskDepth,p.deskHeight],chairEnvelope:[p.chairWidth,p.chairDepth,p.chairHeight],rowPitch:p.rowPitch,ledContract:[p.ledWidth,p.ledHeight],lectern:[p.lecternWidth,p.lecternDepth],lecternHeightRange:[.8,1.18]},
  estimatedParametersStatus:'由本教室照片比例与采购尺寸推定；未逐项实测；显示排数及椅位不代表真实座位统计',
  omitted:['independent architectural perimeter','unseen rear doors and columns','complete ceiling','verified window heights','whole-floor location'],limitation:info.notes.join(' ')};
 const m={floor:new THREE.MeshStandardMaterial({color:'#c7c7bd',roughness:.94}),tier:new THREE.MeshStandardMaterial({color:'#c4c5bc',roughness:.95}),riser:new THREE.MeshStandardMaterial({color:'#828a82',roughness:.9}),
  wall:new THREE.MeshStandardMaterial({color:'#c8c2b1',roughness:.9}),wood:new THREE.MeshStandardMaterial({color:'#aa7d4c',roughness:.7}),chair:new THREE.MeshStandardMaterial({color:'#dcded4',roughness:.8}),
  steel:new THREE.MeshStandardMaterial({color:'#89928a',metalness:.25,roughness:.6}),dark:new THREE.MeshStandardMaterial({color:'#3b4240',roughness:.62}),screen:new THREE.MeshStandardMaterial({color:'#284d59',emissive:'#112b35',emissiveIntensity:.25,roughness:.5}),
  door:new THREE.MeshStandardMaterial({color:'#72563a',roughness:.75}),glass:new THREE.MeshStandardMaterial({color:'#acbdb5',transparent:true,opacity:.18,roughness:.25}),cut:new THREE.MeshStandardMaterial({color:'#8e9e95',transparent:true,opacity:.28,roughness:.75})};
 function add(mesh,name,role,data={}){mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;}
 function box(name,x,bottom,z,width,height,depth,material,role,data={},angle=0){const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),material);mesh.position.set(x,bottom+height/2,z);mesh.rotation.y=angle;return add(mesh,name,role,data);}
 function cylinder(name,x,bottom,z,radius,height,material,role,data={}){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radius,radius,height,16),material);mesh.position.set(x,bottom+height/2,z);return add(mesh,name,role,data);}
 function solid(name,polygon,bottom,height,material,role,data={}){const shape=new THREE.Shape();polygon.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1});geometry.rotateX(Math.PI/2);geometry.translate(0,bottom+height,0);return add(new THREE.Mesh(geometry,['tier','aisle-step','rear-walkway'].includes(role)?[material,m.riser]:material),name,role,data);}
 const rowFront=(row,z)=>p.firstRowX+row*p.rowPitch-p.rowBow*(z/p.tableOuterZ)**2;
 const slope=z=>-2*p.rowBow*z/(p.tableOuterZ*p.tableOuterZ);
 function strip(front,back,z0,z1){const a=[],b=[],segments=28;for(let i=0;i<=segments;i++){const z=z0+(z1-z0)*i/segments;a.push([front(z),z]);b.unshift([back(z),z]);}return [...a,...b];}
 const floorLength=p.displayXMax-p.displayXMin;
 box('reference-floor-crop',(p.displayXMin+p.displayXMax)/2,-.18,0,floorLength,.18,p.displayHalfWidth*2+.44,m.floor,'floor',{supportY:0,estimatedDisplayCrop:true});
 // Two independent seating platforms, with separate stair solids in each aisle.
 const aisles=[[-p.sideAisleOuter,-p.seatZoneHalfWidth],[-p.centralAisleWidth/2,p.centralAisleWidth/2],[p.seatZoneHalfWidth,p.sideAisleOuter]];
 for(let row=0;row<p.rows;row++){
  const supportY=(row+1)*rowRise,data={rowIndex:row,supportY,estimated:true};
  for(const[z0,z1]of[[-p.seatZoneHalfWidth,-p.centralAisleWidth/2],[p.centralAisleWidth/2,p.seatZoneHalfWidth]])solid(`tier-${row}-${z0}`,strip(z=>rowFront(row,z),z=>rowFront(row+1,z),z0,z1),0,supportY,m.tier,'tier',data);
  for(let aisle=0;aisle<aisles.length;aisle++)for(let step=0;step<p.stepsPerRow;step++){
   const[z0,z1]=aisles[aisle],height=row*rowRise+(step+1)*p.smallStepRise;
   solid(`aisle-step-${aisle}-${row}-${step}`,strip(z=>rowFront(row,z)+step*p.rowPitch/p.stepsPerRow,z=>rowFront(row,z)+(step+1)*p.rowPitch/p.stepsPerRow,z0,z1),0,height,m.tier,'aisle-step',{...data,aisle,substep:step,supportY:height});
  }
  for(const[side,z0,z1]of[['left',-p.tableOuterZ,-p.centralAisleWidth/2],['right',p.centralAisleWidth/2,p.tableOuterZ]]){
   solid(`desk-top-${row}-${side}`,strip(z=>rowFront(row,z)+.08,z=>rowFront(row,z)+.08+p.deskDepth,z0,z1),supportY+p.deskHeight-.045,.045,m.wood,'desk-top',data);
   solid(`desk-apron-${row}-${side}`,strip(z=>rowFront(row,z)+.085,z=>rowFront(row,z)+.12,z0,z1),supportY+.375,.34,m.wood,'desk-apron',{...data,procurementBottomClearance:[.35,.4]});
  }
  for(const side of[-1,1])for(let seat=0;seat<p.seatsPerBlock;seat++){
   const z=side*(1.05+seat*p.seatPitch),front=rowFront(row,z),phi=Math.atan(slope(z)),name=`${row}-${side}-${seat}`;
   cylinder('desk-foot-'+name,front+.25,supportY,z,.135,.055,m.steel,'desk-foot',data);
   cylinder('desk-leg-'+name,front+.25,supportY+.055,z,.038,p.deskHeight-.1,m.steel,'desk-leg',data);
   const cx=front+.81;
   const part=(suffix,dx,bottom,width,height,depth,material,role)=>box(`chair-${suffix}-${name}`,cx+dx*Math.cos(phi),supportY+bottom,z-dx*Math.sin(phi),width,height,depth,material,role,data,phi);
   part('seat',0,.435,p.chairDepth,.045,p.chairWidth,m.chair,'chair-seat');
   part('back',.215,.48,.05,p.chairHeight-.48,p.chairWidth,m.chair,'chair-back');
   cylinder('chair-foot-'+name,cx,supportY,z,.135,.055,m.steel,'chair-foot',data);
   cylinder('chair-support-'+name,cx,supportY+.055,z,.038,.38,m.steel,'chair-support',data);
  }
 }
 // Rear crop joins the highest visible tier; its length is not a room survey.
 solid('rear-circulation-crop',strip(z=>rowFront(p.rows,z),()=>p.displayXMax,-p.displayHalfWidth,p.displayHalfWidth),0,p.rows*rowRise,m.tier,'rear-walkway',{supportY:p.rows*rowRise,estimatedDisplayCrop:true});
 // Front lectern stands directly on the front floor, matching the current photo.
 const lx=-6.1,lz=0,lh=p.lecternHeight;
 box('lectern-cabinet-base',lx,0,lz+.55,.65,.055,.65,m.dark,'lectern-base',{supportY:0});
 box('lectern-storage-cabinet',lx,.055,lz+.55,.65,lh-.105,.65,m.dark,'lectern',{supportY:0,heightRange:[.8,1.18]});
 box('lectern-i-foot',lx,0,lz-.6,.68,.055,.12,m.steel,'lectern-leg',{supportY:0});
 box('lectern-i-upright',lx,.055,lz-.6,.1,lh-.165,.12,m.steel,'lectern-leg',{supportY:0});
 box('lectern-i-top',lx,lh-.11,lz-.6,.68,.06,.12,m.steel,'lectern-leg',{supportY:0});
 box('lectern-front-apron',lx+.31,lh-.45,lz-.3125,.045,.4,1.075,m.wood,'lectern-apron',{supportY:0});
 box('lectern-top',lx,lh-.05,lz,p.lecternDepth,.05,p.lecternWidth,m.wood,'lectern-top',{supportY:0});
 // Visible front wall: provisional proportions, a right-side door in the photo.
 const wx=p.frontWallX,doorZ=-5.8,doorWidth=1.3,doorHeight=2.35;
 for(const[z0,z1]of[[-p.displayHalfWidth,doorZ-doorWidth/2],[doorZ+doorWidth/2,p.displayHalfWidth]])box('front-wall-'+z0,wx,0,(z0+z1)/2,.22,p.frontWallHeight,z1-z0,m.wall,'front-wall',{estimated:true});
 box('front-door-header',wx,doorHeight,doorZ,.22,p.frontWallHeight-doorHeight,doorWidth,m.wall,'front-wall',{estimated:true});
 box('front-door',wx+.02,0,doorZ,.10,doorHeight,doorWidth-.04,m.door,'door',{estimated:true});
 box('front-door-glass',wx+.077,1.65,doorZ,.016,.48,doorWidth-.22,m.glass,'door-glass',{estimated:true});
 box('front-led-frame',wx+.16,p.ledBottom-.055,0,.12,p.ledHeight+.11,p.ledWidth+.11,m.dark,'led-frame',{estimatedMounting:true});
 box('front-led-panel',wx+.233,p.ledBottom,0,.026,p.ledHeight,p.ledWidth,m.screen,'led-panel',{contractDimensions:[p.ledWidth,p.ledHeight],estimatedMounting:true,facing:'+X'});
 // Side wall sections are explicitly cropped; unseen doors and columns are omitted.
 for(const side of[-1,1]){
  const firstSideRow=rowFront(0,side*p.displayHalfWidth);
  box('front-side-wall-'+side,(p.displayXMin+firstSideRow)/2,0,side*(p.displayHalfWidth+.11),firstSideRow-p.displayXMin,1.05,.22,m.wall,'cut-side-wall',{estimated:true,cutHeightNotStoreyHeight:true});
  for(let row=0;row<p.rows;row++){const x=rowFront(row,side*p.displayHalfWidth)+p.rowPitch/2,level=(row+1)*rowRise;box(`side-wall-${side}-${row}`,x,0,side*(p.displayHalfWidth+.11),p.rowPitch,level+1.05,.22,m.wall,'cut-side-wall',{estimated:true,cutHeightNotStoreyHeight:true});}
 }
 // The tall window-side frame is a visible front reference, not a repeated bay count.
 const windowX=-6.25,windowZ=p.displayHalfWidth+.11,windowWidth=1.35,windowBottom=1.05,windowHeight=2.15;
 box('window-reference-sill',windowX,windowBottom-.055,windowZ,windowWidth,.055,.16,m.steel,'window-frame',{estimated:true});
 box('window-reference-head',windowX,windowBottom+windowHeight,windowZ,windowWidth,.055,.16,m.steel,'window-frame',{estimated:true});
 for(const offset of[-windowWidth/2+.025,0,windowWidth/2-.025])box('window-reference-mullion-'+offset,windowX+offset,windowBottom,windowZ,.05,windowHeight,.16,m.steel,'window-frame',{estimated:true});
 box('window-reference-glass',windowX,windowBottom,windowZ,windowWidth-.1,windowHeight,.02,m.glass,'window-glass',{estimated:true});
 // The four screens and their hangers are shown against a labelled cut plane.
 const sx=.7,screenZ=[-4.85,-3.15,3.15,4.85],screenTop=p.screenBottom+p.suspendedScreenHeight;
 box('suspended-screen-installation-cut',sx,p.installationCutY,0,.42,.035,12,m.cut,'installation-cut-plane',{annotation:'剖切安装基面；不是建筑梁',estimated:true});
 for(let i=0;i<screenZ.length;i++){
  const z=screenZ[i];
  box('suspended-screen-frame-'+i,sx,p.screenBottom-.035,z,.11,p.suspendedScreenHeight+.07,p.suspendedScreenWidth+.07,m.dark,'suspended-screen-frame',{estimated:true});
  box('suspended-screen-'+i,sx+.068,p.screenBottom,z,.026,p.suspendedScreenHeight,p.suspendedScreenWidth,m.screen,'suspended-screen',{estimated:true,facing:'+X'});
  cylinder('suspended-screen-hanger-'+i,sx,screenTop+.035,z,.022,p.installationCutY-screenTop-.035,m.steel,'screen-hanger',{estimated:true,endsAt:'installation-cut-plane'});
 }
 root.userData.walkways={central:{zMin:-.7,zMax:.7,rowPitch:p.rowPitch,halfStepsPerRow:2},sides:[[-p.sideAisleOuter,-p.seatZoneHalfWidth],[p.seatZoneHalfWidth,p.sideAisleOuter]],front:{floorY:0,lecternFloorY:0},rear:{level:p.rows*rowRise},rowFrontDefinition:'firstRowX + row * rowPitch - rowBow * (z / tableOuterZ)^2'};
 root.updateMatrixWorld(true);
 return {root,info,target:[0,1.8,0],suggestedDistance:35,interiorView:{position:[-6.4,2.6,4.8],target:[2.2,1.65,0],fov:55}};
}
