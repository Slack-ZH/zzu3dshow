import * as THREE from '../vendor/three.module.js';

const SOURCE='https://www7.zzu.edu.cn/glxy/info/1041/5094.htm';
// All dimensions here are photo-proportional references, never survey data.
export const NORTH_1203_REFERENCE={
 frontX:-4.6,wallHeight:3.6,halfWidth:6.15,cropRearX:2.2,
 boardWidth:5.4,boardHeight:2.08,boardBottom:.84,
 projectionWidth:3.28,projectionHeight:1.84,projectionZ:4.06,projectionBottom:.98,
 firstDeskX:-.65,referenceRows:2,referenceSeatsPerRow:8,rowPitch:1.12,
 seatPitch:.58,deskDepth:.40,deskHeight:.745,seatWidth:.45,seatDepth:.40,seatHeight:.44,
 lecternX:-3.15,lecternWidth:1.38,lecternDepth:.66,lecternHeight:.97,
 hangingX:-1.3,hangingZ:0,hangingWidth:1.68,hangingHeight:.95,hangingCenterY:3.0,
 hangingTiltDegrees:11,cutMountY:3.75
};
const matches=r=>r?.id==='north-1-203'&&r.buildingId==='north-1'&&r.floor===2&&r.number==='北1203';
export function getNorth1203Info(room){
 if(!matches(room))return null;
 return {title:'北1203 · 实景前区参考',viewLabel:'前墙与桌椅片段',sourceUrl:SOURCE,
  reconstructionStatus:'2026年9月前墙与木桌椅可见；完整座区、地坪和门窗待核',
  description:'依据2026年9月8日管理学院开学第一课的两张同室实景，独立恢复六块绿板、双投影幕、可见吊屏和中央讲桌。',
  notes:[
   '报道明确主校区北1-203单一会场，两位主讲人的题目与现场屏幕一致。楼栋与2层依据用户确认的北核心编号规则。',
   '中央为三列上下两层共六块绿色书写板，左右各一幅白色投影幕。幕面在板前，边缘有少量横向覆盖；不将投影幕替换成LED。',
   '两幅角度中至少可见一块前上方吊挂液晶屏，尚不能判定它们是否为同一块或全室总数。本片段只表达一块，中心位置与尺寸可调，不代表实际只有一块。',
   '中央浅灰金属柜式讲桌、浅木长桌和木色椅背来自本室实景；不套用南核心家具采购尺寸、蓝PP椅或白色旋转椅。所有尺寸均为比例估值。',
   '两排各八椅位只供观察家具片段，不代表真实排数、每排座数或通道。照片中的地面被人遮挡；水平底板只是模型支承，不表示本室为平层，未推测阶梯。',
   '投影机和吊屏数量、型号及安装位置尚未全部核定。北核心2026年采购总数不构成单间分配，未据此给本室套150英寸或南核LED尺寸。',
   '仅建前墙和可见物件；门窗、后墙、完整天花、全室座位与过道均待实景补充。吊杆上端连接透明安装剖切条，该条不表示真实建筑梁。',
   '讲桌柜底、木椅钢支架和桌下结构被人部分遮挡，采用连续落地的简化支撑；隐藏构造、折叠机构和精确轮廓待近景核定。'
  ]};
}
export function buildNorth1203(room){
 const info=getNorth1203Info(room);if(!info)return null;
 const p=NORTH_1203_REFERENCE,root=new THREE.Group();root.name='classroom-north-1203-visible-front';
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:2,units:'metres',kind:'independent-north1-photo-reference',sourceUrl:SOURCE,
  sourceImages:['assets/classrooms/research/north1203-glxy-2026-0908-a.jpeg','assets/classrooms/research/north1203-glxy-2026-0908-b.jpeg'],
  sources:[{title:'2026-09-08北1-203开学第一课两张实景',url:SOURCE}],
  partialReconstruction:true,modelIsSurveyed:false,completeRoomEnvelopeKnown:false,fullFloorPlacementKnown:false,displayCropIsBuildingPerimeter:false,
  floorGeometryVerified:false,levelBaseIsDisplaySupportOnly:true,singleRoomEquipmentAssignmentKnown:false,procurementDimensions:{},
  orientation:{front:'-X',audienceFaces:'-X',photoLeft:'+Z',photoRight:'-Z'},
  estimatedParameters:{...p,allDimensionsEstimated:true,actualRows:null,actualSeatsPerRow:null,actualAisleLayout:null,actualFloorProfile:null,actualSuspendedScreenCount:null},
  omitted:['unverified stairs and floor elevations','full seating and aisle layout','doors and windows','rear wall','full ceiling','whole-floor placement','folding mechanisms'],
  limitation:info.notes.join(' ')};
 const m={base:new THREE.MeshStandardMaterial({color:'#bebfb3',roughness:.96}),wall:new THREE.MeshStandardMaterial({color:'#e9e7d9',roughness:.92}),
  wood:new THREE.MeshStandardMaterial({color:'#d2bb8c',roughness:.73}),steel:new THREE.MeshStandardMaterial({color:'#68716a',roughness:.65,metalness:.12}),
  frame:new THREE.MeshStandardMaterial({color:'#9b9e8e',roughness:.6,metalness:.15}),board:new THREE.MeshStandardMaterial({color:'#245047',roughness:.98}),
  dark:new THREE.MeshStandardMaterial({color:'#252e2c',roughness:.8}),projection:new THREE.MeshStandardMaterial({color:'#e3e7db',roughness:.96}),
  display:new THREE.MeshStandardMaterial({color:'#55768a',emissive:'#203a4a',emissiveIntensity:.12,roughness:.54}),
  lectern:new THREE.MeshStandardMaterial({color:'#c4c9ab',roughness:.74}),cut:new THREE.MeshStandardMaterial({color:'#aab6a8',transparent:true,opacity:.20,roughness:.9})};
 function add(g,name,x,y,z,material,role,data={},parent=root){const mesh=new THREE.Mesh(g,material);mesh.name=name;mesh.position.set(x,y,z);mesh.userData={role,...data};mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function box(name,x,bottom,z,w,h,d,material,role,data={},parent=root){if([w,h,d].some(v=>!Number.isFinite(v)||v<=0))throw Error('Invalid solid '+name);return add(new THREE.BoxGeometry(w,h,d),name,x,bottom+h/2,z,material,role,data,parent);}
 function post(name,x,bottom,z,r,h,material,role,data={}){return add(new THREE.CylinderGeometry(r,r,h,16),name,x,bottom+h/2,z,material,role,data);}
 const estimated={dimensionsEstimated:true};
 box('display-support-only',(p.frontX-.13+p.cropRearX)/2,-.15,0,p.cropRearX-p.frontX+.13,.15,p.halfWidth*2,m.base,'display-support-base',{notVerifiedFloor:true});
 box('front-wall-visible-crop',p.frontX,0,0,.22,p.wallHeight,p.halfWidth*2,m.wall,'front-wall',{...estimated,notRoomPerimeter:true});
 const frameX=p.frontX+.16,faceX=frameX+.063;
 box('six-panel-writing-frame',frameX,p.boardBottom-.04,0,.10,p.boardHeight+.08,p.boardWidth+.08,m.frame,'writing-board-frame',estimated);
 const bw=(p.boardWidth-.08)/3,bh=(p.boardHeight-.035)/2;
 for(let col=0;col<3;col++)for(let row=0;row<2;row++)box(`green-board-${col}-${row}`,faceX,p.boardBottom+row*(bh+.035),(col-1)*(bw+.04),.026,bh,bw,m.board,'writing-board',{...estimated,col,row,photoVisible:true});
 // The projection housings stand in front of the board edge: deliberate
 // visual overlap in Z, separated solid geometry in X, as the photos show.
 for(const side of[-1,1]){
  const z=side*p.projectionZ,sx=p.frontX+.32;
  box('projection-border-'+side,sx,p.projectionBottom-.035,z,.10,p.projectionHeight+.07,p.projectionWidth+.07,m.dark,'projection-border',estimated);
  box('projection-face-'+side,sx+.063,p.projectionBottom,z,.026,p.projectionHeight,p.projectionWidth,m.projection,'projection-screen',{...estimated,photoVisible:true,nominalDiagonalInches:null});
  box('projection-roll-case-'+side,sx,p.projectionBottom+p.projectionHeight+.035,z,.14,.09,p.projectionWidth+.14,m.wall,'projection-housing',estimated);
  box('projection-wall-bracket-'+side,p.frontX+.18,p.projectionBottom+p.projectionHeight+.05,z,.14,.055,.12,m.frame,'projection-bracket',estimated);
 }
 for(const z of[-1.78,0,1.78]){
  const lx=p.frontX+.53,lightBottom=3.11,top=3.52;
  for(const dz of[-.45,.45])post('board-light-hanger-'+z+'-'+dz,lx,lightBottom+.07,z+dz,.012,top-lightBottom-.07,m.frame,'board-light-hanger',estimated);
  box('board-light-'+z,lx,lightBottom,z,.085,.07,1.45,m.wall,'board-light',estimated);
  box('board-light-cut-'+z,lx,top,z,.20,.025,1.55,m.cut,'installation-cut-plane',{notActualBuildingBeam:true});
 }
 box('wall-clock-case',p.frontX+.155,3.14,-3.23,.09,.33,.43,m.dark,'wall-clock',estimated);
 box('wall-clock-face',p.frontX+.21,3.19,-3.23,.02,.22,.33,m.display,'wall-clock-face',{...estimated,notLiveClock:true});
 const lx=p.lecternX,ld={...estimated,supportY:0,hiddenShapeEstimated:true};
 box('lectern-plinth',lx,0,0,.57,.045,.91,m.steel,'lectern-base',ld);
 box('lectern-cabinet',lx,.045,0,.55,p.lecternHeight-.115,.89,m.lectern,'lectern',ld);
 box('lectern-top',lx,p.lecternHeight-.07,0,p.lecternDepth,.07,p.lecternWidth,m.lectern,'lectern-top',ld);
 box('lectern-front-rim',lx+p.lecternDepth/2-.025,p.lecternHeight,0,.05,.12,p.lecternWidth,m.lectern,'lectern-lip',ld);
 box('lectern-visible-control',lx-.05,p.lecternHeight,0,.24,.035,.43,m.dark,'lectern-control',{...estimated,supportY:p.lecternHeight});
 const width=p.referenceSeatsPerRow*p.seatPitch;
 for(let row=0;row<p.referenceRows;row++){
  const x=p.firstDeskX+row*p.rowPitch,d={...estimated,rowIndex:row,supportY:0,notCompleteRow:true};
  box('desk-top-'+row,x+p.deskDepth/2,p.deskHeight-.032,0,p.deskDepth,.032,width,m.wood,'desk-top',d);
  box('desk-under-rail-'+row,x+.22,p.deskHeight-.077,0,.12,.045,width-.08,m.steel,'desk-rail',d);
  for(const z of[-width/2+.12,-width/6,width/6,width/2-.12]){
   box(`desk-foot-${row}-${z}`,x+.22,0,z,.34,.035,.075,m.steel,'desk-foot',d);
   box(`desk-leg-${row}-${z}`,x+.22,.035,z,.065,p.deskHeight-.112,.065,m.steel,'desk-leg',d);
  }
  for(let seat=0;seat<p.referenceSeatsPerRow;seat++){
   const z=-width/2+(seat+.5)*p.seatPitch,cx=x+.72,id=`${row}-${seat}`,sd={...d,seatIndex:seat,hiddenFrameEstimated:true};
   for(const dz of[-.165,.165]){
    box('chair-foot-'+id+'-'+dz,cx,0,z+dz,.36,.03,.055,m.steel,'chair-foot',sd);
    box('chair-leg-'+id+'-'+dz,cx,.03,z+dz,.05,p.seatHeight-.065,.045,m.steel,'chair-leg',sd);
   }
   box('chair-seat-rail-'+id,cx,p.seatHeight-.035,z,.11,.035,.405,m.steel,'chair-seat-rail',sd);
   box('wood-seat-'+id,cx,p.seatHeight,z,p.seatDepth,.028,p.seatWidth,m.wood,'chair-seat',sd);
   const shape=new THREE.Shape(),w=p.seatWidth,h=.31,r=.035;
   shape.moveTo(-w/2+r,0);shape.lineTo(w/2-r,0);shape.quadraticCurveTo(w/2,0,w/2,r);shape.lineTo(w/2,h-r);shape.quadraticCurveTo(w/2,h,w/2-r,h);shape.lineTo(-w/2+r,h);shape.quadraticCurveTo(-w/2,h,-w/2,h-r);shape.lineTo(-w/2,r);shape.quadraticCurveTo(-w/2,0,-w/2+r,0);shape.closePath();
   const g=new THREE.ExtrudeGeometry(shape,{depth:.026,bevelEnabled:false,curveSegments:4});g.rotateY(Math.PI/2);
   add(g,'wood-chair-back-'+id,cx+p.seatDepth/2-.026,p.seatHeight+.028,z,m.wood,'chair-back',sd);
  }
 }
 const group=new THREE.Group();group.name='one-visible-hanging-display-reference';group.position.set(p.hangingX,p.hangingCenterY,p.hangingZ);group.rotation.z=-THREE.MathUtils.degToRad(p.hangingTiltDegrees);root.add(group);
 box('hanging-frame',0,-p.hangingHeight/2-.035,0,.10,p.hangingHeight+.07,p.hangingWidth+.07,m.dark,'suspended-screen-frame',estimated,group);
 box('hanging-face',.063,-p.hangingHeight/2,0,.026,p.hangingHeight,p.hangingWidth,m.display,'suspended-screen',{...estimated,totalCountUnknown:true,positionEstimated:true},group);
 group.updateMatrixWorld(true);
 const top=new THREE.Vector3(0,p.hangingHeight/2+.035,0).applyMatrix4(group.matrixWorld);
 post('hanging-screen-post',top.x,top.y,top.z,.02,p.cutMountY-top.y,m.steel,'screen-hanger',estimated);
 box('hanging-screen-mount-cut',top.x,p.cutMountY,top.z,.30,.035,1.8,m.cut,'installation-cut-plane',{notActualBuildingBeam:true});
 // The left photograph exposes one projector body. No unseen second unit is
 // inferred from the pair of screens; its precise offset remains adjustable.
 box('visible-projector',-3.65,3.04,4.03,.47,.22,.68,m.dark,'projector',{...estimated,totalCountUnknown:true});
 post('projector-post',-3.65,3.26,4.03,.025,p.cutMountY-3.26,m.frame,'projector-hanger',estimated);
 box('projector-mount-cut',-3.65,p.cutMountY,4.03,.60,.035,.80,m.cut,'installation-cut-plane',{notActualBuildingBeam:true});
 root.userData.walkways={type:'display-fragment-clearance-only',actualRoomAislesKnown:false};
 root.updateMatrixWorld(true);
 return {root,info,target:[-1.4,1.55,0],suggestedDistance:23,
  interiorView:{position:[11.4,2.05,0],target:[p.frontX,1.80,0],fov:70}};
}
