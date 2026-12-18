import * as THREE from './vendor/three.module.js';
import {getSouth1106Info,buildSouth1106} from './classroom-south1106.js';
import {getSouth1104Info,buildSouth1104} from './classroom-south1104.js';
import {additionalClassroomModels} from './classrooms/registry.js';

// Each room has its own evidence checks and geometry builder. Sharing a
// furniture specification does not register a different room's floor plan.
const CLASSROOM_MODELS=[
 ...additionalClassroomModels,
 {info:getSouth1104Info,build:buildSouth1104},
 {info:getSouth1105Info,build:buildSouth1105},
 {info:getSouth1106Info,build:buildSouth1106}
];
export function getClassroomModelInfo(room){
 for(const model of CLASSROOM_MODELS){const info=model.info(room);if(info)return info;}
 return null;
}
export function buildClassroomModel(room){
 const model=CLASSROOM_MODELS.find(candidate=>candidate.info(room));
 return model?model.build(room):null;
}

// These two preview APIs also accept illustrative layouts. The evidence ledger
// and independent room exports continue to use the room-specific APIs above.
const SOUTH_1103_ROOM={id:'south-1-103',buildingId:'south-1',floor:1,number:'南1103'};
const templateModels=new Map();

function southCounterpart(room){
 const buildingId=room.buildingId.replace(/^north-/, 'south-');
 if(room.sourceRoom?.buildingId===buildingId && room.sourceRoom.floor===room.floor &&
    getClassroomModelInfo(room.sourceRoom)) return room.sourceRoom;
 const match=/^北(\d)(\d)(\d{2})$/u.exec(room.number);
 if(!match || Number(match[2])!==room.floor || buildingId.split('-')[1][0]!==match[1])return null;
 const number='南'+match.slice(1).join('');
 // Some early catalog entries use all four digits after the building ID.
 for(const suffix of [number.slice(2),number.slice(1)]){
  const candidate={buildingId,number,floor:room.floor,id:buildingId+'-'+suffix};
  if(getClassroomModelInfo(candidate))return candidate;
 }
 return null;
}

function previewTemplate(room,useSouth1103){
 if(!room?.id || !room.number || !Number.isInteger(room.floor) || room.floor<1)return null;
 if(getClassroomModelInfo(room) && (!useSouth1103 || room.id===SOUTH_1103_ROOM.id))return null;
 if(room.buildingId==='south-1' && !room.previewOnly)return {source:SOUTH_1103_ROOM,mirrored:false};
 if(!/^north-(1|2[ew]|3[ew]|4|5|6)$/.test(room.buildingId))return null;
 const source=useSouth1103?SOUTH_1103_ROOM:(southCounterpart(room)||SOUTH_1103_ROOM);
 return {source,mirrored:true};
}

function templateInfo(room,{source,mirrored}){
 const basis=source.number+(mirrored?'镜像':'');
 return {
  title:room.number+' · 基础三维预览',previewKind:'template',templateRoomNumber:source.number,
  templateRoomId:source.id,mirrored,viewLabel:basis+'基础预览',evidenceLabel:'模板参照 · '+source.number,
  reconstructionStatus:room.previewOnly?'南侧教室的对称预览位，北侧门牌待核。':
   getClassroomModelInfo(room)?'正在查看'+basis+'布局，可切换回本室实景参考。':'采用'+basis+'布局，本室实际排布待核。',
  description:'桌椅与前墙配置沿用'+source.number+'三维模型中可见的部分。',
  notes:[mirrored?'当前布局按南北对称关系翻转。':'当前布局取自南核1号楼的南1103。',
   '屏幕、桌椅数量和通道位置沿用参照教室。']
 };
}

export function getClassroomPreviewInfo(room,{useSouth1103=false}={}){
 const template=previewTemplate(room,useSouth1103);
 return template?templateInfo(room,template):getClassroomModelInfo(room);
}

export function buildClassroomPreview(room,{useSouth1103=false}={}){
 const template=previewTemplate(room,useSouth1103);
 if(!template)return buildClassroomModel(room);
 const {source,mirrored}=template;
 let prototype=templateModels.get(source.id);
 if(!prototype){
  prototype=buildClassroomModel(source);
  // The prototype is private. Only geometry/materials are shared by clones;
  // per-room tags and room-specific evidence stay on independent models.
  prototype.root.traverse(node=>{
   const {role}=node.userData;
   node.userData=role?{role}:{};
  });
  templateModels.set(source.id,prototype);
 }
 const info=templateInfo(room,template),root=prototype.root.clone();
 root.name='classroom-preview-'+room.id;
 root.userData={kind:'classroom-layout-template',roomId:room.id,buildingId:room.buildingId,
  floor:room.floor,templateRoomId:source.id,templateRoomNumber:source.number,mirrored,
  previewOnly:!!room.previewOnly,modelIsSurveyed:false,fullFloorPlacementKnown:false};
 // The campus's north-south axis is Z. Three.js handles negative-determinant
 // meshes by reversing the winding for rendering, preserving front faces.
 if(mirrored)root.scale.z=-1;
 root.updateMatrixWorld(true);
 const reflect=([x,y,z])=>[x,y,mirrored?-z:z];
 const view=prototype.interiorView||{position:[7,3.25,1.4],target:[-8,1.7,0],fov:55};
 return {root,info,suggestedDistance:prototype.suggestedDistance,target:reflect(prototype.target),
  overviewDirection:reflect([1,.95,1.2]),planDirection:reflect([0,1,.001]),
  interiorView:{...view,position:reflect(view.position),target:reflect(view.target)}};
}

const SOURCE='https://zhecheng.zfcg.henan.gov.cn/cmsweb81e27e/nas/webfile2024/henan/rootfiles/2025/05/26/243e00fe437c4ad0893f1ca34dc7e262.pdf#page=95';
export const SOUTH_1105_PLAN={
 axisWidth:21.812,radialDepth:15,sectorDegrees:3.42,lowerAxisSegment:7.2,
 cutHeight:1.2,wallThickness:.28,columnWidth:.62,slabThickness:.18,
 doorFractions:[[.046,.100],[.892,.977]],
 // Adjustable display reconstruction, not an inventory or surveyed heights.
 rows:11,rowPitch:1.1,tierRise:.16,seatsPerBlock:7,seatPitch:.7,
 centralAisleWidth:1.4,seatZoneHalfWidth:6,tableOuterZ:5.6,
 frontArcX:-4.7,arcBow:1.8,frontPlatformHeight:.16,
 rearEntrySteps:6,rearEntryRun:1.55,
 deskDepth:.45,deskHeight:.76,chairWidth:.51,chairDepth:.48,chairHeight:.835,
 lecternWidth:1.8,lecternDepth:.75,lecternHeight:.99,
 ledWidth:8.4,ledHeight:2.36,ledBottom:1.05
};
function matches(room){return room?.id==='south-1-1105'&&room.buildingId==='south-1'&&room.floor===1&&room.number==='南1105';}
function getSouth1105Info(room){
 if(!matches(room))return null;
 return {title:'南1105 · 改造后室内重建',viewLabel:'2025改造后参考模型',reconstructionStatus:'阶梯高度、准确排数与设备位置待实测',sourceUrl:SOURCE,
  description:'按同室实景与2025采购资料重建阶梯、桌椅、讲台及LED大屏；排布和高差含可调整估值，未完成逐项实测。',
  notes:[
   '前墙在参考图左侧，座区向右后方升高；依据同室门窗、前墙及座区实景交叉定位。',
   '采用改造后LED大屏，不沿用2017/2023旧黑板与幕布；设备采购规格不等于实测安装位置。',
   '桌700×450×760mm、椅510×480×835mm、排距1100mm据采购规格；连续桌板按700mm模块表达。',
   '11排、每排两组各7个椅位是保守可调显示排布，不是实际座位统计，也未对两间436套采购数均分。',
   '单阶160mm、中央通道位置及1400mm宽度、讲台尺寸、后门6级短梯及入口标高均为待核复原参数；低分辨率照片不能核定中间通道精确布置。',
   '讲桌按1800×750mm及800–1180mm升降范围的990mm展示高度建立；前墙LED按不小于8400×2360mm规格表达，位置与安装高度待核。',
   '墙柱采用查看内部的剖切高度；窗高、顶棚及整层中的位置未建。图示范围与采购建筑面积口径仍不一致。'
  ]};
}
function buildSouth1105(room){
 const info=getSouth1105Info(room);if(!info)return null;
 const p=SOUTH_1105_PLAN,half=THREE.MathUtils.degToRad(p.sectorDegrees/2);
 const outer=p.axisWidth/(2*Math.sin(half)),inner=outer-p.radialDepth,origin=(outer+inner)/2;
 const polar=(r,t)=>[r*Math.sin(t),r*Math.cos(t)-origin],thetaAt=u=>-half+2*half*u;
 const root=new THREE.Group();root.name='classroom-south-1105';
 const rearLevel=p.rows*p.tierRise,rearEntryBase=rearLevel-p.rearEntrySteps*p.tierRise;
 root.userData={roomId:room.id,buildingId:room.buildingId,floor:1,units:'metres',kind:'photo-and-procurement-interior-reconstruction',sourceUrl:SOURCE,
  sourcePdfPage:95,sourcePrintedPage:94,axisWidth:p.axisWidth,radialDepth:p.radialDepth,sectorDegrees:p.sectorDegrees,
  cutHeight:p.cutHeight,cutHeightIsRealStoreyHeight:false,fullFloorPlacementKnown:false,modelIsSurveyed:false,
  orientation:{front:'-X',audienceFaces:'-X',rear:'+X',corridorSide:'-Z',exteriorWindowSide:'+Z'},
  adjustableEstimates:{rows:p.rows,displaySeatsPerRow:p.seatsPerBlock*2,tierRise:p.tierRise,centralAisleWidth:p.centralAisleWidth,frontPlatformHeight:p.frontPlatformHeight,rearEntrySteps:p.rearEntrySteps,rearEntryBase,rearLevel,lecternDisplayHeight:p.lecternHeight,ledBottom:p.ledBottom},
  estimatedParametersStatus:'由照片比例及图纸排距推定的可调整参数；未逐个核实；显示椅位不是实际座位统计',
  omitted:['measured step elevations','verified per-row seat counts','actual storey/window heights','ceiling','whole-floor placement'],limitation:info.notes.join(' ')};
 const materials={slab:new THREE.MeshStandardMaterial({color:'#e1dfd5',roughness:.95}),tier:new THREE.MeshStandardMaterial({color:'#d0cec6',roughness:.9}),tierSide:new THREE.MeshStandardMaterial({color:'#91988f',roughness:.95}),
  wall:new THREE.MeshStandardMaterial({color:'#e7e3da',roughness:.85}),column:new THREE.MeshStandardMaterial({color:'#bdb9af',roughness:.85}),
  wood:new THREE.MeshStandardMaterial({color:'#c79b65',roughness:.68}),chair:new THREE.MeshStandardMaterial({color:'#d5d7d3',roughness:.72}),
  metal:new THREE.MeshStandardMaterial({color:'#454c4a',roughness:.68}),lectern:new THREE.MeshStandardMaterial({color:'#697370',roughness:.55}),
  screen:new THREE.MeshStandardMaterial({color:'#223f48',roughness:.5,emissive:'#11212a',emissiveIntensity:.45}),screenFrame:new THREE.MeshStandardMaterial({color:'#313735',roughness:.65}),
  threshold:new THREE.MeshStandardMaterial({color:'#ad8856',roughness:.8})};
 function solid(name,polygon,bottom,height,material,role,data={}){
  const shape=new THREE.Shape();polygon.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();
  const geometry=new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1});geometry.rotateX(Math.PI/2);geometry.translate(0,bottom+height,0);
  const surface=['tier','aisle-step','rear-walkway'].includes(role)?[material,materials.tierSide]:material;
  const mesh=new THREE.Mesh(geometry,surface);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={role,...data};root.add(mesh);return mesh;
 }
 function box(name,x,y,z,w,h,d,material,role,data={},angle=0){const surface=['aisle-step','front-platform','entry-landing'].includes(role)?[materials.tierSide,materials.tierSide,material,material,materials.tierSide,materials.tierSide]:material;const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),surface);mesh.name=name;mesh.position.set(x,y+h/2,z);mesh.rotation.y=angle;mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={role,...data};root.add(mesh);return mesh;}
 function band(r,w,a,b,n=32){const result=[];for(let i=0;i<=n;i++)result.push(polar(r+w/2,a+(b-a)*i/n));for(let i=n;i>=0;i--)result.push(polar(r-w/2,a+(b-a)*i/n));return result;}
 const pad=.34,footprint=[];
 for(let i=0;i<=48;i++)footprint.push(polar(outer+pad,-half-pad/outer+(2*half+2*pad/outer)*i/48));
 for(let i=48;i>=0;i--)footprint.push(polar(inner-pad,-half-pad/outer+(2*half+2*pad/outer)*i/48));
 solid('plan-footprint-slab',footprint,-p.slabThickness,p.slabThickness,materials.slab,'floor-slab');
 const baseArc=z=>p.frontArcX-p.arcBow*(z/6.6)**2;
 const tangent=z=>-2*p.arcBow*z/(6.6**2);
 const rowFront=(row,z)=>baseArc(z)+row*p.rowPitch;
 function strip(front,back,z0,z1,n=32){const poly=[];for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n;poly.push([front(z),z]);}for(let i=n;i>=0;i--){const z=z0+(z1-z0)*i/n;poly.push([back(z),z]);}return poly;}
 function floorNear(x,z){if(x<baseArc(z))return 0;return Math.min(rearLevel,(Math.floor((x-baseArc(z))/p.rowPitch)+1)*p.tierRise);}
 // Preserve the source plan's wall axes, columns, and two door openings.
 const columnAngles=[-half,-half/3,half/3,half];
 function wallArc(radius,doors,name){const cuts=columnAngles.map(t=>[t-p.columnWidth/(2*radius),t+p.columnWidth/(2*radius)]).concat(doors).sort((a,b)=>a[0]-b[0]);let start=-half;
  for(const [lo,hi]of[...cuts,[half,half]]){if(lo>start+1e-6){const end=Math.min(lo,half),middle=(start+end)/2,[x,z]=polar(radius,middle);solid(name+'-'+root.children.length,band(radius,p.wallThickness,start,end),0,floorNear(x,z)+p.cutHeight,materials.wall,'cut-wall');}start=Math.max(start,hi);if(start>=half)break;}}
 wallArc(inner,p.doorFractions.map(([a,b])=>[thetaAt(a),thetaAt(b)]),'corridor-wall');wallArc(outer,[],'window-side-cut-wall');
 const middleRadius=outer-p.lowerAxisSegment;
 for(const theta of[-half,half])for(const[a,b]of[[inner+p.columnWidth/2,middleRadius-p.columnWidth/2],[middleRadius+p.columnWidth/2,outer-p.columnWidth/2]]){
  const normal=[Math.cos(theta)*p.wallThickness/2,-Math.sin(theta)*p.wallThickness/2],pa=polar(a,theta),pb=polar(b,theta);
  solid('end-wall-'+root.children.length,[[pa[0]+normal[0],pa[1]+normal[1]],[pb[0]+normal[0],pb[1]+normal[1]],[pb[0]-normal[0],pb[1]-normal[1]],[pa[0]-normal[0],pa[1]-normal[1]]],0,theta<0?3.65:rearLevel+p.cutHeight,materials.wall,'cut-wall',{displayHeightOnly:true});
 }
 const columns=[];for(const r of[inner,outer])for(const t of columnAngles)columns.push([r,t]);for(const t of[-half,half])columns.push([middleRadius,t]);
 columns.forEach(([r,t],i)=>{const[x,z]=polar(r,t);box('column-cut-'+(i+1),x,0,z,p.columnWidth,t<-.99*half?3.65:floorNear(x,z)+p.cutHeight,p.columnWidth,materials.column,'cut-column',{},-t);});
 p.doorFractions.forEach(([a,b],i)=>solid('door-opening-marker-'+(i+1),band(inner,p.wallThickness,thetaAt(a),thetaAt(b),12),i?rearEntryBase:0,.018,materials.threshold,'door-opening-marker',{isPhysicalDoor:false}));
 // Each seating platform is a real solid above the preceding level. Side and
 // centre circulation use two half-risers per row to keep foot travel continuous.
 const aisleBands=[[-7.1,-6],[-.7,.7],[6,7.1]];
 for(let row=0;row<p.rows;row++){
  const supportY=(row+1)*p.tierRise;
  for(const[z0,z1]of[[-6,-.7],[.7,6]])solid(`tier-${row}-${z0<0?'left':'right'}`,strip(z=>rowFront(row,z),z=>rowFront(row+1,z),z0,z1),0,supportY,materials.tier,'tier',{rowIndex:row,supportY,estimated:true});
  for(let a=0;a<aisleBands.length;a++)for(let sub=0;sub<2;sub++){
   const[z0,z1]=aisleBands[a],height=(row+(sub+1)/2)*p.tierRise;
   solid(`aisle-step-${a}-${row}-${sub}`,strip(z=>rowFront(row,z)+sub*p.rowPitch/2,z=>rowFront(row,z)+(sub+1)*p.rowPitch/2,z0,z1),0,height,materials.tier,'aisle-step',{rowIndex:row,aisle:a,substep:sub,supportY:height,estimated:true});
  }
  // Tables face -X and use continuous curved tops, split by the centre aisle.
  for(const[side,z0,z1]of[['left',-5.6,-.7],['right',.7,5.6]]){
   solid(`desk-top-${row}-${side}`,strip(z=>rowFront(row,z)+.08,z=>rowFront(row,z)+.08+p.deskDepth,z0,z1),supportY+p.deskHeight-.045,.045,materials.wood,'desk-top',{rowIndex:row,supportY,procurementDepth:p.deskDepth,procurementHeight:p.deskHeight});
   solid(`desk-apron-${row}-${side}`,strip(z=>rowFront(row,z)+.095,z=>rowFront(row,z)+.125,z0,z1),supportY+.375,.34,materials.wood,'desk-apron',{rowIndex:row,supportY,procurementBottomClearance:[.35,.4]});
  }
  for(const side of[-1,1])for(let seat=0;seat<p.seatsPerBlock;seat++){
   const z=side*(1.05+seat*p.seatPitch),front=rowFront(row,z),phi=Math.atan(tangent(z));
   const position=(x,dz)=>[front+x*Math.cos(phi)+dz*Math.sin(phi),z-x*Math.sin(phi)+dz*Math.cos(phi)];
   for(const depth of[.18,.43]){const[x,lz]=position(depth,0);box(`desk-leg-${row}-${side}-${seat}-${depth}`,x,supportY,lz,.045,p.deskHeight-.045,.045,materials.metal,'desk-leg',{rowIndex:row,supportY});}
   const chairX=front+.81,chairZ=z,chairPart=(name,dx,dz,bottom,w,h,d,material,role)=>box(name,chairX+dx*Math.cos(phi)+dz*Math.sin(phi),supportY+bottom,chairZ-dx*Math.sin(phi)+dz*Math.cos(phi),w,h,d,material,role,{rowIndex:row,supportY,estimatedPlacement:true},phi);
   chairPart(`chair-seat-${row}-${side}-${seat}`,0,0,.435,p.chairDepth,.045,p.chairWidth,materials.chair,'chair-seat');
   chairPart(`chair-back-${row}-${side}-${seat}`,.205,0,.48,.045,p.chairHeight-.48,p.chairWidth,materials.chair,'chair-back');
   for(const dx of[-.17,.17])for(const dz of[-.19,.19])chairPart(`chair-leg-${row}-${side}-${seat}-${dx}-${dz}`,dx,dz,0,.035,.435,.035,materials.metal,'chair-leg');
  }
 }
 // Rear circulation joins the top row; a cutout keeps the entrance flight free
 // of a hidden full-height platform underneath its lower treads.
 const rightEdge=z=>(origin+z)*Math.tan(half)-.38;
 solid('rear-walkway-main',strip(z=>rowFront(p.rows,z),rightEdge,-5.55,7.1),0,rearLevel,materials.tier,'rear-walkway',{supportY:rearLevel});
 solid('rear-walkway-entry-side',strip(z=>rowFront(p.rows,z),()=>8.9,-7.1,-5.55),0,rearLevel,materials.tier,'rear-walkway',{supportY:rearLevel});
 const entryWidth=1.38,entryX=9.59;
 box('rear-door-landing',entryX,0,-7.34,entryWidth,rearEntryBase,.48,materials.tier,'entry-landing',{supportY:rearEntryBase,estimated:true});
 for(let step=0;step<p.rearEntrySteps;step++){
  const run=p.rearEntryRun/p.rearEntrySteps,height=rearEntryBase+(step+1)*p.tierRise;
  box('rear-entry-step-'+step,entryX,0,-7.1+run*(step+.5),entryWidth,height,run,materials.tier,'aisle-step',{aisle:'rear-entry',stepIndex:step,supportY:height,estimated:true});
 }
 // Raised front platform and an adjustable-height lectern, according to the
 // new procurement size. Platform size and exact equipment positions are estimates.
 box('front-platform',-9.08,0,0,2.18,p.frontPlatformHeight,10.1,materials.slab,'front-platform',{supportY:p.frontPlatformHeight,estimated:true});
 const ly=p.frontPlatformHeight;
 // Procurement: one storage-cabinet side and one open I-frame side.
 box('lectern-cabinet-base',-8.95,ly,.55,.65,.06,.65,materials.metal,'lectern-base',{supportY:ly});
 box('lectern-storage-cabinet',-8.95,ly+.06,.55,.65,p.lecternHeight-.11,.65,materials.lectern,'lectern',{supportY:ly,displayHeight:p.lecternHeight,heightRange:[.8,1.18]});
 box('lectern-i-foot',-8.95,ly,-.6,.68,.06,.12,materials.metal,'lectern-leg',{supportY:ly});
 box('lectern-i-upright',-8.95,ly+.06,-.6,.10,p.lecternHeight-.17,.12,materials.lectern,'lectern-leg',{supportY:ly});
 box('lectern-i-top',-8.95,ly+p.lecternHeight-.11,-.6,.68,.06,.12,materials.metal,'lectern-leg',{supportY:ly});
 box('lectern-front-apron',-8.64,ly+.48,-.3125,.045,.40,1.075,materials.lectern,'lectern-apron',{supportY:ly});
 box('lectern-top',-8.95,ly+p.lecternHeight-.05,0,p.lecternDepth,.05,p.lecternWidth,materials.wood,'lectern-top',{supportY:ly});
 // The current front wall uses an LED display; no historic green boards/screens.
 box('led-border',-10.28,p.ledBottom-.06,0,.12,p.ledHeight+.12,p.ledWidth+.12,materials.screenFrame,'led-frame',{estimatedMounting:true});
 box('front-led-panel',-10.207,p.ledBottom,0,.026,p.ledHeight,p.ledWidth,materials.screen,'led-panel',{procurementMinimum:[p.ledWidth,p.ledHeight],estimatedMounting:true,facing:'+X'});
 // Historic images show a rear guardrail. Length and height remain adjustable.
 // Start beyond the whole entrance flight and its landing edge.
 for(let i=0;i<=10;i++)box('rear-rail-post-'+i,10.12,rearLevel,-5.2+i*1.1,.045,1.02,.045,materials.metal,'rear-railing',{supportY:rearLevel,estimated:true});
 box('rear-rail-top',10.12,rearLevel+.98,.3,.045,.045,11.05,materials.metal,'rear-railing',{estimated:true});
 box('rear-rail-mid',10.12,rearLevel+.52,.3,.035,.035,11.05,materials.metal,'rear-railing',{estimated:true});
 root.userData.walkways={central:{zMin:-.7,zMax:.7,rowPitch:p.rowPitch,halfStepsPerRow:2},sides:[[-7.1,-6],[6,7.1]],rearEntry:{xCenter:entryX,width:entryWidth,zStart:-7.1,zEnd:-5.55,baseLevel:rearEntryBase,topLevel:rearLevel}};
 root.updateMatrixWorld(true);return {root,info,suggestedDistance:40,target:[0,1.25,0]};
}
