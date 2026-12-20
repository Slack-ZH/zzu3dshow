import {MEIHU_BRIDGES} from './meihu-bridges.js';
// Coordinates stay in the existing official-map image frame (1920 x 3859).
// Esri's Web Mercator image is registered by shared visible ground landmarks;
// geographic WGS84 / GCJ02 coordinates are never mixed into this pixel frame.
export const ROAD_EVIDENCE={
 checked:'2026-12-19',northeast:'assets/northeast19/satellite.json',source:'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer',
 satellite:'assets/road-alignment/esri-teaching.jpg',officialMap:'assets/campus-map.jpg',
 observations:'assets/road-alignment/teaching-road-observations.json',
 registration:'manual ground-control affine fit; RMS 8.30 official-image pixels, not survey accuracy',
 centreImageRecord:{date:'2026-01-11',provider:'Vantor',sensor:'WV02',scope:'citation at teaching-area centre, not whole-campus date'},
 dimensions:'estimated normalized scene units, not measured metres',
 revised:['tianjian','hubin','yuxiu','peiying','qiushi','chunhua','houde','jianti','jingji','taoli'],
 deferred:'Other campus streets retain their earlier map-based approximation; no claim of complete road inventory.'
};
export const SATELLITE_TO_MAP=[
 [0.5545920790497852,-0.0002100767066250633],
 [-0.003949074678495605,0.5464836076017862],
 [642.0457912381764,1170.4277306373783]
];
export const satelliteToMap=([u,v])=>[0,1].map(k=>u*SATELLITE_TO_MAP[0][k]+v*SATELLITE_TO_MAP[1][k]+SATELLITE_TO_MAP[2][k]);
const traced={
 tianjian:[[1017,0],[1013,215],[1030,500],[1060,929],[1053,1450],[1033,1700],[990,1950],[955,2138],[918,2360]],
 hubin:[[1013,215],[900,260],[760,335],[635,435],[535,555],[450,680],[390,805],[347,894],[333,1050],[318,1200],[327,1440],[366,1580],[440,1730],[550,1870],[683,1985],[820,2080],[955,2138]],
 yuxiu:[[347,894],[590,912],[790,920],[1060,929],[1450,950],[1860,960]],
 peiying:[[327,1440],[600,1438],[800,1442],[1053,1450],[1450,1466],[1850,1480]]
};
const mapped=id=>traced[id].map(satelliteToMap);
const norm=pts=>pts.map(([x,z])=>[x*1920,z*3859]);
const road=(id,name,width,points,basis='satellite-and-official-map',kind='road',color='#b3b8ae')=>({id,name,width,points,basis,kind,color});
const bridgeTangent=b=>[(b.deckPixels[1][0]-b.deckPixels[0][0])*1000/1920,(b.deckPixels[1][1]-b.deckPixels[0][1])*2010/3859];
export const ROAD_PATHS=[
 road('north-boundary','北侧校界参考路',13,norm([[.15,.056],[.875,.056]]),'legacy-map-approximation'),
 road('west-boundary','河园西路 · 西侧道路',10,[[240,231.54],[280,1300],[270,1400],[260,1500],[250,1549],[246,1600],[236,1700],[225,1800],[212,1900],[201,2000],[190,2055],[182,2100],[170,2200],[160,2300],[145,2400],[141,2490],[135,2600],[127,2700],[121,2795]],'official map: visible western lane along Heyuan and Liuyuan; trace ends north of pool grounds'),
 road('east-boundary','东侧道路',14,norm([[.887,.06],[.88,.86]]),'legacy-map-approximation'),
 road('south-boundary','南侧校界参考路',17,norm([[.09,.865],[.89,.865]]),'legacy-map-approximation'),
 // Outside the clear teaching crop, the north/south continuation is read from
 // the labelled official image and checked against the broad satellite image.
 road('tianjian','仁和大道—天健大道',10,[[997,232],[997,500],[1005,700],[1030,736],[1080,743],[1128,800],[1150,950],[1174,1100],...mapped('tianjian'),[1128,2500],[1106,2650],[1070,2800],[1038,2938],[1016,3100],[1008,3250]]),
 road('hubin','湖滨路 · 教学区外弧',8,mapped('hubin')),
 road('houde','厚德大道',9,[[825.6,771.8],[768,1157.7],...[[160,350],[149,540],[140,671],[131,881],[112,1110],[100,1421],[118,1637],[140,1810],[150,1960],[159,2180],[167,2350]].map(satelliteToMap),[739,2520],[752,2600],[796.8,2932.84],[806.4,3280.15]],'satellite lake-bank trace; legacy continuation outside teaching crop'),
 road('qiushi','秋实路',9,[[285,708],[420,714],[620,724],[840,733],[1010,736],[1150,750],[1503,764.4],[1699,772]],'official-map-road-centre; broad-satellite-crosscheck'),
 road('ningyun','亭云路',9,[[268.8,1103.674],[940.8,1138.405],[1184,1152],[1199,1140],[1488,1151],[1620,1155],[1667,1179],[1740,1180]],'official map, east carriageways traced from east-woods.jpg'),
 road('tingyun-south','亭云路南侧车道',6.6,[[1184,1152],[1200,1187],[1488,1197],[1620,1201],[1667,1179]]),
 road('mingshi-north','明时路 · 药学院至亭云路',6,[[1503,730],[1503,764.4],[1502,891],[1494,1016],[1488,1151],[1488,1197]]),
 road('hubin-east','湖滨路 · 林地东弧',5.2,[mapped('hubin')[1],[1265,1274],[1334,1265],[1402,1262],[1470,1266],[1535,1277],[1596,1299],[1656,1332],[1698,1362]]),
 road('wencheng-east','文成路 · 文科园北侧',6,[[1212,1404],[1353,1405],[1482,1410],[1648,1416],[1698,1418]]),
 road('guangye','广业路片区参考道路',8,[...norm([[.135,.344],[.405,.347],[.58,.331]]),mapped('hubin')[1]],'legacy-map-approximation'),
 road('yuxiu','毓秀路东段 · 湖滨以东',8,[...mapped('yuxiu'),[1690,1695]]),
 road('stadium-south-walk','体育场南侧步行通路',4.5,[[208,1930],[300,1940],[380,1960],[470,1970],[545,1968],[600,1945],[650,1935],[691.89,1946.96]],'official-map visible curved path','footpath','#c9c4b1'),
 road('peiying','培英路东段 · 湖滨以东',8,[...mapped('peiying'),[1690,1980]]),
 road('boyue','泊月路',9,norm([[.12,.64],[.56,.64],[.88,.646]]),'legacy-map-approximation'),
 road('chunhua','春华路',10,[[192,2893],[420,2905],[680,2920],[810,2940],[1038,2938],[1190,2946],[1690,2968]],'official map: northern edge of the South Fields and gym approach; broad satellite cross-check'),
 road('jianti','健体路',6,[[250,1549],[300,1552],[475,1560],[600,1561],[715.98,1558]],'official-map-road-centre'),
 road('jingji','竞技路',6,[[190,2055],[300,2057],[480,2063],[701.02,2065]],'official-map-road-centre'),
 road('taoli','桃李路',4,[[150,1960],[250,1970],[500,1980],[683,1985]].map(satelliteToMap),'satellite-visible garden path','footpath','#c9c4b1'),
 ...MEIHU_BRIDGES.flatMap(b=>[
  {...road('bridge-'+b.id+'-west',b.name+'西接路',b.width,b.west,'satellite-bridge-approach','footpath','#c9c4b1'),endTangent:bridgeTangent(b)},
  {...road('bridge-'+b.id+'-east',b.name+'东接路',b.width,b.east,'satellite-bridge-approach','footpath','#c9c4b1'),startTangent:bridgeTangent(b)}
 ])
];
