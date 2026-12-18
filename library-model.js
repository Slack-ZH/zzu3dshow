import * as THREE from './vendor/three.module.js';
import {triangulateCell} from './vertical-cell.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

export const LIBRARY_EVIDENCE={
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneIds:[31689398,31689399],
 referenceImage:'assets/vr720/library-east-front.jpg',
 westReference:'https://www.zzu.edu.cn/images/25/10/20251111170219_0252_150.jpg',
 map:'https://www.zzu.edu.cn/xydt.htm',checked:'2026-11-17',photographyDate:'unknown',
 westCloseSource:'https://xyh.univs.cn/a/xyh_xyh_zzdx/240929/1974131.shtml',
 westCloseImage:'assets/aerial-2026/library-univs-1.jpg',westClosePublished:'2024-09-29',
 orientation:'East entrance faces Qiming Square and east gate, visible together in the reverse panorama; west entrance independently follows official photo 150.',
 observed:['east wide stair and three recessed glazed entrance bays','two taller glazed towers with lower connecting glass wings','central facade with a narrow top notch','pale stone outer wings','west single broad portal with two tall upper windows','west curved glazed gallery and pale bands','west paired stairs around a central low entrance'],
 estimated:['all scene dimensions','stair riser count and landing depth','cladding and glazing grid counts','unseen roof and rear-wing massing retained as approximate map volumes'],
 planRegistration:{checked:'2026-11-17',evidence:'SATELLITE-ROAD-EVIDENCE.md',satellite:'assets/road-alignment/esri-teaching.jpg',
  observedMapEnvelope:[1280,1425,1755,1910],westStairFootPixels:[1245,1260],pixelUncertainty:10,
  adjustment:'centre eastward and horizontal scale fit; all facade/stair parts share the transform; height unchanged',estimated:true},
 modelIsSurveyed:false,interiorModelled:false
};
export const LIBRARY_PLAN={center:{x:.705,z:.475},planScale:{x:.85,z:.82},eastFace:42,westFace:-43,north:-48,south:48,stairBase:.65,stairTop:5.45,stairFoot:60.5,stairHead:44,stairHalfWidth:33.5};
const rect=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];

/** Exterior only. The VR east facade and official west facade are separately
 * described, while the unphotographed internal plan is deliberately absent. */
export function buildLibrary({mergeDetails=true}={}){
 const group=new THREE.Group();group.name='Library_VR_exterior';
 const p=LIBRARY_PLAN;group.position.set((p.center.x-.5)*1000,0,(p.center.z-.5)*2010);
 group.scale.set(p.planScale.x,1,p.planScale.z);
 group.userData={...LIBRARY_EVIDENCE,district:0,landmarkId:'library'};
 const materials=new Map();
 const mat=color=>{if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color,roughness:color==='#718c91'?.38:.87}));return materials.get(color)};
 const stone='#cbb494',coping='#e2d4bc',joint='#b4a48c',glass='#718c91',frame='#4b6265';
 const box=(name,x0,x1,y0,y1,z0,z1,color,kind='exterior')=>{
  if(x1<=x0||y1<=y0||z1<=z0)throw Error(`Invalid library box ${name}`);
  const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mat(color));m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.name=name;
  m.castShadow=true;m.receiveShadow=true;m.userData={district:0,kind,estimated:true,bounds:[x0,x1,y0,y1,z0,z1]};group.add(m);return m;
 };
 const cell=(name,polygon,bottom,top,color,kind)=>{
  const m=new THREE.Mesh(triangulateCell(polygon,Array.isArray(bottom)?bottom:[0,0,bottom],Array.isArray(top)?top:[0,0,top]),mat(color));m.name=name;m.castShadow=true;m.receiveShadow=true;m.userData={district:0,kind,estimated:true};group.add(m);return m;
 };
 // Front-facing planar glazing is built from pane rectangles with separate
 // frame intervals. The grid count expresses proportions, not interior floors.
 const glazeX=(name,x,z0,z1,y0,y1,cols,rows)=>{
  const dz=(z1-z0)/cols,dy=(y1-y0)/rows,t=.12;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)box(`${name}_pane_${i}_${j}`,x-.10,x-.02,y0+j*dy+t/2,y0+(j+1)*dy-t/2,z0+i*dz+t/2,z0+(i+1)*dz-t/2,glass,'glazing');
  for(let i=0;i<=cols;i++)box(`${name}_vertical_${i}`,x-.12,x,y0,y1,Math.max(z0,z0+i*dz-t/2),Math.min(z1,z0+i*dz+t/2),frame,'glazing-frame');
  for(let i=0;i<cols;i++)for(let j=0;j<=rows;j++)box(`${name}_horizontal_${i}_${j}`,x-.12,x,Math.max(y0,y0+j*dy-t/2),Math.min(y1,y0+j*dy+t/2),z0+i*dz+t/2,z0+(i+1)*dz-t/2,frame,'glazing-frame');
 };
 const glazeZ=(name,z,x0,x1,y0,y1,cols,rows)=>{
  const dx=(x1-x0)/cols,dy=(y1-y0)/rows,t=.12;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)box(`${name}_pane_${i}_${j}`,x0+i*dx+t/2,x0+(i+1)*dx-t/2,y0+j*dy+t/2,y0+(j+1)*dy-t/2,z,z+.08,glass,'glazing');
  for(let i=0;i<=cols;i++)box(`${name}_vertical_${i}`,Math.max(x0,x0+i*dx-t/2),Math.min(x1,x0+i*dx+t/2),y0,y1,z-.02,z+.10,frame,'glazing-frame');
  for(let i=0;i<cols;i++)for(let j=0;j<=rows;j++)box(`${name}_horizontal_${i}_${j}`,x0+i*dx+t/2,x0+(i+1)*dx-t/2,Math.max(y0,y0+j*dy-t/2),Math.min(y1,y0+j*dy+t/2),z-.02,z+.10,frame,'glazing-frame');
 };
 // The two long reading wings keep the previously map-traced outer envelope.
 // Their unphotographed interiors and exact roof equipment are not inferred.
 for(const side of [-1,1]){
  const a=side<0?-48:33,b=side<0?-33:48;
  box(`Library_${side<0?'north':'south'}_wing`, -43,40,.65,30.2,a,b,stone,'map-massing');
  box(`Library_${side}_wing_roof`,-43,40,30.2,30.55,a,b,coping,'roof');
  // Shallow cladding joints sit outside the body, rather than cutting false windows.
  for(let y=5.6;y<30;y+=1.3)box(`East_outer_${side}_joint_${y}`,40,40.025,y,y+.045,a,b,joint,'cladding');
  for(let z=a+.9;z<b;z+=2.2)box(`East_outer_${side}_joint_v_${z}`,40.025,40.05,5.6,30.2,z,z+.035,joint,'cladding');
 }
 // Public aerial video at 00:26 and 00:28-00:31 shows a broad roof near the
 // perimeter roof height, not the former deep twelve-unit central depression.
 box('Library_central_volume',-29,27,.65,27.4,-25,25,'#a6aaa0','aerial-massing');
 box('Library_central_roof',-29,27,27.4,27.7,-25,25,'#7e8d88','roof');

 // East curtain walls: both towers are observed, not mirrored from the west.
 for(const side of [-1,1]){
  const z0=side<0?-33:27,z1=side<0?-27:33;
  glazeX(`East_tower_${side}`,40,z0,z1,.65,32.0,3,14);
  glazeZ(`East_tower_${side}_inner`,side<0?z1-.10:z0+.02,27,39.88,.65,32.0,5,14);
  box(`East_tower_${side}_cap`,27,40,32,32.18,z0,z1,frame,'roof');
  const a=side<0?-27:16,b=side<0?-16:27;
  glazeX(`East_glass_wing_${side}`,33.5,a,b,p.stairTop,21.3,5,7);
  box(`East_glass_wing_${side}_roof`,27,33.5,21.3,21.55,a,b,coping,'roof');
 }
 // A real three-bay recess, not dark rectangles drawn onto a solid facade.
 box('East_portal_base',33.5,42,.65,p.stairTop,-16,16,stone,'entrance-base');
 const piers=[[-16,-14.6],[-5.7,-4.3],[4.3,5.7],[14.6,16]];
 for(let i=0;i<piers.length;i++)box(`East_portal_pier_${i}`,33.5,42,p.stairTop,14,piers[i][0],piers[i][1],stone,'entrance-pier');
 const bays=[[-14.6,-5.7],[-4.3,4.3],[5.7,14.6]];
 for(let i=0;i<bays.length;i++){
  glazeX(`East_entrance_${i}`,33.5,bays[i][0],bays[i][1],p.stairTop,14,3,4);
  box(`East_portal_soffit_${i}`,33.5,42,14,14.35,bays[i][0],bays[i][1],coping,'entrance-lintel');
 }
 box('East_central_header',33.5,42,14.35,26.9,-16,16,stone,'entrance-header');
 for(const [a,b] of [[-16,-.35],[.35,16]])box(`East_notched_header_${a}`,33.5,42,26.9,29,a,b,stone,'entrance-header');
 // The central upper notch is preserved as a visible gap.
 for(let y=15.1;y<29;y+=1.2)for(const [a,b] of y>=26.9?[[-16,-.35],[.35,16]]:[[-16,16]])box(`East_header_joint_${y}_${a}`,42,42.025,y,y+.045,a,b,joint,'cladding');
 for(let z=-15;z<16;z+=2)box(`East_header_joint_v_${z}`,42.025,42.05,14.35,26.9,z,z+.035,joint,'cladding');
 // Two small repeated square accents visible alongside the title block.
 for(const side of [-1,1])for(const y of [17.1,18.4,19.7,23.2,24.5,25.8])box(`East_header_square_${side}_${y}`,42.05,42.10,y,y+.48,side*14-.24,side*14+.24,'#dce1d4','facade-accent');

 box('East_top_landing',42,44,.65,p.stairTop,-33.5,33.5,'#c0b9a8','landing');
 for(const [a,b] of [[-27,-16],[16,27]])box(`East_wing_landing_${a}`,33.5,42,.65,p.stairTop,a,b,'#c0b9a8','landing');
 for(const [a,b] of [[-33.5,-27],[27,33.5]])box(`East_tower_landing_${a}`,40,42,.65,p.stairTop,a,b,'#c0b9a8','landing');
 // Two stair runs with a shallow landing; exact riser counts remain estimates.
 const runs=[{x0:44,x1:51.7,high:p.stairTop,low:3.05},{x0:52.8,x1:60.5,high:3.05,low:p.stairBase}];
 for(let r=0;r<runs.length;r++){
  const q=runs[r];
  for(let i=0;i<16;i++){
   const x0=q.x0+(q.x1-q.x0)*i/16,x1=q.x0+(q.x1-q.x0)*(i+1)/16,top=q.high-(q.high-q.low)*i/16;
   box(`East_stair_${r}_${i}`,x0,x1,p.stairBase,top,-33.5,33.5,i%2?'#b9b5aa':'#c2bdb1','stair-tread');
  }
 }
 box('East_mid_landing',51.7,52.8,p.stairBase,3.05,-33.5,33.5,'#c0b9a8','landing');
 for(const side of [-1,1]){
  const za=side<0?-34.1:33.5,zb=side<0?-33.5:34.1;
  for(let i=0;i<runs.length;i++){
   const q=runs[i],slope=(q.low-q.high)/(q.x1-q.x0),c=q.high-slope*q.x0;
   cell(`East_stair_parapet_${side}_${i}`,rect(q.x0,q.x1,za,zb),[0,0,p.stairBase],[slope,0,c+.85],stone,'stair-parapet');
   cell(`East_stair_coping_${side}_${i}`,rect(q.x0,q.x1,za,zb),[slope,0,c+.85],[slope,0,c+.98],coping,'stair-coping');
  }
  box(`East_mid_rail_${side}`,51.7,52.8,p.stairBase,3.90,za,zb,stone,'stair-parapet');
  box(`East_mid_coping_${side}`,51.7,52.8,3.90,4.03,za,zb,coping,'stair-coping');
 }

 // West: the official photograph shows a SINGLE broad rectangular portal
 // between glazed towers, with a recessed gallery instead of three east bays.
 for(const side of [-1,1]){
  const a=side<0?-33:27,b=side<0?-27:33;
  glazeX(`West_tower_${side}`,-42.9,a,b,.65,31,3,12);
  box(`West_tower_${side}_cap`,-43,-29,31,31.2,a,b,frame,'roof');
  box(`West_end_wall_${side}`,-43,-29,.65,29.5,side<0?-27:19,side<0?-19:27,stone,'west-outer-wall');
 }
 for(const [a,b] of [[-19,-15],[15,19]]){
  const mid=(a+b)/2,lo=mid-1.15,hi=mid+1.15;
  box(`West_portal_pier_${a}`,-43,-29,.65,23.1,a,b,stone,'west-pier');
  box(`West_window_cap_${a}`,-43,-29,27.5,29,a,b,stone,'west-pier');
  box(`West_window_side_a_${a}`,-43,-29,23.1,27.5,a,lo,stone,'west-pier');
  box(`West_window_side_b_${a}`,-43,-29,23.1,27.5,hi,b,stone,'west-pier');
  glazeX(`West_upper_window_${a}`,-42.9,lo,hi,23.1,27.5,2,5);
 }
 box('West_single_portal_header',-43,-29,22.5,29,-15,15,stone,'west-header');
 // 2024 close photograph reveals a bow-front gallery behind the single portal.
 // Chord panels follow the observed curve; radii/grid counts remain estimates.
 const curve=z=>-29.24-6*(1-(z/15)**2),segments=18;
 const strip=(z0,z1,depth=0.10,offset=0)=>[[curve(z0)+offset,z0],[curve(z1)+offset,z1],[curve(z1)+offset+depth,z1],[curve(z0)+offset+depth,z0]];
 const bands=[8.5,15.3],levels=[5.1,8.5,10,15.3,17,22.5];
 for(let i=0;i<segments;i++){
  const a=-15+30*i/segments,b=-15+30*(i+1)/segments;
  for(let j=0;j<levels.length-1;j++){
   if(bands.includes(levels[j]))continue;
   cell(`West_curved_pane_${i}_${j}`,strip(a+.05,b-.05),levels[j],levels[j+1],glass,'glazing');
  }
  cell(`West_curve_mullion_${i}`,strip(a,a+.05,.14,-.02),5.1,22.5,frame,'glazing-frame');
  if(i===segments-1)cell('West_curve_last_mullion',strip(b-.05,b,.14,-.02),5.1,22.5,frame,'glazing-frame');
  for(const y of bands)cell(`West_curved_band_${i}_${y}`,strip(a,b,.20,-.05),y,y+(y===8.5?1.5:1.7),coping,'west-gallery-band');
 }
 // The lower entrance is independently visible beneath the central landing.
 // Two side flights rise to the upper entrance; the centre is a real recess.
 box('West_landing_slab',-48,-35.4,4.65,5.1,-15,15,coping,'west-landing');
 for(const [a,b] of [[-15,-4.8],[4.8,15]])box(`West_landing_support_${a}`,-48,-43,.65,4.65,a,b,stone,'west-landing');
 // Close photograph puts the low doorway near the foot of the side stairs,
 // rather than at the far end of an invented open trench.
 box('West_low_entry_roof',-57.4,-48,3.7,4.05,-4.8,4.8,coping,'west-entrance');
 box('West_low_entry_back',-56.6,-48,.65,3.7,-4.8,4.8,stone,'west-entrance');
 glazeX('West_low_entrance',-57.05,-4.8,4.8,.65,3.3,4,3);
 box('West_low_portal_header',-57.4,-57.1,3.3,3.7,-4.8,4.8,coping,'west-entrance');
 box('West_central_balustrade',-48,-47.6,5.1,6.5,-4.8,4.8,stone,'west-balustrade');
 for(const side of [-1,1]){
  const a=side<0?-15:5.4,b=side<0?-5.4:15;
  for(let i=0;i<24;i++){
   const x0=-61+13*i/24,x1=-61+13*(i+1)/24,top=.65+(5.1-.65)*(i+1)/24;
   box(`West_stair_${side}_${i}`,x0,x1,.65,top,a,b,i%2?'#b9b5aa':'#c2bdb1','west-stair');
  }
  const z0=side<0?-5.4:4.8,z1=side<0?-4.8:5.4;
  const slope=4.45/13,c=.65+61*slope;
  cell(`West_inner_stair_wall_${side}`,rect(-61,-48,z0,z1),.65,[slope,0,c+.9],stone,'west-stair-parapet');
  cell(`West_inner_stair_coping_${side}`,rect(-61,-48,z0,z1),[slope,0,c+.9],[slope,0,c+1.02],coping,'west-stair-coping');
 }
 // Repeated grid strips are merged by material to avoid hundreds of added
 // draw calls. Major geometry retains individual names for evidence and tests.
 if(mergeDetails){
  const buckets=new Map();
  for(const m of [...group.children])if(['glazing','glazing-frame','cladding','facade-accent','west-gallery-band','west-stair','stair-tread'].includes(m.userData.kind)){
   m.updateMatrix();const key=m.userData.kind+'-'+m.material.color.getHexString()+'-'+m.geometry.type;
   if(!buckets.has(key))buckets.set(key,{material:m.material,kind:m.userData.kind,geometries:[]});
   buckets.get(key).geometries.push(m.geometry.clone().applyMatrix4(m.matrix));
   group.remove(m);m.geometry.dispose();
  }
  for(const [key,b] of buckets){const geometry=mergeGeometries(b.geometries,false);b.geometries.forEach(g=>g.dispose());const m=new THREE.Mesh(geometry,b.material);m.name='Library_'+key;m.castShadow=true;m.receiveShadow=true;m.userData={district:0,kind:b.kind,estimated:true};group.add(m);}
 }
 group.updateMatrixWorld(true);return group;
}
