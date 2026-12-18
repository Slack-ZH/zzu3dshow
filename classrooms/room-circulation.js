import * as THREE from '../vendor/three.module.js';

function pavement(polygon, material, role) {
  const shape = new THREE.Shape(polygon.map(([x,z])=>new THREE.Vector2(x,-z)));
  const geometry = new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI/2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = role;
  mesh.userData.role = role;
  return mesh;
}

function partition(segment, height, material, role) {
  const [[x,z],[ex,ez]] = segment;
  const dx = ex-x, dz = ez-z;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx,dz),height,.10),material);
  mesh.position.set((x+ex)/2,height/2,(z+ez)/2);
  mesh.rotation.y = -Math.atan2(dz,dx);
  mesh.name = role;
  mesh.userData.role = role;
  return mesh;
}

function midpoint(a,b) {
  return [(a[0]+b[0])/2,(a[1]+b[1])/2];
}

export function buildRoomCirculation(layout, floorY, labelLayer) {
  const group = new THREE.Group();
  group.name = 'floor-circulation';
  group.position.y = floorY;
  group.userData.placement = 'illustrative';
  const corridorMaterial = new THREE.MeshBasicMaterial({color:'#a1bfb6',toneMapped:false});
  const tileMaterial = new THREE.MeshBasicMaterial({color:'#d8c4a6',toneMapped:false});
  const wallMaterial = new THREE.MeshStandardMaterial({color:'#787e76',roughness:.94});
  const features = [], protectedAreas = [];
  const atFloor = ([x,z]) => new THREE.Vector3(x,floorY+.25,z);
  function addLabel(id, text, description, center, polygon) {
    const label=document.createElement('span');
    label.className='floor-preview-label floor-feature-label';
    label.dataset.floorFeature=id;
    label.textContent=text;
    label.title=description;
    label.setAttribute('aria-label',description);
    labelLayer.append(label);
    features.push({label, anchor:atFloor(center), outline:polygon.map(atFloor)});
  }
  group.add(pavement(layout.corridor.polygon,corridorMaterial,'longitudinal-corridor'));
  group.add(pavement(layout.crossPassage.polygon,corridorMaterial,'cross-passage'));
  for (const threshold of layout.thresholds) {
    group.add(pavement(threshold.polygon,corridorMaterial,'passage-threshold'));
  }
  for (const restroom of layout.restrooms) {
    const name=restroom.id==='men'?'男':'女';
    const mesh=pavement(restroom.polygon,tileMaterial,'restroom-'+restroom.id);
    mesh.userData.door=restroom.door;
    group.add(mesh);
    addLabel('restroom-'+restroom.id,name+'卫',name+'洗手间',restroom.center,restroom.polygon);
  }
  for (const segment of layout.roomWalls)
    group.add(partition(segment,.48,wallMaterial,'classroom-corridor-partition'));
  for (const segment of layout.restroomWalls)
    group.add(partition(segment,.76,wallMaterial,'restroom-partition'));

  const opening=layout.openings.find(portal=>portal.side==='outside');
  const exterior=midpoint(opening.a,opening.b);
  addLabel('outside-entry','外侧入口','楼外经横向通道可到楼内走廊',exterior,layout.crossPassage.polygon);
  // Subdivide the longitudinal ribbon for screen-space label avoidance. A
  // single bounding box spanning the whole crescent would also cover its court.
  const poly=layout.corridor.polygon, count=poly.length/2;
  for (let i=0; i<count-1; i++) {
    const quad=[poly[i],poly[i+1],poly[poly.length-2-i],poly[poly.length-1-i]];
    protectedAreas.push(quad.map(atFloor));
    if(i===Math.floor((count-1)*.25)){
      addLabel('longitudinal-corridor','内走廊','沿教室延伸的楼内走廊',midpoint(quad[0],quad[2]),quad);
    }
  }
  return {group, features, protectedAreas};
}
