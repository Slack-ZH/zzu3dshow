import manifest from './assets/campus-photos-2026-11-21/sources.json' with {type:'json'};

const aliases={
 'snow-23':'qimingStone','snow-04':'clockPlaza','sina-10':'meihuCottage',
 'snow-30':'meihuWalks','snow-13':'historyMuseum','outdoor-03':'outdoorCourse',
 'garden-01':'characterGarden','garden-02':'literatureEntry'
};
export const photoReferences21=Object.fromEntries(manifest.photos.map(photo=>[
 aliases[photo.id]??photo.id,{
  image:'assets/campus-photos-2026-11-21/'+photo.file,title:photo.subject,url:photo.source_url,
  credit:[photo.publisher,photo.photo_date_note].filter(Boolean).join(' · '),note:photo.observation
 }
]));
export const districtReferences21={
 0:['qimingStone','visits-06','open-00','clockPlaza','sina-02'],
 1:['visits-07','sina-09'],2:['meihuCottage','meihuWalks'],3:['outdoorCourse','outdoor-01','outdoor-02'],
 4:['literatureEntry','xwycbxy-00','lawGrounds'],7:['healthGrounds','pharmacyGrounds'],8:['snow-21'],10:['historyMuseum']
};
for(const [key,title] of [['lawGrounds','法学院北侧楼翼'],['healthGrounds','公共卫生学院院落'],['pharmacyGrounds','药学院院落']]){
 photoReferences21[key]={title,image:'assets/campus-map.jpg',url:'https://www.zzu.edu.cn/xydt.htm',credit:'郑州大学主校区地图 · 2025年7月',note:'楼体按校图定位。入口近照可通过本区的局部三维视图查看。'};
}

// Local camera offsets are in scene units with +X east and +Z south.
export function mappedView(district,title,px,pz,y,offset,fov){
 return {district,title,x:px/1920,z:pz/3859,y,direction:offset,distance:Math.hypot(...offset),fov,close:true};
}
function photographedView(district,title,target,position,fov){
 const [x,y,z]=target;
 return mappedView(district,title,(x/1000+.5)*1920,(z/2010+.5)*3859,y,position.map((v,i)=>v-target[i]),fov);
}
export const views21={
 qimingStone:mappedView(0,'启明广场 · 校名石至图书馆',1584,1837,3,[40,4,.8],45),
 clockPlaza:mappedView(0,'元和广场 · 求是塔与十字池岸',1150,1818,2,[4,148,4],48),
 literatureEntry:mappedView(4,'文学院与新闻与传播学院 · 合用入口',1345,1651,5.08,[-1.1,-2.48,18.88],47),
 outdoorCourse:photographedView(3,'南操场 · 素质拓展基地',[-368,2.7,658],[-385,4,641.5],46),
 lawGrounds:mappedView(4,'法学院北侧楼翼',1569,1530,8,[21,68,72],48),
 healthGrounds:mappedView(7,'公共卫生学院院落',1272,674,8,[30,94,97],48),
 pharmacyGrounds:mappedView(7,'药学院院落',1427,667,8,[28,85,90],48),
 meihuCottage:photographedView(2,'眉湖小屋 · 题字白墙',[-39.8,2.6,-216.2],[-30.4,2.9,-211.1],45),
 meihuWalks:photographedView(2,'眉湖北岸 · 交叉栈道',[-54,0,-246],[-105,88,-186],36),
 historyMuseum:photographedView(10,'校史馆 · 泊月路入口',[-15.625,7,342],[-15.4,4.4,309.5],33)
};
