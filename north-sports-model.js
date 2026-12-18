import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// July 2025 official map pixels. Each pitch has its own photographed axis.
const origin=[703,573],scaleX=1000/1920,scaleZ=2010/3859;
const pitchCorners=[
  [[672,492],[776,497],[772,659],[667,654]],
  [[829,500],[934,504],[928,668],[824,661]]
];
const hallCorners=[[481,636],[609,643],[605.8,702],[477.8,695]];
const scenePoint=([x,z])=>[(x-origin[0])*scaleX,(z-origin[1])*scaleZ];
const planPoint=p=>{const [x,z]=scenePoint(p);return new THREE.Vector2(x,-z);};

export const NORTH_SPORTS_EVIDENCE={
  frames:['assets/campus-exterior-2026-11-19/BV1tYysYYEFy-0124s.jpg','assets/campus-exterior-2026-11-19/dy-aerial-067s.jpg'],
  map:'assets/campus-map.jpg',mapRevision:'2025-07',hallCorners,pitchCorners,
  observed:'Long light blue roof and divided glazed south elevation. Two worn grey-green infields inside connected red surfacing with separate rounded ends. Pale strip and short canopy along the west touchline.',
  estimated:'Horizontal trace on the official map; facade height, obscured glazing bays, roof construction, west touchline canopy dimensions and colours are approximate. No surveyed scale.',
  modelIsSurveyed:false
};

// Sampled tonal variation from the mapped infields, rescaled using the
// complementary aerial frames. Samples hidden by map text are interpolated.
const pitchTone=[
  ['33557974332','43678875332','45678865432','55787876643','55788876643','55788876643','55788876543',
    '46888886442','46888987442','66777867653','46667777652','35777777643','33567875442'],
  ['32223732122','22224653221','22455654321','44676876644','44676876644','44676876633','44677876622',
    '44678876622','44678876531','45678876562','35678877542','34778877531','13457874421']
];

function infield(corners,tones){
  const vertices=[],colours=[],indices=[],lastRow=tones.length-1,lastCol=tones[0].length-1;
  const border=new THREE.Color('#586a65'),worn=new THREE.Color('#bfc3b8');
  const [nw,ne,se,sw]=corners.map(scenePoint);
  for(let r=0;r<=lastRow;r++)for(let c=0;c<=lastCol;c++){
    const u=c/lastCol,v=r/lastRow;
    const coord=i=>(1-v)*((1-u)*nw[i]+u*ne[i])+v*((1-u)*sw[i]+u*se[i]);
    vertices.push(coord(0),.24,coord(1));
    colours.push(...border.clone().lerp(worn,Number(tones[r][c])/9).toArray());
    if(r<lastRow&&c<lastCol){
      const k=r*(lastCol+1)+c,s=k+lastCol+1;
      indices.push(k,s,k+1,k+1,s,s+1);
    }
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  return geometry;
}

function redApron(){
  // The turf rectangles share edges with holes in one red surface. The red
  // central strip stays connected, with an indentation at either end.
  const shape=new THREE.Shape();
  const xy=(x,z)=>planPoint([x,z]).toArray();
  const line=(x,z)=>shape.lineTo(...xy(x,z));
  const curve=(ax,az,bx,bz,x,z)=>shape.bezierCurveTo(...xy(ax,az),...xy(bx,bz),...xy(x,z));
  shape.moveTo(...xy(648,505));
  curve(650,470,683,442,716,441);
  curve(751,440,777,453,798,483);
  curve(815,465,835,450,870,453);
  curve(916,455,943,478,948,512);
  line(943,648);
  curve(940,682,920,699,879,703);
  curve(842,703,816,691,797,667);
  curve(777,690,749,702,715,704);
  curve(678,704,650,681,645,655);
  line(648,505);
  for(const corners of pitchCorners){
    const hole=new THREE.Path(corners.map(planPoint));hole.closePath();shape.holes.push(hole);
  }
  const geometry=new THREE.ShapeGeometry(shape,12);
  geometry.rotateX(-Math.PI/2);geometry.translate(0,.24,0);
  return geometry;
}

export function buildNorthSports(){
  const group=new THREE.Group();group.name='North_gym_and_fields';
  group.position.set((origin[0]/1920-.5)*1000,0,(origin[1]/3859-.5)*2010);
  group.userData={district:3,landmarkId:'northSports',...NORTH_SPORTS_EVIDENCE};
  const materials=new Map();
  function paint(colour){
    if(!materials.has(colour))materials.set(colour,new THREE.MeshStandardMaterial({color:colour,roughness:.86}));
    return materials.get(colour);
  }
  function surface(name,geometry,material){
    const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.receiveShadow=true;group.add(mesh);
  }
  surface('North_fields_red_apron',redApron(),paint('#a66561'));
  const turf=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
  for(const [i,corners] of pitchCorners.entries()){
    surface(i===0?'North_field_west':'North_field_east',infield(corners,pitchTone[i]),turf);
  }

  const hall=new THREE.Group();hall.name='North_gym';
  const [nw,ne,se,sw]=hallCorners.map(scenePoint);
  const width=Math.hypot(ne[0]-nw[0],ne[1]-nw[1]),depth=Math.hypot(sw[0]-nw[0],sw[1]-nw[1]);
  hall.rotation.y=-Math.atan2(ne[1]-nw[1],ne[0]-nw[0]);
  hall.position.set((nw[0]+se[0])/2,0,(nw[1]+se[1])/2);group.add(hall);
  // Batch repeated framing by component and finish for the live scene and GLB.
  function boxes(parent){
    const bins=new Map();
    return {
      box(part,colour,x0,x1,y0,y1,z0,z1){
        const geometry=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);
        geometry.translate((x1+x0)/2,(y1+y0)/2,(z1+z0)/2);
        const key=part+'/'+colour;
        if(!bins.has(key))bins.set(key,{part,colour,pieces:[]});
        bins.get(key).pieces.push(geometry);
      },
      finish(){
        for(const {part,colour,pieces} of bins.values()){
          const mesh=new THREE.Mesh(mergeGeometries(pieces),paint(colour));
          mesh.name=part;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
          pieces.forEach(g=>g.dispose());
        }
      }
    };
  }
  const hb=boxes(hall),x0=-width/2,x1=width/2,north=-depth/2,south=depth/2;
  const eave=15.6,wall='#d0cec4',recess='#354749',pane='#65787a',bar='#9aa7a4';
  hb.box('Hall_body',wall,x0,x1,0,eave,north,south-.9);
  hb.box('South_header',wall,x0,x1,eave-1.05,eave,south-.9,south);
  const bayWidth=width/11,pier=.33;
  for(let i=0;i<=11;i++){
    const x=x0+i*bayWidth;
    hb.box('South_facade_piers',wall,Math.max(x0,x-pier),Math.min(x1,x+pier),0,eave-1.05,south-.9,south);
    if(i===11)break;
    const a=x+pier,b=x+bayWidth-pier;
    hb.box('South_bay_shadow',recess,a,b,.06,eave-1.05,south-.9,south-.58);
    if(i===6||i===10){
      hb.box('South_upper_colour_panel',i===6?'#9a3b36':'#bb9b48',a+.13,b-.13,9.2,eave-1.25,south-.58,south-.35);
      hb.box('South_lower_glass',pane,a+.16,b-.16,.6,8.8,south-.58,south-.47);
    }else{
      hb.box('South_upper_glass',pane,a+.16,b-.16,4.1,eave-1.65,south-.58,south-.47);
      for(const t of [.08,.48,.92]){
        const tx=a+(b-a)*t;
        hb.box('South_window_mullions',bar,tx-.055,tx+.055,4.1,eave-1.65,south-.47,south-.33);
      }
      for(const y of [4.0,7.8,eave-1.60]){
        hb.box('South_window_transoms',bar,a+.16,b-.16,y,y+.12,south-.33,south-.26);
      }
    }
  }
  const roofTop=eave+.42;
  // Low blue roof with darker eave bands, one transverse divide and a
  // shorter seam on the eastern panel, visible in the oblique and map views.
  const seam=x0+width*.586;
  for(const [left,right,field] of [[x0,seam-.12,'#83b4c3'],[seam+.12,x1,'#97c0ca']]){
    const zBands=[[north,north+1.8,'#588aa2'],[north+1.8,-.1,field],[-.1,.1,'#587e8a']];
    if(left>seam)zBands.push([.1,south*.58,field],[south*.58,south*.58+.15,'#608895'],[south*.58+.15,south-2.2,field]);
    else zBands.push([.1,south-2.2,field]);
    zBands.push([south-2.2,south,'#6599b1']);
    for(const [a,b,c] of zBands)hb.box('North_gym_blue_roof',c,left,right,eave,roofTop,a,b);
  }
  hb.box('Roof_transverse_joint','#476b77',seam-.12,seam+.12,eave,roofTop+.06,north,south);
  hb.finish();

  // The long pale strip west of the western field is visible on both
  // sources; only its northern portion can be resolved as a roof.
  const shelter=new THREE.Group();shelter.name='North_field_west_sideline';
  const [sx,sz]=scenePoint([639,567]);shelter.position.set(sx,0,sz);shelter.rotation.y=-.045;group.add(shelter);
  const sb=boxes(shelter);
  sb.box('West_touchline_plinth','#cbbbad',-3.5,3.5,0,.52,-38,36);
  sb.box('West_touchline_canopy','#d3cfc3',-3.1,3.1,3.55,3.83,-38,-15);
  for(const z of [-36,-26,-17])for(const x of [-2.4,2.4])
    sb.box('West_touchline_post','#7f8580',x-.10,x+.10,.52,3.55,z-.10,z+.10);
  sb.finish();
  return group;
}
