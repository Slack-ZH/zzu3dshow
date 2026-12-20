import * as THREE from './vendor/three.module.js';
import {roadSections} from './road-model.js';
import {inFootprint,randomSource} from './landscape-mesh.js';
import {woodland,nearRoad} from './woodland.js';
import {plan} from './park-geometry.js';
import {crownShape,leafMaterial,treeFrame} from './tree-geometry.js';
export {buildHoushan,HOUSHAN_EVIDENCE} from './houshan.js';

export function buildGlobalVegetation(terrain,roadPaths){
  const roadPolys=roadPaths.flatMap(path=>roadSections(path).map(s=>s.polygon)),positions=[];
  // Retain the separate boundary avenue. The former three radial scatter
  // plots have independent stand outlines below, in campus-map.jpg pixels.
  for(let i=0;i<75;i++){
    const z=.075+i*.0102;
    if(Math.abs(z-.475)>.024)positions.push([362,(z-.5)*2010]);
    if(z*3859<2060)positions.push([(.15-(z-.1)*.055-.5)*1000,(z-.5)*2010]);
  }
  const safe=[];
  // Preserve the legacy avenue seed after removing the four 90-point plots.
  const seedOffset=360;
  for(const [i,[x,z]] of positions.entries()){
    if(x===362&&z< -267)continue;
    const r=2.25+((i+seedOffset)%7)*.18;
    for(let k=0;k<36;k++){
      const a=(i+seedOffset)*2.399963+k*2.4,d=k?4+k*.51:0,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
      if(px< -352&&Math.abs(pz+636)<15||roadPolys.some(p=>inFootprint(px,pz,p,r*1.17)))continue;
      safe.push([px,pz,r]);break;
    }
  }
  const roadside=safe.length,stands=[];
  function grove(name,seed,polygons,spacing){
    const rnd=randomSource(seed),members=[];
    for(const [pixels,density=1] of polygons){
      const p=plan(pixels),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
      const left=Math.min(...xs),right=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs);
      const trials=Math.ceil(6*density*density*(right-left)*(south-north)/(spacing**2));
      for(let j=0;j<trials;j++){
        const x=left+(right-left)*rnd(),z=north+(south-north)*rnd();
        if(!inFootprint(x,z,p))continue;
        const r=2.44+rnd()*1.84+.58*density;
        if(density<.8&&Math.sin(x*.156-z*.062)+Math.cos(z*.176+x*.024)>density*1.9)continue;
        if(nearRoad(x,z,r*1.16+.28)||members.some(t=>(t.x-x)**2+(t.z-z)**2<(spacing*.65+(t.r+r)*.18)**2))continue;
        const h=3.2+r*.81+1.04*Math.sin(.16*x+.075*z)+rnd()*1.6;
        members.push({x,z,r,density:density**2,top:h+r*.85});
        safe.push([x,z,r,h]);
      }
    }
    stands.push({name,members,seed});
  }
  // The central belt between Taoli and Boyue is dense. The paths visible
  // in esri-teaching.jpg divide lower, less continuous patches either side.
  grove('Cherry_grove',11937,[
    [[[732,2281],[948,2285],[1073,2348],[842,2336],[756,2341]],.64],
    [[[745,2341],[992,2344],[1116,2368],[1103,2404],[799,2387],[740,2381]]],
    [[[752,2386],[820,2394],[785,2442],[755,2436]],.7],
    [[[829,2399],[896,2400],[855,2445],[798,2440]],.69],
    [[[902,2404],[955,2401],[990,2440],[877,2444]],.61],
    [[[976,2411],[1102,2405],[1091,2448],[1012,2448]],.75]
  ],5.64);
  // The engineering aerial and winter overview show an open eastern field.
  // Keep the wooded north and east margins and the smaller western copses.
  grove('South_meadow',2607,[
    [[[1089,2981],[1152,2984],[1140,3035],[1110,3085],[1092,3132]],.65],
    [[[1151,3002],[1185,2984],[1207,3077],[1172,3058]],.63],
    [[[1120,3098],[1154,3128],[1167,3219],[1139,3211]],.58],
    [[[1072,3116],[1104,3144],[1107,3243],[1071,3251]],.7],
    [[[1240,2984],[1388,2987],[1512,3018],[1422,3054],[1309,3061],[1248,3137]],.87],
    [[[1516,2995],[1611,2990],[1610,3046],[1517,3031]],.6],
    [[[1648,2991],[1673,2994],[1662,3248],[1633,3270]]],
    [[[1066,3256],[1223,3258],[1223,3281],[1065,3282]],.8],
    [[[1240,3264],[1621,3262],[1616,3288],[1241,3284]],.82]
  ],6.1);
  // The north parcel differs between the official green overlay, the
  // Songyuan panorama and the newer broad satellite. Only model its margins.
  grove('North_verge',8014,[
    [[[299,243],[330,244],[332,379],[301,378]],.86],
    [[[919,250],[964,250],[955,373],[912,377]],.9],
    [[[342,368],[646,370],[644,385],[341,383]],.72],
    [[[669,370],[902,372],[898,389],[669,386]],.82]
  ],5.53);
  const crowns=new THREE.InstancedMesh(crownShape(2,2),leafMaterial(),safe.length);
  const trunks=new THREE.InstancedMesh(treeFrame(),new THREE.MeshStandardMaterial({color:'#806d57',vertexColors:true}),safe.length);
  crowns.name='Illustrative_vegetation_not_individual_tree_inventory';trunks.name='Illustrative_tree_trunks';
  const d=new THREE.Object3D(),palette=['#638548','#496f40','#6d8b49','#718c47','#567d40','#5d824b'];
  safe.forEach(([x,z,r,height],i)=>{
    const h=height?height-1.29:3.5+(i%5)*.28;
    d.position.set(x,h+1.29,z);d.rotation.y=i*2.399963;d.scale.set(r,(i<roadside?1+(i%4)*.09:.83+(i%4)*.07)*r,r*.92);d.updateMatrix();
    crowns.setMatrixAt(i,d.matrix);crowns.setColorAt(i,new THREE.Color(palette[i%palette.length]));
    d.position.set(x,h/2+.15,z);d.scale.set(r,h+2.28,r);d.updateMatrix();trunks.setMatrixAt(i,d.matrix);
  });
  crowns.castShadow=trunks.castShadow=true;crowns.receiveShadow=trunks.receiveShadow=true;
  crowns.userData={kind:'vegetation',estimated:true,inventoryCount:safe.length};
  trunks.userData={kind:'vegetation-trunk',estimated:true,inventoryCount:safe.length};
  terrain.add(trunks,crowns);
  for(const {name,members,seed} of stands){
    woodland(terrain,name,members,{seed,ground:()=>.12});
  }
  return safe.length;
}
