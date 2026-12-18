import * as THREE from '../vendor/three.module.js';
import {roomParts} from './parts.js';

const july='https://www5.zzu.edu.cn/gclx/info/1037/2543.htm';
const april='https://www5.zzu.edu.cn/clgc/info/1043/7153.htm';
const photos=[
 'assets/classrooms/research/north1105-gclx-2026-0707.png',
 'assets/classrooms/research/north1105-clgc-2026-0402.jpeg'
];
const matches=room=>room?.id==='north-1-105'&&room.buildingId==='north-1'&&room.floor===1&&room.number==='北1105';

export function getNorth1105Info(room){
 if(!matches(room))return null;
 return {
  title:'北1105 · 阶梯座区与窗侧',previewKind:'dated-partial',
  viewLabel:'2026年7月座区 · 改造后设备待核',evidenceLabel:'2026年7月 · 座区实景',sourceUrl:july,
  reconstructionStatus:'阶梯、木桌椅、窗侧和讲桌按旧照建模，改造后现状待核。',
  description:'力学与安全工程学院7月7日活动的北1105实景可见右侧纵向阶梯、阶梯两边的长桌和左侧高窗。材料科学与工程学院4月2日的同室照片可交叉核对讲桌与木色椅背。',
  artifactDescription:'北1105的阶梯座区、讲桌与窗侧局部，依据2026年4月和7月的本室活动照片。',
  evidenceLimitations:['全室排数、座位数和门窗位置待核。','模型中的级高、排距、桌椅尺寸按照片比例估计。','7月28日投影设备采购后，尚缺可确认北1105前墙配置的实景。'],
  notes:[
   '模型截取四排，包含中部桌组和过道右边桌组的一段。每排椅数、桌长、踏步数量及高差均为局部展示估值，全室排数和席位数待测。',
   '左侧高窗有白框、窗台、浅色帘和下方暖气。只表达照片中可见的窗段。木椅下方的金属支架依据可见侧影简化。',
   '两张照片均摄于7月28日投影设备采购之前。模型在讲桌前方截断，改造后的前墙设备、全室门窗和后墙待补图。'
  ]
 };
}

// A clipped sample of the two desk banks flanking the visible aisle.
// X increases from the teaching end towards the rear. Looking at the
// lectern, +Z is the window side. The crop edges are not interior walls.
const seatsPerBank=[8,3],seatPitch=.57,rowPitch=1.00,rise=.14;
const aisleLeft=-2.6,aisleRight=-3.76,firstX=-1.1,rows=4;
const cropLeft=aisleLeft+seatsPerBank[0]*seatPitch;
const cropRight=aisleRight-seatsPerBank[1]*seatPitch;
const windowZ=5.18,frontX=-4.4;

function plywoodBack(){
 const shape=new THREE.Shape();
 shape.moveTo(-.20,0);shape.lineTo(.20,0);
 shape.lineTo(.224,.282);shape.quadraticCurveTo(.227,.32,.18,.33);
 shape.quadraticCurveTo(0,.355,-.18,.33);shape.quadraticCurveTo(-.227,.32,-.224,.282);
 shape.closePath();
 const geometry=new THREE.ExtrudeGeometry(shape,{depth:.026,bevelEnabled:false,curveSegments:5});
 geometry.rotateY(Math.PI/2);
 geometry.rotateZ(-.11);
 return geometry;
}

export function buildNorth1105(room){
 const info=getNorth1105Info(room);if(!info)return null;
 const root=new THREE.Group();root.name='classroom-north-1105-stepped-seating';
 root.userData={
  kind:'north1105-dated-seating-fragment',roomId:room.id,buildingId:room.buildingId,floor:room.floor,
  units:'metres',sourceUrl:july,sourceImages:photos,sources:[{title:'力学与安全工程学院7月活动',url:july},{title:'材料学院4月年级会',url:april}],
  partialReconstruction:true,modelIsSurveyed:false,completeRoomEnvelopeKnown:false,fullFloorPlacementKnown:false,
  currentEquipmentVerified:false,displayCropIsBuildingPerimeter:false,
  orientation:{front:'-X',photoLeft:'+Z',photoRight:'-Z'},
  estimatedParameters:{sampleRows:rows,sampleSeatsPerBank:seatsPerBank,rowPitch,rise,seatPitch,actualRows:null,actualAisleWidth:null,actualSeats:null},
  limitation:info.notes.join(' ')
 };
 const {m,box,mesh}=roomParts(root);
 m.wood.color.set('#c49c66');m.chair.color.set('#b98c56');m.steel.color.set('#69716d');
 m.floor.color.set('#dbd1bc');m.curtain.color.set('#ad9981');m.glass.opacity=.30;
 const marker=new THREE.MeshStandardMaterial({color:'#d6ba6c',roughness:.95});
 const plywood=plywoodBack();
 // The front floor returns beneath the photographed window. Cropping the
 // elevated seating along its bank edges avoids inventing additional aisles.
 const frontLength=firstX-frontX;
 box('front-floor',(firstX+frontX)/2,-.12,(windowZ+cropRight)/2,frontLength,.12,windowZ-cropRight,m.floor,'tier-front-landing');
 function deskBank(row,bank,z0,count,y){
  const id='r'+(row+1)+'-b'+(bank+1),x=firstX+row*rowPitch;
  const width=count*seatPitch,mid=z0+width/2;
  const data={sampleRow:row+1,bank:bank===0?'middle':'photo-right',supportY:y,dimensionsEstimated:true};
  box('terrace-'+id,x+rowPitch/2,-.12,mid,rowPitch,y+.12,width,m.floor,'tier',data);
  const deskX=x+.22,seatX=x+.71;
  box('wood-desktop-'+id,deskX,y+.726,mid,.38,.035,width-.04,m.wood,'desk-top',data);
  box('desk-apron-'+id,deskX-.15,y+.32,mid,.032,.406,width-.14,m.wood,'desk-apron',data);
  box('desk-rail-'+id,deskX+.008,y+.68,mid,.07,.046,width-.14,m.steel,'desk-rail',data);
  for(let i=0;i<count;i++){
   const z=z0+(i+.5)*seatPitch,seat=id+'-s'+(i+1);
   box('seat-pad-'+seat,seatX,y+.415,z,.392,.035,.451,m.chair,'chair-seat',data);
   mesh(plywood,'plywood-back-'+seat,seatX+.153,y+.45,z,m.chair,'chair-back',data);
  }
  // The undersides are obscured. Use one continuous seat rail and a few
  // grounded grey frames per bank, keeping all of the aisle free of furniture.
  box('seat-rail-'+id,seatX,y+.35,mid,.10,.065,width-.14,m.steel,'chair-seat-rail',data);
  const spans=Math.ceil(count/3);
  for(let i=0;i<=spans;i++){
   const z=z0+.11+i*(width-.22)/spans,stand=id+'-'+i;
   box('frame-foot-'+stand,x+.46,y,z,.77,.035,.08,m.steel,'desk-foot',data);
   box('desk-support-'+stand,deskX+.008,y+.035,z,.063,.645,.057,m.steel,'desk-leg',data);
   box('seat-support-'+stand,seatX,y+.035,z,.062,.315,.057,m.steel,'chair-leg',data);
  }
 }
 for(let row=0;row<rows;row++){
  const x=firstX+row*rowPitch,y=row*rise,z=(aisleLeft+aisleRight)/2;
  deskBank(row,0,aisleLeft,seatsPerBank[0],y);
  deskBank(row,1,cropRight,seatsPerBank[1],y);
  box('aisle-tread-'+row,x+rowPitch/2,-.12,z,rowPitch,y+.12,aisleLeft-aisleRight,m.floor,'aisle-tread',{sampleRow:row+1,estimatedRise:rise});
  if(row>=rows-2)box('tread-marker-'+row,x+.12,y,z,.047,.003,.23,marker,'aisle-marker');
 }
 // Short side-wall sample: the sill, two vertical lights, a hanging curtain
 // and the radiator below it can be read on the July photograph.
 const x0=frontX+.15,x1=firstX-.08,xm=(x0+x1)/2,wallT=.14,sill=.86,head=3.45,bar=.052;
 box('window-base',xm,0,windowZ,(x1-x0),sill,wallT,m.wall,'window-wall-base');
 box('sill',xm,sill,windowZ-.045,(x1-x0),.052,.23,m.wall,'window-sill');
 const bottom=sill+.052;
 for(const x of [x0,xm,x1])box('window-jamb-'+x,x,bottom,windowZ,bar,head-bottom,.10,m.wall,'window-frame');
 for(const [xa,xb] of [[x0,xm],[xm,x1]]){
  const clear=xb-xa-bar;
  let lower=bottom;
  for(const top of [bottom+.70,bottom+1.52,head]){
   box('window-pane-'+xa+'-'+top,(xa+xb)/2,lower,windowZ,clear,top-lower,.018,m.glass,'window-glass');
   box('window-transom-'+xa+'-'+top,(xa+xb)/2,top,windowZ,clear,bar,.10,m.wall,'window-frame');
   lower=top+bar;
  }
 }
 box('curtain-rail',xm,head+bar,windowZ-.09,x1-x0+.12,.05,.12,m.wall,'curtain-rail');
 for(let i=0;i<5;i++)box('drawn-curtain-fold-'+i,x0+.035+.068*i,.40,windowZ-.1-(i%2)*.025,.068,head-.40+bar,.065,m.curtain,'curtain');
 const radiatorX=xm+.19,radiatorZ=windowZ-wallT/2-.058;
 box('radiator-body',radiatorX,.17,radiatorZ,1.14,.48,.115,m.wall,'radiator');
 for(let i=0;i<15;i++)box('radiator-fin-'+i,radiatorX-.51+i*.073,.155,radiatorZ-.065,.025,.51,.015,m.wall,'radiator-fin');
 // Only the centered light-metal lectern is shared by the two front views.
 const lx=frontX+.85,lz=.1;
 box('lectern-foot',lx,0,lz,.59,.06,.92,m.steel,'lectern-base');
 box('lectern-cabinet',lx,.06,lz,.5,.80,.82,m.wall,'lectern');
 box('lectern-lip',lx,.86,lz,.70,.13,1.30,m.steel,'lectern-top');
 root.updateMatrixWorld(true);
 return {root,info,target:[-.65,1.2,-.12],suggestedDistance:18,
  overviewDirection:[1,.96,-1.14],interiorView:{position:[2.78,2.09,-3.19],target:[frontX,1.08,.25],fov:65}};
}
