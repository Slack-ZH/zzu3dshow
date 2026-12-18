import * as THREE from './vendor/three.module.js';
import {triangulateCell} from './vertical-cell.js';

// North was confirmed by the user; the door's horizontal registration and all
// lengths remain approximate. This is an exterior attachment, not a new floor plan.
export const ARTS_ENTRY_PLAN=Object.freeze({
 mapWidth:1920,mapHeight:3859,
 hostGeneric:{district:4,x:.712,z:.383,w:.055,d:.009,h:25},
 northFacadeZ:.3785,attachmentGap:.20,
 mapAnchorPixel:[.712*1920,.3785*3859],
 entryHalfWidth:4.6,portalOuterHalfWidth:6.1,portalTop:11.5,
 baseY:.2,landingY:1.35,landingFrontZ:-1.3,landingBackZ:-.04,
 stairHalfWidth:5.4,stairFrontZ:-4.3,stairCount:7,
 ramp:{x0:5.7,x1:8.5,z0:-11.5,z1:-1.3},
 outerBounds:{x0:-10.5,x1:10.5,z0:-12.2,z1:0}
});
export const ARTS_ENTRY_EVIDENCE=Object.freeze({
 source:'https://www.720yun.com/vr/4b0j5gymuw7',sceneId:31689401,
 referenceImages:['assets/vr720/arts-entry.jpg','assets/vr720/arts-entry-ramp.jpg','assets/vr720/arts-entry-portal.jpg'],
 map:'https://www.zzu.edu.cn/xydt.htm',mapImage:'assets/campus-map.jpg',
 checkedDate:'2026-11-16',photographyDate:null,modelIsSurveyed:false,
 orientationStatus:'user-confirmed-orientation',userConfirmation:'北靠着文成路',
 facing:'north',rampSide:'east; on the left when facing the entrance',
 observedNames:['美术学院','郑州大学书法学院'],
 observed:['tall pale stone entrance portal','glazed entrance and upper glazing','thin glass canopy','wide short stair','straight side ramp with metal guards'],
 estimated:['horizontal entrance position within north facade','all dimensions and heights','7 display treads; exact stair count not measured','glazing divisions and stone joint spacing','ramp slope and length'],
 excluded:['unseen rooms or circulation','full building elevation or floor inventory','current faculty assignment inferred from historical plaques'],
 placement:'North side of the mapped arts building near Wencheng Road. The old generic mass remains approximate; attachments stay outside it and its window bands.'
});

export function buildArtsEntry(){
 const p=ARTS_ENTRY_PLAN,g=new THREE.Group();g.name='Arts_north_entry_VR';
 g.position.set((p.hostGeneric.x-.5)*1000,0,(p.northFacadeZ-.5)*2010-p.attachmentGap);
 g.userData={...ARTS_ENTRY_EVIDENCE,district:4,landmarkId:'arts-entry',hostGeneric:p.hostGeneric};
 const materials=new Map();
 const mat=(color,glass=false)=>{const key=color+glass;if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({color,roughness:glass?.24:.86,metalness:glass?.08:0,transparent:glass,opacity:glass?.7:1}));return materials.get(key)};
 const add=(name,geo,color,role,glass=false)=>{const m=new THREE.Mesh(geo,mat(color,glass));m.name=name;m.userData={district:4,role,estimatedDimensions:true};m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const box=(name,x0,x1,y0,y1,z0,z1,color,role,glass=false)=>{
  const m=add(name,new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),color,role,glass);m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);return m;
 };
 const rail=(name,a,b,r=.045)=>{
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
  const m=add(name,new THREE.CylinderGeometry(r,r,delta.length(),8),'#a5aca8','guard');
  m.position.copy(start.add(end).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return m;
 };
 const stone='#c9c9bd',tread='#aeb3af',frame='#334443',glass='#45636d';
 box('Entry_local_paving',-10.5,10.5,.12,p.baseY,p.outerBounds.z0,0,'#c1c2b6','paving');
 // The landing and the ramp head are one solid with no hidden interior claims.
 box('Entry_landing',-p.portalOuterHalfWidth,p.ramp.x1,p.baseY,p.landingY,p.landingFrontZ,p.landingBackZ,tread,'landing');
 const going=(p.landingFrontZ-p.stairFrontZ)/p.stairCount,rise=(p.landingY-p.baseY)/p.stairCount;
 for(let i=0;i<p.stairCount;i++){
  const z0=p.stairFrontZ+i*going,z1=z0+going,top=p.baseY+(i+1)*rise;
  const step=box(`Entry_step_${i+1}`,-p.stairHalfWidth,p.stairHalfWidth,p.baseY,top,z0,z1,tread,'stair');
  step.userData.topY=top;step.userData.frontZ=z0;step.userData.backZ=z1;
 }
 // Pale stone portal frames the observed two-storey glazed bay only. No
 // additional upper floors are reconstructed from the clipped panorama.
 for(const side of [-1,1]){
  const x0=side<0?-p.portalOuterHalfWidth:p.entryHalfWidth,x1=side<0?-p.entryHalfWidth:p.portalOuterHalfWidth;
  box(`Portal_pier_${side}`,x0,x1,p.landingY,10.6,-.95,0,stone,'portal');
  const a=side<0?-10.5:p.portalOuterHalfWidth,b=side<0?-p.portalOuterHalfWidth:10.5;
  box(`Base_wall_return_${side}`,a,b,p.baseY,p.landingY,-.36,0,stone,'facade-return');
  for(let y=2;y<10.5;y+=1.12)box(`Pier_joint_${side}_${y}`,x0,x1,y,y+.024,-.963,-.952,'#afb0a5','stone-joint');
 }
 box('Portal_lintel',-p.portalOuterHalfWidth,p.portalOuterHalfWidth,10.6,p.portalTop,-.95,0,stone,'portal');
 for(let x=-5.8;x<6.1;x+=1.2)box(`Lintel_joint_${x}`,x,x+.024,10.6,p.portalTop,-.963,-.952,'#afb0a5','stone-joint');
 // Closed exterior glazing. The opaque tint deliberately shows no guessed room.
 const xs=[-4.6,-2.3,0,2.3,4.6],ys=[p.landingY,4.55,7.2,10.6],bar=.075;
 for(let row=0;row<ys.length-1;row++)for(let col=0;col<xs.length-1;col++){
  box(`Glazing_${row}_${col}`,xs[col]+bar/2,xs[col+1]-bar/2,ys[row]+bar/2,ys[row+1]-bar/2,-.28,-.22,glass,'entrance-glazing');
 }
 for(let i=0;i<xs.length;i++)box(`Glazing_mullion_${i}`,xs[i]-bar/2,xs[i]+bar/2,p.landingY,10.6,-.32,-.18,frame,'glazing-frame');
 for(let i=0;i<ys.length;i++)for(let j=0;j<xs.length-1;j++)box(`Glazing_transom_${i}_${j}`,xs[j]+bar/2,xs[j+1]-bar/2,ys[i]-bar/2,ys[i]+bar/2,-.32,-.18,frame,'glazing-frame');
 // Door pulls sit in front of the center pair of door leaves.
 for(const x of [-.20,.20])rail(`Door_pull_${x}`,[x,2.35,-.39],[x,3.25,-.39],.035);
 // Canopy panels fill separate cells between visible dark longitudinal ribs.
 const canopyXs=[-4.9,-2.45,0,2.45,4.9],canopyZs=[-2.8,-1.55,-.30],rib=.09;
 for(const x of canopyXs)box(`Canopy_rib_${x}`,x-rib/2,x+rib/2,4.81,4.97,-2.845,-.255,frame,'canopy-frame');
 for(const z of canopyZs)for(let c=0;c<canopyXs.length-1;c++)box(`Canopy_crossbar_${z}_${c}`,canopyXs[c]+rib/2,canopyXs[c+1]-rib/2,4.81,4.97,z-rib/2,z+rib/2,frame,'canopy-frame');
 for(let a=0;a<canopyXs.length-1;a++)for(let b=0;b<canopyZs.length-1;b++)box(`Canopy_glass_${a}_${b}`,canopyXs[a]+rib/2,canopyXs[a+1]-rib/2,4.86,4.92,canopyZs[b]+rib/2,canopyZs[b+1]-rib/2,'#73959a','canopy-glazing',true);
 box('Door_dark_header',-4.1,4.1,4.30,4.53,-.55,-.33,frame,'door-header');
 // Nameplate material and side follow the photograph. Original lettering is
 // retained in metadata, not replaced by fabricated or current faculty names.
 const carved=box('Arts_carved_stone_nameplate',4.75,5.95,2.15,5.65,-1.035,-.965,'#d5d0bc','historical-nameplate');carved.userData.observedText='美术学院';
 const wood=box('Calligraphy_wooden_nameplate',-5.95,-4.95,2.1,6.4,-1.035,-.965,'#b49764','historical-nameplate');wood.userData.observedText='郑州大学书法学院';
 // A continuous affine ramp, not stair blocks or a guessed switchback.
 const r=p.ramp,slope=(p.landingY-p.baseY)/(r.z1-r.z0),intercept=p.baseY-slope*r.z0;
 const ramp=add('Entry_east_ramp',triangulateCell([[r.x0,r.z0],[r.x1,r.z0],[r.x1,r.z1],[r.x0,r.z1]],[0,0,p.baseY],[0,slope,intercept]),'#adb1a9','ramp');
 ramp.userData={...ramp.userData,topPlane:[0,slope,intercept],bottomY:p.baseY};
 const rampY=z=>slope*z+intercept;
 for(const x of [r.x0+.10,r.x1-.10]){
  rail(`Ramp_handrail_${x}`,[x,rampY(r.z0)+.92,r.z0],[x,rampY(r.z1)+.92,r.z1],.055);
  rail(`Ramp_lower_rail_${x}`,[x,rampY(r.z0)+.34,r.z0],[x,rampY(r.z1)+.34,r.z1],.035);
  const intervals=24;
  for(let i=0;i<=intervals;i++){const z=r.z0+(r.z1-r.z0)*i/intervals;rail(`Ramp_baluster_${x}_${i}`,[x,rampY(z),z],[x,rampY(z)+.92,z],i%4===0?.045:.025)}
 }
 // The short stair has its own west-side rail, visible to the right in the VR.
 const guardX=-p.stairHalfWidth+.08,zA=p.stairFrontZ+going/2,zB=p.landingFrontZ-going/2;
 const railSlope=rise/going,railY=z=>p.baseY+rise+railSlope*(z-zA)+.90;
 rail('Stair_west_handrail',[guardX,railY(zA),zA],[guardX,railY(zB),zB],.045);
 for(let i=0;i<p.stairCount;i+=2){const z=zA+i*going;rail(`Stair_west_post_${i}`,[guardX,p.baseY+(i+1)*rise,z],[guardX,railY(z),z],.035)}
 g.updateMatrixWorld(true);return g;
}
