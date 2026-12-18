import {teachingBuildings} from './teaching-layout.js';

const BUILDINGS=new Map(teachingBuildings.map(building=>[building.id,building]));
const DB_NAME='zzu-classrooms-v1';
const MAX_PHOTO_BYTES=12*1024*1024;
const MAX_PHOTOS=20;
const MAX_ROOMS=10000;
const copy=value=>JSON.parse(JSON.stringify(value));
const roomKey=room=>JSON.stringify([room.buildingId,room.floor,room.number.normalize('NFKC').toLocaleLowerCase('zh-CN')]);

function plainText(value,name,max=160,required=false){
 if(value==null)value='';
 if(typeof value!=='string')throw new Error(`${name}必须是文字。`);
 const text=value.trim();
 if(required&&!text)throw new Error(`请填写${name}。`);
 if(text.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(text))throw new Error(`${name}过长或含有无效字符。`);
 return text;
}

function webUrl(value,name){
 const text=plainText(value,name,2048);
 if(!text)return '';
 let url;
 try{url=new URL(text);}catch{throw new Error(`${name}不是有效网址。`);}
 if(!['https:','http:'].includes(url.protocol)||url.username||url.password)throw new Error(`${name}只支持无账号信息的 HTTP 或 HTTPS 网址。`);
 return url.href;
}

function photoSrc(value){
 if(typeof value!=='string'||!value)throw new Error('照片缺少图片地址。');
 if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/u.test(value)){
  const base64=value.slice(value.indexOf(',')+1);
  const bytes=base64.length*3/4-(base64.endsWith('==')?2:base64.endsWith('=')?1:0);
  if(base64.length%4||bytes>MAX_PHOTO_BYTES)throw new Error('单张照片不能超过 12 MB，且必须是有效的图片数据。');
  return value;
 }
 if(/^\.?\/?assets\//u.test(value)&&!value.includes('\\')&&!value.split('/').includes('..')&&!/[?#]/u.test(value)&&/\.(jpe?g|png|webp)$/iu.test(value)){
  const relative=value.replace(/^\.\//u,'');
  if(relative.startsWith('assets/'))return relative;
 }
 const url=webUrl(value,'照片地址');
 if(!/\.(jpe?g|png|webp)$/iu.test(new URL(url).pathname))throw new Error('照片地址仅支持 JPG、PNG 或 WebP 图片。');
 return url;
}

function normalizeRoom(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('教室条目格式无效。');
 const buildingId=plainText(input.buildingId,'楼栋',80,true),building=BUILDINGS.get(buildingId);
 if(!building)throw new Error('教室条目包含未知楼栋。');
 if(!Number.isInteger(input.floor)||input.floor<1||input.floor>building.floors)throw new Error(`${building.name}的楼层必须在 1 至 ${building.floors} 之间。`);
 const floor=input.floor,number=plainText(input.number,'教室编号',80,true);
 const id=plainText(input.id??`${buildingId}:${floor}:${encodeURIComponent(number)}`,'条目 ID',360,true);
 const photos=input.photos??[],sources=input.sources??[];
 if(!Array.isArray(photos)||photos.length>MAX_PHOTOS)throw new Error('每间教室最多保存 20 张照片。');
 if(!Array.isArray(sources)||sources.length>20)throw new Error('教室来源格式无效，最多支持 20 条来源。');
 const photoIds=new Set();
 const normalizedPhotos=photos.map((photo,index)=>{
  if(!photo||typeof photo!=='object'||Array.isArray(photo))throw new Error('照片条目格式无效。');
  const photoId=plainText(photo.id??`${id}:photo:${index+1}`,'照片 ID',440,true);
  if(photoIds.has(photoId))throw new Error('同一教室中存在重复的照片 ID。');
  photoIds.add(photoId);
  return {id:photoId,src:photoSrc(photo.src),title:plainText(photo.title||`照片 ${index+1}`,'照片标题',160),credit:plainText(photo.credit,'照片来源',200),sourceUrl:webUrl(photo.sourceUrl,'照片来源网址')};
 });
 const normalizedSources=sources.map(source=>{
  if(!source||typeof source!=='object'||Array.isArray(source))throw new Error('资料来源格式无效。');
  return {title:plainText(source.title||'用户录入','来源标题',200,true),url:webUrl(source.url,'来源网址')};
 });
 return {id,buildingId,floor,number,label:plainText(input.label,'教室名称',160)||`${number} 教室`,photos:normalizedPhotos,sources:normalizedSources,note:plainText(input.note,'备注',4000)};
}

// Before this doorplate entered the public catalog, the room editor used its
// building, floor and typed number as the IndexedDB key.
const north1101Id='north-1-101';
const isNorth1101=room=>room?.buildingId==='north-1'&&room.floor===1&&room.number.normalize('NFKC')==='北1101';
function isLegacyNorth1101(room){
 return isNorth1101(room)&&room.id===`north-1:1:${encodeURIComponent(room.number)}`;
}
function isLegacyNorth1101Link(id){
 const prefix='north-1:1:';
 if(typeof id!=='string'||!id.startsWith(prefix))return false;
 try{return decodeURIComponent(id.slice(prefix.length)).normalize('NFKC')==='北1101';}
 catch{return false;}
}

/** Validation is shared by public data, imports and user edits. It never invents rooms. */
export function normalizeCatalog(value,{restoreLocalIds=false}={}){
 if(!value||typeof value!=='object'||value.version!==1||!Array.isArray(value.rooms))throw new Error('请导入 version 为 1 且包含 rooms 数组的教室资料文件。');
 if(value.rooms.length>MAX_ROOMS)throw new Error('一次最多导入 10000 个教室条目。');
 const rooms=value.rooms.map(input=>{
  const room=normalizeRoom(input);
  if(restoreLocalIds&&input.id===room.id&&isLegacyNorth1101(room)){
   room.id=north1101Id;room.number='北1101';
  }
  return room;
 }),ids=new Set(),keys=new Set();
 for(const room of rooms){
  if(ids.has(room.id))throw new Error(`条目 ID 重复：${room.id}。`);
  if(keys.has(roomKey(room)))throw new Error(`同一楼栋和楼层的教室编号重复：${room.number}。`);
  ids.add(room.id);keys.add(roomKey(room));
 }
 return {version:1,rooms};
}

function openDatabase(){
 return new Promise((resolve,reject)=>{
  if(!globalThis.indexedDB){reject(new Error('此浏览器未提供本地资料存储。'));return;}
  const request=indexedDB.open(DB_NAME,1);
  request.onupgradeneeded=()=>request.result.createObjectStore('rooms',{keyPath:'id'});
  request.onerror=()=>reject(request.error||new Error('无法打开本地资料库。'));
  request.onblocked=()=>reject(new Error('本地资料库正在更新，请关闭其他校园页面后刷新。'));
  request.onsuccess=()=>resolve(request.result);
 });
}

function readDatabase(database){
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction('rooms','readwrite'),store=transaction.objectStore('rooms'),request=store.getAll();
  let rooms;
  request.onsuccess=()=>{
   try{
    const records=request.result;
    rooms=normalizeCatalog({version:1,rooms:records},{restoreLocalIds:true}).rooms;
    rooms.forEach((room,index)=>{
     const previousId=records[index].id;
     if(room.id===north1101Id && previousId?.startsWith('north-1:1:')){
      store.delete(previousId);store.put(room);
     }
    });
   }catch(error){transaction.abort();reject(error);}
  };
  transaction.oncomplete=()=>resolve(rooms);
  transaction.onerror=()=>reject(transaction.error||new Error('无法读取本地资料。'));
  transaction.onabort=()=>reject(transaction.error||new Error('读取本地资料已中断。'));
 });
}

function writeDatabase(database,rooms){
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction('rooms','readwrite'),store=transaction.objectStore('rooms');
  transaction.oncomplete=resolve;
  transaction.onerror=()=>reject(transaction.error||new Error('本地资料保存失败。'));
  transaction.onabort=()=>reject(transaction.error||new Error('本地资料保存已中断。'));
  for(const room of rooms)store.put(room);
 });
}

function mergeRooms(existing,incoming){
 const merged=new Map(existing.map(room=>[room.id,room]));
 for(const room of incoming){
  const previous=merged.get(room.id);
  if(previous&&(previous.buildingId!==room.buildingId||previous.floor!==room.floor))throw new Error(`条目 ${room.id} 已属于其他楼栋或楼层，不能覆盖。`);
  merged.set(room.id,room);
 }
 // Validates both incoming records and their relationship to the saved catalog.
 return normalizeCatalog({version:1,rooms:[...merged.values()]}).rooms;
}

function readPhoto(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(reader.result);
  reader.onerror=()=>reject(new Error(`读取照片失败：${file.name}。`));
  reader.onabort=()=>reject(new Error('照片读取已取消。'));
  reader.readAsDataURL(file);
 });
}

export class ClassroomStore{
 constructor(){this.rooms=new Map();this.database=null;this.storageReadOnly=false;this.status={catalogError:'',storageError:''};this.queue=Promise.resolve();this.initialization=null;}
 async init(){
  if(this.initialization)return this.initialization;
  this.initialization=this.load();return this.initialization;
 }
 async load(){
  let publicRooms=[],localRooms=[];
  const tasks=await Promise.allSettled([
   (async()=>{const response=await fetch('./classroom-catalog.json',{cache:'no-store'});if(!response.ok)throw new Error(`教室名录读取失败（${response.status}）。`);return normalizeCatalog(await response.json()).rooms;})(),
   (async()=>{this.database=await openDatabase();return readDatabase(this.database);})()
  ]);
  if(tasks[0].status==='fulfilled')publicRooms=tasks[0].value;else this.status.catalogError=tasks[0].reason?.message||'公开教室名录暂不可用。';
  if(tasks[1].status==='fulfilled')localRooms=tasks[1].value;else{this.storageReadOnly=true;this.status.storageError=tasks[1].reason?.message||'本地教室资料暂不可用。';}
  try{this.rooms=new Map(mergeRooms(publicRooms,localRooms).map(room=>[room.id,room]));}
  catch(error){this.rooms=new Map(publicRooms.map(room=>[room.id,room]));this.storageReadOnly=true;this.status.storageError=`本地资料与公开名录冲突：${error.message} 本地原始记录仍保留。`;}
  return this;
 }
 getAll(){return [...this.rooms.values()].sort((a,b)=>a.buildingId.localeCompare(b.buildingId)||a.floor-b.floor||a.number.localeCompare(b.number,'zh-CN',{numeric:true})).map(copy);}
 getRooms(buildingId,floor){return [...this.rooms.values()].filter(room=>room.buildingId===buildingId&&room.floor===floor)
  .sort((a,b)=>a.number.localeCompare(b.number,'zh-CN',{numeric:true})).map(copy);}
 getRoom(id){
  const room=this.rooms.get(id);
  if(room)return copy(room);
  const confirmed=this.rooms.get(north1101Id);
  return isNorth1101(confirmed)&&isLegacyNorth1101Link(id)?copy(confirmed):null;
 }
 enqueue(action){const result=this.queue.then(async()=>{await this.init();return action();});this.queue=result.catch(()=>{});return result;}
 async commit(incoming){
  const merged=mergeRooms(this.getAll(),incoming);
  if(!this.database||this.storageReadOnly)throw new Error(this.status.storageError||'本地存储不可用，资料尚未保存。');
  try{await writeDatabase(this.database,incoming);}
  catch(error){this.status.storageError=error?.name==='QuotaExceededError'?'浏览器存储空间不足，资料未保存。请先导出备份，并清理存储空间。':`本地保存失败，资料未保存：${error.message}`;throw new Error(this.status.storageError);}
  this.rooms=new Map(merged.map(room=>[room.id,room]));this.status.storageError='';
 }
 saveRoom(input){return this.enqueue(async()=>{
  const prior=input?.id?this.rooms.get(input.id):null;
  const room=normalizeRoom({...prior,...input,sources:input?.sources??prior?.sources??[{title:'用户录入',url:''}]});
  await this.commit([room]);return copy(room);
 });}
 addPhotos(roomId,files){return this.enqueue(async()=>{
  const room=this.getRoom(roomId);if(!room)throw new Error('教室不存在，请先录入教室。');
  const list=Array.from(files||[]);if(!list.length)return room;
  if(room.photos.length+list.length>MAX_PHOTOS)throw new Error('每间教室最多保存 20 张照片。');
  for(const file of list){
   if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('只支持 JPG、PNG 或 WebP 实景照片。');
   if(!file.size||file.size>MAX_PHOTO_BYTES)throw new Error('单张照片须大于 0 且不超过 12 MB。');
  }
  // Local Wi-Fi previews may run in an HTTP context without randomUUID().
  const photoId=()=>crypto.randomUUID?.()??Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  const images=await Promise.all(list.map(async file=>({id:`photo-${photoId()}`,src:await readPhoto(file),title:file.name.slice(0,160),credit:'用户实地采集',sourceUrl:''})));
  const updated=normalizeRoom({...room,photos:[...room.photos,...images]});await this.commit([updated]);return copy(updated);
 });}
 removePhoto(roomId,photoId){return this.enqueue(async()=>{
  const room=this.getRoom(roomId);if(!room)throw new Error('教室不存在。');
  if(!room.photos.some(photo=>photo.id===photoId))throw new Error('照片不存在。');
  room.photos=room.photos.filter(photo=>photo.id!==photoId);await this.commit([room]);return copy(room);
 });}
 importCatalog(text){return this.enqueue(async()=>{
  if(typeof text!=='string')throw new Error('导入文件必须是 JSON 文本。');
  let value;try{value=JSON.parse(text);}catch{throw new Error('文件不是有效的 JSON 教室资料。');}
  const catalog=normalizeCatalog(value,{restoreLocalIds:true});await this.commit(catalog.rooms);return {count:catalog.rooms.length};
 });}
 exportCatalog(){return JSON.stringify({version:1,rooms:this.getAll()},null,2);}
}
