import * as THREE from '../vendor/three.module.js';
import {GROUND,SLAB} from '../teaching-geometry.js';

function teachingFootprints(plan,selectedId) {
  const group=new THREE.Group();
  group.name='teaching-floor-site-context';
  const fill=new THREE.MeshBasicMaterial({color:'#ced2c3',toneMapped:false});
  const edge=new THREE.LineBasicMaterial({color:'#adb5a6',toneMapped:false});
  for(const item of [...plan.buildings,...plan.connectors]){
    if(item.id===selectedId)continue;
    const points=item.footprint;
    const surface=new THREE.ShapeGeometry(new THREE.Shape(points.map(([x,z])=>new THREE.Vector2(x,-z))));
    surface.rotateX(-Math.PI/2);
    const outline=new THREE.BufferGeometry().setFromPoints(points.map(([x,z])=>new THREE.Vector3(x,.02,z)));
    group.add(new THREE.Mesh(surface,fill),new THREE.LineLoop(outline,edge));
  }
  group.position.y=GROUND-.1;
  return group;
}

// The floor selector already hides the roof and upper storeys. Keep that real
// shell, cutting its current exterior walls at sill height to expose the desks.
export function prepareFloorSection(campus, building, floorNumber, openings=[]) {
  const district=campus.groups[1];
  const owner=district.children.find(group=>group.userData.buildingId===building.id);
  const level=owner.children.find(layer=>layer.userData.floor===floorNumber);
  const wallTop=GROUND+(floorNumber-1)*building.floorHeight+SLAB+.91;
  // Only the cutaway shows the provisional entrance position. Use the same
  // facade builder as the campus to leave real jambs and a clear floor slab.
  const savedWalls=[],sectionWalls=[];
  if(openings.length){
    sectionWalls.push(...campus.buildSectionWalls(building,floorNumber,openings,wallTop));
    savedWalls.push(...level.children.filter(mesh=>mesh.isMesh && mesh.name!=='floor'));
    level.remove(...savedWalls);
    level.add(...sectionWalls);
  }
  const site=teachingFootprints(campus.teachingPlan,building.id);
  const hidden=new Map();
  for(const group of [...campus.root.children, ...district.children]){
    if(group===district || group===campus.terrain || group===owner)continue;
    hidden.set(group,group.visible);
  }
  const cut=new THREE.Plane(new THREE.Vector3(0,-1,0),wallTop);
  const originals=new Map(),cutMaterials=new Map();
  const cutMaterial=original=>{
    if(!cutMaterials.has(original)){
      const material=original.clone();
      material.clippingPlanes=[cut];
      cutMaterials.set(original,material);
    }
    return cutMaterials.get(original);
  };
  level.traverse(mesh=>{
    if(!mesh.isMesh || sectionWalls.length)return;
    originals.set(mesh,mesh.material);
    mesh.material=Array.isArray(mesh.material)?mesh.material.map(cutMaterial):cutMaterial(mesh.material);
  });
  district.add(site);
  return {
    level,
    show(){for(const group of hidden.keys())group.visible=false;},
    restore(){
      site.removeFromParent();
      const materials=new Set();
      for(const part of site.children){part.geometry.dispose();materials.add(part.material);}
      for(const material of materials)material.dispose();
      for(const [group,visible] of hidden)group.visible=visible;
      for(const [mesh,material] of originals)mesh.material=material;
      for(const material of cutMaterials.values())material.dispose();
      for(const mesh of sectionWalls){mesh.removeFromParent();mesh.geometry.dispose();}
      if(savedWalls.length)level.add(...savedWalls);
    }
  };
}
