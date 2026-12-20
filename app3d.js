import {mountExplorer} from './explorer-ui.js';
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {buildCampus,districts,world} from './campus-model.js';
import {VR_SOURCE,VR_REFERENCES,VR_LANDMARK_VIEWS} from './vr-evidence.js';
import {teachingBuildings,TEACHING_AXIS} from './teaching-layout.js';
import {createClassroomExplorer} from './classroom-ui.js';
import {buildClassroomPreview,getClassroomModelInfo} from './classroom-model.js';
import {hasFloorPreviews,getFloorPreviewRooms} from './classrooms/floor-rooms.js';
import {createFloorGallery} from './classrooms/floor-gallery.js';
import {prepareFloorSection} from './classrooms/floor-section.js';
import {LOCAL_EXTERIORS} from './local-exteriors.js';
import {districtReferences21} from './photo-sites21.js';
import {createResidenceUI,appendGuide} from './residence-ui.js';
import {gardens} from './residences.js';
import {MEIHU_BRIDGES} from './meihu-bridges.js';
const $=s=>document.querySelector(s),canvas=$('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true});
renderer.localClippingEnabled=true;
renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=760?1.45:2));renderer.setClearColor('#e7ece4');renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
const scene=new THREE.Scene();scene.fog=new THREE.Fog('#e7ece4',3500,6500);
const camera=new THREE.PerspectiveCamera(36,1,2,9000);camera.position.set(1200,1550,1750);
const controls=new OrbitControls(camera,canvas);controls.target.set(0,0,-10);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=25;controls.maxDistance=3600;controls.maxPolarAngle=Math.PI*.485;controls.autoRotateSpeed=.35;
scene.add(new THREE.HemisphereLight('#f7fbff','#96a6a1',1.77));let sun=new THREE.DirectionalLight('#fff3dc',2.58);sun.position.set(-700,1400,700);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-900,right:900,top:1200,bottom:-1200,near:10,far:4000});sun.shadow.normalBias=1.2;sun.shadow.bias=-.00028;scene.add(sun);
const campus=buildCampus();scene.add(campus.root);
// Campus geometry is static until a floor view changes; avoid redrawing the
// entire shadow atlas on every camera movement.
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
const floor=new THREE.Mesh(new THREE.PlaneGeometry(20000,20000),new THREE.MeshBasicMaterial({color:'#e4edeb',toneMapped:false}));floor.rotation.x=-Math.PI/2;floor.position.y=-14;floor.receiveShadow=true;scene.add(floor);
const compass=new THREE.GridHelper(3000,30,'#d1dacb','#dce3d6');compass.position.y=-13.7;compass.visible=false;scene.add(compass);
let selectedBuilding=null,selectedFloor=null,connectionsHighlighted=false;
let roomExplorer=null;
let activeClassroom=null,classroomReturnView=null;
let floorGallery=null,floorGalleryReturn=null;
const galleryLabels=document.createElement('div');galleryLabels.className='floor-preview-labels';
const galleryListButton=document.createElement('button');
galleryListButton.type='button';galleryListButton.className='floor-preview-list-toggle';
galleryListButton.textContent='楼层与教室';galleryListButton.setAttribute('aria-controls','detail');
galleryListButton.onclick=()=>{
 const visible=canvas.parentElement.classList.toggle('floor-list-open');
 galleryListButton.textContent=visible?'收起列表':'楼层与教室';
 galleryListButton.setAttribute('aria-expanded',String(visible));
};
canvas.parentElement.append(galleryLabels,galleryListButton);
let activeExterior=null,exteriorReturnView=null,exteriorToolbar=null;
const exteriorModels=new Map();
const classroomModels=new Map();
const classroomToolbar=document.createElement('div');classroomToolbar.className='classroom-scene-tools';classroomToolbar.hidden=true;
classroomToolbar.innerHTML='<button id="roomReturnFloor" type="button">← 返回楼层</button><button id="roomView3D" type="button">三维全貌</button><button id="roomViewPlan" type="button">俯视布局</button><button id="roomViewInterior" type="button">室内视角</button><button id="roomInfoToggle" type="button" aria-expanded="false">教室信息</button><span>拖动环绕 · 滚轮缩放 · 右键平移</span>';
canvas.parentElement.append(classroomToolbar);
$('#roomReturnFloor').onclick=()=>roomExplorer?.closeRoom();
$('#roomView3D').onclick=()=>frameClassroom(false);
$('#roomViewPlan').onclick=()=>frameClassroom(true);
$('#roomViewInterior').onclick=()=>{
 if(!activeClassroom)return;top=false;classroomViewportDistance();
 const view=activeClassroom.model.interiorView;
 camera.fov=view?.fov||42;camera.updateProjectionMatrix();
 const target=new THREE.Vector3(...(view?.target||[2.5,1.3,0]));
 const offset=view?new THREE.Vector3(...view.position).sub(target):new THREE.Vector3(-10.1,1.1,4.9);
 fly(target,offset.length(),offset);
 $('#roomView3D').classList.remove('active');$('#roomViewPlan').classList.remove('active');$('#roomViewInterior').classList.add('active');$('#viewMode').textContent='WebGL · 室内视角';
};
$('#roomInfoToggle').onclick=()=>{const open=canvas.parentElement.classList.toggle('room-info-open');$('#roomInfoToggle').setAttribute('aria-expanded',String(open));if(open){const panel=$('#detail'),info=$('#selectedClassroom');if(info)panel.scrollTop+=info.getBoundingClientRect().top-panel.getBoundingClientRect().top-18;}};

function classroomChrome(){
 if(!activeClassroom)return;
 const {room,model}=activeClassroom;$('#viewTitle').textContent=room.number+' · 三维教室';$('#viewDesc').textContent=model.info.viewLabel||'2025改造后参考模型 · 局部尺寸待实测';$('#viewMode').textContent='WebGL · 教室3D';$('#level').textContent='教室三维空间';canvas.parentElement.classList.add('room-scene-active');
 $('#labels').style.display='none';$('.view-tools').hidden=true;$('.source-bar').hidden=true;$('.bottom-hint').hidden=true;classroomToolbar.hidden=false;
 canvas.setAttribute('aria-label',room.number+'教室三维模型，可拖动旋转、平移和缩放');
 $('#flat').title='切换教室俯视与三维';
 $('.mode small').textContent=model.info.evidenceLabel || '改造资料与实景核对';
}
function roomDirection(model,plan=false){
 return new THREE.Vector3(...(plan?(model.planDirection||[0,1,.001]):(model.overviewDirection||[1,.95,1.2])));
}
function frameClassroom(plan=false){
 if(!activeClassroom)return;const model=activeClassroom.model;top=plan;
 camera.fov=42;camera.updateProjectionMatrix();
 fly(new THREE.Vector3(...model.target),classroomViewportDistance(),roomDirection(model,plan));
 $('#roomView3D').classList.toggle('active',!plan);$('#roomViewPlan').classList.toggle('active',plan);$('#roomViewInterior').classList.remove('active');$('#viewMode').textContent=plan?'WebGL · 教室俯视':'WebGL · 教室3D';
}
function classroomViewportDistance(){
 const rect=canvas.getBoundingClientRect(),panel=$('#detail');
 const reserved=innerWidth>760?Math.min(rect.width*.48,panel.getBoundingClientRect().width+(parseFloat(getComputedStyle(panel).right)||0)):0;
 if(reserved)camera.setViewOffset(rect.width,rect.height,reserved/2,0,rect.width,rect.height);else camera.clearViewOffset();
 const radius=new THREE.Box3().setFromObject(activeClassroom.model.root).getBoundingSphere(new THREE.Sphere()).radius;
 const halfAngle=Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.min((rect.width-reserved)/rect.height,.82));
 return Math.max(activeClassroom.model.suggestedDistance,radius/Math.sin(halfAngle)*1.08);
}
function enterClassroom(room,{useSouth1103=false}={}){
 invalidate();
 leaveExterior();
 let model=!useSouth1103&&getClassroomModelInfo(room)&&classroomModels.get(room.id);
 if(!model){
  model=buildClassroomPreview(room,{useSouth1103});
  if(model){
   if(model.info.previewKind!=='template')classroomModels.set(room.id,model);
   scene.add(model.root);model.root.visible=false;
  }
 }
 if(!model){leaveClassroom();return false;}
 if(!classroomReturnView)classroomReturnView={position:(flight?.to||camera.position).clone(),target:(flight?.toTarget||controls.target).clone(),fov:camera.fov,near:camera.near,far:camera.far,minDistance:controls.minDistance,maxDistance:controls.maxDistance,top};
 if(activeClassroom)hideRoomModel(activeClassroom.model);
 if(floorGallery){floorGallery.root.visible=false;canvas.parentElement.classList.remove('floor-gallery-active','floor-list-open');}
 activeClassroom={room,model};model.root.visible=true;campus.root.visible=false;floor.visible=false;compass.visible=false;ring.visible=false;if(mapPlane)mapPlane.visible=false;scene.fog=null;renderer.shadowMap.enabled=false;
 camera.fov=42;camera.near=.05;camera.far=500;camera.updateProjectionMatrix();controls.minDistance=4;controls.maxDistance=100;
 classroomChrome();
 canvas.parentElement.classList.remove('room-info-open');$('#roomInfoToggle').setAttribute('aria-expanded','false');
 // Room coordinates are local metres. Jump to the new scale before orbiting,
 // avoiding a flight through unrelated campus buildings.
 top=false;flight=null;controls.autoRotate=false;$('#rotate').classList.remove('on');
 controls.target.set(...model.target);camera.position.copy(controls.target).addScaledVector(roomDirection(model).normalize(),classroomViewportDistance());controls.update();
 $('#roomView3D').classList.add('active');$('#roomViewPlan').classList.remove('active');$('#roomViewInterior').classList.remove('active');return true;
}
function hideRoomModel(model){
 model.root.visible=false;
 if(model.info.previewKind==='template')model.root.removeFromParent();
}
function leaveClassroom(){
 if(!activeClassroom)return;invalidate();hideRoomModel(activeClassroom.model);activeClassroom=null;
 campus.root.visible=true;floor.visible=true;compass.visible=false;if(mapPlane)mapPlane.visible=mapOn&&!activeClassroom&&!activeExterior;scene.fog=new THREE.Fog('#e7ece4',3500,6500);renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true;
 const saved=classroomReturnView;classroomReturnView=null;flight=null;controls.autoRotate=false;$('#rotate').classList.remove('on');camera.clearViewOffset();
 if(saved){camera.position.copy(saved.position);controls.target.copy(saved.target);camera.fov=saved.fov;camera.near=saved.near;camera.far=saved.far;controls.minDistance=saved.minDistance;controls.maxDistance=saved.maxDistance;top=saved.top;camera.updateProjectionMatrix();controls.update();}
 $('#labels').style.display=labelsOn?'':'none';$('.view-tools').hidden=false;$('.source-bar').hidden=false;$('.bottom-hint').hidden=false;classroomToolbar.hidden=true;
 canvas.parentElement.classList.remove('room-scene-active','room-info-open');$('#roomInfoToggle').setAttribute('aria-expanded','false');
 canvas.setAttribute('aria-label','郑州大学主校区三维模型，支持环绕、平移、缩放及建筑选择');$('#flat').title='切换俯视与三维';
 $('.mode small').textContent='地图校准 · 外观体块模型';
 const building=teachingBuildings.find(item=>item.id===selectedBuilding);$('#viewTitle').textContent=building?.name||'核心教学区';$('#viewDesc').textContent=selectedFloor===null?'楼号依据校方索引 · 轮廓依据官网卫星底图':`已显示至第 ${selectedFloor} 层 · 选择教室查看三维空间`;$('#viewMode').textContent='WebGL · 三维';$('#level').textContent=selectedFloor===null?'区域三维视图':`楼层剖看 · ${selectedFloor}F`;
 if(floorGallery){syncFloorGallery(building);if(floorGallery)setGalleryOffset();}
}
function showGalleryChrome(){
 floorGallery.root.visible=true;
 floorGallery.section.show();
 campus.root.visible=true;floor.visible=true;compass.visible=false;ring.visible=false;
 if(mapPlane)mapPlane.visible=false;
 scene.fog=null;renderer.shadowMap.enabled=false;
 const workspace=canvas.parentElement;
 workspace.classList.add('floor-gallery-active');
 galleryListButton.setAttribute('aria-expanded',String(workspace.classList.contains('floor-list-open')));
 galleryListButton.textContent=workspace.classList.contains('floor-list-open')?'收起列表':'楼层与教室';
 $('#labels').style.display='none';
 $('#viewTitle').textContent=floorGallery.building.name+' · '+selectedFloor+'F';
 $('#viewDesc').textContent='点楼内的教室或房号，放大查看室内';
 $('#viewMode').textContent='WebGL · 楼层剖视';
 $('#level').textContent=selectedFloor+'F · 楼内教室';
 $('.mode small').textContent=floorGallery.circulation?'通道、洗手间位置为示意':'分间位置为示意';
 canvas.setAttribute('aria-label',floorGallery.building.name+selectedFloor+'层剖视，点楼内教室或房号进入室内');
}

function setGalleryOffset(){
 const {width:w,height:h}=canvas.getBoundingClientRect();
 const narrow=innerWidth<=760;
 const reserve=narrow||canvas.parentElement.classList.contains('detail-folded')?0:Math.min(w*.52,w-($('#detail').getBoundingClientRect().left-canvas.getBoundingClientRect().left)+12);
 const topSpace=narrow?112:106,bottomSpace=narrow?134:84;
 camera.setViewOffset(w,h,reserve/2,(bottomSpace-topSpace)/2,w,h);
 return {width:Math.max(100,w-reserve-(narrow?34:42)),height:Math.max(100,h-topSpace-bottomSpace),canvasHeight:h};
}

function frameFloorGallery(plan=false,focusPassage=floorGallery?.focusPassage??false){
 if(!floorGallery)return;
 top=plan;flight=null;controls.autoRotate=false;$('#rotate').classList.remove('on');
 // The cutaway's finish is just above the structural slab. Keep enough depth
 // precision to separate them even with the entire crescent in the viewport.
 camera.fov=25;camera.near=2;camera.far=3600;
 const {width,height,canvasHeight}=setGalleryOffset();
 // Use the shell's actual corners, including the shorter floors under the
 // sloped roof. Fitting an axis-aligned box wastes most of the canvas for No.1.
 const circulation=floorGallery.circulation;
 floorGallery.focusPassage=Boolean(circulation && focusPassage);
 let points=floorGallery.fitPoints;
 if(floorGallery.focusPassage){
  const surfaces=[circulation.crossPassage,...circulation.restrooms,...circulation.thresholds];
  const y=floorGallery.bounds.min.y;
  points=surfaces.flatMap(({polygon})=>polygon.flatMap(([x,z])=>[new THREE.Vector3(x,y,z),new THREE.Vector3(x,y+1,z)]));
 }
 const center=new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
 let lengthSq=0,axis=0;
 for(const a of floorGallery.fitPoints)for(const b of floorGallery.fitPoints){
  const dx=b.x-a.x,dz=b.z-a.z;
  if(dx*dx+dz*dz>lengthSq){
   lengthSq=dx*dx+dz*dz;
   axis=Math.atan2(dx<0?-dz:dz,Math.abs(dx));
  }
 }
 const side=floorGallery.building.side==='north'?-1:1;
 const azimuth=axis+side*Math.atan2(height*.8,width);
 const dir=new THREE.Vector3(-side*Math.sin(azimuth),plan?1000:2.6,side*Math.cos(azimuth)).normalize();
 camera.position.copy(center).addScaledVector(dir,100);
 camera.lookAt(center);camera.updateMatrixWorld();
 const right=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,0);
 const up=new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1);
 const tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
 let distance=12;
 for(const point of points){
  const corner=point.clone().sub(center);
  distance=Math.max(distance,corner.dot(dir)+Math.max(Math.abs(corner.dot(right))*canvasHeight/width,Math.abs(corner.dot(up))*canvasHeight/height)/tangent);
 }
 controls.minDistance=5;controls.maxDistance=Math.max(250,distance*2.5);
 camera.position.copy(center).addScaledVector(dir,distance*(floorGallery.focusPassage?1.45:1.025));
 controls.target.copy(center);controls.update();camera.updateProjectionMatrix();
}

function closeFloorGallery(){
 if(!floorGallery)return;
 floorGallery.section.restore();
 floorGallery.dispose();floorGallery=null;
 canvas.parentElement.classList.remove('floor-gallery-active','floor-list-open');
 campus.root.visible=true;floor.visible=true;compass.visible=false;
 if(mapPlane)mapPlane.visible=mapOn;
 scene.fog=new THREE.Fog('#e7ece4',3500,6500);renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true;
 $('#labels').style.display=labelsOn?'':'none';$('.mode small').textContent='地图校准 · 外观体块模型';
 canvas.setAttribute('aria-label','郑州大学主校区三维模型，支持环绕、平移、缩放及建筑选择');
 const saved=floorGalleryReturn;floorGalleryReturn=null;flight=null;
 camera.clearViewOffset();camera.position.copy(saved.position);controls.target.copy(saved.target);
 camera.fov=saved.fov;camera.near=saved.near;camera.far=saved.far;
 controls.minDistance=saved.min;controls.maxDistance=saved.max;top=saved.top;
 camera.updateProjectionMatrix();controls.update();
}

function syncFloorGallery(building){
 if(activeClassroom)return;
 const rooms=roomExplorer&&building&&selectedFloor!==null&&hasFloorPreviews(building.id)
   ? getFloorPreviewRooms(roomExplorer.store,building.id,selectedFloor) : [];
 if(!rooms.length){closeFloorGallery();return;}
 const key=JSON.stringify([building.id,selectedFloor,rooms.map(r=>[r.id,r.number])]);
 if(floorGallery?.key===key){showGalleryChrome();return;}
 closeFloorGallery();
 floorGalleryReturn={position:(flight?.to||camera.position).clone(),target:(flight?.toTarget||controls.target).clone(),
  fov:camera.fov,near:camera.near,far:camera.far,min:controls.minDistance,max:controls.maxDistance,top};
 const plan=campus.teachingPlan.buildings.find(candidate=>candidate.id===building.id);
 floorGallery=createFloorGallery(rooms,galleryLabels,id=>roomExplorer.openRoom(id),plan,selectedFloor);
 const section=prepareFloorSection(campus,plan,selectedFloor,floorGallery.circulation?.openings);
 Object.assign(floorGallery,{key,building,section});
 section.level.add(floorGallery.root);
 showGalleryChrome();frameFloorGallery();
}

// A photographed local model can be inspected before its exact map footprint
// is known. Keep it outside campus.root, so it never masquerades as registered.
function appendLocalExterior(panel,district){
 for(const [key,study] of Object.entries(LOCAL_EXTERIORS)){
  if(study.district!==district)continue;
  const button=document.createElement('button');button.type='button';button.className='feature-focus';button.dataset.exterior=key;
  button.textContent='查看'+study.title+' · 局部3D';button.onclick=()=>enterExterior(key);panel.prepend(button);
 }
}
function exteriorChrome(){
 if(!activeExterior)return;
 const study=LOCAL_EXTERIORS[activeExterior.key];
 $('#viewTitle').textContent=study.title;$('#viewDesc').textContent='实景局部3D · 校园内精确位置待校准';$('#viewMode').textContent=top?'WebGL · 局部俯视':'WebGL · 局部3D';$('#level').textContent=study.title+' · 实景建模';
 $('#labels').style.display='none';$('.view-tools').hidden=true;$('.source-bar').hidden=true;$('.bottom-hint').hidden=true;
 canvas.parentElement.classList.add('room-scene-active','exterior-scene-active');
 canvas.setAttribute('aria-label',study.title+'局部三维模型，可旋转、平移和缩放');$('.mode small').textContent='照片比例估算 · 非实测';
 if(study.references){
  const panel=$('#detail');panel.style.display='block';panel.replaceChildren();
  const title=document.createElement('h3');title.textContent=study.title;
  const summary=document.createElement('p');summary.textContent=study.summary;
  const pending=document.createElement('p');pending.textContent=study.unknown;panel.append(title,summary,pending);
  if(study.photoView){
   const button=document.createElement('button');button.type='button';button.className='feature-focus';
   button.textContent='回到实景拍摄视角';button.onclick=()=>frameExteriorPhoto(study.photoView);panel.append(button);
  }
  for(const reference of study.references)appendVrReference(panel,reference);
  const link=document.createElement('a');link.className='source-link';link.href='models/'+study.artifact;link.download='';link.textContent='下载局部三维模型 ↓';panel.append(link);return;
 }
 const panel=$('#detail');panel.style.display='block';panel.innerHTML='<h3>四柱、双池与入口</h3><p>依据本地保存的三个VR视角和学院官网原图，重建四根圆柱、两侧水池、短台阶、黄色低入口和照片可见的楼角。</p><div class="model-status"><span>实景外形核对</span><span class="estimated">尺寸按比例估算</span></div><div class="pending"><b>精确位置待实测</b><p>校园已在建筑楼与土木楼之间放置四柱和双池。此处单独展示照片可见的入口与两翼，连廊接点、背面和室内待核。</p></div><a class="source-link" href="models/architecture-court-local.glb" download>下载此局部三维模型 ↓</a>';
 appendTeachingReference(panel,{image:'assets/vr720/engineering-four-pillars-front.jpg',title:'四柱广场 · 本地VR原图',url:VR_SOURCE.url,credit:'720云 · 河小阳 · 拍摄时间未知',note:'正面图与北侧视角共同确认四柱、双池及黄色低入口。'},'architecture-local');
 appendTeachingReference(panel,{image:'assets/vr720/architecture-court-official-banner.jpg',title:'四柱广场 · 学院官网对照图',url:'https://www5.zzu.edu.cn/arch/images/banner.jpg',credit:'郑州大学建筑学院官网',note:'独立来源交叉核对南北两翼与入口形态。'},'architecture-official');
}
function frameExteriorPhoto(view){
 top=false;flight=null;camera.fov=view.fov;camera.updateProjectionMatrix();landmarkViewport();
 const rect=canvas.getBoundingClientRect();
 if(rect.width<rect.height){camera.fov=Math.min(90,view.fov*1.35);camera.updateProjectionMatrix();}
 controls.target.fromArray(view.target);camera.position.fromArray(view.position);controls.update();
 $('#exterior3D').classList.add('active');$('#exteriorPlan').classList.remove('active');$('#viewMode').textContent='WebGL · 实景视角';
}
function frameExterior(plan=false,jump=false){
 if(!activeExterior)return;top=plan;camera.fov=45;camera.updateProjectionMatrix();landmarkViewport();
 const rect=canvas.getBoundingClientRect(),reserved=innerWidth>760?Math.min(rect.width*.45,rect.right-$('#detail').getBoundingClientRect().left):0;
 const radius=new THREE.Box3().setFromObject(activeExterior.root).getBoundingSphere(new THREE.Sphere()).radius;
 const halfAngle=Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*Math.min((rect.width-reserved)/rect.height,.9));
 const study=LOCAL_EXTERIORS[activeExterior.key];
 const target=study.target?new THREE.Vector3(...study.target):new THREE.Box3().setFromObject(activeExterior.root).getCenter(new THREE.Vector3());
 const distance=radius/Math.sin(halfAngle)*1.08,direction=plan?new THREE.Vector3(0,1,.001):new THREE.Vector3(...study.direction);
 if(jump){flight=null;controls.target.copy(target);camera.position.copy(target).addScaledVector(direction.normalize(),distance);controls.update();}else fly(target,distance,direction);
 $('#exterior3D').classList.toggle('active',!plan);$('#exteriorPlan').classList.toggle('active',plan);$('#viewMode').textContent=plan?'WebGL · 局部俯视':'WebGL · 局部3D';
}
function enterExterior(key){
 if(!Object.hasOwn(LOCAL_EXTERIORS,key))return;
 const study=LOCAL_EXTERIORS[key];roomExplorer?.closeRoom();leaveExterior();focus(study.district);
 if(parkKeys[study.district]){
  const url=new URL(location.href);url.searchParams.delete('landmark');url.searchParams.set('exterior',key);
  history.replaceState(null,'',url);canvas.parentElement.classList.remove('feature-view');
 }
 exteriorReturnView={position:(flight?.to||camera.position).clone(),target:(flight?.toTarget||controls.target).clone(),fov:camera.fov,near:camera.near,far:camera.far,min:controls.minDistance,max:controls.maxDistance,top};
 let root=exteriorModels.get(key);if(!root){root=study.build();exteriorModels.set(key,root);scene.add(root);}activeExterior={key,root};root.visible=true;
 campus.root.visible=false;floor.visible=false;compass.visible=false;ring.visible=false;if(mapPlane)mapPlane.visible=false;scene.fog=null;renderer.shadowMap.enabled=false;activeVrLandmark=null;
 if(!exteriorToolbar){exteriorToolbar=document.createElement('div');exteriorToolbar.className='classroom-scene-tools';exteriorToolbar.innerHTML='<button id="exteriorReturn" type="button">返回区域</button><button id="exterior3D" type="button">三维全貌</button><button id="exteriorPlan" type="button">俯视布局</button><button id="exteriorInfoToggle" type="button" aria-expanded="false">实景对照</button><span>拖动环绕 · 滚轮缩放 · 右键平移</span>';canvas.parentElement.append(exteriorToolbar);$('#exterior3D').onclick=()=>frameExterior(false);$('#exteriorPlan').onclick=()=>frameExterior(true);$('#exteriorInfoToggle').onclick=()=>{const open=canvas.parentElement.classList.toggle('room-info-open');$('#exteriorInfoToggle').setAttribute('aria-expanded',String(open));};}
 exteriorToolbar.hidden=false;$('#exteriorReturn').textContent='← 返回'+districts[study.district].name;$('#exteriorReturn').onclick=()=>focus(study.district);canvas.parentElement.classList.remove('room-info-open');$('#exteriorInfoToggle').setAttribute('aria-expanded','false');
 camera.near=.1;camera.far=2000;controls.minDistance=2;controls.maxDistance=700;controls.maxPolarAngle=Math.PI*.62;controls.autoRotate=false;$('#rotate').classList.remove('on');exteriorChrome();
 if(study.photoView)frameExteriorPhoto(study.photoView);else frameExterior(false,true);
}
function leaveExterior(){
 if(!activeExterior)return;activeExterior.root.visible=false;activeExterior=null;exteriorToolbar.hidden=true;
 const url=new URL(location.href);if(url.searchParams.has('exterior')){url.searchParams.delete('exterior');history.replaceState(null,'',url)}
 controls.maxPolarAngle=Math.PI*.485;
 campus.root.visible=true;floor.visible=true;compass.visible=false;if(mapPlane)mapPlane.visible=mapOn;scene.fog=new THREE.Fog('#e7ece4',3500,6500);renderer.shadowMap.enabled=true;renderer.shadowMap.needsUpdate=true;
 const saved=exteriorReturnView;exteriorReturnView=null;flight=null;camera.clearViewOffset();
 if(saved){camera.position.copy(saved.position);controls.target.copy(saved.target);camera.fov=saved.fov;camera.near=saved.near;camera.far=saved.far;controls.minDistance=saved.min;controls.maxDistance=saved.max;top=saved.top;camera.updateProjectionMatrix();controls.update();}
 canvas.parentElement.classList.remove('room-scene-active','room-info-open','exterior-scene-active');$('#labels').style.display=labelsOn?'':'none';$('.view-tools').hidden=false;$('.source-bar').hidden=false;$('.bottom-hint').hidden=false;$('.mode small').textContent='地图校准 · 外观体块模型';canvas.setAttribute('aria-label','郑州大学主校区三维模型，支持环绕、平移、缩放及建筑选择');
}
const teachingVisibility=new WeakMap(),connectorMaterials=new WeakMap(),connectorHighlights=new WeakMap();
campus.groups[1].traverse(object=>teachingVisibility.set(object,object.visible));
let selected=null,mapPlane=null,mapOn=false,labelsOn=true,top=false,flight=null,lastFrame=0,activeVrLandmark=null;
const residences=createResidenceUI({campus,canvas,camera,fly,select:focusResidence,append:appendTeachingReference,openLandmark:openPark});
function focusResidence(key,id=null){
 if(!Object.hasOwn(gardens,key))return;
 const keepTop=!!residences.current&&top;
 roomExplorer?.closeRoom();inspectionLens();
 selectedBuilding=selectedFloor=null;connectionsHighlighted=false;applyTeachingPresentation();
 selected=key==='song'||key==='ju'?8:9;ring.visible=false;top=keepTop;
 residences.activate(key,id);update();residences.frame(top);
 const url=new URL(location.href);
 for(const k of ['area','building','floor','room','feature','landmark','exterior','view'])url.searchParams.delete(k);
 url.searchParams.set('garden',key);
 if(id)url.searchParams.set('residence',id.replace(key+'-',''));
 else url.searchParams.delete('residence');
 history.replaceState(null,'',url);
}
const labelEls=districts.map((d,i)=>{let e=document.createElement('button');e.className='map-label site-pin';e.textContent=d.name;e.dataset.zone=i;e.onclick=()=>focus(i);$('#labels').append(e);return e});
const ringGeo=new THREE.RingGeometry(36,38,64),ring=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:'#c69748',transparent:true,opacity:.8,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=1;ring.visible=false;scene.add(ring);
const photoNames={'150':'图书馆与钟楼 · 官网实景','18':'核心教学建筑群 · 官网航拍','15':'本源体育场与教学建筑群 · 官网航拍','19':'校园水景 · 具体位置待核对','17':'校园水景 · 具体位置待核对','16':'校园水景 · 具体位置待核对'};
function photoCard(id){return`<button class="photo-card" data-photo="${id}"><img src="assets/photo-${id}-preview.jpg" alt="${photoNames[id]}" loading="lazy"><span>${photoNames[id]} ↗</span></button>`}
function bindPhotos(p){p.querySelectorAll('[data-photo]').forEach(e=>e.onclick=()=>openPhoto(e.dataset.photo))}
function openPhoto(id){$('#photoImage').src=`assets/photo-${id}-preview.jpg`;$('#photoImage').alt=photoNames[id];$('#photoTitle').textContent=photoNames[id];$('#photoOriginal').href=`https://www.zzu.edu.cn/images/25/10/20251111170219_0252_${id}.jpg`;$('#photoOriginal').textContent='官网原图 ↗';const source=$('#photoDialog .photo-links a');source.href='https://www.zzu.edu.cn/dxwh/zdyx/xyfj.htm';source.textContent='官网来源页 ↗';$('#photoDialog').showModal()}
const northernGates=['northGate','northwestGate','northeastGate'];
function hasLandmarkRoute(key){
 return VR_LANDMARK_VIEWS[key]?.park||!!VR_LANDMARK_VIEWS[key]?.woodland||northernGates.includes(key);
}
function northernReferences(key){
 const first=hasLandmarkRoute(key)?key:'houshan';
 return [first,...(northernGates.includes(first)?['houshan']:[]),...northernGates.filter(k=>k!==first)];
}
function inspectionLens(close=false){
 if(hasLandmarkRoute(activeVrLandmark)){
  const url=new URL(location.href);url.searchParams.delete('landmark');history.replaceState(null,'',url);
 }
 if(residences.current){
  const url=new URL(location.href);url.searchParams.delete('garden');url.searchParams.delete('residence');
  history.replaceState(null,'',url);
 }
 residences.clear();canvas.parentElement.classList.remove('feature-view');leaveExterior();closeFloorGallery();activeVrLandmark=null;controls.maxPolarAngle=Math.PI*.485;camera.clearViewOffset();camera.near=2;camera.fov=close?75:36;camera.updateProjectionMatrix();controls.minDistance=close?8:25;}
function fly(target,distance=450,direction=null){autoFrame=false;let vector=direction?direction.clone().normalize():camera.position.clone().sub(controls.target).normalize();if(top&&!activeClassroom&&!floorGallery)vector.set(0,1,.001);else if(!direction&&vector.y<.35)vector.set(1,1.1,1).normalize();flight={from:camera.position.clone(),fromTarget:controls.target.clone(),to:target.clone().addScaledVector(vector,distance),toTarget:target.clone(),start:performance.now()};controls.autoRotate=false;$('#rotate').classList.remove('on')}
// Fit the live model to the viewport, keeping the long campus axis readable
// in portrait and turning it across the available width on desktop.
let autoFrame=true,redraw=true;
const northNeedle=$('.needle');
function campusView(plan=false){
 const w=canvas.clientWidth,h=canvas.clientHeight,ratio=w/Math.max(h,1);
 const tall=ratio<.91;
 const direction=plan?new THREE.Vector3(0,1,.0001):tall?new THREE.Vector3(.11,1.85,1):new THREE.Vector3(Math.min(2.75,ratio*.98),1.72,1.05);
 direction.normalize();
 const target=new THREE.Vector3(-4,8,-37);
 const rx=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),direction).normalize();
 const ry=new THREE.Vector3().crossVectors(direction,rx);
 const focal=h/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
 const usableW=Math.max(w*(tall?.97:.91),170),usableH=Math.max(175,h-(tall?144:114));
 let distance=0;
 for(const x of [-398,398])for(const z of [-894,753])for(const y of [0,32]){
  const delta=new THREE.Vector3(x,y,z).sub(target);
  distance=Math.max(distance,delta.dot(direction)+2*focal*Math.max(Math.abs(delta.dot(rx))/usableW,Math.abs(delta.dot(ry))/usableH));
 }
 // The near edge carries more perspective weight than the far edge.
 const eye=direction.clone().multiplyScalar(distance).add(target);
 const cam=camera.clone();cam.clearViewOffset();cam.position.copy(eye);cam.lookAt(target);cam.updateMatrixWorld();
 const box=new THREE.Box2();
 for(const x of [-398,398])for(const z of [-894,753]){
  const q=new THREE.Vector3(x,0,z).project(cam);box.expandByPoint(new THREE.Vector2(q.x,q.y));
 }
 const mid=box.getCenter(new THREE.Vector2());
 const shift=rx.multiplyScalar(mid.x*w*distance/(2*focal)).addScaledVector(ry,(mid.y*h-(tall?64:0))*distance/(2*focal));
 target.add(shift);eye.add(shift);
 return {target,eye};
}
function aimHome(jump=false){
 const {target,eye}=campusView(top);autoFrame=true;
 controls.maxDistance=Math.max(5000,target.distanceTo(eye)*1.6);
 if(jump){flight=null;camera.position.copy(eye);controls.target.copy(target);controls.update()}
 else flight={from:camera.position.clone(),fromTarget:controls.target.clone(),to:eye,toTarget:target,start:performance.now()};
}
function orientNorth(){
 const target=controls.target.clone(),delta=camera.position.clone().sub(target);
 const dir=new THREE.Vector3(0,delta.y,Math.max(.001,Math.hypot(delta.x,delta.z)));
 fly(target,delta.length(),dir);
}
function alignDistrict(){
 if(selected===null||activeExterior||activeClassroom||floorGallery||residences.current)return;
 if(activeVrLandmark){landmarkViewport();return}
 const rect=canvas.getBoundingClientRect(),detail=$('#detail').getBoundingClientRect();
 const hidden=canvas.parentElement.classList.contains('detail-folded');
 const mobile=innerWidth<=760;
 const right=hidden||mobile?0:Math.max(0,rect.right-detail.left);
 const bottom=!hidden&&mobile?Math.max(0,rect.bottom-detail.top):0;
 camera.setViewOffset(rect.width,rect.height,right/2,(bottom-(mobile&&!hidden?90:0))/2,rect.width,rect.height);
}
function adjustViewport(){
 invalidate();
 if(activeClassroom)classroomViewportDistance();
 else if(floorGallery)frameFloorGallery(top);
 else if(residences.current)residences.frame(top);
 else alignDistrict();
}
const parkKeys={4:'humanitiesPark',5:'sciencePark',6:'engineeringPark',7:'medicinePark'};
function sportsSearch(q){
 if(/^(菊园(南侧?|南边)?的?)?篮球场?$/.test(q))return 'juBasketball';
 if(/^(菊园南侧?|菊园南边|中心体育馆|球场|菊园(南侧?|南边)?(体育馆|球场)|(?:菊园(?:南侧?)?)?(网球|排球)场?)$/.test(q))return 'juSouth';
}
function openPark(key){
 const view=VR_LANDMARK_VIEWS[key];if(!hasLandmarkRoute(key))return;
 roomExplorer?.closeRoom();selectedBuilding=null;selectedFloor=null;connectionsHighlighted=false;
 selected=view.district;applyTeachingPresentation();focusVrLandmark(key);
}
function focus(i,at=null){if(i===11&&!at)return openPark('houshan');if(parkKeys[i])return openPark(parkKeys[i]);if(!at&&(i===8||i===9))return focusResidence(i===8?"song":"he");roomExplorer?.closeRoom();inspectionLens();selectedBuilding=null;selectedFloor=null;connectionsHighlighted=false;selected=i;applyTeachingPresentation();let d=districts[i],p=at||world(d.x,d.z);ring.position.set(p.x,1,p.z);ring.visible=false;update();alignDistrict();
 const fit=innerWidth<=760?Math.min(2.2,canvas.clientHeight/canvas.clientWidth):1;
 fly(p,d.range*(i===1?1.27:1.47)*fit,new THREE.Vector3(.42,1.58,1))}
function reset(){roomExplorer?.closeRoom();inspectionLens();selectedBuilding=null;selectedFloor=null;connectionsHighlighted=false;selected=null;applyTeachingPresentation();top=false;ring.visible=false;aimHome();controls.autoRotate=false;$('#rotate').classList.remove('on');update()}
const notes=[ '图书馆东入口三跨门厅、宽台阶、双玻璃塔与东门依720云实景细化，西入口单独参考官网照片。尺寸为比例估计。','按官网地图中北、中、南核心教学区的弧形格局布置橙红色教学建筑。外形为近似重建。','按卫星图补齐岁寒、东篱、凌波、碧玉四桥及两岸接路，校正湖岸和厚德大道。道路与桥面连续，水位和细部尺寸为估算。','本源体育场的跑道、看台及圆形中心体育馆按航拍核对。秋实路以北有北体育馆和并排双场地。春华路以南的两个场地错开布置，西场看台背后是泳池区。','美术学院北入口由用户确认在文成路侧；商学院东入口经门牌、图书馆方向和底图交叉定位。围合院落、台地和蓝棚按航拍细化。','明时路两侧四翼和入口按地图、VR分别校准；物理A楼由用户确认，西南翼与连接体归属仍待核。新增化工／水利开放连廊及高低两翼、东南门，均可聚焦查看本地实景对照。尺寸为照片比例估计。','物理化学实验中心南侧的圆环水庭已按两个VR视点建模。另可进入建筑／土木四柱广场局部3D查看四柱、双池、台阶与低入口；校园模型已按两楼间隙定位水庭，架空连廊接点待核。力学与安全工程学院门廊可在校园模型中直接查看。','基础医学院A区与D区办公楼由用户确认。依VR、校方照片与地图细化A区南立面、中央玻璃顶框、D区两层斜翼及连接处；科学大道南侧另可查看护理与健康学院地块、南丁格尔广场和护理入口。','松园圆形广场东侧是6号楼和7号楼。圆场、弧形底商与阳台按官网地图、航拍和地面实景核对，尺寸为估计。','荷园一餐厅临街侧按实景重建黑框玻璃、门头和踏步；柳园南排宿舍与春华路的间距按校图定位。','南门、五星广场水池与综合管理中心由同轴实景相互定位。红砖门墙、门洞、宽台阶与行政楼南立面已细化，后部楼体仍为简化外形。','从亭云路往北看，两道水流沿叠石落入映月潭。山脊、台阶和亭廊按影像估算。'];
function update(){invalidate();$('#crumb').innerHTML='<button id="backHome">主校区</button> / '+(selected===null?'三维全景':districts[selected].name);$('#backHome').onclick=reset;$('#viewTitle').textContent=selected===null?'郑州大学主校区':districts[selected].name;$('#viewDesc').textContent=selected===null?`${campus.buildingCount} 个建筑体块 · 12 处区域 · 官网地图校准`:'位置参考官网 · 建筑高度与细部估算';$('#level').textContent=top?'正上方俯视':selected===null?'三维全景':'区域三维视图';$('#viewMode').textContent='WebGL · '+(top?'俯视':'透视');let p=$('#detail');p.style.display=selected===null?'none':'block';if(selected!==null){let d=districts[selected];p.innerHTML=`<div class="eyebrow">3D DISTRICT EXPLORER</div><h3>${d.name}</h3><p>${notes[selected]}</p><div class="model-status"><span>地图位置参考</span><span class="estimated">高度与细部估算</span></div>${d.photos.map(photoCard).join('')}<a class="source-link" href="https://www.zzu.edu.cn/xydt.htm" target="_blank" rel="noopener">核对官网地图 ↗</a><div class="pending"><b>楼层与室内待接入</b><p>当前为外观模型，尚无经核对的平面图和 BIM，不展示虚构室内。</p></div>`;bindPhotos(p)}
 if(selected===11){
  p.querySelector('.pending')?.remove();
  const view=VR_LANDMARK_VIEWS[activeVrLandmark];
  const atGate=northernGates.includes(activeVrLandmark);
  if(view?.hill||view?.east||atGate){
   p.querySelector('h3').textContent=view.title;
   $('#crumb').lastChild.textContent=' / '+view.title;
   if(view.close||view.east)p.querySelector(':scope > p').textContent=VR_REFERENCES[activeVrLandmark].note;
  }
  const guide=document.createElement('div');guide.className='park-guide';
  const stops=view?.east?[['houshan','厚山'],['eastWoods','林地'],['eastYards','院落'],['eastMeadow','医科园东']]:atGate?[['houshan','厚山'],...northernGates.map(k=>[k,VR_LANDMARK_VIEWS[k].title.split(' · ')[0]])]:[['houshan','山景'],['houshanWaterfall','瀑布'],['houshanPath','林下石阶'],['eastWoods','东侧林地']];
  for(const [key,label] of stops){
   const button=document.createElement('button');button.type='button';button.dataset[atGate?'gate':'hill']=key;button.textContent=label;
   button.setAttribute('aria-pressed',String(key===activeVrLandmark));button.onclick=()=>openPark(key);
   guide.append(button);
  }
  p.querySelector('h3').after(guide);
 }
 const grove=VR_LANDMARK_VIEWS[activeVrLandmark];
 if(grove?.woodland){
  $('#crumb').lastChild.textContent=' / '+grove.title;
  $('#viewTitle').textContent=grove.title;
  p.innerHTML='<h3></h3><div class="park-guide"></div><div class="woodland-note"></div>';
  p.querySelector('h3').textContent=grove.title;
  p.querySelector('.woodland-note').textContent=grove.woodland;
  for(const [key,label] of [['cherryGrove','樱花林'],['southMeadow','南侧林带'],['northVerge','松园北侧'],['eastWoods','厚山东侧']]){
   const button=document.createElement('button');button.type='button';button.textContent=label;
   button.dataset.woodland=key;button.setAttribute('aria-pressed',String(key===activeVrLandmark));
   button.onclick=()=>openPark(key);p.querySelector('.park-guide').append(button);
  }
  labelEls.forEach(e=>e.classList.remove('selected'));
  roomExplorer?.render(null,null,{building:null,floor:null,teaching:false});
 }else{
 updateTeachingPanel();residences.panel(p);appendGuide(p,selected,selectedBuilding,appendTeachingReference);for(const key of districtReferences21[selected]??[])appendVrReference(p,key);for(const key of ({0:['libraryEast','libraryEastApproach','libraryWest','clockTower','eastGate'],2:['meihuGarden'],3:['southField','southStand','southStandSide','athleticsFront','benyuanGround','northSports','stadium'],4:['businessEntry','artsEntry'],5:['waterBridge','southeastGate','physicsCourt','physicsWest','physicsEast'],6:['mechanicsPhoto','engineeringCourt'],7:['nursingGrounds','medicineAD','medicineD','medicineA'],8:['songyuanPattern','songyuanPlaza'],9:['heyuanCanteen'],10:['southGate','administration','southFountain'],11:northernReferences(activeVrLandmark)}[selected]??[]))appendVrReference(p,key);if(selected!==1)roomExplorer?.render(null,null,{building:null,floor:null,teaching:false});labelEls.forEach((e,i)=>e.classList.toggle('selected',i===selected));if(selected!==null)appendLocalExterior(p,selected);if(selected===2)appendMeihuPanel(p);if(selected!==null)appendParkGuide(p);if(activeClassroom)classroomChrome();if(activeExterior)exteriorChrome();
 }
 explorer.organize({selected,building:selectedBuilding,floor:selectedFloor,landmark:activeVrLandmark,top,activeClassroom,activeExterior,woodland:!!grove?.woodland});
}
function toggleMap(){mapOn=!mapOn;$('#mapLayer').textContent=mapOn?'关闭官网底图':'对照官网底图';$('#mapLayer').classList.toggle('on',mapOn);if(mapPlane){mapPlane.visible=mapOn&&!activeClassroom&&!activeExterior;return}new THREE.TextureLoader().load('assets/campus-map.jpg',texture=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();mapPlane=new THREE.Mesh(new THREE.PlaneGeometry(1000,2010),new THREE.MeshBasicMaterial({map:texture}));mapPlane.rotation.x=-Math.PI/2;mapPlane.position.y=.9;mapPlane.visible=mapOn&&!activeClassroom&&!activeExterior;scene.add(mapPlane)})}
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();let pointer=null;
function isVisibleInScene(object){for(let current=object;current;current=current.parent)if(!current.visible)return false;return true}
let contacts=new Set(),multiTouch=false;
canvas.addEventListener('pointercancel',e=>{contacts.delete(e.pointerId);pointer=null});
canvas.addEventListener('wheel',()=>{autoFrame=false},{passive:true});
canvas.addEventListener('pointerdown',e=>{autoFrame=false;contacts.add(e.pointerId);if(contacts.size===1)multiTouch=false;else multiTouch=true;pointer={x:e.clientX,y:e.clientY};flight=null});canvas.addEventListener('pointerup',e=>{contacts.delete(e.pointerId);if(multiTouch||activeExterior||activeClassroom||!pointer||Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5)return;let r=canvas.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,camera);if(floorGallery){const hit=ray.intersectObject(floorGallery.root,true)[0];let item=hit?.object;while(item&&!item.userData.roomId)item=item.parent;if(item)roomExplorer.openRoom(item.userData.roomId);return;}let hits=ray.intersectObjects(campus.groups,true).filter(hit=>isVisibleInScene(hit.object));if(hits.length){let obj=hits[0].object;while(obj&&obj.userData.district===undefined)obj=obj.parent;let sports=hits[0].object;while(sports&&sports.name!=='Ju_south_sports'&&sports.name!=='Central_gymnasium')sports=sports.parent;
 if(obj?.userData.landmark)return openPark(obj.userData.landmark);
 if(sports)return openPark(obj?.userData.sport==='Basketball'?'juBasketball':'juSouth');
 if(obj?.userData.residenceId)focusResidence(obj.userData.garden,obj.userData.residenceId);else if(obj?.userData.buildingId)focusTeachingBuilding(obj.userData.buildingId);else if(obj)focus(obj.userData.district,hits[0].point.clone().setY(0))}});
$('#plus').onclick=()=>fly(controls.target,camera.position.distanceTo(controls.target)*.75);$('#minus').onclick=()=>fly(controls.target,Math.min(controls.maxDistance,camera.position.distanceTo(controls.target)*1.3));$('#reset').onclick=reset;$('#overview').onclick=reset;$('#home').onclick=e=>{e.preventDefault();reset()};$('#rotate').onclick=()=>{flight=null;autoFrame=false;controls.autoRotate=!controls.autoRotate;$('#rotate').classList.toggle('on',controls.autoRotate)};$('#flat').onclick=()=>{if(selected===null){top=!top;aimHome();update();return}if(residences.current){top=!top;residences.frame(top);update();return;}if(activeExterior){frameExterior(!top);return;}if(activeClassroom){frameClassroom(!top);return;}if(floorGallery){frameFloorGallery(!top);return;}if(VR_LANDMARK_VIEWS[activeVrLandmark]?.park||VR_LANDMARK_VIEWS[activeVrLandmark]?.woodland){
 const view=VR_LANDMARK_VIEWS[activeVrLandmark];top=!top;fly(world(view.x,view.z,view.y),view.woodland?view.distance:parkDistance(view),top?null:new THREE.Vector3(...view.direction));update();return;
}top=!top;fly(controls.target,selected===null?2100:districts[selected].range*1.8,top?null:new THREE.Vector3(1,1.1,1));update()};$('#mapLayer').onclick=toggleMap;$('#labelsToggle').onclick=()=>{labelsOn=!labelsOn;$('#labelsToggle').textContent=labelsOn?'隐藏地名':'显示地名';$('#labels').style.display=labelsOn?'':'none'};$('#guide').onclick=()=>$('#help').showModal();$('#closeHelp').onclick=()=>$('#help').close();$('#showGallery').onclick=()=>$('#gallery').showModal();$('#closeGallery').onclick=()=>$('#gallery').close();$('#closePhoto').onclick=()=>$('#photoDialog').close();$('#galleryGrid').innerHTML=['150','18','15','19','17','16'].map(photoCard).join('');bindPhotos($('#gallery'));
const explorer=mountExplorer({districts,teachingBuildings,campus,gardens,residences,go:focus,visit:focusResidence,home:reset,north:orientNorth,openPark,
 rooms:()=>roomExplorer?.store.getAll()??[],showBuilding:focusTeachingBuilding,showRoom:r=>{focusTeachingBuilding(r.buildingId);selectTeachingFloor(r.floor);roomExplorer.openRoom(r.id)},viewChanged:adjustViewport});
function resize(){
 invalidate();
 const ratio=Math.min(devicePixelRatio,innerWidth<=760?1.45:2);
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
 const r=canvas.parentElement.getBoundingClientRect();
 renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();if(selected===null&&autoFrame)aimHome(true);else if(activeClassroom){
  if($('#roomViewInterior').classList.contains('active'))classroomViewportDistance();
  else frameClassroom(top);
 }else if(activeExterior)frameExterior(top);else if(floorGallery)frameFloorGallery(top);else if(residences.current)residences.frame(top);else if(selectedBuilding==='south-6')eastViewport();else if(activeVrLandmark){
  landmarkViewport();
  const view=VR_LANDMARK_VIEWS[activeVrLandmark];
  if(view?.park){
   const d=parkDistance(view);
   const eye=flight?flight.to:camera.position,centre=flight?flight.toTarget:controls.target;
   eye.sub(centre).setLength(d).add(centre);
  }
 }else alignDistrict()};new ResizeObserver(resize).observe(canvas.parentElement);resize();update();
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
// Test pins against the actual controls, including safe areas and folded panels.
function labelObstacles(){
 return [...document.querySelectorAll('.map-top,.controls,.view-tools,#restorePanel')]
  .filter(el=>el.offsetWidth&&getComputedStyle(el).visibility!=='hidden')
  .map(el=>el.getBoundingClientRect());
}
function touchesControl(obstacles,x,y,half){
 return obstacles.some(b=>x+half>b.left-4&&x-half<b.right+4&&y>b.top-19&&y<b.bottom+19);
}
function drawPlaceLabels(){
 const w=canvas.clientWidth,h=canvas.clientHeight,small=innerWidth<=760;
 const free=[],obstacles=selected===null?labelObstacles():[];
 for(const i of [1,0,2,3,8,9,6,5,4,7,10,11]){
  const e=labelEls[i],d=districts[i],p=world(d.x,d.z,25).project(camera);
  let x=(p.x+1)*w/2,y=(1-p.y)*h/2-12;
  let show=selected===null&&Math.abs(p.z)<1&&y>85&&y<h-(small?96:30);
  const half=(d.name.length*(small?11.5:13)+33)/2;
  if(x<half+6||x>w-half-6)show=false;
  if(show){
   // The library lies in front of the teaching district at the default angle.
   if(i===0&&w/h>.91)y+=18;
   let shift=0;
   const blocked=()=>touchesControl(obstacles,x,y-shift,half)||free.some(([u,v,r])=>Math.abs(u-x)<half+r+6&&Math.abs(v-y+shift)<(small?33:39));
   while(blocked()&&shift<50)shift+=17;
   if(blocked()||y-shift<82)show=false;
   if(show){
    y-=shift;
    const edge=small?14:17;
    let stem=shift+9;
    // Cut the leader short before it enters a higher-priority nameplate.
    for(const [u,v,r] of free)if(Math.abs(u-x)<=r+4&&v>y)stem=Math.min(stem,v-y-2*edge-4);
    free.push([x,y,half]);
    e.style.setProperty('--stem',Math.max(0,stem)+'px');
    e.style.left=x+'px';e.style.top=y+'px';
   }
  }
  e.style.display=show?'':'none';
 }
}
// Do not continuously redraw the full campus while a phone is idle.
function invalidate(){redraw=true}
controls.addEventListener('change',invalidate);
for(const event of ['click','change','visibilitychange','toggle'])document.addEventListener(event,invalidate,true);
canvas.addEventListener('webglcontextrestored',invalidate);
THREE.DefaultLoadingManager.onLoad=invalidate;
function frame(t){
 requestAnimationFrame(frame);
 if(document.hidden||t-lastFrame<25)return;
 lastFrame=t;
 if(flight){
  const f=motionQuery.matches?1:Math.min(1,(t-flight.start)/720),s=1-(1-f)**3;
  camera.position.lerpVectors(flight.from,flight.to,s);controls.target.lerpVectors(flight.fromTarget,flight.toTarget,s);
  if(f===1)flight=null;
  invalidate();
 }
 controls.update();
 if(!redraw)return;
 redraw=false;
 northNeedle.style.transform='rotate('+controls.getAzimuthalAngle()+'rad)';
 renderer.render(scene,camera);
 if(floorGallery&&!activeClassroom){floorGallery.positionLabels(camera,canvas.clientWidth,canvas.clientHeight);return}
 renderTeachingLabels();
 if(labelsOn){residences.draw();drawPlaceLabels()}
}
const buildingLabelEls=teachingBuildings.map(d=>{let e=document.createElement('button');e.className='map-label building-label';e.textContent=d.name;e.dataset.teachingLabel=d.id;e.onclick=()=>focusTeachingBuilding(d.id);$('#labels').append(e);return e});
function focusTeachingBuilding(id,feature='stairs'){roomExplorer?.closeRoom();inspectionLens();let d=teachingBuildings.find(b=>b.id===id);if(!d)return;selectedBuilding=id;selectedFloor=null;selected=1;applyTeachingPresentation();ring.visible=false;
 if(id==='south-6'){focusTeachingFeature(d,feature);return;}
 update();alignDistrict();fly(world(d.x,d.z,d.h*.4),(d.path?350:220)*(innerWidth<=760?1.44:1),new THREE.Vector3(1,.65,1));}
function applyTeachingPresentation(){
 renderer.shadowMap.needsUpdate=true;
 campus.groups[1].traverse(object=>{object.visible=teachingVisibility.get(object)??object.visible});
 for(const group of campus.groups[1].children){
  const isConnector=!!(group.userData.connectorId||group.userData.featureId);
  const incident=isConnector&&(group.userData.from===selectedBuilding||group.userData.to===selectedBuilding||group.userData.buildingIds?.includes(selectedBuilding));
  if(selectedFloor!==null&&(group.userData.buildingId===selectedBuilding||incident)){
   group.traverse(object=>{if(object.userData.roof)object.visible=false;else if(Number.isInteger(object.userData.floor))object.visible=object.visible&&object.userData.floor<=selectedFloor});
  }
  if(isConnector)group.traverse(object=>{
   if(!object.isMesh)return;
   if(!connectorMaterials.has(object))connectorMaterials.set(object,object.material);
   const highlight=connectionsHighlighted&&(selectedBuilding===null||incident);
   if(highlight&&!connectorHighlights.has(object)){
    const tint=material=>{const copy=material.clone();copy.color?.set('#df8f36');copy.emissive?.set('#5c2e08');return copy};
    const original=connectorMaterials.get(object);connectorHighlights.set(object,Array.isArray(original)?original.map(tint):tint(original));
   }
   object.material=highlight?connectorHighlights.get(object):connectorMaterials.get(object);
  });
 }
}
function selectTeachingFloor(floor){
 const building=teachingBuildings.find(b=>b.id===selectedBuilding);
 if(!building||!(floor===null||(Number.isInteger(floor)&&floor>=1&&floor<=building.floors)))return;
 const stairView=document.querySelector('[data-east-view][aria-pressed=true]')?.dataset.eastView;
 roomExplorer?.closeRoom();selectedFloor=floor;canvas.parentElement.classList.toggle('feature-view',building.id==='south-6');applyTeachingPresentation();update();
 if(building.id==='south-6'&&stairView)markEastView(stairView);
}
const middleFeatureViews={
 east:{x:.52199,z:.472,y:9,distance:60,direction:[1,.12,0]},
 skylight:{x:.498,z:.472,y:24,distance:242,direction:[.16,2.7,.42]},
 west:{x:.453485,z:.472,y:10,distance:120,direction:[-1,.2,.06]}
};
function markEastView(view){
 document.querySelectorAll('[data-east-view]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.eastView===view)));
 const url=new URL(location.href);url.searchParams.delete('garden');url.searchParams.delete('residence');
 url.searchParams.set('feature',view);history.replaceState(null,'',url);
}
function eastViewport(){
 const r=canvas.getBoundingClientRect(),panel=$('#detail').getBoundingClientRect(),phone=innerWidth<=760;
 const right=phone?48:Math.max(0,r.right-panel.left),bottom=phone?r.bottom-panel.top:0;
 const upper=phone?78:0;
 camera.setViewOffset(r.width,r.height,right/2,(bottom-upper)/2,r.width,r.height);
 const w=Math.max(170,r.width-right),h=Math.max(140,r.height-upper-bottom);
 return {wide:Math.max(1,1.25*r.height/w),close:Math.max(1,1.04*r.height/h,.85*r.height/w)};
}
function focusTeachingFeature(building,kind){
 roomExplorer?.closeRoom();inspectionLens(kind==='arcade');
 selectedFloor=null;top=false;applyTeachingPresentation();
 if(kind==='platform'||kind==='skylight'||building.id==='south-6')canvas.parentElement.classList.add('feature-view');
 if(building.id==='south-6'){
  const wing={spiral2:'2e',spiral:'3e',spiral3:'3e',spiral4:'4'}[kind];
  const bay=campus.teachingPlan.buildings.find(b=>b.id==='south-6').eastPlatform.nodes.find(n=>n.wing===wing);
  update();const fit=eastViewport();
  camera.fov=45;camera.updateProjectionMatrix();controls.minDistance=5;
  if(bay)fly(new THREE.Vector3(bay.cx-1,11.4,bay.z),30*fit.close,new THREE.Vector3(.77,.58,-1));
  else fly(new THREE.Vector3(95,9,96),128*fit.wide,new THREE.Vector3(1,.56,-.64));
  markEastView(bay?'spiral'+bay.wing[0]:'stairs');return;
 }
 if(building.id==='middle-main'&&middleFeatureViews[kind]){const view=middleFeatureViews[kind];landmarkViewport();fly(world(view.x,view.z,view.y),view.distance,new THREE.Vector3(...view.direction));}
 // Stand within the real gap to No.4; the wider lens shows the open bays
 // without placing the camera inside the neighbouring building.
 else if(kind==='arcade')fly(world(building.x+.0015,building.z-building.d/2,4),15,new THREE.Vector3(0,.025,-1));
 else if(kind==='platform'){
  landmarkViewport();fly(world(.552,building.z,8),74,new THREE.Vector3(-.025,.21,building.side==='north'?1:-1));
 }
 else fly(world(.52,building.side==='north'?.378:2*TEACHING_AXIS-.378,12),220,new THREE.Vector3(-1,.85,.15));
 update();
}
function teachingReference(panel,building){
 if(building.id==='south-5'){
  appendTeachingReference(panel,{image:'assets/teaching-south5-arcade-guide2021.jpg',title:'南核5号楼 · 底层架空实景',url:'https://www.sohu.com/a/497436903_602962',credit:'校团委青年传媒中心 · 2021 实景',note:'照片所示楼段为架空底层与上面三层，屋檐可见。模型按这一可见楼段修正；整栋其他体块及柱距仍待核对。'},'south5-arcade');return;
 }
 if(building.id==='middle-main'){
  appendTeachingReference(panel,{image:'assets/teaching-middle-guide16.png',title:'中核心东侧 · 大楼梯与入口',url:'https://www.sohu.com/a/497436903_602962',credit:'校团委青年传媒中心 · 2021 实景',note:'东侧高楼翼之间的直跑楼梯连接入口平台。梯顶约为二层是照片判断，尺寸仍待实测。'},'middle-east');
  appendTeachingReference(panel,{image:'assets/teaching-photo18-middle-crop.jpg',title:'中核心西侧 · 大楼梯与门架',url:'https://www.zzu.edu.cn/dxwh/zdyx/xyfj.htm',credit:'郑州大学官网 · 航拍参考',note:'梯段形态可见，顶端层号与尺寸待实地核对。西侧入口位于低楼翼之间。'},'middle-west');
  return;
 }
 const platform=building.id.endsWith('3w')||building.id.endsWith('3e');
 if(!platform&&!building.path)return;
 const reference=platform?{
  image:building.side==='north'?'assets/teaching-north-guide09.png':'assets/teaching-south3-skybridge-guide2021.jpg',
  title:building.side==='north'?'北核三号楼 · 平台与大台阶':'南核三号楼 · 平台与大台阶',
  url:'https://www.sohu.com/a/497436903_602962',credit:'校团委青年传媒中心 · 2021 实景',
  note:'二层露天平台连接三、四号楼，四层玻璃走廊横跨东西翼。尺寸按照片比例估算。'
 }:{
  image:'assets/teaching-photo18-left-crop.jpg',title:'一号楼坡屋顶 · 官网航拍局部',
  url:'https://www.zzu.edu.cn/dxwh/zdyx/xyfj.htm',credit:'郑州大学官网 · 航拍参考',
  note:'屋顶沿弧线逐段降低，以台阶衔接。花池边框与凸起绿化依据屋面近景修正；坡度、尺寸及地面入口仍待集中核实。'
 };
 appendTeachingReference(panel,reference,platform?'platform':'roof');
 if(building.id==='north-1')appendTeachingReference(panel,{
  image:'assets/campus-life-2026-11-18/douyin-aerial-084s.jpg',
  title:'北核1号楼与眉湖 · 航拍 1分24秒',
  url:'https://www.douyin.com/video/7541223552152014137',credit:'Weⅰ · 2025年8月发布',
  note:'临湖高端上部可见红砖端墩、蓝灰大面及竖向分隔，模型据此修正。面板材质与拍摄日期待核。'
 },'north-core-aerial');
}
function focusVrLandmark(key){
 const view=VR_LANDMARK_VIEWS[key];if(!view)return;
 roomExplorer?.closeRoom();inspectionLens(!!view.close);top=false;ring.visible=false;
 if(view.fov){if(view.hill&&view.close)camera.near=.18;camera.fov=view.fov;camera.updateProjectionMatrix();}
 activeVrLandmark=key;
 if(hasLandmarkRoute(key)){
  if(view.park)canvas.parentElement.classList.add('feature-view');
  if(mapOn)toggleMap();
  const url=new URL(location.href);
  for(const k of ['area','building','floor','room','feature','exterior','view','garden','residence','bridge'])url.searchParams.delete(k);
  url.searchParams.set('landmark',key);history.replaceState(null,'',url);
  update();$('#detail').scrollTop=0;
 }
 landmarkViewport();
 if(view.direction[1]<0)controls.maxPolarAngle=Math.PI*.62;
 fly(world(view.x,view.z,view.y),view.park?parkDistance(view):view.distance,new THREE.Vector3(...view.direction));
 if(!hasLandmarkRoute(key))update();$('#viewTitle').textContent=view.title;$('#viewDesc').textContent='实景对照 · 尺寸按比例估计';
}
// Keep the full group between the sidebar and the inspector. In a narrow
// viewport the inspector is docked below the scene's visual centre.
function parkDistance(view){
 const rect=canvas.getBoundingClientRect();
 const side=innerWidth>760?Math.min(rect.width*.45,rect.right-$('#detail').getBoundingClientRect().left):0;
 const span=(rect.width-side)/Math.max(rect.height,1);
 if(view.hill){
  if(view.close){
   camera.fov=innerWidth<=760?view.portraitFov:view.fov;
   camera.updateProjectionMatrix();
   return view.distance;
  }
  return view.distance*Math.max(1,Math.min(1.55,.91/Math.max(span,.4)));
 }
 return view.distance*Math.max(1,1.086/Math.max(.37,span));
}
function landmarkViewport(){
 if(canvas.parentElement.classList.contains('detail-folded')){camera.clearViewOffset();return}
 const rect=canvas.getBoundingClientRect(),panel=$('#detail');
 const reserved=innerWidth>760?Math.min(rect.width*.45,rect.right-panel.getBoundingClientRect().left):0;
 const framedView=VR_LANDMARK_VIEWS[activeVrLandmark];
 if(framedView?.planting){
  camera.fov=innerWidth<=760?74:framedView.fov;
  camera.updateProjectionMatrix();
 }
 if(innerWidth<=760&&(framedView?.park||framedView?.planting)){
  const bottom=rect.bottom-panel.getBoundingClientRect().top;
  camera.setViewOffset(rect.width,rect.height,0,Math.max(0,bottom-56)/2,rect.width,rect.height);
 }else if(reserved>0)camera.setViewOffset(rect.width,rect.height,reserved/2,0,rect.width,rect.height);else camera.clearViewOffset();
}
function appendParkGuide(panel){
 const view=VR_LANDMARK_VIEWS[activeVrLandmark],sports=selected===3;
 if(!sports&&!parkKeys[selected])return;
 const current=view?.park?activeVrLandmark:null;
 const key=current??(sports?'juSouth':parkKeys[selected]);
 const site={3:'ju-south',4:'humanities',5:'science',6:'engineering',7:'medicine'}[selected];
 const text={3:'从广业路向南先是两排排球场，再往南是篮球场。东侧是三列网球场，西侧为中心体育馆及配楼。',4:'美术学院北入口朝文成路。围合庭院、中央台阶和东侧蓝棚按航拍定位。',5:'西侧教学与办公楼围绕玻璃方亭和折廊展开。明时路东侧是纵向串联的实验楼。',6:'西侧为圆环水庭，东侧四排楼之间另有建筑、土木共邻的四柱双池。庭院位置按影像估计。',7:'由北向南可见校医院、实验楼和基础医学楼群。公卫与药学入口的具体门位待核。'}[selected];
 if(current){
  const h=panel.querySelector(':scope > h3');h.textContent=view.title;
  const p=panel.querySelector(':scope > p');p.textContent=text;
  $('#viewTitle').textContent=view.title;$('#viewDesc').textContent='按航拍和地面照片定位，尺寸为估算';
  if(sports)$('#crumb').lastChild.textContent=' / 菊园南侧';
 }
 const box=document.createElement('section');box.className='park-guide';
 const actions=sports?[['juSouth','菊园南侧全景'],['juBasketball','篮球场近景']]:[[parkKeys[selected],'园区全景']];
 if(selected===6)actions.push(['architectureCourt','四柱水庭']);
 if(sports&&current)actions.push(['ju','返回菊园宿舍']);
 for(const [id,label] of actions){
  const b=document.createElement('button');b.type='button';b.dataset.park=id;b.textContent=label;
  b.setAttribute('aria-pressed',String(id===current&&!top));b.onclick=()=>id==='ju'?focusResidence('ju'):openPark(id);box.append(b);
 }
 const a=document.createElement('a');a.className='source-link';a.href='models/exterior-review-2026-12-17/index.html#'+key;
 a.target='_blank';a.rel='noopener';a.textContent='同机位看修改前后 ↗';box.append(a);
 const anchor=panel.querySelector(':scope > p');anchor.after(box);
 if(sports&&!current)return;
 const first=panel.querySelector(':scope > .teaching-reference');
 appendTeachingReference(panel,{title:'正北向卫星图',image:'assets/parks18/'+site+'.jpg',url:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',credit:'Esri World Imagery · Vantor',note:'图心影像日期为 2026 年 1 月 11 日。楼高和细部尺寸为估算。'},'satellite-'+site);
 const sat=panel.querySelector('[data-reference="satellite-'+site+'"]').closest('section');
 if(first)first.before(sat);
 const photos={4:['xwycbxy-0','文学院与新闻学院入口','https://ao.zzu.edu.cn/yxzy/rwlyx/xwycbxy.htm'],5:['phys-9','物理学院实景','https://www5.zzu.edu.cn/wuli/'],6:['jzxy-0','建筑与土木楼前水庭','https://ao.zzu.edu.cn/yxzy/lglyx/jzxy.htm'],7:['yxy-0','药学院实景','https://ao.zzu.edu.cn/yxzy/hnyxy/yxy.htm']};
 if(photos[selected]){
  const [image,title,url]=photos[selected];
  appendTeachingReference(panel,{title,image:'assets/parks18/'+image+'.jpg',url,credit:'郑州大学 · 学院资料',note:'用于核对墙面、窗格和入口细节。'},'park-photo-'+site);
  sat.before(panel.querySelector('[data-reference="park-photo-'+site+'"]').closest('section'));
 }
 if(current){
  for(const el of panel.querySelectorAll(':scope > [data-exterior]'))panel.append(el);
  if(sports){
   const heading=panel.querySelector('h3');heading.textContent=key==='juSouth'?'菊园南侧球场':'菊园南侧篮球场';
   panel.querySelector(':scope > p').textContent=key==='juSouth'?'西侧是中心体育馆。中间靠北有 10 片排球场，靠南有 9 片篮球场。东侧是 9 片网球场。':'北排 4 片，南排 5 片。北排西端留出空地，球架和围网的尺寸按比例估算。';
  }
 }
 if(current&&sports)panel.querySelector(':scope > .pending')?.remove();
}
function appendVrReference(panel,key){
 const reference=VR_REFERENCES[key];
 appendTeachingReference(panel,{...reference,url:reference.url??VR_SOURCE.url,credit:reference.credit??'720云 · 河小阳 · 拍摄时间未知'},'vr-'+key);
 if(VR_LANDMARK_VIEWS[key]&&!VR_LANDMARK_VIEWS[key].hill&&!VR_LANDMARK_VIEWS[key].east){const button=document.createElement('button');button.type='button';button.className='feature-focus';button.dataset.vrFocus=key;button.textContent='查看'+VR_LANDMARK_VIEWS[key].title;button.onclick=()=>focusVrLandmark(key);panel.querySelector('[data-reference="vr-'+key+'"]').before(button);}
}
function appendTeachingReference(panel,reference,key){
 const card=document.createElement('section');card.className='teaching-reference';
 const photo=document.createElement('button');photo.className='photo-card';photo.type='button';photo.dataset.reference=key;
 const img=document.createElement('img');img.src=reference.image;img.alt=reference.title;img.loading='lazy';
 const caption=document.createElement('span');caption.textContent=reference.title+' ↗';photo.append(img,caption);
 photo.onclick=()=>{$('#photoImage').src=reference.image;$('#photoImage').alt=reference.title;$('#photoTitle').textContent=reference.title;$('#photoOriginal').href=reference.url;$('#photoOriginal').textContent='查看资料原文 ↗';const source=$('#photoDialog .photo-links a');source.href=reference.url;source.textContent=reference.credit+' ↗';$('#photoDialog').showModal()};
 const note=document.createElement('p');note.textContent=reference.note;
 const source=document.createElement('a');source.className='source-link';source.href=reference.url;source.target='_blank';source.rel='noopener';source.textContent=reference.credit+' ↗';
 card.append(photo,note,source);panel.insertBefore(card,panel.querySelector('.model-status'));
}
function focusMeihuBridge(id){
 const bridge=MEIHU_BRIDGES.find(b=>b.id===id);if(!bridge)return;
 focus(2);top=false;ring.visible=false;
 const [a,b]=bridge.deckPixels,center=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 fly(world(center[0]/1920,center[1]/3859,.6),115,new THREE.Vector3(-1,1.1,.7));
 $('#viewTitle').textContent=bridge.name+' · 两岸连接';
 $('#viewDesc').textContent='卫星定位 · 桥面与栏杆简化重建 · 尺寸待实测';
}
function focusMiddleLanding(){
 focus(2);top=false;ring.visible=false;canvas.parentElement.classList.add('feature-view');landmarkViewport();
 fly(new THREE.Vector3(-78,3,-56.28),197,new THREE.Vector3(-1,1.4,.12));
 $('#viewTitle').textContent='眉湖 · 中核西梯';
 $('#viewDesc').textContent='湖滨路两侧铺地与临水石条';
}
function appendMeihuPanel(panel){
 panel.querySelector('.pending')?.remove();
 const nav=document.createElement('section');nav.className='teaching-inspection';
 nav.setAttribute('aria-label','眉湖桥梁');
 const landing=document.createElement('button');landing.className='feature-focus';landing.type='button';landing.id='middleLanding';
 landing.textContent='查看中核西梯与湖岸';landing.onclick=focusMiddleLanding;nav.append(landing);
 for(const bridge of MEIHU_BRIDGES){const b=document.createElement('button');b.type='button';b.className='feature-focus';b.dataset.bridge=bridge.id;b.textContent=bridge.name+' · 查看桥与接路';b.onclick=()=>focusMeihuBridge(bridge.id);nav.append(b);}
 panel.prepend(nav);
 appendTeachingReference(panel,{image:'assets/road-alignment/esri-teaching.jpg',title:'眉湖四桥 · 卫星位置对照',url:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',credit:'Esri · Vantor · Earthstar Geographics · GIS User Community',note:'四桥名称来自郑大官网地图；桥头位置与岸线按卫星画面校准。桥高、栏杆分格与路宽为估算。'},'meihu-satellite');
 appendTeachingReference(panel,{image:'assets/middle-landscape-04.jpg',title:'眉湖桥梁与岸边步道 · 实景',url:'https://www.turenscape.com/project/detail/361.html',credit:'土人设计 · 郑州大学校园景观',note:'历史实景支持平桥、浅色桥边和通透栏杆形态；未将照片中的牌板与桥墩数量复制到每一座桥。'},'meihu-photo');
 appendTeachingReference(panel,{image:'assets/social-2026-11-17/BV1M94y1n7Uj-012s.jpg',title:'眉湖小屋斜楼梯 · 航拍待核',url:'https://www.bilibili.com/video/BV1M94y1n7Uj/',credit:'B站 · 胥三百亿 · 2023年发布',note:'你已确认东端通往眉湖小屋；位置能与卫星图对应，完整高差与踏步仍待可定位的侧面实景。'},'meihu-stair');
 const note=document.createElement('p');note.textContent='北端通往眉湖小屋的斜楼梯已找到航拍和旧实景，完整高差及踏步范围仍待核对，暂未补造梯级。';panel.append(note);
}
function focusRoadAlignment(){
 focus(1);top=false;ring.visible=false;
 fly(world(.555,.471,0),950,new THREE.Vector3(.32,1.5,.9));
 $('#viewTitle').textContent='教学区道路与建筑';
 $('#viewDesc').textContent='卫星影像核对 · 道路走向与楼前退距已校正';
}
function updateTeachingPanel(){if(selected!==1)return;const panel=$('#detail');let d=teachingBuildings.find(b=>b.id===selectedBuilding);$('#viewTitle').textContent=d?d.name:'核心教学区 · 南北楼群';$('#viewDesc').textContent='楼号依据校方索引 · 轮廓依据官网卫星底图';panel.querySelector('p').textContent=d?d.name+'，校方楼宇编号 '+d.code+'。'+(d.path?'外侧弧形1号楼，采用连续折线轮廓。':d.id.endsWith('6')?(d.id==='south-6'?'东侧低平台串联 2、3、4 号楼的旋转楼梯。':'东侧连接楼，与横向楼翼相接。'):'以独立楼翼建模，可与同号南北楼对照。'):'以中核心主楼为中心，南北两组镜像布置。1号楼在外弧，2、3号分东西翼，4、5号横向排列，6号位于东侧。';
const navigation=document.createElement('section');navigation.id='classroomNavigation';panel.prepend(navigation);
let heading=panel.querySelector('h3');heading.textContent=d?d.name:'南北核心教学区';
if(d?.id==='middle-main'){panel.querySelector('p').textContent='已按航拍补上中庭局部采光顶和南附楼三排深色屋面构件。尺寸按影像估算。主楼与南北附楼之间的大台阶暂缓，后续统一实地采集。';$('#viewDesc').textContent='中核采光顶与屋面 · 位置按航拍复核';}
if(d?.id==='south-6'){
 heading.textContent='南核东侧平台与旋梯';
 $('#viewTitle').textContent='南核东侧平台与旋梯';
 $('#viewDesc').textContent='2、3、4 号楼 · 东端旋梯与低平台';
 panel.querySelector('p').textContent='航拍标注为南核 6 号楼。低平台连接 2、3、4 号楼的旋梯。南端保留通向 5 号楼的接点，楼梯形式待核。';
}
if(d?.id==='south-5')panel.querySelector('p').textContent='照片可见楼段为底层架空、上面三层，已据此修正。北核5号楼因照片遮挡，暂不据南侧照片推定相同层数和细部。';
if(!d){
 appendVrReference(panel,'northCourtyard');
 panel.querySelector('p').textContent='天健、湖滨、毓秀和培英路按卫星影像重新描线；中核南附楼与弧形楼末端同步校准。楼号保留南北对应关系，具体位置按实景核对。';
 const button=document.createElement('button');button.type='button';button.id='focusRoads';button.className='feature-focus';button.textContent='查看道路与建筑关系';button.onclick=focusRoadAlignment;panel.insertBefore(button,panel.querySelector('.model-status'));
 appendTeachingReference(panel,{image:'assets/road-alignment/esri-teaching.jpg',title:'卫星参考 · 教学区道路',url:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',credit:'Esri · Vantor · Earthstar Geographics · GIS User Community',note:'教学区中心影像记录为2026-01-11。道路按可见路面描线，并与官网地图交叉核对；模型位置与路宽仍为影像估计。'},'road-satellite');
}
if(d?.id==='middle-south')panel.querySelector('p').textContent='已依卫星影像与官网地图北移，恢复南墙与培英路之间的空地；通向主楼的连廊端点同步重新计算。位置与尺寸仍为影像估计。';
let inspection=document.createElement('section');inspection.className='teaching-inspection';inspection.setAttribute('aria-label','教学楼查看方式');
if(d&&Number.isInteger(d.floors)){
 inspection.innerHTML='<div class="floor-heading"><b>楼层剖看</b><span>'+d.floors+' 层 · '+(d.floorEvidence==='official-map-labelled-1-to-8'?'校图标注':'影像估算')+'</span></div><div class="floor-picker" role="group" aria-label="选择保留到哪一层"><button data-floor="all" aria-pressed="'+(selectedFloor===null)+'" class="'+(selectedFloor===null?'active':'')+'">完整外观</button>'+Array.from({length:d.floors},(_,i)=>'<button data-floor="'+(i+1)+'" aria-label="查看至第 '+(i+1)+' 层" aria-pressed="'+(selectedFloor===i+1)+'" class="'+(selectedFloor===i+1?'active':'')+'">'+(i+1)+'F</button>').join('')+'</div><p class="floor-note" aria-live="polite">'+(selectedFloor===null?'选择楼层，可隐藏其上方楼层和屋面。':'当前显示 1–'+selectedFloor+'F，上层与屋面已隐藏。')+'楼板与外墙按层查看，室内平面待补充。</p>';
 if(d.path){inspection.querySelector('.floor-heading span').textContent='最多 '+d.floors+' 层 · 影像估算';inspection.querySelector('.floor-note').textContent+='上部楼层随坡屋顶逐段收缩。';}
 if(d.id==='middle-main'){inspection.querySelector('.floor-heading span').textContent='西翼约4层 · 东翼8层';inspection.querySelector('.floor-note').textContent+='西侧梯顶层号仍待现场核对。';}
 if(d.id==='south-5'){inspection.querySelector('.floor-heading span').textContent='照片可见段 4 层';inspection.querySelector('.floor-note').textContent+='底层含架空通道，柱距按照片比例估算。';}
 inspection.querySelectorAll('[data-floor]').forEach(button=>button.onclick=()=>selectTeachingFloor(button.dataset.floor==='all'?null:Number(button.dataset.floor)));
 if(selectedFloor!==null){$('#level').textContent='楼层剖看 · '+selectedFloor+'F';$('#viewDesc').textContent='已显示至第 '+selectedFloor+' 层 · 可切换完整外观';}
}
const classrooms=document.createElement('section');classrooms.id='classroomList';inspection.append(classrooms);
if(d&&(d.path||d.id.endsWith('3w')||d.id.endsWith('3e'))){const platform=!d.path,button=document.createElement('button');button.type='button';button.className='feature-focus';button.id=platform?'focusPlatform':'focusRoof';button.textContent=platform?'查看平台与大台阶':'查看坡屋顶';button.onclick=()=>focusTeachingFeature(d,platform?'platform':'roof');inspection.append(button);}
if(d?.id==='middle-main'){for(const side of ['east','west']){const button=document.createElement('button');button.type='button';button.className='feature-focus';button.id=side==='east'?'focusMiddleEast':'focusMiddleWest';button.textContent=side==='east'?'查看东侧大楼梯':'查看西侧大楼梯';button.onclick=()=>focusTeachingFeature(d,side);inspection.append(button);}}
if(d?.id==='middle-north'){const button=document.createElement('button');button.type='button';button.className='feature-focus';button.id='focusMiddleRoof';button.textContent='查看屋顶实景细节';button.onclick=()=>{selectedFloor=null;top=false;applyTeachingPresentation();fly(world(d.x,d.z,d.h),150,new THREE.Vector3(-1,1,-.7));update();};inspection.append(button);}
if(d?.id==='south-5'){const button=document.createElement('button');button.type='button';button.className='feature-focus';button.id='focusArcade';button.textContent='查看底层架空';button.onclick=()=>focusTeachingFeature(d,'arcade');inspection.append(button);}
if(d?.id==='south-6'){
 const bar=document.createElement('div');bar.className='east-stair-views';
 for(const [key,text] of [['stairs','平台全景'],['spiral2','2 号梯'],['spiral3','3 号梯'],['spiral4','4 号梯']]){
  const button=document.createElement('button');button.type='button';button.dataset.eastView=key;
  button.textContent=text;button.setAttribute('aria-label',key==='stairs'?text:text[0]+' 号楼旋转楼梯');
  button.onclick=()=>focusTeachingFeature(d,key);bar.append(button);
 }
 inspection.prepend(bar);
}else if(d&&['south-2e','south-3e','south-4'].includes(d.id)){
 const button=document.createElement('button');button.type='button';button.className='feature-focus';
 button.textContent='查看东侧旋转楼梯';button.onclick=()=>focusTeachingBuilding('south-6','spiral'+d.key[0]);inspection.append(button);
}
let connectionButton=document.createElement('button');connectionButton.type='button';connectionButton.id='connectionsToggle';connectionButton.className='connections-toggle'+(connectionsHighlighted?' active':'');connectionButton.setAttribute('aria-pressed',String(connectionsHighlighted));connectionButton.textContent=connectionsHighlighted?'关闭连廊高亮':'高亮连接部位';connectionButton.onclick=()=>{connectionsHighlighted=!connectionsHighlighted;applyTeachingPresentation();update()};inspection.append(connectionButton);
panel.insertBefore(inspection,panel.querySelector('.model-status'));
if(d?.id==='middle-main'){
 const skylight=document.createElement('button');skylight.className='feature-focus';skylight.type='button';skylight.id='middleSkylight';
 skylight.textContent='查看中庭采光顶与两翼';skylight.onclick=()=>focusTeachingFeature(d,'skylight');inspection.prepend(skylight);
}
if(d)teachingReference(panel,d);
if(d?.id==='north-1')appendVrReference(panel,'northRoof');
if(d?.id==='middle-north')appendVrReference(panel,'middleRoof');
let list=document.createElement('div');list.className='teaching-picker';list.innerHTML=['north','middle','south'].map(side=>'<div class="teaching-section"><b>'+({north:'北核心教学区',middle:'中核心教学区',south:'南核心教学区'})[side]+'</b><div>'+teachingBuildings.filter(b=>b.side===side).map(b=>'<button data-teaching="'+b.id+'" class="'+(selectedBuilding===b.id?'active':'')+'">'+b.name+'</button>').join('')+'</div></div>').join('');panel.insertBefore(list,panel.querySelector('.model-status'));list.querySelectorAll('[data-teaching]').forEach(e=>e.onclick=()=>focusTeachingBuilding(e.dataset.teaching));
panel.querySelector('.pending').innerHTML='<b>室内平面待接入</b><p>楼板、外墙和连廊已分层建模。教室与房间布局需依据真实平面图继续补充；层高和构造尺寸仍为估算。</p>';
if(d?.side==='middle')panel.querySelector('.pending').innerHTML='<b>南北台阶已暂缓 · 后续集中采集</b><p>主附楼间两处大台阶尚缺完整实景，保留为待办。西梯顶层号、东侧连桥层号和平台接法一并进入集中采集清单。</p>';
let source=document.createElement('a');source.className='source-link';source.href='https://www7.zzu.edu.cn/sysglzx/info/1010/1675.htm';source.target='_blank';source.rel='noopener';source.textContent='核对校方楼号索引 ↗';panel.insertBefore(source,panel.querySelector('.pending'));
if(d){inspection.querySelector('.floor-heading b').textContent='选择楼层';inspection.querySelector('.floor-picker').setAttribute('aria-label','选择楼层查看教室');}
roomExplorer?.render(classrooms,navigation,{building:d,floor:selectedFloor,teaching:true});
if(d?.id==='south-6'){
 inspection.querySelector('.floor-heading b').textContent='分层查看梯段';
 inspection.querySelector('.floor-heading span').textContent='停靠层示意';
 inspection.querySelector('.floor-picker').setAttribute('aria-label','选择要显示到的楼梯平台');
 inspection.querySelector('.floor-note').textContent='平台暂按 2F 示意。旋向、踏步数、各层标高和围护开口待现场核实。';
 panel.querySelector('.pending').remove();
}
syncFloorGallery(d);
if(floorGallery){
 inspection.querySelector('.floor-note').textContent=floorGallery.circulation
   ? '外侧入口经横廊接入弧形内走廊，横廊旁设男女洗手间。入口靠近的房号、洗手间左右位置和尺寸均为示意。'
   : '剖面中可直接点选教室。分间位置按楼体轮廓示意，实际顺序待楼层图核对。';
 if(floorGallery.circulation){
  const button=document.createElement('button');
  button.id='focusFloorPassage';button.className='feature-focus';button.type='button';
  const updateLabel=()=>{button.textContent=floorGallery.focusPassage?'查看整个一层':'放大入口与洗手间';};
  updateLabel();
  button.onclick=()=>{
   canvas.parentElement.classList.remove('floor-list-open');
   galleryListButton.setAttribute('aria-expanded','false');galleryListButton.textContent='楼层与教室';
   frameFloorGallery(top,!floorGallery.focusPassage);updateLabel();
  };
  inspection.querySelector('.floor-note').after(button);
 }
 panel.querySelector('.pending')?.remove();
}
}
function renderTeachingLabels(){
 if(activeClassroom||activeExterior||floorGallery)return;
 const w=canvas.clientWidth,h=canvas.clientHeight,mobile=w<=760;
 const panel=$('#detail').getBoundingClientRect(),free=[],obstacles=selected===1?labelObstacles():[];
 const right=panel.width&&!mobile?panel.left-10:w-8;
 const bottom=panel.height&&mobile?panel.top-14:h-(mobile?100:32);
 buildingLabelEls.forEach((el,i)=>{
  const d=teachingBuildings[i];
  el.hidden=true;
  if(!labelsOn||selected!==1||selectedBuilding&&selectedBuilding!==d.id)return;
  const p=world(d.labelX??d.x,d.labelZ??d.z,d.h+8).project(camera);
  let x=(p.x+1)*w/2,y=(1-p.y)*h/2;
  const half=(d.name.length*(mobile?11:12)+(mobile?14:20))/2;
  if(Math.abs(p.z)>1||y<(mobile?115:99)||y>bottom||x<0||x>right)return;
  x=Math.max(half+8,Math.min(x,right-half));
  if(touchesControl(obstacles,x,y,half))return;
  if(free.some(([a,b,r])=>Math.abs(a-x)<half+r+5&&Math.abs(b-y)<(mobile?32:36)))return;
  free.push([x,y,half]);el.style.left=x+'px';el.style.top=y+'px';
  el.classList.toggle('selected',selectedBuilding===d.id);el.hidden=false;
 });
}
const teachingParams=new URLSearchParams(location.search),initialTeachingBuilding=teachingBuildings.find(building=>building.id===teachingParams.get('building'));
roomExplorer=createClassroomExplorer({buildings:teachingBuildings,onBuilding:focusTeachingBuilding,onFloor:selectTeachingFloor,onOverview:()=>focus(1),onHome:reset,onEnterRoom:enterClassroom,onLeaveRoom:leaveClassroom,onCatalogChange:syncFloorGallery});
await roomExplorer.init();
$('#classroomEntry').onclick=()=>focus(1);
$('#residenceEntry').onclick=()=>focusResidence('song');
const initialGarden=teachingParams.get('garden'),initialRoom=teachingParams.get('residence');
const placeId=!initialRoom?null:initialRoom.includes('-')?initialRoom:initialGarden+'-'+initialRoom;
if(Object.hasOwn(gardens,initialGarden)||residences.resolve(placeId)){
 focusResidence(residences.resolve(placeId)?.garden??initialGarden,placeId);
}
if(teachingParams.get('area')==='stadium')focus(3);
if(teachingParams.get('area')==='teaching'||initialTeachingBuilding){focus(1);if(initialTeachingBuilding){const feature=teachingParams.get('feature');focusTeachingBuilding(initialTeachingBuilding.id,feature);if(initialTeachingBuilding.id==='middle-main'&&Object.hasOwn(middleFeatureViews,feature))focusTeachingFeature(initialTeachingBuilding,feature);if(['3e','3w'].includes(initialTeachingBuilding.key)&&feature==='platform')focusTeachingFeature(initialTeachingBuilding,feature);if(initialTeachingBuilding.path&&feature==='roof')focusTeachingFeature(initialTeachingBuilding,'roof');if(initialTeachingBuilding.id==='middle-north'&&feature==='roof')$('#focusMiddleRoof')?.click();const level=Number(teachingParams.get('floor'));if(Number.isInteger(level)&&level>0)selectTeachingFloor(level);if(teachingParams.has('room')){
 const value=teachingParams.get('room');
 const room=roomExplorer.store.getRooms(initialTeachingBuilding.id,level).find(r=>r.number===value||r.buildingId+'-'+r.number.slice(1)===value);
 roomExplorer.openRoom(room?.id??value);
}}}
const initialLandmark=teachingParams.get('landmark');if(hasLandmarkRoute(initialLandmark))openPark(initialLandmark);else if(Object.hasOwn(VR_LANDMARK_VIEWS,initialLandmark)){focus(VR_LANDMARK_VIEWS[initialLandmark].district);focusVrLandmark(initialLandmark);}
if(Object.hasOwn(LOCAL_EXTERIORS,teachingParams.get('exterior')))enterExterior(teachingParams.get('exterior'));
if(teachingParams.get('view')==='roads')focusRoadAlignment();
if(teachingParams.get('area')==='meihu'){focus(2);top=false;ring.visible=false;fly(world(.415,.465),650,new THREE.Vector3(-.35,1.65,.35));const bridge=teachingParams.get('bridge');if(bridge)focusMeihuBridge(bridge);else if(teachingParams.get('feature')==='landing')focusMiddleLanding();}
// Resolve the requested destination before the expensive first shadow pass.
if(selected===null)aimHome(true);
if(flight){
 camera.position.copy(flight.to);controls.target.copy(flight.toTarget);flight=null;controls.update();
}
requestAnimationFrame(frame);$('#loading').remove();
export {campus,scene,camera,controls,activeClassroom,activeExterior,floorGallery};


