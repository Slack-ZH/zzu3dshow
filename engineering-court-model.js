import * as THREE from './vendor/three.module.js';

// The ring is independently visible in two named public panoramas. Names of
// neighbouring faculties are not inferred from the publisher's scene labels.
export const ENGINEERING_COURT_PLAN=Object.freeze({
 mapWidth:1920,mapHeight:3859,centerPixel:[1316,2828],
 center:{x:1316/1920,z:2828/3859},
 pavingRadius:20.8,poolRadius:14.2,poolOuterRadius:14.85,
 columnRadius:11.4,columnWidth:.88,columnCount:12,
 beamInnerRadius:10.76,beamOuterRadius:12.04,
 poolFloorY:.21,waterY:.48,beamBase:8.9,beamHeight:1.02,
 removeGenericFootprint:{district:6,x:.69,z:.736,w:.046,d:.01,h:26}
});
export const ENGINEERING_COURT_EVIDENCE=Object.freeze({
 source:'https://www.720yun.com/vr/4b0j5gymuw7',
 scenes:[31689396,31689407],
 referenceImages:['assets/vr720/engineering-court.jpg','assets/vr720/engineering-court-counterview.jpg'],
 map:'https://www.zzu.edu.cn/xydt.htm',mapImage:'assets/campus-map.jpg',
 mapRegistration:'Circle centre manually read at pixel 1316,2828 in 1920x3859 image; image position is approximate.',
 checkedDate:'2026-11-16',photographyDate:null,modelIsSurveyed:false,
 observed:['red circular beam on square columns','circular shallow pool and pale coping','concentric surrounding paving'],
 estimated:['all dimensions and heights','12 columns are adjustable visual sampling, not an established total','pool internal divider profile','paving widths'],
 excluded:['unseen interiors','neighbouring complete building footprints','unverified equipment and fountain nozzles','unconfirmed permanent ramps or stairs']
});

export function buildEngineeringCourt(){
 const p=ENGINEERING_COURT_PLAN,g=new THREE.Group();
 g.name='Engineering_red_ring_court_VR';
 g.position.set((p.center.x-.5)*1000,0,(p.center.z-.5)*2010);
 g.userData={...ENGINEERING_COURT_EVIDENCE,district:6,landmarkId:'engineering-court'};
 const mats=new Map();
 const material=color=>{if(!mats.has(color))mats.set(color,new THREE.MeshStandardMaterial({color,roughness:.85}));return mats.get(color)};
 const add=(name,geo,color,role)=>{const m=new THREE.Mesh(geo,material(color));m.name=name;m.userData={district:6,role,estimated:true};m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const disk=(name,r,base,height,color,role)=>{const m=add(name,new THREE.CylinderGeometry(r,r,height,96),color,role);m.position.y=base+height/2;return m};
 const annulus=(name,inner,outer,base,height,color,role)=>{
  const n=96,positions=[],indices=[];
  for(let i=0;i<n;i++){const a=i*Math.PI*2/n,c=Math.cos(a),s=Math.sin(a);for(const [r,y] of [[inner,base],[outer,base],[inner,base+height],[outer,base+height]])positions.push(r*c,y,r*s)}
  const quad=(a,b,c,d)=>indices.push(a,b,c,a,c,d);
  for(let i=0;i<n;i++){const j=(i+1)%n,a=i*4,b=j*4;quad(a+2,b+2,b+3,a+3);quad(a,a+1,b+1,b);quad(a,b,b+2,a+2);quad(a+1,a+3,b+3,b+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setIndex(indices);
  const faces=geo.toNonIndexed();geo.dispose();faces.computeVertexNormals();return add(name,faces,color,role);
 };
 disk('Court_ground',p.pavingRadius,.02,.10,'#c8c4b8','paving-base');
 // Non-overlapping bands, rather than overlays with coplanar surfaces.
 annulus('Court_inner_paving',p.poolOuterRadius,17.6,.12,.12,'#bfc2b9','paving');
 annulus('Court_gravel_band',17.6,18.15,.12,.12,'#b8a685','paving');
 annulus('Court_outer_paving',18.15,p.pavingRadius,.12,.12,'#c8c7bc','paving');
 disk('Pool_floor',p.poolRadius,.12,p.poolFloorY-.12,'#6b7562','pool-floor');
 annulus('Pool_outer_wall',p.poolRadius,p.poolOuterRadius,.12,.49,'#9d9d91','pool-wall');
 annulus('Pool_pale_coping',p.poolRadius-.06,p.poolOuterRadius+.06,.61,.12,'#dad7c8','pool-coping');
 // A low circular divider is observable, but its section is a visual estimate.
 annulus('Pool_inner_divider',7.40,7.65,p.poolFloorY,.30,'#b5b7a8','pool-divider');
 annulus('Pool_inner_coping',7.37,7.68,.51,.08,'#d5d2c1','pool-divider-coping');
 const circlePath=(path,r,clockwise=false)=>{for(let i=0;i<96;i++){const a=(clockwise?-1:1)*i*Math.PI*2/96,x=r*Math.cos(a),y=r*Math.sin(a);i?path.lineTo(x,y):path.moveTo(x,y)}path.closePath();return path};
 const water=circlePath(new THREE.Shape(),p.poolRadius);
 const dividerHole=circlePath(new THREE.Path(),7.68,true);water.holes.push(dividerHole);
 for(let i=0;i<p.columnCount;i++){
  const theta=i*Math.PI*2/p.columnCount,c=Math.cos(theta),s=Math.sin(theta),cx=p.columnRadius*c,cz=p.columnRadius*s,w=p.columnWidth/2;
  const column=add(`Red_column_${i+1}`,new THREE.BoxGeometry(p.columnWidth,p.beamBase-p.poolFloorY,p.columnWidth),'#a94450','red-column');
  column.position.set(cx,(p.poolFloorY+p.beamBase)/2,cz);column.rotation.y=-theta;
  column.userData.countEvidence='visual-sampling-unverified';
  // The water has a real cutout at every column, so it does not cut through it.
  const hole=new THREE.Path();
  const corners=[[-w,-w],[-w,w],[w,w],[w,-w]].map(([x,z])=>[cx+c*x-s*z,-(cz+s*x+c*z)]);
  corners.forEach(([x,z],k)=>k?hole.lineTo(x,z):hole.moveTo(x,z));hole.closePath();water.holes.push(hole);
 }
 const surface=add('Pool_water_annulus',new THREE.ShapeGeometry(water,96),'#758e7b','water');surface.rotation.x=-Math.PI/2;surface.position.y=p.waterY;
 // Central water is separate from the low divider, with no overlapping faces.
 const innerSurface=add('Pool_water_center',new THREE.CircleGeometry(7.37,96),'#758e7b','water');innerSurface.rotation.x=-Math.PI/2;innerSurface.position.y=p.waterY;
 annulus('Red_ring_beam',p.beamInnerRadius,p.beamOuterRadius,p.beamBase,p.beamHeight,'#ad4650','ring-beam');
 annulus('Red_ring_top_trim',p.beamInnerRadius-.07,p.beamOuterRadius+.07,p.beamBase+p.beamHeight,.10,'#863b48','ring-trim');
 g.updateMatrixWorld(true);return g;
}
