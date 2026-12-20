import * as THREE from './vendor/three.module.js';
import {roadSections} from './road-model.js';
import {inFootprint} from './landscape-mesh.js';
import {crownShape} from './houshan.js';
export {buildHoushan,HOUSHAN_EVIDENCE} from './houshan.js';

export function buildGlobalVegetation(terrain,roadPaths){
  const roadPolys=roadPaths.flatMap(path=>roadSections(path).map(s=>s.polygon)),positions=[];
  // Houshan and Xingtan have their own terrain-based forest. Do not place
  // the two old flat-ground groves under the hill or in the ponds.
  const zones=[[.73,.26,.1,.05],[.46,.617,.05,.025],[.72,.812,.12,.035],[.32,.085,.13,.025]];
  for(const [x,z,rx,rz] of zones)for(let i=0;i<90;i++){
    const t=i*2.399963,a=Math.sqrt((i+.5)/90);
    positions.push([(x+Math.cos(t)*rx*a-.5)*1000,(z+Math.sin(t)*rz*a-.5)*2010]);
  }
  for(let i=0;i<75;i++){
    const z=.075+i*.0102;
    if(Math.abs(z-.475)>.024)positions.push([362,(z-.5)*2010]);
    if(z*3859<2060)positions.push([(.15-(z-.1)*.055-.5)*1000,(z-.5)*2010]);
  }
  const safe=[];
  for(const [i,[x,z]] of positions.entries()){
    // Replace the old radial planting and east-edge dots only in the re-traced parcels.
    if(i<90||(x===362&&z< -267))continue;
    const r=2.25+(i%7)*.18;
    for(let k=0;k<36;k++){
      const a=i*2.399963+k*2.4,d=k?4+k*.51:0,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
      if(px< -352&&Math.abs(pz+636)<15||roadPolys.some(p=>inFootprint(px,pz,p,r*1.17)))continue;
      safe.push([px,pz,r]);break;
    }
  }
  const crowns=new THREE.InstancedMesh(crownShape(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}),safe.length);
  const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.18,.27,1,7),new THREE.MeshStandardMaterial({color:'#685744'}),safe.length);
  crowns.name='Illustrative_vegetation_not_individual_tree_inventory';trunks.name='Illustrative_tree_trunks';
  const d=new THREE.Object3D(),palette=['#638548','#496f40','#6d8b49','#718c47','#567d40','#5d824b'];
  safe.forEach(([x,z,r],i)=>{
    const h=3.5+(i%5)*.28;
    d.position.set(x,h+1.29,z);d.rotation.y=i*2.399963;d.scale.set(r,(1+(i%4)*.09)*r,r*.92);d.updateMatrix();
    crowns.setMatrixAt(i,d.matrix);crowns.setColorAt(i,new THREE.Color(palette[i%palette.length]));
    d.position.set(x,h/2-.42,z);d.scale.set(1,h+1.22,1);d.updateMatrix();trunks.setMatrixAt(i,d.matrix);
  });
  crowns.castShadow=trunks.castShadow=true;crowns.receiveShadow=trunks.receiveShadow=true;
  crowns.userData={kind:'vegetation',estimated:true,inventoryCount:safe.length};
  trunks.userData={kind:'vegetation-trunk',estimated:true,inventoryCount:safe.length};
  terrain.add(trunks,crowns);return safe.length;
}
