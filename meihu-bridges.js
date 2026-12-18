import * as THREE from './vendor/three.module.js';

// Official-image pixels, independently read from the satellite deck edges.
// The bridge top meets the approach paving. Elevations, rail spacing and
// thicknesses are display estimates; no hidden piers/arches are invented.
export const MEIHU_BRIDGES=[
 {id:'suihan',name:'岁寒桥',width:6.5,deckPixels:[[758.62,1538.71],[848.43,1543.05]],west:[[717.04,1537.09],[758.62,1538.71]],east:[[848.43,1543.05],[866.77,1538.67],[888.93,1541.94]]},
 {id:'dongli',name:'东篱桥',width:5,deckPixels:[[743.93,1653.48],[799.92,1656.74]],west:[[711.22,1651.85],[743.93,1653.48]],east:[[799.92,1656.74],[830.96,1658.91]]},
 {id:'lingbo',name:'凌波桥',width:4.5,deckPixels:[[732.92,1949.13],[788.36,1951.84]],west:[[691.89,1946.96],[732.92,1949.13]],east:[[788.36,1951.84],[817.71,1957.3]]},
 {id:'biyu',name:'碧玉桥',width:7,deckPixels:[[737.61,2067.17],[824.65,2070.96]],west:[[701.02,2065.0],[737.61,2067.17]],east:[[824.65,2070.96],[857.93,2070.95]]}
];
export const BRIDGE_EVIDENCE={checked:'2026-11-18',source:'assets/road-alignment/bridge-road-observations-2026-11-18.json',
 imagery:'assets/road-alignment/esri-teaching.jpg',names:'https://www.zzu.edu.cn/xydt.htm',
 form:'Satellite-visible straight decks, parallel edge rails and recurring posts; simplified rail profile, no unseen substructure',
 estimatedDimensions:true,deckTop:.575,deckBottom:.275,waterLevel:-.15,
 limits:'Widths, vertical dimensions and rail spacing estimated; individual plaque patterns, exact piers and underwater foundations unverified'};
const point=([u,v])=>new THREE.Vector3((u/1920-.5)*1000,0,(v/3859-.5)*2010);
export function buildMeihuBridges(){
 const root=new THREE.Group();root.name='Meihu_bridge_network';root.userData={...BRIDGE_EVIDENCE};
 const deckMaterial=new THREE.MeshStandardMaterial({color:'#c8c1ac',roughness:.92});
 const railMaterial=new THREE.MeshStandardMaterial({color:'#485452',roughness:.72});
 for(const b of MEIHU_BRIDGES){
  const a=point(b.deckPixels[0]),z=point(b.deckPixels[1]),length=a.distanceTo(z);
  const group=new THREE.Group();group.name='Bridge_'+b.id;group.position.copy(a.clone().add(z).multiplyScalar(.5));
  group.rotation.y=Math.atan2(z.x-a.x,z.z-a.z);group.userData={bridgeId:b.id,bridgeName:b.name,...BRIDGE_EVIDENCE};root.add(group);
  const add=(name,w,h,d,x,y,z,material,role)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.name=name;mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData={bridgeId:b.id,role,estimatedDimensions:true};group.add(mesh);return mesh;};
  const deck=add('Deck_'+b.id,b.width,.3,length,0,.425,0,deckMaterial,'deck');
  Object.assign(deck.userData,{kind:'road',transportMode:'footbridge',roadId:'bridge-'+b.id,roadName:b.name,source:BRIDGE_EVIDENCE.source,width:b.width});
  // Rails sit along the edges, leaving both end openings clear. Horizontal
  // bars stop at posts instead of making coincident solid intersections.
  const count=Math.max(3,Math.ceil(length/3.2)),step=length/count,post=.12;
  for(const side of [-1,1]){
   const x=side*(b.width/2-post/2);
   for(let i=0;i<=count;i++)add('Rail_post_'+b.id+'_'+side+'_'+i,post,1.05,post,x,1.1,-length/2+i*step,railMaterial,'rail-post');
   for(let i=0;i<count;i++)for(const y of [.98,1.59])add('Rail_bar_'+b.id+'_'+side+'_'+i+'_'+y,.09,.07,step-post,x,y,-length/2+(i+.5)*step,railMaterial,'rail-bar');
  }
 }
 root.updateMatrixWorld(true);return root;
}
