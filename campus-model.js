import * as THREE from './vendor/three.module.js';
import {buildAcademicParks} from './park-exteriors.js';
import {buildJuSports} from './ju-sports.js';
import {buildTeachingComplex} from './teaching-model.js';
import {VR_SOURCE} from './vr-evidence.js';
import {buildCentralGym,buildStadium,buildStadiumTennis} from './stadium-model.js';
import {buildNorthSports} from './north-sports-model.js';
import {buildSouthField} from './south-field-model.js';
import {buildMechanicsPortico} from './engineering-exteriors.js';
import {buildNursingGrounds} from './nursing-plaza-model.js';
import {buildResidences,residenceEvidence} from './residences.js';
import {buildLibrary} from './library-model.js';
import {buildEastGate} from './east-gate-model.js';
import {buildSouthAxis} from './south-axis-model.js';
import {buildEngineeringCourt} from './engineering-court-model.js';
import {buildArtsEntry} from './arts-entry-model.js';
import {buildBusinessEntry} from './business-entry-model.js';
import {buildMedicineComplex} from './medicine-model.js';
import {buildPhysicsChemistryCourt} from './physics-chemistry-model.js';
import {buildNortheastGate} from './new-gates-model.js';
import {buildClockTower} from './clock-tower-model.js';
import {buildQimingSquare} from './qiming-square.js';
import {buildHistoryMuseum} from './history-museum-model.js';
import {buildSouthRopesCourse} from './course-garden21.js';
import {buildLiteratureJournalismEntry,buildLawGrounds,buildPublicHealthGrounds,buildPharmacyGrounds} from './college-frontages21.js';
import {buildWaterBridgeCourt} from './water-bridge-model.js';
import {buildSoutheastGate} from './southeast-gate-model.js';
import {buildRoadNetwork} from './road-model.js';
import {ROAD_EVIDENCE,ROAD_PATHS} from './road-layout.js';
import {MEIHU_OUTLINE,MEIHU_EVIDENCE} from './lake-layout.js';
import {buildMeihuBridges} from './meihu-bridges.js';
import {buildMeihuNorthGarden} from './meihu-garden.js';
import {buildWestLanding} from './meihu-west-landing.js';
import {plantBelt} from './campus-planting.js';
export const BASIS={
 map:'https://www.zzu.edu.cn/xydt.htm',photos:'https://www.zzu.edu.cn/dxwh/zdyx/xyfj.htm',
 revision:'2025-07',modelRevision:'2026-12-18-academic-parks-ju-south',parkEvidence:'assets/parks18/sources.json',residenceEvidence,vrEvidence:VR_SOURCE,roadEvidence:ROAD_EVIDENCE,
 exteriorEvidence:'assets/campus-photos-2026-11-21/sources.json',
 units:'normalized scene units; not surveyed meters',
 accuracy:'Map-traced approximate footprints with selected exterior details checked against photographs, aerial video and the public VR tour. Dimensions, remaining facades and vegetation are estimates.'
};
export const districts=[
 {name:'图书馆与钟楼',en:'LIBRARY & CLOCK TOWER',x:.66,z:.47,range:270,photos:['150']},
 {name:'核心教学区',en:'TEACHING COMPLEX',x:.57,z:.472,range:480,photos:['18','15']},
 {name:'眉湖',en:'MEIHU LAKE',x:.40,z:.47,range:360,photos:[]},
 {name:'本源体育场',en:'BENYUAN STADIUM',x:.25,z:.46,range:330,photos:['15']},
 {name:'文科园',en:'HUMANITIES',x:.755,z:.405,range:330,photos:[]},
 {name:'理科园',en:'SCIENCES',x:.75,z:.565,range:380,photos:[]},
 {name:'工科园',en:'ENGINEERING',x:.735,z:.71,range:380,photos:[]},
 {name:'医科园',en:'MEDICINE',x:.68,z:.14,range:370,photos:[]},
 {name:'松园与菊园',en:'NORTH RESIDENCES',x:.29,z:.255,range:480,photos:[]},
 {name:'荷园与柳园',en:'SOUTH RESIDENCES',x:.255,z:.64,range:470,photos:[]},
 {name:'南门与五星广场',en:'SOUTH GATE',x:.475,z:.83,range:350,photos:[]},
 {name:'厚山与杏坛',en:'HOUSHAN & XINGTAN',x:.49,z:.29,range:400,photos:[]}
];
export const world=(x,z,y=0)=>new THREE.Vector3((x-.5)*1000,y,(z-.5)*2010);
export function buildCampus({detailed=true}={}){
 const root=new THREE.Group();root.name='ZZU_Main_Campus_MapBased_Massing';root.userData=BASIS;
 const groups=districts.map((d,i)=>{const g=new THREE.Group();g.name=d.name;g.userData={district:i,basis:'official-map-manual-trace',height:'estimated'};root.add(g);return g});
 const terrain=new THREE.Group();terrain.name='Landscape_reference';root.add(terrain);
 const materials=new Map();function mat(c){if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.87}));return materials.get(c)}
 let buildingCount=0;
 function mesh(geo,c,parent=terrain){let m=new THREE.Mesh(geo,mat(c));m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function block(x,z,w,d,h,c='#d2cab8',parent=terrain,base=0,a=0){let m=mesh(new THREE.BoxGeometry(w*1000,h,d*2010),c,parent);m.position.copy(world(x,z,base+h/2));m.rotation.y=a;return m}
 function b(x,z,w,d,h,c,g,a=0){buildingCount++;let base=block(x,z,w,d,h,c,groups[g],0,a);base.userData={district:g,estimatedHeight:h,footprint:'approximate manual tracing'};
  block(x,z,w+.001,d+.0005,1.1,'#e4e2d8',groups[g],h,a);
  if(detailed){for(let y=5;y<h-2;y+=5.2){block(x,z,w+.0003,d+.00015,.9,'#687e7a',groups[g],y,a)}block(x,z,w*.65,d*.48,1.4,'#b8b8ac',groups[g],h+1.1,a)}return base}
 function patch(points,c,y=.12,parent=terrain){let s=new THREE.Shape();points.forEach(([x,z],i)=>{let p=world(x,z);i?s.lineTo(p.x,-p.z):s.moveTo(p.x,-p.z)});s.closePath();let m=mesh(new THREE.ShapeGeometry(s),c,parent);m.rotation.x=-Math.PI/2;m.position.y=y;return m}
 function ellipse(x,z,rx,rz,h,c,parent=terrain,base=0){let m=mesh(new THREE.CylinderGeometry(1,1,h,64),c,parent);m.scale.set(rx*1000,1,rz*2010);m.position.copy(world(x,z,base+h/2));return m}
 function ring(x,z,rx,rz,inner,h,c,parent=terrain,base=0){let s=new THREE.Shape();s.absellipse(0,0,rx*1000,rz*2010,0,Math.PI*2,false);let hole=new THREE.Path();hole.absellipse(0,0,rx*1000*inner,rz*2010*inner,0,Math.PI*2,true);s.holes.push(hole);let m=mesh(new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:64}),c,parent);m.rotation.x=-Math.PI/2;m.position.copy(world(x,z,base));return m}
 // Base north-up, clipped to the campus extent shown in the official map.
 block(.50,.475,.79,.85,8,'#bac9a2',terrain,-9);
 block(.50,.475,.80,.86,4,'#d5d4c1',terrain,-13);
 const green='#a8ba91';
 patch([[.16,.05],[.49,.05],[.49,.104],[.17,.104]],green);
 patch([[.61,.19],[.88,.19],[.88,.34],[.61,.34]],green);
 patch([[.39,.30],[.60,.30],[.60,.357],[.39,.357]],'#a0b186');
 patch([[.40,.59],[.57,.59],[.57,.645],[.40,.645]],'#b2bf91');
 patch([[.58,.77],[.88,.77],[.88,.852],[.58,.852]],'#a6b68d');
 // Continuous evidence-traced strips replace the long diagonal road boxes.
 terrain.add(buildRoadNetwork());
 // Meihu: irregular north-south water strip west of the teaching crescent.
 const lake=patch(MEIHU_OUTLINE.map(([x,z])=>[x/1920,z/3859]),'#6b9da0',MEIHU_EVIDENCE.waterY,groups[2]);lake.name='Meihu_satellite_water';lake.userData=MEIHU_EVIDENCE;
 groups[2].add(buildMeihuBridges(),buildMeihuNorthGarden());buildingCount++;
 // Library courtyard and clock tower, external appearance read against official photo 150.
 block(.707,.475,.114,.050,.6,'#d6ceba',groups[0]);
 groups[0].add(buildLibrary(),buildEastGate());buildingCount+=4;
 groups[0].add(buildClockTower(),buildQimingSquare());
 // Floor-by-floor shells and facade-trimmed galleries share one geometry plan.
 const teaching=buildTeachingComplex({recordParts:false});
 groups[2].add(buildWestLanding(teaching.plan));
 // Approach between No.2 wings. The stair axis and clear width are taken
 // from the same plan as the building portals. Keep the two lanes open.
 for(const f of teaching.plan.features.filter(x=>x.mode==='platform')){
  const mid=(f.x0+f.x1)/2,road=f.side==='north'?-138.15:18.95,sign=f.direction;
  const start=f.stairFoot,end=road-sign*.25,len=Math.abs(end-start),trees=[];
  const pave=(x0,x1,z0,z1,h,c)=>patch([[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>[x/1000+.5,z/2010+.5]),c,h,terrain);
  pave(mid-9,mid+9,start,end,.54,'#c29882');
  for(const x of [mid-5.15,mid+5.15])pave(x-.14,x+.14,start,end,.57,'#d9cabc');
  for(let i=1;i<6;i++){
   const z=start+sign*i*len/6;
   pave(mid-9,mid+9,z-.14,z+.14,.61,'#d7c7aa');
  }
  for(const side of [-1,1]){
   for(let i=0;i<4;i++)trees.push([mid+side*8.35,start+sign*(3.6+6.15*i),2.25]);
   for(let i=0;i<6;i++)trees.push([mid+side*(14.1+6.7*i),end-sign*(4.2+Math.sin(i)*.6),3.16]);
   for(let i=0;i<4;i++)trees.push([mid+side*(20+6*i),f.stairTop+sign*8.4,3.45]);
  }
  plantBelt(terrain,f.side+'_teaching_courtyard',trees);
 }
 // The south aerial shows planted strips broken by paved approaches to
 // the pointed ends. Trim each strip against the west edge of Tianjian.
 {
  const {nodes}=teaching.plan.buildings.find(b=>b.eastPlatform).eastPlatform;
  const road=ROAD_PATHS.find(r=>r.id==='tianjian'),knots=road.points.map(([x,z])=>world(x/1920,z/3859));
  const verge=z=>{
   const i=knots.findIndex(p=>p.z>z),a=knots[i-1],b=knots[i];
   return a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z)-road.width/2-.14;
  };
  const paving=(points,h,color)=>patch(points.map(([x,z])=>[x/1000+.5,z/2010+.5]),color,h,terrain);
  const trees=[];
  for(const [i,{z}] of nodes.entries()){
   const a=z-6.9,d=z-3.2;
   paving([[94,a],[verge(a),a],[verge(d),d],[94,d]],.43,'#c4987a');
   paving([[94,d-.28],[verge(d-.28),d-.28],[verge(d),d],[94,d]],.46,'#ddccae');
   if(i===nodes.length-1)continue;
   const lo=z+5.15,hi=nodes[i+1].z-7.55;
   paving([[104.3,lo],[verge(lo)-.9,lo],[verge(hi)-.9,hi],[104.3,hi]],.15,'#9ab183');
   for(let j=0;j<4;j++){
    const at=lo+(hi-lo)*(j+.5)/4,r=2.65+.38*Math.sin(13*j+i),x=Math.min(111+1.8*Math.sin(i+j),verge(at)-r-1);
    if(x-r>104.55)trees.push([x,at,r]);
    if(verge(at)-x>r+6)trees.push([verge(at)-3.9,at+.37,2.68]);
   }
  }
  plantBelt(terrain,'南核东侧平台与天健大道之间的绿带',trees);
 }
 groups[1].add(...[...teaching.group.children]);buildingCount+=teaching.plan.buildings.length;
 // West-only curved canopy and asymmetric seating follow the supplied VR.
 groups[3].add(buildStadium(),buildCentralGym(),buildNorthSports(),buildStadiumTennis());buildingCount+=2;
 // Extend the west verge under the canteens to the mapped edge.
 block((.071+.105)/2,(2050+2900)/2/3859,.034,850/3859,8,'#bac9a2',terrain,-9);
 const residences=buildResidences(groups);buildingCount+=residences.length;
 // Detailed entrances and arcades stay independent of the new roof traces.
 buildJuSports(groups[3]);buildingCount+=2;
 groups[6].add(buildEngineeringCourt(),buildMechanicsPortico());buildingCount++;
 groups[4].add(buildArtsEntry());
 groups[4].add(buildLiteratureJournalismEntry(),buildLawGrounds());buildingCount+=2;
 groups[7].add(buildPublicHealthGrounds(),buildPharmacyGrounds());buildingCount+=4;
 groups[4].add(buildBusinessEntry());buildingCount++;
 // User-identified A and D: replace both old blocks with the observed exterior.
 groups[7].add(buildMedicineComplex());buildingCount+=2;
 groups[7].add(buildNursingGrounds());buildingCount+=2;
 groups[5].add(buildPhysicsChemistryCourt());buildingCount+=4;
 groups[5].add(buildWaterBridgeCourt());buildingCount+=2;
 groups[5].add(buildSoutheastGate());buildingCount++;
 groups[11].add(buildNortheastGate());buildingCount++;
 buildingCount+=buildAcademicParks(groups);
 // Actual sports facilities visible on the reference map.
 groups[3].add(buildSouthField(),buildSouthRopesCourse());buildingCount+=2;
 // South entrance, management center and square.
 groups[10].add(buildHistoryMuseum());buildingCount++;b(.478,.708,.094,.013,28,'#c8baa1',10);groups[10].add(buildSouthAxis());buildingCount++;
 // Houshan low relief, scale and vegetation are illustrative, not terrain survey.
 for(let i=0;i<3;i++){let mound=mesh(new THREE.SphereGeometry(1,24,12),'#9eb181',groups[11]);mound.scale.set(25-i*4,10+i*2,60-i*9);mound.position.copy(world(.51+i*.008,.249+i*.012,0))}
 ellipse(.444,.321,.013,.009,1,'#d7c6a4',groups[11]);
 // Vegetation is a visual landscape fill constrained to mapped green areas.
 if(detailed){let positions=[];let zones=[[.57,.25,.035,.07],[.73,.26,.1,.05],[.465,.318,.06,.022],[.46,.617,.05,.025],[.72,.812,.12,.035],[.32,.085,.13,.025]];for(let [x,z,rx,rz]of zones)for(let i=0;i<90;i++){let t=i*2.399963,a=Math.sqrt((i+.5)/90);positions.push(world(x+Math.cos(t)*rx*a,z+Math.sin(t)*rz*a,3))}
  // Rows along the two main internal avenues, intentionally regular landscape symbols.
  for(let i=0;i<75;i++){let z=.075+i*.0102;if(Math.abs(z-.475)>.024)positions.push(world(.862,z,3));if(z*3859<2060)positions.push(world(.15-(z-.1)*.055,z,3))}
  let crowns=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(3.5,1),mat('#779269'),positions.length);crowns.name='Illustrative_vegetation_not_individual_tree_inventory';let dummy=new THREE.Object3D();positions.forEach((p,i)=>{dummy.position.copy(p);dummy.scale.set(1,1.3,1);dummy.updateMatrix();crowns.setMatrixAt(i,dummy.matrix)});crowns.castShadow=true;terrain.add(crowns)}
 root.userData.buildingCount=buildingCount;root.userData.districtCount=groups.length;root.updateMatrixWorld(true);return{root,groups,terrain,buildingCount,residences,teachingPlan:teaching.plan,buildSectionWalls:teaching.buildSectionWalls};
}
