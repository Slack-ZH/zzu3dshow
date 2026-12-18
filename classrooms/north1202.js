import * as THREE from '../vendor/three.module.js';
import {roomParts} from './parts.js';

const SOURCE = 'https://www.xiaohongshu.com/explore/68d695e9000000000702a396';
const FRAME = 'assets/social-2026-11-18/xhs-north-video-';

// Local display dimensions in metres, scaled by eye from the front and side
// views. The edges of the sample of seating do not define a room perimeter.
const PLAN = {
  wallX: -4.8, wallHalfWidth: 5.45, wallHeight: 3.92,
  stageHeight: .30, stageDepth: 1.68, stageWidth: 6.22,
  firstRowX: -1.66, rowPitch: 1.08, rise: .15,
  rowSamples: 6, mainBlockTables: 4, sideBlockTables: 1, seatPitch: .63,
  rightSeatEdge: -2.77, aisleWidth: 1.12
};

export function getNorth1202Info(room) {
  if (room?.id !== 'north-1-202' || room.buildingId !== 'north-1' ||
      room.floor !== 2 || room.number !== '北1202') return null;
  return {
    title: '北1202 · 阶梯教室', viewLabel: '实景前区与局部座区',
    sourceUrl: SOURCE, reconstructionStatus: '2025年发布视频中的布局，尺寸与现状待核',
    evidenceLabel: '2025年视频实景',
    evidenceLimitations: ['实景仅覆盖教室的一部分','尺寸与座位分布按画面比例估计','2026年设备现状待核'],
    artifactDescription:'北1202局部三维模型，基于2025年发布视频中用户确认的同室前区和窗侧座区画面。',
    description: '用户确认54秒画面为北1202。模型取自同一摇镜中的窗侧座区、正面讲台和右侧阶梯通道。',
    notes: [
      '三列绿板中，左、中两列各露出上下两面。右列的一面绿板停在中部，上下留出浅色背板。两侧各有一幅投影幕。',
      '中央浅色讲桌立在高起的平台上。平台右端经过一级踏步下到地坪，靠观众的外角切成斜角。两组木色桌椅之间有阶梯通道和黄色踏步标记。',
      '六排座椅和每排的桌组用于展示已见的座区片段。全室容量、所有通道走向、准确台阶数量和高差仍待核实。',
      '窗侧可见上下窗带和褶帘，顶面可见灯、风扇和嵌入式空调。模型展示局部窗墙和顶棚构件，具体数量及层高按画面比例估计。',
      '原视频发布于2025年9月26日。后墙、精确尺寸及2026年设备现状仍缺同室材料。'
    ]
  };
}

function addFrontWall({box, m}, p) {
  const wallFace = p.wallX + .09;
  box('north1202-visible-front', p.wallX, 0, 0, .18, p.wallHeight, p.wallHalfWidth*2, m.wall, 'front-wall');
  const frameWidth = 4.81, frameHeight = 1.93, bottom = 1.00, trim = .043;
  const frameX = wallFace + .06, panelX = wallFace + .135;
  const bayWidth = (frameWidth - 4*trim)/3;
  // Right bay is exposed above and below its single visible writing surface.
  box('board-track-backing', frameX, bottom, 0, .12, frameHeight, frameWidth, m.backing, 'writing-board-frame');
  for (let bay = 0; bay < 3; bay++) {
    const z = (1-bay)*(bayWidth+trim);
    const paneHeight = (frameHeight-3*trim)/2;
    const heights = bay === 2 ? [bottom+(frameHeight-paneHeight)/2] :
      [bottom+trim, bottom+2*trim+paneHeight];
    heights.forEach((y, i) => box('board-'+bay+'-'+i, panelX, y, z, .03, paneHeight, bayWidth, m.board,
      'writing-board', {columnFromPhotoLeft: bay+1, position: bay===2?'middle':i?'upper':'lower'}));
  }
  for (let line=0; line<=3; line++) {
    const z = -frameWidth/2 + trim/2 + line*(bayWidth+trim);
    box('board-runner-'+line, panelX, bottom+trim, z, .03, frameHeight-2*trim, trim, m.steel, 'board-runner');
  }
  for (const y of [bottom, bottom+frameHeight-trim])
    box('board-edge-'+y, panelX, y, 0, .03, trim, frameWidth, m.steel, 'board-runner');
  const rightBayZ=-(bayWidth+trim), singlePanelHeight=(frameHeight-3*trim)/2;
  for (const trackZ of [rightBayZ-bayWidth*.35,rightBayZ+bayWidth*.35]) {
    for (const trackY of [bottom+trim,bottom+(frameHeight+singlePanelHeight)/2])
      box('right-bay-exposed-guide-'+trackZ+'-'+trackY,panelX,trackY,trackZ,.026,(frameHeight-singlePanelHeight)/2-trim,.026,m.steel,'visible-board-guide');
  }

  for (const side of [-1, 1]) {
    const width = 2.86, height = 1.86;
    const z = side*(frameWidth/2 + .045 + width/2);
    const x = wallFace + .095;
    box('screen-border-'+side, x, 1.00, z, .19, height+.16, width+.07, m.dark, 'projection-border');
    box('screen-cloth-'+side, x+.105, 1.035, z, .02, height, width, m.projection, 'projection-screen');
    box('screen-case-'+side, x, 1.00+height+.16, z, .23, .065, width+.11, m.wall, 'projection-housing');
  }
}

function addStage({box, mesh, cylinder, m}, p) {
  const x = p.wallX+.09+p.stageDepth/2, top = p.stageHeight;
  const rear=x-p.stageDepth/2, front=x+p.stageDepth/2, right=-p.stageWidth/2;
  function platform(name, points, height,role){
    const outline=new THREE.Shape(points.map(([px,pz])=>new THREE.Vector2(px,-pz)));
    const geometry=new THREE.ExtrudeGeometry(outline,{depth:height,bevelEnabled:false});
    geometry.rotateX(-Math.PI/2);
    mesh(geometry,name,0,0,0,m.floor,role,{side:'audience-right',riseEstimated:true});
  }
  platform('raised-teaching-platform',[[rear,-right],[front,-right],[front,right+.21],[front-.21,right],[rear,right]],top,'front-platform');
  platform('platform-right-tread',[[rear,right],[front-.21,right],[front-.46,right-.29],[rear,right-.29]],top/2,'platform-step');
  const lecternX=front-.38, lecternZ=.22;
  box('lectern-foot', lecternX, top, lecternZ, .60, .05, 1.02, m.dark, 'lectern-base');
  box('lectern-cabinet', lecternX, top+.05, lecternZ, .58, .75, .98, m.lectern, 'lectern');
  box('lectern-cap', lecternX, top+.80, lecternZ, .68, .15, 1.34, m.lectern, 'lectern-top');
  box('lectern-work-surface', lecternX, top+.95, lecternZ, .65, .018, 1.31, m.wall, 'lectern-surface');
  cylinder('teaching-stool-base',rear+.36,top,lecternZ-.47,.205,.205,.035,m.dark,'stool-base');
  cylinder('teaching-stool-stem',rear+.36,top+.035,lecternZ-.47,.023,.023,.405,m.steel,'stool-support');
  cylinder('teaching-stool-top',rear+.36,top+.44,lecternZ-.47,.164,.164,.05,m.dark,'lectern-stool');
}

// One reusable timber seat-back shell with a rounded silhouette, as visible
// on the aisle side. Its mounting hardware below the desktop is simplified.
function backGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-.175,0);
  shape.quadraticCurveTo(-.213,0,-.217,.08);
  shape.lineTo(-.242,.31);
  shape.quadraticCurveTo(-.250,.38,-.172,.39);
  shape.quadraticCurveTo(0,.405,.172,.39);
  shape.quadraticCurveTo(.250,.38,.242,.31);
  shape.lineTo(.217,.08);
  shape.quadraticCurveTo(.213,0,.175,0);
  shape.closePath();
  const geometry = new THREE.ExtrudeGeometry(shape,{depth:.029,bevelEnabled:false,curveSegments:6});
  geometry.rotateY(Math.PI/2);
  return geometry;
}

function addSeatRows(context, p) {
  const {box,m,mesh} = context, shell=backGeometry();
  const width=p.mainBlockTables*2*p.seatPitch, sideWidth=p.sideBlockTables*2*p.seatPitch;
  const seatCentre=p.rightSeatEdge+width/2, aisleCentre=p.rightSeatEdge-p.aisleWidth/2;
  const sideEdge=p.rightSeatEdge-p.aisleWidth-sideWidth;
  const tableWidth=2*p.seatPitch;
  const tableCentres=[
    ...Array.from({length:p.mainBlockTables},(_,i)=>p.rightSeatEdge+(i+.5)*tableWidth),
    ...Array.from({length:p.sideBlockTables},(_,i)=>sideEdge+(i+.5)*tableWidth)
  ];
  for (let row=0; row<p.rowSamples; row++) {
    const front=p.firstRowX+row*p.rowPitch, supportY=(row+1)*p.rise;
    const data={rowIndex:row,supportY,estimated:true};
    box('seating-terrace-'+row,front+p.rowPitch/2,0,seatCentre,p.rowPitch,supportY,width,m.floor,'tier',data);
    box('side-seating-terrace-'+row,front+p.rowPitch/2,0,sideEdge+sideWidth/2,p.rowPitch,supportY,sideWidth,m.floor,'tier',data);
    box('right-aisle-'+row,front+p.rowPitch/2,0,aisleCentre,p.rowPitch,supportY,p.aisleWidth,m.floor,'aisle-step',data);
    box('aisle-warning-'+row,front+.18,supportY,aisleCentre,.045,.002,.22,m.warning,'aisle-marker',data);
    for(const [table,z] of tableCentres.entries()) {
      const tag=row+'-'+table;
      box('double-desk-'+tag,front+.24,supportY+.72,z,.415,.038,tableWidth-.014,m.wood,'desk-top',data);
      // A shallow open shelf below the pale tabletop, visibly metal in 54s.
      for (const dx of [.125,.205,.285])
        box('book-rack-'+tag+'-'+dx,front+dx,supportY+.585,z,.012,.012,tableWidth-.07,m.dark,'desk-rack',data);
      for(const side of [-1,1]) {
        const edge=z+side*(tableWidth/2-.042);
        box('desk-foot-'+tag+'-'+side,front+.23,supportY,edge,.27,.028,.056,m.dark,'desk-foot',data);
        box('desk-upright-'+tag+'-'+side,front+.23,supportY+.028,edge,.053,.692,.046,m.dark,'desk-leg',data);
        box('rack-end-'+tag+'-'+side,front+.205,supportY+.571,edge,.185,.014,.054,m.dark,'desk-rack-end',data);
        const cz=z+side*p.seatPitch/2, cx=front+.753;
        box('timber-seat-'+tag+'-'+side,cx,supportY+.415,cz,.382,.034,.46,m.chair,'chair-seat',data);
        for(const flank of [-1,1]) {
          const fz=cz+flank*.206;
          box('chair-foot-'+tag+'-'+side+'-'+flank,cx+.075,supportY,fz,.30,.03,.05,m.dark,'chair-foot',data);
          box('chair-upright-'+tag+'-'+side+'-'+flank,cx+.12,supportY+.03,fz,.055,.385,.045,m.dark,'chair-support',data);
        }
        mesh(shell,'timber-back-'+tag+'-'+side,cx+.162,supportY+.449,cz,m.chair,'chair-back',data);
        // A dark spine and return bracket are visible behind each wooden
        // shell in the side view. The concealed anchoring remains approximate.
        box('chair-brace-'+tag+'-'+side,cx+.12,supportY+.245,cz,.055,.043,.367,m.dark,'chair-crossbar',data);
        box('chair-spine-link-'+tag+'-'+side,cx+.16925,supportY+.245,cz,.0435,.043,.075,m.dark,'chair-bracket',data);
        box('chair-spine-'+tag+'-'+side,cx+.21,supportY+.21,cz,.038,.58,.075,m.dark,'chair-back-support',data);
      }
    }
  }
}

function addWindowFragment({box,mesh,m},p) {
  const z=p.wallHalfWidth-.065, xMin=p.wallX+.09, length=5.32;
  const paneWidth=2.32, pierWidth=(length-2*paneWidth)/3, frame=.034;
  box('window-sill-wall',xMin+length/2,0,z,length,.85,.13,m.wall,'window-sill-wall');
  box('window-transom-wall',xMin+length/2,2.53,z,length,.16,.13,m.wall,'window-transom-wall');
  box('window-head-wall',xMin+length/2,3.42,z,length,p.wallHeight-3.42,.13,m.wall,'window-head-wall');
  for(let i=0;i<3;i++) {
    const x=xMin+pierWidth/2+i*(pierWidth+paneWidth);
    for(const [bottom,high] of [[.85,1.68],[2.69,.73]])
      box('window-pier-'+i+'-'+bottom,x,bottom,z,pierWidth,high,.13,m.wall,'window-pier');
  }
  for(let i=0;i<2;i++) {
    const start=xMin+pierWidth+i*(pierWidth+paneWidth), x=start+paneWidth/2;
    for(const [lo,hi,parts] of [[.85,2.53,3],[2.69,3.42,2]]) {
      const span=(paneWidth-frame)/parts;
      for(const y of [lo,hi-frame]) box('window-rail-'+i+'-'+y,x,y,z,paneWidth,frame,.085,m.frame,'window-frame');
      for(let bar=0;bar<=parts;bar++)
        box('window-bar-'+i+'-'+lo+'-'+bar,start+frame/2+bar*span,lo+frame,z,frame,hi-lo-2*frame,.085,m.frame,'window-frame');
      for(let glass=0;glass<parts;glass++)
        box('window-glass-'+i+'-'+lo+'-'+glass,start+frame/2+(glass+.5)*span,lo+frame,z,span-frame,hi-lo-2*frame,.014,m.glass,lo>2.6?'window-transom':'window-glass');
    }
  }
  // Gathered curtains hang beside the opening. Only two sample drops are
  // shown along this cut portion of the side wall.
  for(const sx of [xMin+pierWidth+.08,xMin+length-pierWidth-.37]) {
    const shape=new THREE.Shape();
    for(let fold=0;fold<=12;fold++) {
      const u=fold*.03,v=fold%2===0?0:.057;
      if(fold===0) shape.moveTo(u,v); else shape.lineTo(u,v);
    }
    for(let fold=12;fold>=0;fold--) shape.lineTo(fold*.03,(fold%2===0?0:.057)+.014);
    shape.closePath();
    const geometry=new THREE.ExtrudeGeometry(shape,{depth:3.16,bevelEnabled:false});
    geometry.rotateX(-Math.PI/2);
    mesh(geometry,'gathered-curtain-'+sx,sx,.23,z-.105,m.curtain,'curtain',{observedInFrame:50});
  }
}

function addCeilingFragment({box,cylinder,m},p) {
  const y=p.wallHeight;
  // A short sample of the photographed grid, leaving the teaching surface
  // and seats readable from the overhead camera.
  const cutX=p.wallX+1.69, cutZ=p.wallHalfWidth-.75;
  for(let i=0;i<5;i++)for(let j=0;j<2;j++)
    box('ceiling-tile-'+i+'-'+j,cutX+i*.58,y,cutZ-j*.58,.572,.033,.572,m.wall,'ceiling-tile');
  for(const [idx,x,z] of [[0,p.wallX+2.85,cutZ],[1,p.wallX+4.01,cutZ-.58]])
    box('recessed-light-'+idx,x,y-.034,z,.52,.034,.52,m.light,'ceiling-light');
  const ax=cutX, az=cutZ-.58;
  box('cassette-border',ax,y-.055,az,.55,.055,.55,m.steel,'ceiling-ac');
  box('cassette-inset',ax,y-.075,az,.43,.020,.43,m.backing,'ac-centre');
  const fx=cutX+1.74, fz=cutZ-.58;
  cylinder('fan-downrod',fx,y-.57,fz,.016,.016,.57,m.frame,'fan-hanger');
  cylinder('fan-hub',fx,y-.655,fz,.064,.064,.085,m.wall,'fan-hub');
  for(let i=0;i<3;i++){
    const angle=i*2*Math.PI/3;
    const blade=box('fan-blade-'+i,fx+.24*Math.cos(angle),y-.648,fz-.24*Math.sin(angle),.36,.018,.083,m.backing,'fan-blade');
    blade.rotation.y=angle;
  }
}

export function buildNorth1202(room) {
  const info=getNorth1202Info(room);
  if(!info) return null;
  const root=new THREE.Group(), p=PLAN;
  root.name='classroom-north-1202-visible-front-and-seating';
  root.userData={
    kind:'room-specific-video-interior', roomId:room.id, buildingId:room.buildingId, floor:room.floor,
    sourceUrl:SOURCE, sourceImages:[FRAME+'054s.jpg',FRAME+'050s.jpg',FRAME+'046s.jpg'],
    sourcePublished:'2025-09-26', sourceCaptureDate:null, currentRenovationVerified:false,
    partialReconstruction:true, modelIsSurveyed:false, fullFloorPlacementKnown:false, units:'metres',
    orientation:{front:'-X',audienceRight:'-Z',windowSide:'+Z'},
    estimatedParameters:{...p, actualRows:null, actualSeats:null, fullAisleLayout:null},
    omitted:['rear wall','full floor plan','total capacity','unassigned 60-second classroom'],
    limitation:info.notes.join(' ')
  };
  const context={root,...roomParts(root)}, {box,m}=context;
  m.floor.color.set('#d7cdb4'); m.wall.color.set('#ebe7dc'); m.wood.color.set('#d9bc86');
  m.chair.color.set('#cfa47c'); m.curtain.color.set('#9b8a7d'); m.dark.color.set('#414442');
  m.board.color.set('#294840'); m.steel.color.set('#939285');
  const material=color=>new THREE.MeshStandardMaterial({color,roughness:.83});
  Object.assign(m,{backing:material('#c9c5ad'),frame:material('#b8b9a9'),projection:material('#e3e6dc'),
    lectern:material('#c3bb93'),warning:material('#d5bc40'),light:material('#faf9e6')});
  const rear=p.firstRowX+p.rowPitch*p.rowSamples, frontFloorStart=p.wallX+.09;
  box('front-floor', (frontFloorStart+p.firstRowX)/2,-.13,0,p.firstRowX-frontFloorStart,.13,p.wallHalfWidth*2,m.floor,'floor-slab');
  box('seating-floor-section',(p.firstRowX+rear)/2,-.13,0,rear-p.firstRowX,.13,p.wallHalfWidth*2,m.floor,'floor-slab');
  addFrontWall(context,p); addStage(context,p); addSeatRows(context,p);
  addWindowFragment(context,p); addCeilingFragment(context,p);
  root.updateMatrixWorld(true);
  return {root,info,suggestedDistance:23,target:[-.45,1.46,0],
    interiorView:{position:[5.22,2.52,-1.25],target:[p.wallX,1.76,.08],fov:62}};
}
