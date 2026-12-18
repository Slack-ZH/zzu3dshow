// Building names: ZZU laboratory management centre building index (2020-05-01).
// Placement: manual reading of the official July 2025 annotated satellite map.
// North/south numbering and overall layout are paired. The photographed outer
// No.1 terminal segments are independently registered, not forcibly mirrored.
// Heights and architectural details remain approximate, not surveyed dimensions.
export const FLOOR_HEIGHT=4.5;
export const TEACHING_AXIS=.472;
// Horizontal registration of the middle main building against the official
// map. Template geometry was centred at x=11 and 103 units wide.
export const MIDDLE_X_SCALE=84/103;
export const MIDDLE_X_OFFSET=-9-11*MIDDLE_X_SCALE;
export const middleX=x=>x*MIDDLE_X_SCALE+MIDDLE_X_OFFSET;
export const ARC_TERMINAL_REFERENCE=Object.freeze({
 checked:'2026-11-17',status:'image-estimated-terminal-registration',
 source:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
 satelliteImage:'assets/road-alignment/esri-teaching.jpg',officialImage:'assets/campus-map.jpg',
 registration:'assets/road-alignment/teaching-road-observations.json',registrationRmsOfficialPixels:8.30,
 changedPathIndices:[4,5],unchangedPathKnots:4,widthRetained:13,
 interpretation:'Visible arc roof centre-band terminals cross-checked against the official image; approximate exterior registration, not surveyed wall feet.',
 excluded:'The separate straight roof stair is not represented by extending the arc; its unverified geometry is not added.',
 north:{satelliteSamples:[[806,391],[900,347]],officialPixels:[[1088,1384],[1140,1360]],
  priorRoofPlane:[0,0.08068347063366897,31.344076646637568],priorRoofExtentZ:[-319.0749783623542,-151.75446160750738],
  endpointEnvelopePixels:[1130,1150,1350,1370],reason:'Old terminal centre extended north into the dark verge/shadow beyond the observed arc roof.'},
 south:{satelliteSamples:[[780,1967],[840,2006]],officialPixels:[[1067,2245],[1100,2266.5]],
  priorRoofPlane:[0,-0.08068347063366893,22.26234519211177],priorRoofExtentZ:[39.19446160750716,206.51497836235407],
  endpointEnvelopePixels:[1090,1110,2256,2277],reason:'Old mirrored terminal continued southeast beyond the arc roof into the open ground before the road junction.'}
});
// 720yun 297j57sOen9 + north-up esri-teaching.jpg. The second and third
// pairs leave one open axial court. Preserve their outer gallery contacts.
const north=[
 {key:'1',name:'1号楼',code:'128',x:.524,z:.385,labelX:.45,labelZ:.385,h:18,path:[[.463,.423],[.483,.404],[.508,.385],[.538,.368],[.570,.353],[.599,.344]],width:13},
 {key:'2w',name:'2号西楼',code:'148',x:.515,z:.422,w:.050,d:.009},
 {key:'2e',name:'2号东楼',code:'141',x:.579,z:.422,w:.030,d:.009},
 {key:'3w',name:'3号西楼',code:'150',x:.520,z:.403,w:.040,d:.011},
 {key:'3e',name:'3号东楼',code:'145',x:.579,z:.403,w:.030,d:.011},
 {key:'4',name:'4号楼',code:'131',x:.5635,z:.385,w:.061,d:.009},
 {key:'5',name:'5号楼',code:'134',x:.5795,z:.368,w:.029,d:.009},
 {key:'6',name:'6号楼',code:'138',x:.6005,z:.393,w:.008,d:.065}
];
const southCodes={'1':'168','2w':'185','2e':'181','3w':'186','3e':'183','4':'171','5':'176','6':'178'};
export const teachingBuildings=[];
for(const side of ['north','south'])for(const b of north){const south=side==='south';teachingBuildings.push({...b,id:`${side}-${b.key}`,side,name:`${south?'南':'北'}核${b.name}`,code:south?southCodes[b.key]:b.code,z:south?2*TEACHING_AXIS-b.z:b.z,labelZ:b.labelZ===undefined?undefined:(south?2*TEACHING_AXIS-b.labelZ:b.labelZ),path:b.path?.map(([x,z])=>[x,south?2*TEACHING_AXIS-z:z])})}
for(const side of ['north','south']){
 const b=teachingBuildings.find(b=>b.id===`${side}-1`),evidence=ARC_TERMINAL_REFERENCE[side];
 b.path.splice(4,2,...evidence.officialPixels.map(([u,v])=>[u/1920,v/3859]));
 b.terminalCalibration={...ARC_TERMINAL_REFERENCE,...evidence,side};
 b.roofHeightReference={plane:[...evidence.priorRoofPlane],referenceExtentZ:[...evidence.priorRoofExtentZ],
  basis:'Prior photo-proportioned roof plane retained during horizontal-only terminal registration.',
  terminalHeight:'Estimated cut of the prior plane; new terminal height and straight stair connection remain unverified.',
  preserve:'Existing building storeys and gallery levels; no new vertical evidence inferred from satellite roof pixels.'};
}
teachingBuildings.push(
 {id:'middle-north',side:'middle',name:'中核心北附楼',code:'156',x:.497,z:.443,h:24,w:.078,d:.012},
 {id:'middle-main',side:'middle',name:'中核心主楼',code:'157',x:.491,z:TEACHING_AXIS,h:39,w:.084,d:.026},
 // Independent ground/roof image registration: the old mirrored z=.501
 // occupied the north verge of Peiying Road. The connector is re-solved from
 // this new footprint; this is an image estimate, not a surveyed coordinate.
 {id:'middle-south',side:'middle',name:'中核心南附楼',code:'158',x:.495,z:.495,h:24,w:.078,d:.012}
);
// Eight main-building floors are explicitly labelled on the official map.
// The remaining floor counts are provisional readings of exterior photographs.
for(const b of teachingBuildings){
 b.floors=b.id==='middle-main'?8:b.key==='1'||b.id==='south-5'?4:5;
 b.floorHeight=FLOOR_HEIGHT;b.h=b.floors*FLOOR_HEIGHT;
 b.floorEvidence=b.id==='middle-main'?'official-map-labelled-1-to-8':b.id==='south-5'?'photo-visible-section-4':'photo-estimate';
 if(b.id==='south-6'){
  // The number is a location index. Five selectable landing heights do not
  // imply five continuous storeys along the east edge.
  b.floorEvidence='provisional-stair-landings-not-continuous-floors';
  b.h=(b.floors-1)*FLOOR_HEIGHT+3.6;
 }
 if(b.id==='south-5')b.groundArcade={from:.17,to:.94,bays:3,source:'https://p2.itc.cn/q_70/images03/20211026/1df994944ce146bd97818b5b9c61fa83.jpeg'};
}

