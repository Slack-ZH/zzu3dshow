import {ClassroomStore} from './classroom-data.js';
import {getClassroomModelInfo,getClassroomPreviewInfo} from './classroom-model.js';
import {getFloorPreviewRooms,getPreviewRoom,hasFloorPreviews} from './classrooms/floor-rooms.js';
import {createClassroomProgress} from './classroom-progress.js';

const el=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
const button=(text,action,className='room-button')=>{const node=el('button',className,text);node.type='button';node.onclick=action;return node;};

function previewLabel(room,info){
 if(room.historicalDoorplate)return '门牌与位置待核'+(info?.templateRoomNumber?' · '+info.templateRoomNumber+'镜像':'');
 if(room.previewOnly)return '对称预览位 · 北侧门牌待核';
 if(info?.previewKind==='dated-partial')return info.evidenceLabel;
 if(info?.previewKind==='template')return (info.mirrored?'对称预览 · ':'基础预览 · ')+info.templateRoomNumber;
 return info?'本室资料模型':'三维布局待补';
}

function roomCard(room,openRoom,showThumbnail){
 const info=getClassroomPreviewInfo(room);
 const card=button('',()=>openRoom(room.id),'room-card room-3d-card');
 card.dataset.room=room.id;
 const label=[room.floorEndLabel,previewLabel(room,info)].filter(Boolean).join(' · ');
 card.setAttribute('aria-label',`${room.number}，${label}${info?'，进入教室3D':''}`);
 if(showThumbnail&&info){
  const sourceId=info.templateRoomId||room.id;
  const image=el('img','room-model-thumbnail');
  image.src='assets/classrooms/thumbnails/'+encodeURIComponent(sourceId)+'.webp';
  image.alt=''; image.decoding='async';
  if(info.mirrored)image.classList.add('mirrored');
  card.append(image);
  card.classList.add('room-preview-card');
 }else{
  card.append(el('span','room-3d-symbol',info?'◇ 3D':'◇'));
 }
 const title=el('span','room-card-title',room.number);
 title.append(el('small','',label));card.append(title);
 return card;
}

export function createClassroomExplorer({buildings,onBuilding,onFloor,onOverview,onHome,onEnterRoom,onLeaveRoom,onCatalogChange}){
 const store=new ClassroomStore();
 let building=null,floor=null,host=null,navigation=null,selectedRoom=null,photoIndex=0,search='',busy=false,modelShown=false;
 let useSouth1103=false;
 const dialog=el('dialog','classroom-dialog');dialog.id='classroomDialog';dialog.setAttribute('aria-labelledby','classroomTitle');
 const editor=el('dialog','room-editor');editor.id='roomEditor';editor.setAttribute('aria-labelledby','roomEditorTitle');
 const notice=el('div','room-toast');notice.id='roomNotice';notice.setAttribute('role','status');
 document.body.append(dialog,editor,notice);
 const modelProgress=createClassroomProgress({buildings,getRooms:()=>store.getAll(),onOpenRoom:room=>{
  onBuilding(room.buildingId);onFloor(room.floor);
  if(!openRoom(room.id))notify('未能定位这间教室，请重新选择楼栋与楼层。');
 }});
 let noticeTimer;
 function notify(message){notice.textContent=message;notice.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.hidden=true,6500);}
 notice.hidden=true;
 function syncUrl(){
  const url=new URL(location.href);['building','floor','room'].forEach(key=>url.searchParams.delete(key));
  if(building){url.searchParams.set('area','teaching');url.searchParams.set('building',building.id);if(floor!==null)url.searchParams.set('floor',floor);if(selectedRoom)url.searchParams.set('room',selectedRoom);}
  history.replaceState(null,'',url);
 }
 function closeRoom(){selectedRoom=null;modelShown=false;useSouth1103=false;if(dialog.open)dialog.close();onLeaveRoom?.();renderRooms();syncUrl();}
 function closeReferences(){if(dialog.open)dialog.close();}
 document.addEventListener('keydown',event=>{if(event.key==='Escape'&&selectedRoom&&!dialog.open&&!editor.open&&!modelProgress.isOpen()){event.preventDefault();closeRoom();}});
 function statusLine(container){
  if(store.status?.catalogError)container.append(el('p','room-warning','公开教室名录暂未加载。已保存的本地资料仍可查看。'));
  if(store.status?.storageError)container.append(el('p','room-warning','本地存储不可用，新增资料可能无法保存。请导出备份。'));
 }
 function dataActions(container){
  const details=el('details','room-data-actions');details.append(el('summary','','管理教室资料'));
  const row=el('div','room-action-row');
  const input=el('input');input.type='file';input.accept='.json,application/json';input.hidden=true;input.id='roomCatalogInput';
  input.onchange=async()=>{const file=input.files?.[0];if(!file)return;try{await store.importCatalog(await file.text());onCatalogChange?.(building);if(selectedRoom)openRoom(selectedRoom);else renderRooms();notify('教室资料已导入并保存。');}catch(error){notify('导入失败：'+error.message);}finally{input.value='';}};
  row.append(button('导入资料',()=>input.click()),button('导出备份',()=>{
   const url=URL.createObjectURL(new Blob([store.exportCatalog()],{type:'application/json'}));const a=el('a');a.href=url;a.download='zzu-classrooms-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }));
  details.append(row,input,el('p','','自行添加的资料保存在此浏览器。导出备份可连同照片一起保存，或导入另一台设备。'));
  statusLine(details);container.append(details);
 }
 function renderNavigation(){
  if(!navigation)return;navigation.replaceChildren();
  const progress=el('div','room-steps');['选择楼栋','选择楼层','教室3D'].forEach((text,i)=>{const node=el('span',i===(floor!==null?2:building?1:0)?'current':'',`${i+1} ${text}`);progress.append(node);});navigation.append(progress);
  const label=el('label','room-building-label','教学楼');label.htmlFor='buildingSelector';const select=el('select');select.id='buildingSelector';select.setAttribute('aria-label','选择教学楼');
  const empty=el('option','','请选择教学楼');empty.value='';select.append(empty);
  for(const [side,name] of [['north','北核心教学区'],['middle','中核心教学区'],['south','南核心教学区']]){const group=el('optgroup');group.label=name;for(const b of buildings.filter(item=>item.side===side)){const option=el('option','',b.name);option.value=b.id;option.selected=b.id===building?.id;group.append(option);}select.append(group);}
  select.onchange=()=>select.value?onBuilding(select.value):onOverview();navigation.append(label,select);
  const progressButton=button('教室建模进度',()=>modelProgress.open(building?.id||''),'room-button classroom-progress-entry');progressButton.id='classroomProgressButton';navigation.append(progressButton);
  if(building){const back=button('← 返回教学区全览',onOverview,'room-back');back.id='backToTeaching';navigation.append(back);}
 }
 function renderRooms(){
  if(!host)return;host.replaceChildren();
  if(!building){host.append(el('p','room-instruction','从图上点击教学楼，或在上方选择楼栋，再进入楼层与教室。'));dataActions(host);return;}
  if(building.id==='south-6'&&!store.getAll().some(room=>room.buildingId===building.id))return;
  if(floor===null){const text=hasFloorPreviews(building.id)?'点选楼层，在楼内查看教室。':'选择楼层，再选择教室。';host.append(el('p','room-instruction',text));dataActions(host);return;}
  if(selectedRoom&&getPreviewRoom(store,selectedRoom)){renderSelectedRoom();return;}
  const rooms=getFloorPreviewRooms(store,building.id,floor);
  const mirrored=rooms.filter(room=>room.previewOnly).length;
  const heading=el('div','room-list-heading');
  const counts=`已收录 ${rooms.length-mirrored} 间`+(mirrored?` · 对称预览位 ${mirrored} 个`:'');
  heading.append(el('h4','',`${floor}F · 教室索引`),el('span','',counts));host.append(heading);
  const showThumbnail=hasFloorPreviews(building.id);
  if(rooms.some(room=>room.historicalDoorplate))host.append(el('p','room-coverage','历史房号见于2018年校方通报，分间按南北对称示意，现行门牌待核。'));
  else if(mirrored)host.append(el('p','room-coverage','对称位参照南侧同层教室，北侧门牌待核。'));
  else if(!showThumbnail)host.append(el('p','room-coverage','已收录部分教室，本层名录仍在补充。'));
  const filter=el('input','room-search');filter.type='search';filter.placeholder='搜索本层教室号';filter.setAttribute('aria-label','搜索本层教室');filter.value=search;host.append(filter);
  const grid=el('div',showThumbnail?'room-grid room-preview-index':'room-grid');grid.id='classroomGrid';host.append(grid);
  function draw(){
   grid.replaceChildren();const matches=rooms.filter(room=>[room.number,room.label,room.sourceRoomNumber].join(' ').toLowerCase().includes(search.toLowerCase().trim()));
   if(!rooms.length){const blank=el('div','room-empty');blank.append(el('span','room-empty-icon','▧'),el('b','','本层教室名录待补充'),el('p','','录入实际门牌后建立教室入口，三维内部布局需依据图纸与实景继续建模。'));grid.append(blank);}
   else if(!matches.length)grid.append(el('p','room-empty','没有匹配的教室，试试其他房号。'));
   for(const room of matches)grid.append(roomCard(room,openRoom,showThumbnail));
  }
  filter.oninput=()=>{search=filter.value;draw();};draw();
  const add=button('＋ 录入本层教室',()=>openEditor(),'room-add');add.id='addClassroom';host.append(add);dataActions(host);
 }
 function sourceLinks(parent,sources){for(const source of sources||[]){if(source.url){const a=el('a','',source.title||'资料来源');a.href=source.url;a.target='_blank';a.rel='noopener';parent.append(a);}else parent.append(el('span','',source.title||'用户录入'));}}
 function renderSelectedRoom(){
  const room=getPreviewRoom(store,selectedRoom),info=getClassroomPreviewInfo(room,{useSouth1103}),section=el('section','room-3d-selection');section.id='selectedClassroom';
  const rooms=getFloorPreviewRooms(store,building.id,floor),index=rooms.findIndex(item=>item.id===room.id);
  const path=[building.name,`${floor}F`,rooms[index]?.floorEndLabel].filter(Boolean).join(' / ');
  const back=button(hasFloorPreviews(building.id)?'← 返回本层剖面':'← 返回本层教室',closeRoom,'room-back');back.id='backToRoomList';section.append(back);
  section.append(el('p','room-3d-path',path));
  const title=useSouth1103?info.title:room.number+(room.previewOnly?'':' 教室');
  const heading=el('h4','',title);heading.id='selectedClassroomTitle';section.append(heading);
  const status=el('span','room-3d-status'+(modelShown?' available':''),modelShown?'已进入主场景 · '+previewLabel(room,info):'三维布局待补');status.id='classroomModelStatus';section.append(status);
  if(modelShown){section.append(el('p','room-reconstruction-status',room.historicalDoorplate?room.note:info.reconstructionStatus||'2025改造后参考模型。阶梯高度、准确排数与设备位置待实测。'));section.append(el('p','room-3d-help','在主画布拖动环绕、滚轮缩放；可切换俯视检查平面关系。'));}
  else{section.append(el('p','room-3d-help',info?'模型暂时未能加载，已保留当前楼层。':'这间教室尚无可核对的三维内部布局，当前保留楼层视图。图纸与实景资料可继续收集到下方参考资料中。'));}
  if(hasFloorPreviews(room.buildingId)&&room.id!=='south-1-103'&&getClassroomModelInfo(room)){
   const toggle=button(useSouth1103?'返回本室资料模型':'查看南1103基础布局',()=>openRoom(room.id,{useSouth1103:!useSouth1103}));
   toggle.id='roomTemplateToggle';section.append(toggle);
  }
  const evidence=el('details','room-model-evidence');evidence.append(el('summary','','模型依据与待补内容'));
  if(info){evidence.append(el('p','',info.description));if(info.notes?.length){const list=el('ul');for(const note of info.notes)list.append(el('li','',note));evidence.append(list);}if(info.sourceUrl)sourceLinks(evidence,[{title:'建模依据原文 ↗',url:info.sourceUrl}]);}
  else evidence.append(el('p','',room.note||'尚未收到可确认本教室内部布局的图纸或实景。'));
  sourceLinks(evidence,room.sources);section.append(evidence);
  if(!room.previewOnly){
   const references=button(useSouth1103?'本室参考资料':'建模参考资料',()=>{photoIndex=0;renderPreview();if(!dialog.open)dialog.showModal();},'room-button');references.id='classroomReferences';section.append(references);
   section.append(button('编辑教室资料',()=>openEditor(room),'room-button'));
  }
  const switcher=el('div','room-3d-switcher');
  const previous=button('← 上一间',()=>openRoom(rooms[index-1].id)),next=button('下一间 →',()=>openRoom(rooms[index+1].id));previous.disabled=index===0;next.disabled=index===rooms.length-1;switcher.append(previous,next);section.append(switcher);
  host.append(section);dataActions(host);
 }
 function openRoom(id,options={}){
  const room=getPreviewRoom(store,id);if(!room||room.buildingId!==building?.id||room.floor!==floor)return false;
  selectedRoom=room.id;photoIndex=0;useSouth1103=options.useSouth1103===true;closeReferences();
  try{modelShown=!!getClassroomPreviewInfo(room,{useSouth1103})&&onEnterRoom?.(room,{useSouth1103})===true;}catch(error){modelShown=false;notify('教室模型未能显示：'+error.message);}
  if(!modelShown)onLeaveRoom?.();
  renderRooms();syncUrl();return true;
 }
 function renderPreview(){
  const room=getPreviewRoom(store,selectedRoom);if(!room||room.previewOnly)return;dialog.replaceChildren();
  const header=el('div','room-preview-header'),titles=el('div');titles.append(el('p','room-preview-path',`${building.name} / ${floor}F`));const title=el('h2','',`${room.number} · 建模参考资料`);title.id='classroomTitle';titles.append(title);header.append(titles,button('×',closeReferences,'room-close'));header.lastChild.setAttribute('aria-label','关闭建模参考资料');dialog.append(header);
  const layout=el('div','room-preview-layout'),visual=el('div','room-preview-visual'),info=el('aside','room-preview-info');
  const stage=el('div','room-preview-stage');stage.id='roomPreviewStage';
  const photo=room.photos[Math.min(photoIndex,room.photos.length-1)];
  if(photo){const image=el('img');image.src=photo.src;image.alt=photo.title||`${room.number}教室预览`;image.id='roomPreviewImage';image.onerror=()=>{stage.replaceChildren(el('p','room-empty','这张图片暂时无法加载，可选择其他图片或重新添加。'));};stage.append(image);}
  else{const blank=el('div','room-preview-empty');blank.append(el('span','','▧'),el('h3','','这间教室的建模资料待补充'),el('p','','可添加真实图纸与照片，供后续核对内部构造。'));stage.append(blank);}
  visual.append(stage);
  if(photo)visual.append(el('p','room-image-caption',photo.title||'教室预览资料'));
  const thumbs=el('div','room-thumbnails');room.photos.forEach((item,index)=>{const thumb=button('',()=>{photoIndex=index;renderPreview();},'room-thumbnail'+(index===photoIndex?' active':''));thumb.setAttribute('aria-label',`查看第 ${index+1} 张照片`);thumb.setAttribute('aria-pressed',String(index===photoIndex));const image=el('img');image.src=item.src;image.alt=item.title||`实景 ${index+1}`;thumb.append(image);thumbs.append(thumb);});if(room.photos.length)visual.append(thumbs);
  info.append(el('div','eyebrow','MODELING REFERENCES'),el('h3','',room.label||'教室资料'),el('p','',room.note||'教室内部布局以实景或楼层图为准。'));
  const metadata=el('dl','room-metadata');for(const [key,value] of [['教学楼',building.name],['楼层',`${floor}F`],['门牌号',room.number],['参考资料',`${room.photos.length} 张`]])metadata.append(el('dt','',key),el('dd','',value));info.append(metadata);
  const sources=el('div','room-sources');sources.append(el('b','','教室资料来源'));sourceLinks(sources,room.sources);info.append(sources);
  if(photo){const credit=el('div','room-photo-credit');credit.append(el('b','','当前预览来源'),el('span','',photo.credit||'用户提供'));if(photo.sourceUrl)sourceLinks(credit,[{title:'查看原始来源 ↗',url:photo.sourceUrl}]);info.append(credit);}
  const files=el('input');files.id='roomPhotoInput';files.type='file';files.accept='image/jpeg,image/png,image/webp';files.multiple=true;files.hidden=true;
  const upload=button(busy?'正在保存…':'＋ 添加参考照片',()=>files.click(),'room-primary');upload.disabled=busy;upload.id='addRoomPhotos';
  files.onchange=async()=>{if(!files.files.length)return;const roomId=room.id;busy=true;upload.disabled=true;upload.textContent='正在保存…';try{await store.addPhotos(roomId,Array.from(files.files));notify('照片已保存到本浏览器。');renderRooms();}catch(error){notify('照片未保存：'+error.message);}finally{busy=false;if(selectedRoom===roomId)renderPreview();}};
  info.append(upload,files,button('编辑教室资料',()=>openEditor(room),'room-button'));
  if(photo){const remove=button('移除当前照片',async()=>{try{await store.removePhoto(room.id,photo.id);photoIndex=Math.max(0,photoIndex-1);renderPreview();renderRooms();notify('当前照片已移除。');}catch(error){notify(error.message);}},'room-remove');remove.disabled=busy;info.append(remove);}
  info.append(el('p','room-storage-note','照片保存在当前浏览器，可通过“管理教室资料 → 导出备份”保存到文件。'));statusLine(info);layout.append(visual,info);dialog.append(layout);
  const footer=el('div','room-preview-footer');footer.append(el('span','',`${room.photos.length} 张建模参考资料`),button('返回三维视图',closeReferences));dialog.append(footer);
 }
 function openEditor(room=null){
  if(!building||floor===null)return;editor.replaceChildren();const close=button('×',()=>editor.close(),'room-close');close.setAttribute('aria-label','关闭资料编辑');const title=el('h2','',room?'编辑教室资料':'录入本层教室');title.id='roomEditorTitle';editor.append(close,title,el('p','',`${building.name} · ${floor}F`));
  const form=el('form');
  function field(name,label,value='',type='input'){const wrap=el('label','room-field',label),input=el(type);input.name=name;input.value=value;input.maxLength=name==='note'?1500:120;if(name==='number'){input.required=true;input.placeholder='输入真实门牌号';}wrap.append(input);form.append(wrap);return input;}
  field('number','教室门牌号',room?.number);field('label','名称（选填）',room?.label);field('note','实景说明（选填）',room?.note,'textarea');
  const editorNote=hasFloorPreviews(building.id)?'按实际门牌录入后即可打开三维预览。教室照片用于核对本室布局。':'请按实际门牌和资料录入。教室照片用于核对本室布局。';
  form.append(el('p','room-storage-note',editorNote));
  const error=el('p','room-form-error');error.setAttribute('role','alert');form.append(error);
  const submit=el('button','room-primary',room?'保存修改':'保存教室');submit.type='submit';form.append(submit);
  form.onsubmit=async event=>{event.preventDefault();submit.disabled=true;error.textContent='';try{const data=new FormData(form);const saved=await store.saveRoom({...room,buildingId:building.id,floor,number:data.get('number'),label:data.get('label'),note:data.get('note'),sources:room?.sources||[{title:'用户按实际资料录入',url:''}],photos:room?.photos||[]});editor.close();onCatalogChange?.(building);renderRooms();openRoom(saved.id);notify('教室资料已保存。');}catch(e){error.textContent=e.message;}finally{submit.disabled=false;}};
  editor.append(form);editor.showModal();
 }
 function render(newHost,newNavigation,context){
  const changed=building?.id!==context.building?.id||floor!==context.floor;
  if(changed){closeRoom();if(editor.open)editor.close();search='';const url=new URL(location.href);url.searchParams.delete('feature');history.replaceState(null,'',url);}
  building=context.building||null;floor=context.floor??null;host=newHost;navigation=newNavigation;
  renderNavigation();renderRooms();
  if(building?.id==='south-6')navigation?.querySelector('.room-steps')?.remove();
  const crumb=document.querySelector('#crumb');
  if(context.teaching){crumb.replaceChildren(button('主校区',onHome,'crumb-button'),el('span','','/'),button('教学区',onOverview,'crumb-button'));if(building){crumb.append(el('span','','/'),button(building.name,()=>onBuilding(building.id),'crumb-button'));if(floor!==null)crumb.append(el('span','','/'),el('span','',`${floor}F`));}}
  if(!context.teaching){const url=new URL(location.href);['area','feature'].forEach(key=>url.searchParams.delete(key));history.replaceState(null,'',url);}else{const url=new URL(location.href);url.searchParams.set('area','teaching');history.replaceState(null,'',url);}
  syncUrl();
 }
 return{async init(){await store.init();},render,openRoom,closeRoom,store};
}
