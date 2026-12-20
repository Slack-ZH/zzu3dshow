// Controls are independent of the WebGL scene so a search never resets the view.
const $=s=>document.querySelector(s);
const icons={
 search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
 close:'M6 6l12 12M18 6 6 18',down:'m5 9 7 7 7-7',up:'m5 15 7-7 7 7',next:'m9 5 7 7-7 7',
 more:'M5 11.6a.5.5 0 1 0 .01 1 .5.5 0 0 0-.01-1M12 11.6a.5.5 0 1 0 .01 1 .5.5 0 0 0-.01-1M19 11.6a.5.5 0 1 0 .01 1 .5.5 0 0 0-.01-1',
 map:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
 school:'m2 9 10-5 10 5-10 5zM6 11v6q6 5 12 0v-6m4-2v7',
 dorm:'M5 21V4h10v17m0-12h5v12M3 21h19M8.5 8h.1m3 0h.1m-3.1 4h.1m3 0h.1M9 21v-5h2v5',
 image:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 17l5-5 4 4 4-5 5 5M9.5 8.5a1.45 1.45 0 1 1-2.9 0 1.45 1.45 0 0 1 2.9 0',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',frame:'M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 orbit:'M18 7c-1.7-1.3-4.3-2-7.2-1.8C5.8 5.5 2 8.7 2 12.5c0 3.4 4.1 6.3 10 6.3s10-3 10-6.7q0-1.1-.5-2M18 3v4.5h-4.5M10 10l4.5 2.6L10 15z',
 cube:'m12 2 9 5v10l-9 5-9-5V7ZM3 7l9 5 9-5m-9 5v10',
 layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 11v5m0-9v.5',
 compare:'M12 3v18M8.5 5H4v14h4.5m7 0H20V5h-4.5',
 download:'M12 3v12m-5-5 5 5 5-5M3 16v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3',
 panel:'M4 4h16v16H4zM14 4v16',phone:'M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM11 18h2',
 pin:'M19.5 10C19.5 15 12 22 12 22S4.5 15 4.5 10a7.5 7.5 0 0 1 15 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
 library:'M12 6C9.4 4 6 4 2 4v14c3.5 0 7 .1 10 2 3-1.9 6.5-2 10-2V4c-4 0-7.4 0-10 2v14',
 sport:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M5.6 5.6l12.8 12.8M5.6 18.4 18.4 5.6M3 12a9 9 0 0 1 9 9M12 3a9 9 0 0 0 9 9',
 water:'M2 8q2 2 5 0t5 0 5 0 5 0M2 13q2 2 5 0t5 0 5 0 5 0M2 18q2 2 5 0t5 0 5 0 5 0',
 tree:'M12 2 4 13h3l-4 5h18l-4-5h3zM12 18v4',gate:'M3 20h18M5 20V9h14v11M3 9l9-6 9 6M9 20v-7h6v7',
};
function symbol(key){
 const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
 node.setAttribute('viewBox','0 0 24 24');node.setAttribute('aria-hidden','true');node.classList.add('atlas-icon');
 const path=document.createElementNS(node.namespaceURI,'path');path.setAttribute('d',icons[key]||icons.pin);node.append(path);return node;
}
function btn(text,icon,fn){
 const el=document.createElement('button');el.type='button';el.setAttribute('aria-label',text);el.title=text;el.append(symbol(icon));el.onclick=fn;return el;
}
const placeIcons=['library','school','water','sport','gate','gate','gate','gate','dorm','dorm','gate','tree'];
const clean=s=>s.toLowerCase().replace(/[\s·]/g,'').replace(/核心教学楼/g,'核').replace(/栋$/,'号楼');
function setupPhonePreview(){
 if(!document.documentElement.hasAttribute('data-mobile-preview'))return;
 const entry=$('#phoneEntry'),dialog=$('#phoneDialog'),content=$('#phoneContent');
 let expiry;
 entry.hidden=false;
 entry.onclick=()=>{dialog.showModal();refresh('status')};
 dialog.addEventListener('close',()=>{clearTimeout(expiry);content.replaceChildren()});
 function action(text,run){
  const el=document.createElement('button');
  el.type='button';el.textContent=text;el.onclick=run;el.className='phone-action';content.append(el);
 }
 function note(text){
  const p=document.createElement('p');p.textContent=text;content.append(p);
 }
 async function refresh(operation){
  clearTimeout(expiry);
  content.replaceChildren();note('正在检查本机预览服务…');
  try{
   const res=await fetch('/phone-session',{method:'POST',headers:{'X-Campus-Preview':operation}});
   if(!res.ok)throw new Error();
   const state=await res.json();
   if(!dialog.open)return;
   content.replaceChildren();
   if(!state.url){
    if(!state.available){
     note('没有找到可用的局域网。请让电脑和手机连接同一个路由器，再重新检查。');
     action('重新检查',()=>refresh('status'));return;
    }
    note('让手机和电脑连接同一个局域网，再用手机相机扫码打开三维校园。');
    note('开启后，同一网段中持有链接的设备可以浏览校园模型和配图。30 分钟后自动关闭，也可以提前停止。');
    action('开启 30 分钟预览',()=>refresh('start'));return;
   }
   const end=new Date(state.expires).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
   note('用手机相机扫码打开校园全景。请保持电脑运行，链接将在 '+end+' 失效。');
   const qr=new Image();qr.src=state.image;qr.alt='校园预览二维码';qr.className='phone-code';
   const link=document.createElement('input');link.readOnly=true;link.value=state.url;link.setAttribute('aria-label','手机预览链接');
   link.onclick=()=>link.select();content.append(qr,link);
   action('复制链接',async e=>{
    const button=e.currentTarget;
    try{await navigator.clipboard.writeText(link.value);button.textContent='已复制'}
    catch{link.focus();link.select();button.textContent='请按 Ctrl+C 复制'}
   });
   action('停止预览',()=>refresh('stop'));
   note('扫码后若打不开，请检查两台设备是否在同一网段。校园网或访客网络可能限制设备互访。');
   expiry=setTimeout(()=>refresh('status'),Math.max(500,state.expires-Date.now()+300));
  }catch{
   content.replaceChildren();note('暂时无法连接本机预览服务，请检查电脑的网络连接。');
   action('重新检查',()=>refresh('status'));
  }
 }
}
export function mountExplorer({districts,teachingBuildings,campus,gardens,residences,rooms,go,visit,home,north,openPark,showRoom,showBuilding,viewChanged}){
 const workspace=$('.workspace'),input=$('#search'),panel=$('#detail'),results=$('#regions'),places=$('#places'),cancel=$('#cancelSearch'),restore=$('#restorePanel');
 const small=()=>matchMedia('(max-width:760px)').matches;
 const chevron=symbol('next');
 document.querySelectorAll('[data-icon]').forEach(el=>{
  el.prepend(symbol(el.dataset.icon));
  if(el.title&&!el.hasAttribute('aria-label'))el.setAttribute('aria-label',el.title);
 });
 const menuPairs=[['more','moreMenu'],['layers','layerMenu']].map(ids=>ids.map(id=>$('#'+id)));
 function shutMenus(){
  for(const [button,menu] of menuPairs){menu.hidden=true;button.setAttribute('aria-expanded','false')}
 }
 for(const [button,menu] of menuPairs){
  button.onclick=()=>{const show=menu.hidden;closeSearch();shutMenus();menu.hidden=!show;button.setAttribute('aria-expanded',String(show))};
  menu.addEventListener('click',e=>{if(e.target.closest('button,a'))shutMenus()});
 }
 function closeSearch(){
  if(places.hidden)return;
  places.hidden=cancel.hidden=true;input.value='';input.setAttribute('aria-expanded','false');input.blur();document.body.classList.remove('searching');
 }
 function add(text,icon,action,desc='',district=null){
  const el=btn(text,icon,()=>{closeSearch();action()});el.className='region';el.removeAttribute('title');
  if(district!==null)el.dataset.place=district;
  const content=document.createElement('span');content.textContent=text;el.append(content);
  if(desc){const small=document.createElement('small');small.textContent=desc;el.append(small)}
  el.append(chevron.cloneNode(true));results.append(el);
 }
 function filter(){
  const q=clean(input.value);results.replaceChildren();
  $('#placesTitle').textContent=q?'搜索结果':'校园地点';
  if(q){
   const hit=residences.match(q);
   for(const [key,label,aliases] of [['cherryGrove','樱花林','南核以南树林桃李路泊月路'],['southMeadow','工科园南侧林带','草地树林春华路'],['northVerge','松园北侧林带','松园北侧树林']]){
    if((label+aliases).includes(q))add(label,'tree',()=>openPark(key));
   }
   for(const [key,label,aliases] of [['eastWoods','厚山东侧林地','东北门内明时路亭云路绿带'],['eastYards','校园环卫与锅炉房','1号锅炉房后勤院落'],['eastMeadow','医科园东侧','药学院东侧环岛'],['houshanWaterfall','厚山瀑布','映月潭接星潭草溪'],['houshanPath','厚山林下石阶','石板路上山步道']]){
    if(q!=='厚山'&&(label+aliases).includes(q))add(label,placeIcons[11],()=>openPark(key));
   }
   if(hit)add(hit.label,'dorm',()=>visit(hit.key,hit.id),'生活园区');
   for(const [key,label,keywords] of [['juBasketball','菊园南侧篮球场','篮球场'],['juSouth','菊园南侧球场与中心体育馆','网球场排球场菊园南边中心体育馆']]){
    if((label+keywords).includes(q))add(label,'sport',()=>openPark(key));
   }
   if(/^柳园18(号楼?)?$/.test(q)){
    const p=document.createElement('p');p.className='no-results';p.textContent='柳园 18 号楼位置待核实，暂时无法定位。';results.append(p);
    add('查看柳园','dorm',()=>visit('liu'));return;
   }
   for(const name of Object.keys(gardens))if(gardens[name].includes(q)&&name!==hit?.key)add(gardens[name],'dorm',()=>visit(name));
   for(const b of teachingBuildings)if(clean(b.name).includes(q))add(b.name,'school',()=>showBuilding(b.id),'教学楼');
   if(/[0-9]/.test(q))for(const r of rooms().filter(r=>clean(r.number).includes(q.replace(/核/g,''))).slice(0,16))
    add(r.number,'school',()=>showRoom(r),r.floor+' 层');
   if(!hit&&/园/.test(q))for(const {userData:d} of campus.residences)if(clean(d.label).includes(q))add(d.label,'dorm',()=>visit(d.garden,d.residenceId));
  }
  for(const i of [1,0,2,3,4,5,6,7,8,9,10,11]){
   const d=districts[i];
   if(i===8||i===9){
    if(!q)for(const key of i===8?['song','ju']:['he','liu'])add(gardens[key],'dorm',()=>visit(key),'生活园区');
    continue;
   }
   if(!q||clean(d.name+d.en).includes(q))add(d.name,placeIcons[i],()=>go(i),'',i);
  }
  if(!q)add('菊园南侧球场','sport',()=>openPark('juSouth'));
  if(!results.children.length){
   const p=document.createElement('p');p.className='no-results';p.textContent='未找到匹配地点，试试“南1103”或“菊园”。';results.append(p);
  }
  results.scrollTop=0;
 }
 function fitSearch(){
  if(!places.hidden&&window.visualViewport){
   places.style.setProperty('--keyboard-height',Math.floor(window.visualViewport.height)+'px');
  }
 }
 window.visualViewport?.addEventListener('resize',fitSearch);
 function openSearch(){
  shutMenus();places.hidden=cancel.hidden=false;input.setAttribute('aria-expanded','true');document.body.classList.add('searching');filter();
  fitSearch();
 }
 input.onfocus=openSearch;input.onclick=()=>{if(places.hidden)openSearch()};
 input.oninput=()=>{if(places.hidden)openSearch();else filter()};
 input.onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter')results.querySelector('button')?.click();
  if(e.key==='ArrowDown'){e.preventDefault();results.querySelector('button')?.focus()}
 };
 results.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();(e.key==='ArrowUp'?e.target.previousElementSibling||input:e.target.nextElementSibling)?.focus()}
 };
 cancel.onclick=closeSearch;
 document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('.lookup'))closeSearch();
  if(!e.target.closest('.map-menu,#more,#layers'))shutMenus();
 });
 document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='Escape'){if(!places.hidden||menuPairs.some(([,menu])=>!menu.hidden))e.stopImmediatePropagation();closeSearch();shutMenus()}
  if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();input.focus()}
 });
 $('.lookup').addEventListener('focusout',e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))closeSearch()});
 $('#north').onclick=north;
 $('#mobileOrbit').onclick=()=>$('#rotate').click();
 $('#more').addEventListener('click',()=>{
  const orbit=$('#mobileOrbit');
  orbit.hidden=workspace.matches('.room-scene-active,.floor-gallery-active');
  orbit.lastChild.textContent=$('#rotate').classList.contains('on')?'暂停环绕':'自动环绕';
 });
 setupPhonePreview();
 $('#phoneDialog .dialog-close').onclick=()=>$('#phoneDialog').close();
 for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 });
 let previous='',folded=false,expanded=false;
 function fold(value){
  folded=value;workspace.classList.toggle('detail-folded',value);restore.hidden=!value;
  if(!value)panel.scrollTop=0;viewChanged();
 }
 restore.onclick=()=>fold(false);
 function expand(value){
  expanded=value;workspace.classList.toggle('detail-tall',value);
  const el=panel.querySelector('.panel-height');
  if(el){el.replaceChildren(symbol(value?'down':'up'));el.setAttribute('aria-expanded',String(value));el.setAttribute('aria-label',value?'收起面板':'展开面板')}
 }
 function header(title){
  const bar=document.createElement('div');bar.className='panel-title';
  const h=document.createElement('h2');h.textContent=title;
  const more=btn('展开面板','up',()=>expand(!expanded));more.className='panel-height';
  const close=btn('收起详情','close',()=>fold(true));close.className='panel-hide';
  bar.append(h,more,close);
  let start=null;
  bar.onpointerdown=e=>{if(!small()||e.target.closest('button'))return;start=e.clientY;bar.setPointerCapture(e.pointerId)};
  bar.onpointerup=e=>{if(start===null)return;const dy=e.clientY-start;start=null;if(Math.abs(dy)<18)expand(!expanded);else if(dy>55&&!expanded){
    if(workspace.classList.contains('floor-list-open'))$('.floor-preview-list-toggle').click();
    else fold(true);
   }else expand(dy<0)};
  bar.onpointercancel=()=>{start=null};
  return bar;
 }
 function organize({selected,building,floor,landmark,top,activeClassroom,activeExterior,woodland}){
  const garden=residences.current;
  const signature=[selected,building,floor,landmark,garden,location.search,activeExterior?.key].join('|');
  const changed=signature!==previous;previous=signature;
  workspace.classList.toggle('at-home',selected===null);
  if(changed||selected===null){folded=expanded=false;workspace.classList.remove('detail-folded','detail-tall');restore.hidden=true;panel.scrollTop=0}
  for(const [id,active] of [['overview',selected===null],['classroomEntry',selected===1&&!woodland],['residenceEntry',!!garden]]){
   const el=$('#'+id);if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  }
  $('#flat span').textContent=top?'三维':'俯视';$('#flat').setAttribute('aria-pressed',String(top));
  $('#mapLayer').setAttribute('aria-pressed',String($('#mapLayer').classList.contains('on')));
  $('#labelsToggle').setAttribute('aria-pressed',String($('#labelsToggle').textContent==='隐藏地名'));
  if(selected===null){panel.replaceChildren();return}
  if(activeExterior||activeClassroom)return;
  const title=(garden?$('#viewTitle').textContent:panel.querySelector(':scope>h3')?.textContent)||districts[selected].name;
  const bar=header(title);panel.prepend(bar);expand(expanded);
  if(woodland){panel.querySelector(':scope>h3')?.remove();return}
  // Keep navigation first. The photo-heavy evidence and construction notes
  // remain accessible without scrolling through them to change a floor.
  const notes=document.createElement('details');notes.className='more-evidence';
  const summary=document.createElement('summary');summary.textContent='实景对照与建模说明';notes.append(summary);
  for(const el of [...panel.children]){
   if(el===bar)continue;
   if(el.matches('.eyebrow,h3')){el.remove();continue}
   if(el.matches('.model-status,.pending,.source-link,.teaching-reference,.photo-card,.feature-focus,p')){
    if(el.matches('.feature-focus')&&el.hasAttribute('data-exterior')){notes.append(el);continue}
    if(el.matches('p')&&!garden&&selected!==1&&el.textContent.length<=85)continue;
    if(el.matches('.teaching-reference')&&!garden&&selected!==1&&!panel.querySelector(':scope>.featured-ref')){
     el.classList.add('featured-ref');
     const photo=el.querySelector('img');if(photo)photo.loading='eager';
     continue;
    }
    notes.append(el);
   }
  }

  if(selected===1){
   const picker=panel.querySelector('.teaching-picker'),nav=$('#classroomNavigation');
   if(nav&&picker&&!building)nav.after(picker);
   if(picker&&building)notes.append(picker);
   if(nav?.querySelector('#classroomProgressButton'))notes.append(nav.querySelector('#classroomProgressButton'));
   const inspection=panel.querySelector('.teaching-inspection');
   if(inspection?.querySelector('.floor-note'))notes.prepend(inspection.querySelector('.floor-note'));
   if(notes.firstElementChild!==summary)notes.prepend(summary);
   if(!building&&inspection&&picker)picker.after(inspection);
  }
  for(const el of panel.querySelectorAll('.featured-ref p,.featured-ref .source-link'))notes.append(el);
  if(notes.children.length>1)panel.append(notes);
  notes.addEventListener('toggle',()=>{if(notes.open&&small())expand(true)});
 }
 for(const el of [$('#labelsToggle'),$('#mapLayer')])el.addEventListener('click',()=>queueMicrotask(()=>{
  el.setAttribute('aria-pressed',String(el.id==='labelsToggle'?el.textContent==='隐藏地名':el.classList.contains('on')));
 }));
 return {organize,closeSearch};
}
