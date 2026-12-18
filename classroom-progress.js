import {getClassroomPreviewInfo} from './classroom-model.js';

const node=(tag,className,text)=>{const element=document.createElement(tag);if(className)element.className=className;if(text!==undefined)element.textContent=text;return element;};
const action=(text,handler,className='room-button')=>{const element=node('button',className,text);element.type='button';element.addEventListener('click',handler);return element;};
const textList=value=>Array.isArray(value)?value.filter(item=>typeof item==='string'&&item.trim()):typeof value==='string'&&value.trim()?[value]:[];
function sourceLink(source){
 const title=String(source.title||'资料来源');let url;
 try{url=new URL(source.url);if(!['https:','http:'].includes(url.protocol)||url.username||url.password)return node('span','',title);}catch{return node('span','',title);}
 const link=node('a','',title);link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';return link;
}

/** Inventory evidence is read-only. Local photo records never update this ledger. */
export function createClassroomProgress({buildings,getRooms,onOpenRoom}){
 const dialog=node('dialog','classroom-progress-dialog');dialog.id='classroomProgressDialog';dialog.setAttribute('aria-labelledby','classroomProgressTitle');document.body.append(dialog);
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dialog.close();}});
 let inventory=null,loadError='',loading=false,selectedBuilding='',query='',request=0;
 const buildingNames=new Map(buildings.map(building=>[building.id,building.name]));
 function entries(){
  const records=new Map((inventory?.rooms||[]).map(room=>[room.id,room]));
  const catalog=new Map(getRooms().map(room=>[room.id,room]));
  for(const room of catalog.values())if(!records.has(room.id))records.set(room.id,{...room,floorStatus:'verified',missingEvidence:[],catalogOnly:true});
  return [...records.values()].map(record=>{
   const saved=catalog.get(record.id),room=saved?.buildingId===record.buildingId?saved:null;
   const confirmedFloor=room&&Number.isInteger(room.floor)?room.floor:['verified','verified-user'].includes(record.floorStatus)&&Number.isInteger(record.floor)?record.floor:null;
   const candidate=room||{...record,floor:confirmedFloor};
   const info=getClassroomPreviewInfo(candidate),template=info?.previewKind==='template';
   return {record,room,info,template,floor:confirmedFloor,id:record.id,buildingId:record.buildingId,number:room?.number||record.number||record.sourceRoomCode||record.id,
    buildingName:buildingNames.get(record.buildingId)||record.buildingName||record.buildingId,canNavigate:!!room&&confirmedFloor!==null&&buildingNames.has(room.buildingId)};
  }).sort((a,b)=>a.buildingName.localeCompare(b.buildingName,'zh-CN',{numeric:true})||String(a.record.sourceRoomCode||a.number).localeCompare(String(b.record.sourceRoomCode||b.number),'zh-CN',{numeric:true}));
 }
 function render(){
  dialog.replaceChildren();
  const header=node('div','classroom-progress-header'),titles=node('div');titles.append(node('p','classroom-progress-eyebrow','按资料逐间建立'),node('h2','','教室建模进度'));titles.lastChild.id='classroomProgressTitle';
  const close=action('×',()=>dialog.close(),'room-close');close.setAttribute('aria-label','关闭教室建模进度');header.append(titles,close);dialog.append(header);
  const scope=node('p','classroom-progress-scope','这里统计已收录房号。主校区完整教室名录尚未收齐，不能据此计算全校完成比例。');dialog.append(scope);
  if(loading){const message=node('p','classroom-progress-loading','正在读取建模台账…');message.setAttribute('role','status');dialog.append(message);}
  if(loadError){const warning=node('div','classroom-progress-warning');warning.setAttribute('role','status');warning.append(node('p','','建模台账暂未加载，当前仅显示本浏览器已收录的教室资料。'),action('重新加载',load));dialog.append(warning);}
  const rows=entries();
  const filters=node('div','classroom-progress-filters'),buildingLabel=node('label','','教学楼'),select=node('select');select.id='classroomProgressBuilding';select.setAttribute('aria-label','筛选建模进度楼栋');
  const all=node('option','','全部教学楼');all.value='';select.append(all);
  const available=new Map(buildingNames);for(const row of rows)if(!available.has(row.buildingId))available.set(row.buildingId,row.buildingName);
  for(const[id,name]of available){const option=node('option','',name);option.value=id;select.append(option);}select.value=selectedBuilding;buildingLabel.append(select);
  const searchLabel=node('label','','教室号'),search=node('input');search.id='classroomProgressSearch';search.type='search';search.placeholder='搜索房号，如 1105、南2东';search.value=query;search.setAttribute('aria-label','搜索建模进度教室号');searchLabel.append(search);filters.append(buildingLabel,searchLabel);dialog.append(filters);
  const counts=node('div','classroom-progress-counts');counts.id='classroomProgressCounts';
  const resultStatus=node('p','classroom-progress-result-status');resultStatus.setAttribute('role','status');resultStatus.setAttribute('aria-live','polite');
  const list=node('div','classroom-progress-list');list.id='classroomProgressList';dialog.append(counts,resultStatus,list);
  function draw(){
   const searchText=query.normalize('NFKC').toLocaleLowerCase('zh-CN').trim();
   const matches=rows.filter(row=>(!selectedBuilding||row.buildingId===selectedBuilding)&&(`${row.number} ${row.buildingName} ${row.record.sourceRoomCode||''} ${textList(row.record.aliases).join(' ')}`).normalize('NFKC').toLocaleLowerCase('zh-CN').includes(searchText));
   const modeled=matches.filter(row=>row.info&&!row.template).length;
   const templates=matches.filter(row=>row.template).length,unknownFloor=matches.filter(row=>row.floor===null).length;
   counts.replaceChildren();for(const[label,count]of [['已收录房号',matches.length],['本室资料模型',modeled],['仅基础预览',templates],['暂无预览',matches.length-modeled-templates]]){const item=node('div');item.append(node('strong','',String(count)),node('span','',label));counts.append(item);}
   resultStatus.textContent=`当前筛选 ${matches.length} 间 · 楼层待核 ${unknownFloor} 间`;list.replaceChildren();
   if(!matches.length)list.append(node('p','classroom-progress-empty',loading?'资料载入后将在这里显示。':'没有匹配的已收录房号。'));
   for(const row of matches){
    const card=node('article','classroom-progress-card');card.dataset.roomId=row.id;card.dataset.modelAvailable=String(!!row.info&&!row.template);card.dataset.floorVerified=String(row.floor!==null);
    const top=node('div','classroom-progress-card-top'),heading=node('div');heading.append(node('h3','',row.number),node('p','',`${row.buildingName} · ${row.floor===null?'楼层待核':`${row.floor}F`}`));
    const badge=node('span','classroom-progress-badge'+(row.info&&!row.template?' available':''),row.template?'基础预览':row.info?'本室资料模型':'待建模');top.append(heading,badge);card.append(top);
    if(row.info)card.append(node('p','classroom-progress-model-note',row.info.reconstructionStatus||row.info.description||'已有参考模型，细节继续按实景核对。'));
    const searches=row.record.research?.searches;
    if(Array.isArray(searches)&&searches.length){
     const dates=searches.map(item=>item.checkedAt).filter(Boolean).sort();
     card.append(node('p','classroom-progress-model-note',`已检索公开实景资料${dates.length?' · '+dates.at(-1):''}${row.info?'':'；现有材料仍不足以建立本室三维布局。'}`));
    }
    const missing=textList(row.record.missingEvidence);
    if(row.floor===null&&!missing.some(item=>/楼层|层位/.test(item)))missing.unshift('实际楼层及门牌定位');
    if(!row.info&&!missing.length)missing.push('本教室平面图、阶梯与桌椅排布、门窗和讲台实景');
    if(missing.length){const details=node('details','classroom-progress-evidence');details.append(node('summary','',`待补内容 · ${missing.length} 项`));const missingList=node('ul');for(const item of missing)missingList.append(node('li','',item));details.append(missingList);card.append(details);}
    const sources=Array.isArray(row.record.sources)?row.record.sources:row.room?.sources||[];
    if(sources.length){const details=node('details','classroom-progress-evidence');details.append(node('summary','',`资料来源 · ${sources.length} 条`));const sourceList=node('ul');for(const source of sources){const item=node('li');item.append(sourceLink(source));const pages=Array.isArray(source.pdfPages)?source.pdfPages.filter(Number.isInteger):[];if(pages.length)item.append(node('span','classroom-progress-source-detail',`PDF 第 ${pages.join('、')} 页`));const support=textList(source.supports);if(support.length)item.append(node('span','classroom-progress-source-detail',support.join('；')));sourceList.append(item);}details.append(sourceList);card.append(details);}
    if(row.canNavigate){const go=action(row.info?'进入教室 3D →':'查看本层教室 →',()=>{dialog.close();onOpenRoom(row.room);},'room-button classroom-progress-open');go.dataset.room=row.id;card.append(go);}
    else card.append(node('p','classroom-progress-navigation-note',row.floor===null?'待核实楼层后接入楼栋 → 楼层 → 教室。':'已登记资料，教室入口待接入。'));
    list.append(card);
   }
  }
  select.addEventListener('change',()=>{selectedBuilding=select.value;draw();});search.addEventListener('input',()=>{query=search.value;draw();});draw();
  const footer=node('p','classroom-progress-footer');footer.textContent=inventory?`台账更新：${inventory.updatedAt||'未标注'}。参考模型仍含待核参数，模型状态按当前可用模型统计。`:'模型状态按当前可用模型统计。';dialog.append(footer);
  if(inventory?.unnumberedSpaces?.length)footer.append(node('span','',` 另有 ${inventory.unnumberedSpaces.length} 条尚未明确房号的空间资料，未计入教室数。`));
 }
 async function load(){
  const ticket=++request;loading=true;loadError='';render();
  try{const response=await fetch('./classroom-inventory.json',{cache:'no-store'});if(!response.ok)throw new Error(`HTTP ${response.status}`);const data=await response.json();if(data.version!==1||!Array.isArray(data.rooms)||data.rooms.length>10000)throw new Error('台账格式不正确');const seen=new Set();for(const room of data.rooms){if(!room||typeof room.id!=='string'||typeof room.buildingId!=='string'||seen.has(room.id))throw new Error('台账条目格式不正确');seen.add(room.id);}if(ticket===request)inventory=data;}
  catch(error){if(ticket===request){inventory=null;loadError=error.message;}}
  finally{if(ticket===request){loading=false;if(dialog.open)render();}}
 }
 return {open(buildingId=''){selectedBuilding=buildingId;query='';render();if(!dialog.open)dialog.showModal();load();},close(){if(dialog.open)dialog.close();},isOpen(){return dialog.open;}};
}
