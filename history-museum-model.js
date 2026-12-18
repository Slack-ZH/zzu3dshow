import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {inscription} from './nov21-inscriptions.js';

const dir='assets/campus-photos-2026-11-21/';
export const MUSEUM_EVIDENCE={
 map:'assets/campus-map.jpg',mapAnchorPixels:[930,2586],district:10,
 photograph:dir+'snow-13.jpg',reference:'https://www5.zzu.edu.cn/dangan/info/1061/1129.htm',
 observed:'North entrance of the rear annex, facing Boyue Road. Pink stone portal with a deep coffer, tiled back face, sign, a recessed dark doorway, broad stair, sloping low side walls and grey window bays.',
 estimated:'Footprint follows the labelled rear building on the July 2025 map. Horizontal registration, heights and rear envelope are approximate; the entrance and adjacent grey facade are reconstructed from the north view. No interior layout.'
};

export function buildHistoryMuseum(){
 const root=new T.Group();root.name='History_museum_north_entry';root.userData={...MUSEUM_EVIDENCE};
 const [px,pz]=MUSEUM_EVIDENCE.mapAnchorPixels;
 root.position.set((px/1920-.5)*1000,0,(pz/3859-.5)*2010);
 // Local +Z faces the forecourt. The near-horizontal map facade tilts slightly
 // toward increasing map Y at its east end.
 root.rotation.y=Math.PI-.052;
 const groups=new Map();
 function part(name,color,geo){
  let g=geo;
  if(g.index){g=geo.toNonIndexed();geo.dispose();}
  g.deleteAttribute('uv');
  const key=name+'|'+color;
  if(!groups.has(key))groups.set(key,{name,color,parts:[]});
  groups.get(key).parts.push(g);
 }
 function box(name,c,x0,x1,y0,y1,z0,z1){
  const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);part(name,c,g);
 }
 const pink='#b99986',inner='#9e8173',grout='#856d60',brick='#868b88',glass='#667779',frame='#c1c6c0';
 // Retain the rear building outline with understated, unobserved sides. The grey
 // north wall is assembled from the openings rather than burying them in a box.
 box('Museum_annex_simplified_envelope','#92958a',-30.4,30.4,0,13.2,-52,-3.5);
 box('Museum_annex_simplified_roof','#a7a99b',-30.4,30.4,13.2,13.48,-52,-2.4);
 const portalHalf=8;
 for(const [lo,hi] of [[-30.4,-portalHalf],[portalHalf,30.4]]){
  box('Museum_wing_reveal',brick,lo,hi,0,13.1,-3.5,-3.05);
  let y=0;
  for(const [sill,head] of [[1.2,3.6],[5.45,8.1],[8.55,9.85],[10.25,11.55]]){
   box('Museum_horizontal_masonry',brick,lo,hi,y,sill,-3.05,-1.95);
   const pitch=(hi-lo)/9;
   for(let i=0;i<9;i++){
    const x=lo+i*pitch,xa=x+.16,xb=x+pitch-.16;
    box('Museum_piers',brick,x,x+.16,sill,head,-3.05,-1.95);
    box('Museum_piers',brick,xb,x+pitch,sill,head,-3.05,-1.95);
    box('Museum_recessed_windows',glass,xa,xb,sill,head,-2.6,-2.55);
    for(const frac of [.36,.77]){const c=xa+(xb-xa)*frac;box('Museum_window_frames',frame,c-.032,c+.032,sill,head,-2.55,-2.47);}
    box('Museum_window_frames',frame,xa,xb,head-.52,head-.45,-2.47,-2.40);
   }
   y=head;
  }
  box('Museum_wing_parapets',brick,lo,hi,y,13.2,-3.05,-1.95);
 }
 const landing=2.5,lintel=13.35,cap=15.15,jamb=6.7;
 for(const [lo,hi] of [[-portalHalf,-jamb],[jamb,portalHalf]])
  box('Museum_outer_portal',pink,lo,hi,0,cap,-3.05,.2);
 box('Museum_portal_lintel',pink,-jamb,jamb,lintel,cap,-3.05,.2);
 // The back of the porch sits well behind the stone frame. Leave the central
 // doorway physically open in the forward wall. The dark glazing is further in.
 const door=1.49,head=6.02;
 for(const [lo,hi] of [[-jamb,-door],[door,jamb]])
  box('Museum_door_return','#755a4f',lo,hi,landing,head,-3.05,-2.29);
 box('Museum_door_lintel','#795e52',-jamb,jamb,head,6.95,-3.05,-2.29);
 box('Museum_door_glass','#303a3b',-door,door,landing,head,-3.48,-3.43);
 for(const x of [-1.40,0,1.40])box('Museum_door_mullions','#9c9690',x-.028,x+.028,landing,head,-3.43,-3.37);
 box('Museum_door_transom','#9c9690',-door,door,head-.34,head-.29,-3.37,-3.32);
 box('Museum_plaque_wall',grout,-jamb,jamb,6.95,lintel,-3.05,-2.72);
 const cols=10,rows=5;
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const w=2*jamb/cols,h=(lintel-6.95)/rows;
  box('Museum_plaque_wall_tiles',inner,-jamb+i*w+.012,-jamb+(i+1)*w-.012,6.95+j*h+.012,6.95+(j+1)*h-.012,-2.72,-2.68);
 }
 const signW=5.45,signH=1.55;
 box('Museum_plaque_frame','#947645',-signW/2,signW/2,8.76,8.76+signH,-2.68,-2.49);
 box('Museum_plaque_face','#5a372c',-signW/2+.10,signW/2-.10,8.86,8.76+signH-.1,-2.49,-2.46);
 part('Museum_photographic_calligraphy','#e0b562',inscription('museum',4.81,1.19).translate(-2.405,8.94,-2.45));
 const outer=5.55,innerZ=.3,n=11;
 for(let i=0;i<n;i++){
  const front=outer-(outer-innerZ)*i/n,back=outer-(outer-innerZ)*(i+1)/n;
  box('Museum_stair_treads','#b49e8d',-8.40,8.40,0,(i+1)*landing/n,back,front);
 }
 box('Museum_landing','#b29b8b',-8.4,8.4,0,landing,-3.05,innerZ);
 for(const [lo,hi] of [[-9.25,-8.4],[8.4,9.25]]){
  // Side wall section extruded across the width; a flat foot meets the slope.
  const side=new T.Shape();
  const pts=[[0,outer+1.8],[1.02,outer+1.8],[1.02,outer],[landing+1.02,innerZ],[landing+1.02,-.26],[0,-.26]];
  pts.forEach(([y,z],i)=>i?side.lineTo(-z,y):side.moveTo(-z,y));side.closePath();
  const g=new T.ExtrudeGeometry(side,{depth:hi-lo,bevelEnabled:false});g.rotateY(Math.PI/2);g.translate(lo,0,0);
  part('Museum_sloped_stair_cheeks',pink,g);
 }
 box('Museum_forecourt','#c7b8a3',-10.75,10.75,-.22,.015,outer,outer+4.4);
 for(const {name,color,parts} of groups.values()){
  const m=new T.Mesh(mergeGeometries(parts,false),new T.MeshStandardMaterial({color,roughness:.88}));
  m.name=name;m.castShadow=true;m.receiveShadow=true;root.add(m);parts.forEach(g=>g.dispose());
 }
 return root;
}
