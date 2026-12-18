import * as THREE from '../vendor/three.module.js';
import {mergeGeometries} from '../vendor/BufferGeometryUtils.js';
import {buildClassroomPreview, getClassroomPreviewInfo} from '../classroom-model.js';
import {floorRoomLayout,furnitureFit} from './floor-room-layout.js';
import {positionFloorLabels} from './floor-labels.js';
import {buildRoomCirculation} from './room-circulation.js';
import {planeAt} from '../vertical-cell.js';

// Batch the real room geometry for the floor view. Each repeated template uses
// the same buffers. Individual rooms keep their full interactive model.
function makeFurnishings(room) {
  const {root} = buildClassroomPreview(room);
  root.updateMatrixWorld(true);
  const miniature = new THREE.Group(), batches = new Map(), materials = new Map();
  const galleryMaterial = material => {
    if (!materials.has(material)) materials.set(material,material.clone());
    return materials.get(material);
  };
  root.traverseVisible(part => {
    if (!part.isMesh || !/^(desk|chair|lectern|stool|tier|aisle-|rear-walkway|entry-landing|front-platform|platform-step|front-wall$|led-|writing-board|board-runner|visible-board|projection-screen|projection-border|auxiliary-screen|rear-railing)/.test(part.userData.role)) return;
    const geometry = part.geometry.clone().applyMatrix4(part.matrixWorld);
    if (!geometry.index) geometry.setIndex(Array.from({length:geometry.attributes.position.count}, (_,i) => i));
    if (part.matrixWorld.determinant() < 0) {
      const indices = geometry.index.array;
      for (let i=0; i<indices.length; i+=3) [indices[i+1],indices[i+2]] = [indices[i+2],indices[i+1]];
    }
    if (Array.isArray(part.material)) {
      miniature.add(new THREE.Mesh(geometry, part.material.map(galleryMaterial)));
    } else {
      const batch = batches.get(part.material) || [];
      batch.push(geometry);
      batches.set(part.material, batch);
    }
  });
  for (const [material, geometries] of batches) {
    const merged = mergeGeometries(geometries);
    if (merged) {
      miniature.add(new THREE.Mesh(merged,galleryMaterial(material)));
      geometries.forEach(geometry => geometry.dispose());
    } else {
      geometries.forEach(geometry => miniature.add(new THREE.Mesh(geometry,galleryMaterial(material))));
    }
  }
  const bounds = new THREE.Box3().setFromObject(miniature);
  const size = bounds.getSize(new THREE.Vector3()), center = bounds.getCenter(new THREE.Vector3());
  miniature.position.set(-center.x,-bounds.min.y,-center.z);
  return {model:miniature,size};
}

function floorFinish(bay, material) {
  const shape=new THREE.Shape(bay.polygon.map(([x,z])=>new THREE.Vector2(x,-z)));
  const geometry=new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI/2);
  geometry.translate(-bay.center[0],0,-bay.center[1]);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.userData.role='illustrative-room-floor-finish';
  return mesh;
}

export function createFloorGallery(rooms, labels, openRoom, building, level) {
  const root = new THREE.Group(), prototypes = new Map(), entries = [];
  root.name = 'floor-classroom-previews';
  root.userData={buildingId:building.id,floor:level,placement:'illustrative-within-building-floor'};
  const layout=floorRoomLayout(building,level,rooms.length);
  const fitPoints=layout.outline.flatMap(p=>[layout.slabTop,Math.min(layout.ceiling,
    building.roofPlane?planeAt(building.roofPlane,p):Infinity)].map(y=>new THREE.Vector3(p[0],y,p[1])));
  const finish=['#e4ddcd','#dcd9cc'].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
  const dividerMaterial=new THREE.MeshStandardMaterial({color:'#948d7c',roughness:.94});
  const floorY=layout.slabTop+.018;
  for (let i=0; i<rooms.length; i++) {
    const room = rooms[i], info = getClassroomPreviewInfo(room), bay=layout.bays[i];
    if (!info || !bay) continue;
    const key = (info.templateRoomId || room.id) + '/' + !!info.mirrored;
    if (!prototypes.has(key)) prototypes.set(key, makeFurnishings(room));
    const {model,size}=prototypes.get(key);
    const [sx,sz]=furnitureFit(bay,size);
    const sy=Math.min(Math.sqrt(sx*sz),(bay.ceiling-floorY-.09)/size.y);
    const cell = new THREE.Group(), furniture=new THREE.Group();
    cell.position.set(bay.center[0],floorY,bay.center[1]);
    cell.userData={roomId:room.id,placement:'illustrative',floor:level};
    cell.add(floorFinish(bay,finish[i%2]));
    furniture.name='preview-furnishings';
    furniture.rotation.y=-Math.atan2(bay.direction[1],bay.direction[0]);
    furniture.scale.set(sx,sy,sz);
    furniture.position.y=.006;
    furniture.add(model.clone());
    cell.add(furniture);
    if (bay.divider) {
      const [a,b]=bay.divider,dx=b[0]-a[0],dz=b[1]-a[1];
      const fraction=layout.circulation ? 1 : .79;
      const centerAt=layout.circulation ? .5 : .46;
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(dx,dz)*fraction,.42,.10),dividerMaterial);
      mesh.position.set(a[0]+dx*centerAt-bay.center[0],.21,a[1]+dz*centerAt-bay.center[1]);
      mesh.rotation.y=-Math.atan2(dz,dx);
      mesh.userData.role='illustrative-partition';
      cell.add(mesh);
    }
    root.add(cell);
    const label = document.createElement('button');
    label.type='button'; label.className='floor-preview-label';
    label.dataset.galleryRoom=room.id;
    label.textContent=room.floorEndLabel ? room.number+' · '+room.floorEndLabel : room.number;
    label.setAttribute('aria-label','进入'+label.textContent+'三维预览');
    label.onclick=()=>openRoom(room.id);
    labels.append(label);
    entries.push({label,roomId:room.id,
      anchor:cell.position.clone().add(new THREE.Vector3(0,.35,0)),
      outline:bay.polygon.map(([x,z])=>new THREE.Vector3(x,floorY+.3,z))});
  }
  let sectionLabels=entries,protectedAreas=[];
  if(layout.circulation){
    const circulation=buildRoomCirculation(layout.circulation,floorY,labels);
    root.add(circulation.group);
    sectionLabels=[...circulation.features,...entries];
    protectedAreas=circulation.protectedAreas;
  }
  root.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromPoints(fitPoints);
  return {
    root, bounds, fitPoints, entries, circulation:layout.circulation,
    positionLabels(camera, width, height) {
      positionFloorLabels(sectionLabels,camera,width,height,protectedAreas);
    },
    dispose() {
      const geometries = new Set(), materials = new Set([...finish,dividerMaterial]);
      root.traverse(obj => {
        if (!obj.isMesh) return;
        geometries.add(obj.geometry);
        for (const material of [].concat(obj.material)) materials.add(material);
      });
      geometries.forEach(g=>g.dispose());
      materials.forEach(m=>m.dispose());
      sectionLabels.forEach(({label})=>label.remove());
      root.removeFromParent();
    }
  };
}
