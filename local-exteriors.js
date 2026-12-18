import {buildArchitectureCourt} from './architecture-court-model.js';
import {buildCivilSkybridge} from './engineering-exteriors.js';
import {buildMeihuStoneWall} from './meihu-garden.js';
import {buildCharacterGarden,buildGardenNameStone} from './course-garden21.js';
import {buildLawEntry,buildPublicHealthEntry,buildPharmacyFacade} from './college-frontages21.js';
import {buildNightingalePlaza,buildNursingEntry} from './nursing-plaza-model.js';

// Selectable photographic studies share the campus viewer's orbit controls.
// Their geometry uses a local photo frame until a mapped attachment is known.
export const LOCAL_EXTERIORS={
 characterGardenStone:{district:2,title:'中华汉字文化园 · 园名石与步道',build:buildGardenNameStone,artifact:'character-garden-name-stone-local.glb',direction:[.05,.22,1],
  photoView:{position:[-2.35,2.05,9.65],target:[0,1.15,.1],fov:43},
  summary:'沿林下铺砖小路可见园名石与路缘。',unknown:'与石刻展台之间的距离及相对方位待核。',references:['garden3-00']},
 characterGarden:{district:2,title:'中华汉字文化园 · 石刻展台',build:buildCharacterGarden,artifact:'character-garden-local.glb',direction:[.5,.5,1],
  photoView:{position:[-2.60,2.37,4.95],target:[0,.85,-.15],fov:48},
  summary:'两次活动拍到了石刻展台；另有园名石、林下步道的实景。',unknown:'园内各设施朝向与间距仍待实测。',references:['characterGarden','garden2-01','garden3-00']},
 meihuStoneWall:{district:2,title:'眉湖小屋 · 叠石校名墙',build:buildMeihuStoneWall,artifact:'meihu-stone-wall-local.glb',direction:[0,.09,1],
  photoView:{position:[0,1.5,6.4],target:[0,1.5,0],fov:35},
  summary:'两张近照可核对石片的叠放、黑色校名牌和墙面高低。',unknown:'与题字白墙的转角、间距和方向待核。',references:['visits-04','sina-06']},
 lawEntry:{district:4,title:'法学院 · 院牌与入口台阶',build:buildLawEntry,artifact:'law-entry-local.glb',direction:[.12,.16,1],
  photoView:{position:[.18,2.5,10.8],target:[-.12,2.35,-.4],fov:48},
  summary:'竖排院牌、金属扶手和入口踏步按活动现场照片建模。',unknown:'入口在院落中的朝向与踏步尺寸待核。',references:['law-01']},
 publicHealthEntry:{district:7,title:'公共卫生学院 · 门廊',build:buildPublicHealthEntry,artifact:'public-health-entry-local.glb',direction:[.12,.14,1],
  photoView:{position:[-7.9,2.15,14.6],target:[-1,4.14,-.2],fov:49},
  summary:'门楣上的中英文院名、分格门窗和入口台阶可与现场照片对照。',unknown:'具体属于哪个楼翼与雨篷出挑尺寸待核。',references:['sph-00']},
 pharmacyFacade:{district:7,title:'药学院 · 院名石与立面',build:buildPharmacyFacade,artifact:'pharmacy-facade-local.glb',direction:[.22,.12,1],
  photoView:{position:[-18.35,3,19.5],target:[-4.85,5.75,.7],fov:48},
  summary:'校方照片记录了院名石与相邻浅色立面、竖向窗带和转角。',unknown:'照片所在的 A/B 楼及背立面待核。',references:['pharm-00']},
 architectureCourt:{district:6,title:'建筑／土木四柱广场',build:buildArchitectureCourt,
   artifact:'architecture-court-local.glb',direction:[-1,.48,.25],target:[3,10,0]},
 civilSkybridge:{district:6,title:'土木学院院落架空连廊',build:buildCivilSkybridge,
   artifact:'civil-skybridge-local.glb',direction:[-.10,.14,1],
   summary:'两层连续窗带横跨院落，地面保留通道。可旋转查看连廊和两端的楼体截面。',
   unknown:'连接两端的楼号、朝向、跨度与净高待核。',references:['civilBridgePhoto']},
 nightingale:{district:7,title:'南丁格尔广场',build:buildNightingalePlaza,
   artifact:'nightingale-plaza-local.glb',direction:[.16,.32,1],
   summary:'11 月 8 日的两张活动照片共同记录了白色立像、长裙、石基座、绿篱、铺地以及右侧木条坐凳。',
   unknown:'立像轮廓与铺地图案按照片近似表达；广场与临近入口的距离和朝向待核。',references:['nightingalePhoto','nightingalePedestal']},
 nursingEntry:{district:7,title:'护理与健康学院入口',build:buildNursingEntry,
   artifact:'nursing-entry-local.glb',direction:[.16,.23,1],
   summary:'正面实景可见红色墙肢、蓝灰分格玻璃、吊杆雨篷和入口宽台阶。',
   unknown:'该入口属于教学楼还是实训楼，以及雨篷外挑尺寸与台阶高度，仍缺楼牌及测量资料。',references:['nursingEntryPhoto']}
};
