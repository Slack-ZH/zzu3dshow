import * as THREE from '../vendor/three.module.js';

const SOURCE='https://www5.zzu.edu.cn/lsxy/info/1270/4261.htm';
export const SOUTH_4102_REFERENCE={
 xMin:-5.65,xMax:5.95,zHalf:5.5,frontWallX:-5.4,frontWallHeight:3.65,
 firstRowX:-1.8,rows:7,rowPitch:1,referenceRowRise:.16,seatPitch:.58,seatsPerBlock:6,mainAisleWidth:1.2,
 deskDepth:.4,deskThickness:.018,estimatedDeskHeight:.76,
 chairSeatDepth:.425,chairSeatWidth:.470,chairHeight:.811,chairBaseDepth:.218,chairBaseWidth:.248,
 ledWidth:3.6,ledHeight:2.025,ledBottom:1.05,sideBoardWidth:2.05,sideBoardHeight:2.025,
 lecternWidth:1.6,lecternDepth:.75,lecternHeight:.99,lecternX:-3.65,lecternZ:2.9,
 screenDiagonalInches:75,screenX:.3,screenBottom:2.8,installationCutY:4.15
};
const matches=room=>room?.id==='south-4-102'&&room.buildingId==='south-4'&&room.floor===1&&room.number==='南4102';
export function getSouth4102Info(room){
 if(!matches(room))return null;
 return {title:'南4102 · 前区与阶梯座区参考模型',viewLabel:'前区与可见座区参考模型',reconstructionStatus:'据本室双向实景；排数、踏步高差与桌高待实测',sourceUrl:SOURCE,
  description:'根据2026年9月20日南4-102志愿者培训两张实景，独立重建中央LED、侧置上下书写板、左偏讲桌、阶梯通道和固定联排桌椅；仅表达已见前区及参考座区。',
  notes:[
   '校方9月23日报道明确培训在南4-102举行。前墙和前看后两图可对应同场活动；一层依据用户确认的南核编号规则。原图491×328像素，细节不能等同实测。',
   '照片可见中央LED、两侧上下深色书写板、偏观众左侧的讲桌；后向图可见中央台阶、侧窗与一块吊屏背面。未推定未见设备或完整后墙。',
   '南4采用包2固定联排家具：座位中心距580mm、桌深400mm、排距1000mm、台面18mm；与南1的700mm模块和独脚旋转臂结构不同。',
   '椅面425×470mm、整椅811mm、固定底脚218×248mm，依据前后倾复式结构表达；原文未明确这两组尺寸的宽深轴，模型分别按深425/宽470及深218/宽248作参考。',
   '桌脚底板前后285mm、宽100mm，立管截面100×50mm；台面高度该组文字未列，本模型760mm为照片比例估值，不能称为南4已核规格。',
   '显示7排、两组各6椅位为可调座区裁切，不是实际排数/座位总量。照片确认存在阶梯，但160mm高差、每排对应的踏步表达和通道1200mm宽仍待核。',
   '中央LED按合同3600×2025mm；两侧板面可见范围按比例估宽，各上下两块，不把互联黑板整套采购尺寸当裸板尺寸。一块可见吊屏按75英寸规格参考，安装点待核。',
   '讲桌宽1600mm、深750mm、升降800–1180mm，以990mm展示；柜体与I架按南4采购构造参考，左偏位置来自照片，精确坐标及前地坪标高待测。',
   '侧窗只表达可见高窗片段，窗数和尺寸不作为全室实测。吊杆上端薄条仅表示剖切安装基面，非真实建筑梁；未建未见门、后墙、柱阵或完整天花。'
  ]};
}
export function buildSouth4102(room){
 const info=getSouth4102Info(room);if(!info)return null;
 const p=SOUTH_4102_REFERENCE,root=new THREE.Group();root.name='classroom-south-4102-partial';
 const blockWidth=p.seatsPerBlock*p.seatPitch,inner=p.mainAisleWidth/2,outer=inner+blockWidth;
 const sh=p.screenDiagonalInches*.0254/Math.sqrt(16**2+9**2)*9,sw=sh*16/9;
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'independent-south4-photo-reference',sourceUrl:SOURCE,
  sourceImages:['assets/classrooms/research/south4102-lsxy-2026-0920-a.png','assets/classrooms/research/south4102-lsxy-2026-0920-b.png'],
  modelIsSurveyed:false,partialReconstruction:true,fullFloorPlacementKnown:false,completeRoomEnvelopeKnown:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',audienceFaces:'-X',visibleSideWindow:'-Z',lecternOffset:'+Z'},
  estimatedParameters:{displayCrop:[p.xMin,p.xMax,-p.zHalf,p.zHalf],rows:p.rows,displaySeatsPerBlock:p.seatsPerBlock,referenceRowRise:p.referenceRowRise,actualRiserCountPerRow:null,mainAisleWidth:p.mainAisleWidth,deskHeight:p.estimatedDeskHeight,deskHeightIsProcurementVerified:false,chairDimensionsAxisOrientationVerified:false,lecternDisplayHeight:p.lecternHeight,lecternPosition:[p.lecternX,p.lecternZ],sideBoardVisibleWidth:p.sideBoardWidth,screenX:p.screenX,screenBottom:p.screenBottom,installationCutY:p.installationCutY,windowCountAndDimensions:'visible fragment only; estimated'},
  procurementDimensions:{seatPitch:.58,deskDepth:.4,deskThickness:.018,rowPitch:1,chairSeatUnoriented:[.425,.470],chairHeight:.811,chairBaseUnoriented:[.218,.248],deskFoot:[.285,.1],deskColumnSection:[.1,.05],lectern:[1.6,.75],lecternHeightRange:[.8,1.18],led:[3.6,2.025]},
  estimatedParametersStatus:'低分辨率实景参考；排数、椅位、桌高、踏步及显示边界未逐项实测；不复制南1家具结构',
  omitted:['unseen doors','unseen rear wall','whole ceiling','unseen columns','full room perimeter','whole-floor placement'],limitation:info.notes.join(' ')};
 const m={floor:new THREE.MeshStandardMaterial({color:'#b7bdb6',roughness:.94}),tier:new THREE.MeshStandardMaterial({color:'#b3bbb3',roughness:.95}),riser:new THREE.MeshStandardMaterial({color:'#7d8983',roughness:.92}),
  wall:new THREE.MeshStandardMaterial({color:'#b79c71',roughness:.86}),sideWall:new THREE.MeshStandardMaterial({color:'#e5e7df',roughness:.9}),wood:new THREE.MeshStandardMaterial({color:'#c6a16d',roughness:.7}),chair:new THREE.MeshStandardMaterial({color:'#bcc5be',roughness:.78}),
  steel:new THREE.MeshStandardMaterial({color:'#81958f',roughness:.6,metalness:.18}),dark:new THREE.MeshStandardMaterial({color:'#36443e',roughness:.66}),board:new THREE.MeshStandardMaterial({color:'#22342e',roughness:.95}),
  screen:new THREE.MeshStandardMaterial({color:'#4d6879',emissive:'#1a2936',emissiveIntensity:.2,roughness:.5}),glass:new THREE.MeshStandardMaterial({color:'#a9beb4',opacity:.2,transparent:true,roughness:.25}),cut:new THREE.MeshStandardMaterial({color:'#9ba99d',opacity:.25,transparent:true,roughness:.8})};
 const add=(mesh,name,role,data={})=>{mesh.name=name;mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;};
 function box(name,x,y,z,w,h,d,material,role,data={}){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y+h/2,z);return add(mesh,name,role,data);}
 function cylinder(name,x,y,z,r,h,material,role,data={},axis='y'){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),material);if(axis==='z'){mesh.rotation.x=Math.PI/2;mesh.position.set(x,y,z);}else mesh.position.set(x,y+h/2,z);return add(mesh,name,role,data);}
 const sm=[m.riser,m.riser,m.tier,m.tier,m.riser,m.riser];
 box('south4-independent-floor',(p.xMin+p.xMax)/2,-.18,0,p.xMax-p.xMin,.18,p.zHalf*2,m.floor,'floor',{supportY:0,estimatedDisplayCrop:true});
 const aisles=[[-5.28,-outer],[-inner,inner],[outer,5.28]];
 for(let row=0;row<p.rows;row++){
  const front=p.firstRowX+row,y=(row+1)*p.referenceRowRise,rd={rowIndex:row,supportY:y,referenceElevationOnly:true,actualRiserCountPerRow:null};
  for(let a=0;a<aisles.length;a++){const[z0,z1]=aisles[a];box(`aisle-${a}-${row}`,front+.5,0,(z0+z1)/2,1,y,z1-z0,sm,'aisle-step',{...rd,aisle:a});}
  for(const side of[-1,1]){
   const cz=side*(inner+blockWidth/2),z0=cz-blockWidth/2,z1=cz+blockWidth/2,bd={...rd,side};
   box(`tier-${side}-${row}`,front+.5,0,cz,1,y,blockWidth,sm,'tier',bd);
   box(`desk-top-${side}-${row}`,front+.28,y+p.estimatedDeskHeight-p.deskThickness,cz,.4,.018,blockWidth,m.wood,'desk-top',{...bd,heightEstimated:true});
   box(`desk-apron-${side}-${row}`,front+.1,y+.30,cz,.018,p.estimatedDeskHeight-p.deskThickness-.30,blockWidth,m.wood,'desk-apron',{...bd,heightEstimated:true});
   box(`desk-rail-${side}-${row}`,front+.26,y+p.estimatedDeskHeight-p.deskThickness-.04,cz,.1,.04,blockWidth,m.steel,'desk-rail',bd);
   // L/T upright family is expressed by end and intermediate grounded members.
   for(const[z,label]of[[z0+.05,'left-L'],[cz,'middle-T'],[z1-.05,'right-L']]){
    const id=`${side}-${row}-${label}`;
    box('desk-fixed-foot-'+id,front+.26,y,z,.285,.035,.1,m.steel,'desk-foot',{...bd,sectionType:label});
    box('desk-upright-'+id,front+.26,y+.035,z,.1,p.estimatedDeskHeight-p.deskThickness-.04-.035,.05,m.steel,'desk-leg',{...bd,sectionType:label});
   }
   for(let seat=0;seat<p.seatsPerBlock;seat++){
    const z=z0+(seat+.5)*p.seatPitch,cx=front+.75,id=`${side}-${row}-${seat}`,sd={...bd,seatIndex:seat,fixedTiltingChair:true,mechanismShapeEstimated:true};
    box('chair-anchored-base-'+id,cx,y,z,p.chairBaseDepth,.025,p.chairBaseWidth,m.steel,'chair-foot',sd);
    for(const dz of[-.085,.085])box(`chair-U-support-${id}-${dz}`,cx,y+.025,z+dz,.11,.28,.012,m.steel,'chair-support',sd);
    cylinder('chair-tilt-shaft-'+id,cx,y+.305,z,.025,.22,m.dark,'chair-hinge',sd,'z');
    box('chair-upper-support-'+id,cx,y+.33,z,.06,.075,.06,m.steel,'chair-upper-support',sd);
    box('chair-seat-plate-'+id,cx,y+.405,z,.32,.02,.38,m.steel,'chair-support-plate',sd);
    box('chair-seat-'+id,cx,y+.425,z,p.chairSeatDepth,.025,p.chairSeatWidth,m.chair,'chair-seat',sd);
    box('chair-back-'+id,cx+.1875,y+.45,z,.05,p.chairHeight-.45,p.chairSeatWidth,m.chair,'chair-back',sd);
   }
  }
 }
 const end=p.firstRowX+p.rows;
 box('rear-crop-landing',(end+p.xMax)/2,0,0,p.xMax-end,p.rows*p.referenceRowRise,10.56,sm,'rear-walkway',{supportY:p.rows*p.referenceRowRise,estimatedDisplayCrop:true});
 box('front-wall-reference',p.frontWallX,0,0,.22,p.frontWallHeight,p.zHalf*2,m.wall,'front-wall',{estimated:true});
 box('central-led-frame',p.frontWallX+.16,p.ledBottom-.055,0,.12,p.ledHeight+.11,p.ledWidth+.11,m.dark,'led-frame',{estimatedMounting:true});
 box('central-led',p.frontWallX+.233,p.ledBottom,0,.026,p.ledHeight,p.ledWidth,m.screen,'led-panel',{contractDimensions:[3.6,2.025],estimatedMounting:true});
 for(const side of[-1,1]){
  const z=side*(p.ledWidth/2+.09+p.sideBoardWidth/2);
  box('side-writing-frame-'+side,p.frontWallX+.16,p.ledBottom-.03,z,.12,p.sideBoardHeight+.06,p.sideBoardWidth+.06,m.dark,'writing-board-frame',{visibleDimensionsEstimated:true});
  for(let level=0;level<2;level++){const h=(p.sideBoardHeight-.035)/2;box(`side-writing-panel-${side}-${level}`,p.frontWallX+.233,p.ledBottom+level*(h+.035),z,.026,h,p.sideBoardWidth,m.board,'writing-board',{visibleDimensionsEstimated:true});}
 }
 const lx=p.lecternX,lz=p.lecternZ,h=p.lecternHeight,ld={supportY:0,placementEstimated:true,concealedFrameFromProcurement:true};
 box('lectern-base',lx,0,lz+.45,.65,.055,.6,m.dark,'lectern-base',ld);
 box('lectern-cabinet',lx,.055,lz+.45,.65,h-.105,.6,m.steel,'lectern',ld);
 box('lectern-I-foot',lx,0,lz-.5,.68,.055,.12,m.steel,'lectern-leg',ld);
 box('lectern-I-upright',lx,.055,lz-.5,.1,h-.165,.12,m.steel,'lectern-leg',ld);
 box('lectern-I-top',lx,h-.11,lz-.5,.68,.06,.12,m.steel,'lectern-leg',ld);
 box('lectern-front-apron',lx+.31,h-.45,lz-.3,.045,.4,.9,m.wood,'lectern-apron',ld);
 box('lectern-top',lx,h-.05,lz,p.lecternDepth,.05,p.lecternWidth,m.wood,'lectern-top',ld);
 // Two reference high-window bays from the left side of the front-to-back photo.
 const wz=-5.39;box('side-window-wall-base',.25,0,wz,3.4,1.9,.22,m.sideWall,'window-side-base',{estimated:true});
 for(const x of[-1.4,.25,1.9])box('side-window-pier-'+x,x,1.9,wz,.1,.7,.22,m.sideWall,'window-side-pier',{estimated:true});
 box('side-window-head',.25,2.6,wz,3.4,.06,.22,m.sideWall,'window-side-head',{estimated:true});
 for(const x of[-.575,1.075]){
  box('window-sill-'+x,x,1.9,wz,1.55,.04,.16,m.steel,'window-frame',{estimated:true});
  for(const dx of[-.75,0,.75])box(`window-frame-${x}-${dx}`,x+dx,1.94,wz,.045,.66,.16,m.steel,'window-frame',{estimated:true});
  box('window-glass-'+x,x,1.94,wz,1.46,.66,.018,m.glass,'window-glass',{estimated:true});
 }
 box('screen-cut-installation-plane',p.screenX,p.installationCutY,0,.35,.035,sw+.2,m.cut,'installation-cut-plane',{annotation:'剖切安装关系参考，不代表实际建筑梁',estimated:true});
 box('central-suspended-frame',p.screenX,p.screenBottom-.035,0,.11,sh+.07,sw+.07,m.dark,'suspended-screen-frame',{photoVisible:true,estimatedMounting:true});
 box('central-suspended-screen',p.screenX+.068,p.screenBottom,0,.026,sh,sw,m.screen,'suspended-screen',{nominalDiagonalInches:75,photoVisible:true,estimatedMounting:true});
 cylinder('screen-hanger',p.screenX,p.screenBottom+sh+.035,0,.022,p.installationCutY-p.screenBottom-sh-.035,m.steel,'screen-hanger',{estimatedMounting:true});
 root.userData.walkways={central:{zMin:-inner,zMax:inner},sides:[aisles[0],aisles[2]],referenceElevationOnly:true,front:{lecternZ:p.lecternZ,lecternFloorY:0,measured:false}};
 root.updateMatrixWorld(true);
 return {root,info,target:[0,1.35,0],suggestedDistance:29,interiorView:{position:[-3.7,1.9,0],target:[2.2,1.25,0],fov:65}};
}
