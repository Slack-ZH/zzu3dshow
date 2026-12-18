import * as T from './vendor/three.module.js';
import {gardens,residenceEvidence} from './residences.js';

const notes={
 song:'6、7 号楼沿圆形广场东侧弯折。秋实路北侧为 16 至 21 号楼。',
 ju:'1、3、4、6 号楼各含东、西两段。2、5 号楼的阳台沿折线展开。',
 he:'东排从北到南依次为 6 至 1 号楼。商业街 22 至 25 号单列。',
 liu:'航拍可辨认 23 个楼号。18 号位置及 22 号楼与招待所的关系待核。'
};
const $=s=>document.querySelector(s);
const guide=(image,title,note)=>({image:'assets/campus-vr-2026-12-17/'+image+'.jpg',
 title,note,url:residenceEvidence.guide,credit:'720云 · 主校区指南 · 拍摄日期未标'});
const references={
 north:['teaching-north','北核 1–6 号楼','画面右侧为东。可对照两翼之间的平台、居中楼梯和浅色跨廊。'],
 south:['teaching-south','南核 1–6 号楼','画面左侧为东。弧形屋顶花池分组可见，踏步数与层高待测。'],
 middle:['college-core','中核屋顶与两翼','对照中庭采光顶、南附楼深色屋面条带。主楼与两座附楼之间的台阶仍待核。'],
 2:['teaching-around2','眉湖四桥与教学区','可沿岸线核对桥头、铺地与教学楼的相对位置。'],
 3:['west-field','南操场西看台与双池','看台后方有两处矩形池体，中间保留通道。影像无法确认修缮后的现状。'],
 4:['college-arts','文科园航拍','可核对院落和入口的位置关系，部分侧背面待核。'],
 5:['college-science','理科园航拍','对照玻璃方亭、折廊与台阶。连廊归属待核。'],
 6:['college-engineering','工科园航拍','四柱水庭与圆形庭院分处不同位置。'],
 7:['college-medicine','医科园航拍','可对照公卫、药学和基础医学楼群。药学 A、B 分栋待核。']
};
export function appendGuide(panel,district,building,append){
 const key=district===1?building?.split('-')[0]:district;
 if(Object.hasOwn(references,key))append(panel,guide(...references[key]),'guide-'+key);
}
const button=(text,click)=>{
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;return b;
};
export function createResidenceUI({campus,canvas,camera,fly,select,append,openLandmark}){
 const workspace=canvas.parentElement,labels=$('#labels'),bounds=new Map(),entries=new Map();
 let garden=null,active=null,west=false,markers=[],highlighted=[];
 const westBounds=new T.Box3();
 for(const g of campus.residences){
  const d=g.userData,box=new T.Box3().setFromObject(g),p=box.getCenter(new T.Vector3());
  p.y=box.max.y+1;
  entries.set(d.residenceId,{g,d,box,p});
  if(d.westForecourt)westBounds.union(box);
  if(!bounds.has(d.garden))bounds.set(d.garden,new T.Box3());
  bounds.get(d.garden).union(box);
 }
 function clear(){
  for(const {mesh,prior} of highlighted){mesh.material.dispose();mesh.material=prior}
  for(const {el} of markers)el.remove();
  markers=[];highlighted=[];garden=active=null;west=false;workspace.classList.remove('residence-view');
 }
 function activate(key,id){
  clear();garden=key;west=key==='he'&&id==='he-west';workspace.classList.add('residence-view');
  const entry=entries.get(id);
  if(entry?.d.garden===key){
   active=entry;
   active.g.traverse(mesh=>{
    if(!mesh.isMesh)return;
    highlighted.push({mesh,prior:mesh.material});mesh.material=mesh.material.clone();
    mesh.material.emissive.set('#603817');mesh.material.emissiveIntensity=.38;
   });
  }
  for(const item of entries.values()){
   const {d}=item;
   if(d.garden!==key||active&&item!==active||!active&&(west?!d.westForecourt:d.kind!=='residence'))continue;
   const el=button(west?d.label.split(' · ')[0].replace('所在楼',''):active?d.label:d.number,()=>select(key,d.residenceId));
   el.className='map-label residence-marker'+(active?' selected':'')+(west?' west-site':'');
   el.setAttribute('aria-label',d.label);el.dataset.roof=d.residenceId;
   labels.append(el);markers.push({...item,el});
  }
 }
 function frame(top){
  if(!garden)return;
  const box=west?westBounds:active?.box??bounds.get(garden),center=box.getCenter(new T.Vector3());
  if(west)center.x+=9;
  const rect=canvas.getBoundingClientRect(),panel=$('#detail').getBoundingClientRect(),mobile=innerWidth<=760;
  const folded=workspace.classList.contains('detail-folded');
  const right=folded?50:mobile?45:Math.max(0,rect.right-panel.left),bottom=folded?68:mobile?rect.bottom-panel.top:65;
  const upper=mobile?78:100,w=Math.max(130,rect.width-right-32),h=Math.max(120,rect.height-upper-bottom);
  camera.fov=37;camera.setViewOffset(rect.width,rect.height,(right-12)/2,(bottom-upper)/2,rect.width,rect.height);
  const dir=top?new T.Vector3(0,1,.001):west||active?.d.westForecourt?new T.Vector3(1,.74,-.69):active?new T.Vector3(.35,.85,1):
   new T.Vector3(garden==='song'?.24:.135,1.85,1);
  dir.normalize();
  const across=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize();
  const up=new T.Vector3().crossVectors(dir,across),f=rect.height/(2*Math.tan(T.MathUtils.degToRad(camera.fov/2)));
  let distance=35;
  // Project all eight corners into the usable area beside/above the panel.
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
   const p=new T.Vector3(x,y,z).sub(center);
   distance=Math.max(distance,p.dot(dir)+2.16*f*Math.max(Math.abs(p.dot(across))/w,Math.abs(p.dot(up))/h));
  }
  fly(center,distance,dir);
 }
 const projected=new T.Vector3();
 function draw(){
  if(!garden)return;
  const w=canvas.clientWidth,h=canvas.clientHeight,r=canvas.getBoundingClientRect(),panel=$('#detail').getBoundingClientRect();
  const free=[],mobile=innerWidth<=760;
  for(const {p,el,d} of markers){
   projected.copy(p).project(camera);
   const x=(projected.x+1)*w/2,anchor=(1-projected.y)*h/2-(active||west?16:0);
   let y=anchor;
   const width=west?Math.max(52,el.textContent.length*(mobile?11:13)+20):0;
   const occupied=()=>free.some(([a,b,c])=>Math.abs(a-x)<(west?(width+c)/2+3:mobile?24:32)&&Math.abs(b-y)<(mobile?24:28));
   if(west){
    while(occupied()&&anchor-y<73)y-=28;
    el.style.setProperty('--leader',anchor-y+10+'px');
   }
   const visible=Math.abs(projected.z)<1&&x>16&&x<(mobile||workspace.classList.contains('detail-folded')?w-49:panel.left-r.left)-11&&y>36&&
    y<(mobile&&!workspace.classList.contains('detail-folded')?panel.top-r.top:h)-15&&!occupied();
   el.hidden=!visible;
   if(visible){el.style.left=x+'px';el.style.top=y+'px';free.push([x,y,width])}
  }
 }
 function panel(container){
  if(!garden)return;
  const name=gardens[garden],all=[...entries.values()].map(e=>e.d).filter(d=>d.garden===garden);
  const dorms=all.filter(d=>d.kind==='residence').sort((a,b)=>a.number-b.number);
  const heading=west?'荷园西侧':active?.d.label??name;
  const note=west||active?.d.westForecourt?'从南到北依次为正味居、一餐厅、移动营业厅所在楼和二餐厅。营业厅只确认了临街门面。':notes[garden];
  $('#viewTitle').textContent=heading;
  $('#viewDesc').textContent=note;
  $('#crumb').append(' / '+heading);
  const section=document.createElement('section');section.className='residence-picker';
  section.setAttribute('aria-label','生活园区楼号');
  const tabs=document.createElement('div');tabs.className='garden-tabs';
  for(const [key,text] of Object.entries(gardens)){
   const b=button(text,()=>select(key));b.dataset.garden=key;
   b.setAttribute('aria-pressed',String(garden===key));tabs.append(b);
  }
  const head=document.createElement('div');head.className='garden-head';
  const title=document.createElement('strong');title.textContent=west||active?heading:name+' · '+dorms.length+' 个宿舍楼号';
  head.append(title);
  if(active||west)head.append(button('全园',()=>select(garden)));
  const list=document.createElement('div');list.className='garden-numbers';
  const more=document.createElement('div');more.className='garden-sites';
  function entry(d,label){
   const b=button(label,()=>select(garden,d.residenceId));b.dataset.residence=d.residenceId;
   b.setAttribute('aria-label',d.label);b.setAttribute('aria-pressed',String(active?.d===d));return b;
  }
  for(const d of dorms)list.append(entry(d,d.number));
  if(garden==='he'){
   const b=button('看荷园西侧',()=>select('he','he-west'));
   b.dataset.view='he-west';b.setAttribute('aria-pressed',String(west));more.append(b);
  }
  if(garden==='ju'){
   for(const [key,title] of [['juSouth','菊园南侧球场'],['juBasketball','看篮球场']]){
    const b=button(title,()=>openLandmark(key));b.dataset.view=key;more.append(b);
   }
  }
  const sites=all.filter(d=>d.kind!=='residence');
  if(garden==='he'){
   const order=['zhengwei','canteen1','mobile','canteen2',22,23,24,25];
   sites.sort((a,b)=>order.indexOf(a.number)-order.indexOf(b.number));
  }
  for(const d of sites)more.append(entry(d,d.label.replace(/^荷园商业街 /,'商街 ')));
  const memo=document.createElement('p');memo.textContent=note;
  const caption=document.createElement('small');caption.textContent='楼号按航拍标注定位，外观尺寸为估算。';
  section.append(tabs,head,list,more,memo,caption);
  container.querySelectorAll(':scope > .eyebrow,:scope > h3,:scope > p').forEach(e=>e.remove());
  container.prepend(section);
  append(container,guide('dorm-'+garden,name+'楼号航拍','可放大核对屋面引线。园内布局还参考了两期正北向卫星图。'),'guide-'+garden);
  append(container,{image:'assets/dorm-aerial-2026-11-22/'+garden+'-20260111.jpg',title:name+'正北向卫星图',
    note:'2026 年 1 月 11 日影像。以屋面轮廓和园路为定位参考，无法据此确定门牌和楼高。',
    credit:'两期卫星图与航拍',url:'assets/dorm-aerial-2026-11-22/gallery.html'},'satellite-'+garden);
  container.scrollTop=0;
 }
 function match(input){
  const q=input.replace(/\s/g,'');
  if(q==='荷园西侧'||q==='荷园西边')return {key:'he',id:'he-west',label:'荷园西侧'};
  for(const {d} of entries.values())if(d.westForecourt){
   const label=d.label.split(' · ')[0];
   if([label,label.replace('所在楼',''),label.replace(/^荷园/,''),'荷园'+label.replace('所在楼','')].includes(q))
    return {key:'he',id:d.residenceId,label:d.label};
  }
  for(const [key,title] of Object.entries(gardens)){
   if(q===title)return {key,label:title};
   if(!q.startsWith(title))continue;
   const raw=q.slice(title.length).replace(/号楼?$|栋$/,'');
   const found=[...entries.values()].find(({d})=>d.garden===key&&(d.label.replace(/\s/g,'')===q||String(d.number)===raw));
   if(found)return {key,id:found.d.residenceId,label:found.d.label};
  }
 }
 return {activate,draw,panel,frame,clear,match,get current(){return garden},resolve:id=>entries.get(id)?.d};
}
