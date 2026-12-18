// Northern mirror positions are presentation objects. Only the catalog contains
// actual doorplates, including rooms a user has recorded on their device.
export const hasFloorPreviews = id => id === 'south-1' || /^north-(?:1|[23][ew]|[456])$/.test(id);

// All three numbers appear in the same inspection bulletin. It contains no
// floor plan or interior photographs. Keep them outside the current catalog.
const historicalNorthDoors=new Set(['北1107','北1108','北1109']);
const inspection2018={
  title:'郑州大学学生处 · 学风专项检查通报（七） · 2018-04-23',
  url:'https://www5.zzu.edu.cn/student/info/1003/6482.htm'
};

function mirrorSlot(source, buildingId) {
  const suffix = source.id.startsWith(source.buildingId + '-')
    ? source.id.slice(source.buildingId.length + 1) : '-' + source.id;
  const northNumber='北'+source.number.slice(1);
  const historical=buildingId==='north-1' && source.floor===1 && historicalNorthDoors.has(northNumber);
  return {
    id: 'mirror-' + buildingId + '-' + suffix, buildingId, floor: source.floor,
    number: historical ? northNumber+' · 历史房号' : source.number+' 对称位',
    label: '北侧门牌待核', historicalDoorplate:historical,
    note: historical ? '学生处2018年通报记载了'+northNumber+'。现行门牌和分间位置待核，图中位置按南北对称示意，桌椅按南侧教室镜像展示。'
      : '按南侧同楼同层设置的预览位置，北侧实际门牌和布局待核实。',
    previewOnly: true, sourceRoomId: source.id, sourceRoomNumber: source.number,
    sourceRoom: source, photos: [], sources: historical ? [{...inspection2018}] : []
  };
}

export function getFloorPreviewRooms(store, buildingId, floor) {
  const actual = store.getRooms(buildingId, floor);
  if (!buildingId.startsWith('north-')) return actual;
  const southId = buildingId.replace('north-', 'south-');
  const southern = store.getRooms(southId, floor);
  const northNumbers = new Set(actual.map(room => room.number.normalize('NFKC').trim()));
  const slots = southern.filter(room => /^南\d{4}$/.test(room.number) &&
    !northNumbers.has('北' + room.number.slice(1))).map(room => mirrorSlot(room, buildingId));
  const orderKey = room => (room.sourceRoomNumber || room.number).replace(/^[南北]/, '');
  const ordered=[...actual,...slots].sort((a,b)=>orderKey(a).localeCompare(orderKey(b),'zh-CN',{numeric:true}));
  // Bay zero on this arc is the end next to the middle core. Keep the
  // confirmed room there even if rooms with other numbers are added later.
  if(buildingId==='north-1' && floor===1){
    const middleEnd=actual.find(room=>room.number.normalize('NFKC')==='北1101');
    if(middleEnd)return [{...middleEnd,floorEndLabel:'中核心侧'},...ordered.filter(room=>room!==middleEnd)];
  }
  return ordered;
}

export function getPreviewRoom(store, id) {
  const recorded = store.getRoom(id);
  if (recorded || typeof id !== 'string') return recorded;
  const match = /^mirror-(north-(?:1|[23][ew]|[456]))-(.+)$/.exec(id);
  if (!match) return null;
  const southId = match[1].replace('north-', 'south-');
  const sourceId = match[2].startsWith('-') ? match[2].slice(1) : southId + '-' + match[2];
  const source = store.getRoom(sourceId);
  if (source?.buildingId !== southId) return null;
  if(!/^南\d{4}$/.test(source.number))return null;
  // Bookmarks to a symmetric slot should follow its northern doorplate once
  // it is confirmed and takes over that slot in the floor view.
  const number='北'+source.number.slice(1);
  return getFloorPreviewRooms(store,match[1],source.floor).find(room=>
    room.id===id || (!room.previewOnly && room.number.normalize('NFKC')===number)) || null;
}
