import * as T from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {exhibitArt,titlePaths} from './course-garden-art21.js';

const ref='assets/campus-photos-2026-11-21/';
const procurement='https://xinmi.zfcg.henan.gov.cn/cmsweb81e27e/nas/webfile2024/henan/rootfiles/2025/07/25/477c588450f74b2196919816ce0e0ce5.pdf';
const materials=new Map();
function finish(tone){
  if(!materials.has(tone))materials.set(tone,new T.MeshStandardMaterial({color:tone,roughness:.87}));
  return materials.get(tone);
}

// Group by construction and finish. Repeated fence wires and pavers should
// contribute one draw per finish, including on the campus overview.
function builder(name,metadata){
  const group=new T.Group();group.name=name;group.userData=metadata;
  const bins=new Map();
  function add(role,color,g){
    if(g.index){const expanded=g.toNonIndexed();g.dispose();g=expanded;}
    g.deleteAttribute('uv');
    if(!bins.has(role))bins.set(role,new Map());
    const byColor=bins.get(role);
    if(!byColor.has(color))byColor.set(color,[]);
    byColor.get(color).push(g);
  }
  function box(role,color,x,y,z,w,h,d){
    add(role,color,new T.BoxGeometry(w,h,d).translate(x,y+h/2,z));
  }
  function tube(role,color,start,end,r,sides=8){
    const a=new T.Vector3(...start),b=new T.Vector3(...end),v=b.clone().sub(a);
    const g=new T.CylinderGeometry(r,r,v.length(),sides);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
    const mid=a.add(b).multiplyScalar(.5);add(role,color,g.translate(mid.x,mid.y,mid.z));
  }
  function done(){
    for(const [role,byColor] of bins)for(const [color,parts] of byColor){
      const m=new T.Mesh(mergeGeometries(parts),finish(color));m.name=role;
      m.castShadow=true;m.receiveShadow=true;group.add(m);parts.forEach(g=>g.dispose());
    }
    return group;
  }
  return {group,add,box,tube,done};
}

export const ROPES_MAP_POINT=[251,3193];
export function buildSouthRopesCourse(){
  const b=builder('South_field_ropes_course',{district:3,mapAnchor:ROPES_MAP_POINT,
    map:'assets/campus-map.jpg',references:['outdoor-03.png','outdoor-01.png','outdoor-02.png'].map(n=>ref+n),
    eventDate:'2026-10-09',source:'https://www5.zzu.edu.cn/gclx/info/1037/2629.htm',
    registration:'心理健康教育中心素拓基地 labelled beyond the southern curve of the west track. Apparatus axis and ends approximated from yellow frame on map.',
    estimated:'Bay count, plank intervals, heights, fence spacing and the hidden rear extent.'});
  const {box,tube}=b;
  b.group.position.set((251/1920-.5)*1000,0,(3193/3859-.5)*2010);
  b.group.rotation.y=-.055;
  const steel='#574a77',deep='#424c69',gold='#dbaa27',cord='#cdc1a1',rail='#535757';
  box('Course_grass','#8c9f62',0,-1.05,.45,31.3,1.20,9.25);
  // The fence is on the track side, ahead of the frame in the wide photo.
  const fz=-4.17,fw=15.4,fh=2.6;
  for(let i=0;i<=10;i++)tube('Trackside_green_fence_posts','#536758',[-fw+2*fw*i/10,.1,fz],[-fw+2*fw*i/10,fh,fz],.066);
  for(const h of [.28,fh-.04])tube('Trackside_green_fence_posts','#536758',[-fw,h,fz],[fw,h,fz],.047);
  for(const step of [-1,1])for(let j=-9;j<139;j++){
    // Clip both families of diamond wires at the posts and the two rails.
    const base=-fw+j*.256,lo=Math.max(0,step===1?-fw-base:base-fw);
    const hi=Math.min(2.23*.48,step===1?fw-base:base+fw);
    if(hi-lo>.035)tube('Trackside_diamond_mesh','#657266',[base+step*lo,.29+lo/.48,fz],[base+step*hi,.29+hi/.48,fz],.009,3);
  }
  const xs=[-11.4,-5.7,0,5.7,11.4],zs=[-1.30,1.30];
  for(const x of xs)for(const z of zs){
    tube('Blue_course_uprights',steel,[x,.15,z],[x,5.86,z],.12,12);
    tube('Yellow_top_posts',gold,[x,4.43,z],[x,6.06,z],.126,12);
    tube('Blue_course_uprights',deep,[x,.15,z],[x,.31,z],.20,12);
  }
  for(const z of zs){
    for(const y of [2.82,4.43,5.97])tube('Longitudinal_rails',y===4.43?gold:deep,[-11.4,y,z],[11.4,y,z],.09);
  }
  for(const x of xs){
    for(const h of [2.82,4.44,5.96])tube('Frame_crossbeams',h===4.44?gold:deep,[x,h,zs[0]],[x,h,zs[1]],.085);
    box('Transfer_platforms',gold,x,1.56,0,.88,.15,2.82);
    box('Transfer_platforms',gold,x,4.34,0,.94,.16,2.82);
  }
  for(let i=0;i<4;i++){
    const x0=xs[i],x1=xs[i+1];
    // One-sided tension diagonals brace the upper frame, below the traverse.
    for(const z of zs)tube('Frame_bracing',deep,[x0,2.85,z],[x1,4.32,z],.057);
    box('Upper_crossing',gold,(x0+x1)/2,4.35,0,x1-x0,.10,1.18);
    for(const z of [-.69,.69]){
      for(const h of [4.55,5.1,5.64])tube('Upper_crossing_rail',gold,[x0,h,z],[x1,h,z],.036);
      for(let j=0;j<12;j++){
        const x=x0+(j+.5)*(x1-x0)/12;tube('Upper_crossing_rail',gold,[x,4.47,z],[x,5.68,z],.027);
      }
    }
  }
  // Board traverse, then a rope-sided crossing and a two-hand line. The
  // photos establish these obstacle types; occluded bay ordering is approximate.
  for(let i=0;i<7;i++){
    const x=-10.71+i*.71,h=1.38-.17*Math.sin(Math.PI*i/6);
    box('Suspended_timber_boards','#a38a66',x,h,0,.30,.10,1.0);
    for(const z of [-.44,.44]){
      tube('Board_suspension',cord,[x,h+.09,z],[x,4.35,z],.027,6);
      tube('Board_end_clamps','#9e4b3e',[x,h+.06,z],[x,h+.26,z],.04);
    }
  }
  const netStart=-5.28,netEnd=-.42;
  for(const z of [-.58,.58]){
    for(let j=0;j<=10;j++){
      const x=netStart+(netEnd-netStart)*j/10;
      const sag=.24*Math.sin(j*Math.PI/10);
      tube('Knotted_rope_net',cord,[x,1.65-sag,z],[x,3.45-sag*.45,z],.025,6);
      if(j===10)continue;
      const nx=netStart+(netEnd-netStart)*(j+1)/10,ns=.24*Math.sin((j+1)*Math.PI/10);
      for(let k=0;k<=4;k++){
        const frac=k/4,y=1.65+1.8*frac;
        tube('Knotted_rope_net',cord,[x,y-sag*(1-.55*frac),z],[nx,y-ns*(1-.55*frac),z],.025,6);
      }
    }
  }
  for(let j=0;j<12;j++){
    const frac=(j+.5)/12;
    box('Rope_bridge_treads','#a59173',netStart+frac*(netEnd-netStart),1.54-.24*Math.sin(frac*Math.PI),0,.29,.09,1.22);
  }
  for(const [y,z] of [[1.59,0],[2.69,-.48],[2.69,.48]])
    tube('Tensioned_balance_wires',rail,[.4,y,z],[5.33,y,z],.027,6);
  // Photograph at the end of the wire shows a blue inclined access and
  // upright balusters leading to the yellow transfer platform.
  for(let j=0;j<8;j++)box('Approach_steps',deep,6.04+j*.46,1.42-.177*j,0,.45,.1,1.36);
  for(const z of [-.69,.69]){
    for(let j=0;j<8;j++)tube('Approach_guard',steel,[6.04+j*.46,1.51-.177*j,z],[6.04+j*.46,2.48-.177*j,z],.034);
    tube('Approach_guard',steel,[6.04,2.48,z],[9.26,1.24,z],.055);
    tube('Approach_stringers',steel,[5.84,1.48,z],[9.49,.085,z],.08);
  }
  return b.done();
}

// Bake only the fixed exhibits into vertex colours, keeping the separately
// exported GLB self-contained in the node exporter and offline browsers.
function artPatch(group,key,[cx,cy,cz],width,height,horizontal){
  const [cols,rows,data]=exhibitArt[key],raw=atob(data);
  const pos=[],col=[],idx=[],color=new T.Color();
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=i/(cols-1)-.5,v=.5-j/(rows-1);
    pos.push(cx+u*width,cy+(horizontal?0:v*height),cz-(horizontal?v*height:0));
    const k=(j*cols+i)*3;
    color.setRGB(raw.charCodeAt(k)/255,raw.charCodeAt(k+1)/255,raw.charCodeAt(k+2)/255,T.SRGBColorSpace);
    col.push(color.r,color.g,color.b);
    if(i+1<cols&&j+1<rows){const n=j*cols+i;idx.push(n,n+cols,n+1,n+1,n+cols,n+cols+1);}
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geom.setIndex(idx);geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}));
  mesh.name='Rectified_photo_'+key;mesh.receiveShadow=true;group.add(mesh);
}

export function buildCharacterGarden(){
  const b=builder('Heyuan_oracle_exhibit',{district:2,references:[ref+'garden-01.png',ref+'garden2-01.png'],
    date:['2026-03-22','2026-04-24'],registration:'Local photo frame in the Heyuan oracle-bone exhibition area; map azimuth and exact spacing unmeasured.',procurement,
    observed:'Low granite plinth, three inset images, engraved metal panel, upright relief at right and pale stone enclosures beyond.'});
  const {box}=b;
  box('Pavement_substrate','#a59f96',0,-.2,-.6,9.8,.2,7.8);
  const tones=['#bbb6ac','#c4bbb3','#bcb3ac'];
  for(let r=0;r<9;r++)for(let i=0;i<10;i++){
    box('Stone_paving',tones[(r+i)%3],(i-4.5)*.98,0,(r-4)*.865-.6,.975,.025,.858);
  }
  // Students stand behind the plinth. The pale kerb and divider return
  // along the edge of their standing area, leaving the side passage open.
  for(const [x,z,w,d,h] of [[-3.15,-2.56,1.72,.46,.89],[-3.84,-1.83,.42,1,.89],[2.88,-2.62,1.6,.50,.78],[3.45,-1.94,.45,.88,.78]])
    box('Peripheral_stone_blocks','#c0bab4',x,.025,z,w,h,d);
  box('Exhibit_stone_body','#97958f',0,.03,.34,4.62,.60,2.73);
  box('Exhibit_granite_edge','#b6aba2',0,.63,.34,4.72,.14,2.84);
  box('Engraved_plate_rim','#96918a',0,.77,-.14,3.77,.025,1.53);
  artPatch(b.group,'engraved',[0,.796,-.14],3.74,1.49,true);
  for(const [i,key] of ['plateLeft','plateMid','plateRight'].entries()){
    box('Inlay_frames','#ccc7be',(i-1)*1.11,.77,1.15,.78,.012,.88);
    artPatch(b.group,key,[(i-1)*1.11,.783,1.15],.75,.85,true);
  }
  box('Upright_granite_display','#b7b2ad',2.18,.77,-.32,.36,1.31,1.30);
  // Plaque faces in towards the exhibit, visible from its front-left corner.
  const plaque=new T.Group();
  artPatch(plaque,'sideRelief',[0,0,0],.85,.78,false);
  plaque.rotation.y=-Math.PI/2;plaque.position.set(1.994,1.51,-.32);b.group.add(plaque);
  return b.done();
}

export function buildGardenNameStone(){
  const b=builder('Heyuan_garden_name_stone',{district:2,source:ref+'garden3-00.jpg',eventDate:'2026-04-24',
    registration:'Local frame at the path by the standing-stone area. Relationship to exhibit station known only at site scale.',procurement,
    estimated:'Stone backside, left edge of first character, path dimensions, tree silhouettes and intervals.'});
  const {box}=b;
  box('Lawn_strip','#83916a',0,-.12,-.57,11.25,.12,3.86);
  box('Paving_bed','#878477',0,-.14,3.01,11.25,.14,3.32);
  const colors=['#a88d78','#9c8271','#b29a80','#a78a78','#96917c'];
  for(let row=0;row<14;row++)for(let col=0;col<27;col++){
    const x0=Math.max(-5.625,-5.625+(col-(row%2)*.5)*.444),x1=Math.min(5.625,-5.625+(col+1-(row%2)*.5)*.444);
    if(x1-x0<.05)continue;
    const c=(row===3||col%9===0)?4:(col+3*row)%4;
    box('Path_setts',colors[c],(x1+x0)/2,0,1.35+(row+.5)*.237,x1-x0-.009,.027,.228);
  }
  // The photographed front is almost planar, with a low irregular crest
  // and a roughly hewn end. Back thickness is estimated.
  const outline=[[-3.27,.06],[-3.32,.54],[-3.25,1.36],[-3.29,2.14],[-3.10,2.35],[-2.63,2.31],[-2.34,2.37],
    [-1.95,2.27],[-1.22,2.31],[-.74,2.22],[-.45,2.25],[.06,2.16],[.62,2.22],[1.15,2.18],[1.72,2.24],[2.21,2.20],[2.74,2.24],[3.03,2.16],[3.20,2.05],[3.25,1.53],[3.17,1.01],[3.26,.58],[3.14,.07],[1.62,.01],[-1.45,.01]];
  const shape=new T.Shape(outline.map(p=>new T.Vector2(...p)));
  b.add('Garden_title_granite','#9c9a8c',new T.ExtrudeGeometry(shape,{depth:.77,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.043,bevelThickness:.047}).translate(0,0,-.25));
  const ink='#9e423a';
  for(const rings of titlePaths){
    const points=arr=>arr.map(p=>new T.Vector2(...p));
    const glyph=new T.Shape(points(rings[0]));
    for(const hole of rings.slice(1))glyph.holes.push(new T.Path(points(hole)));
    b.add('Traced_garden_name',ink,new T.ShapeGeometry(glyph).translate(0,.62,.57));
  }
  // Complete the partly banner-occluded 中 in the known name. The other
  // six characters retain their photographed outlines rather than a font.
  const x=-2.47,y=.79,z=.571;
  for(const [cx,cy,w,h] of [[0,.34,.44,.054],[0,.084,.44,.058],[-.207,.09,.045,.26],[.207,.09,.05,.26],[0,-.07,.052,.61]])
    box('Restored_first_character',ink,x+cx,y+cy,z,w,h,.008);
  const trunks=[[-4.18,-1.32,4.32],[3.79,-1.78,4.72]];
  for(const [tx,tz,h] of trunks){
    b.tube('Woodland_trunks','#6a6451',[tx,0,tz],[tx+.14,h,tz-.16],.12,9);
    for(const side of [-1,1]){
      b.tube('Woodland_branches','#756c57',[tx+.10,h*.69,tz-.10],[tx+side*.83,h+.38,tz-.25],.06,8);
      b.add('Woodland_crowns',side===1?'#627c51':'#798959',new T.IcosahedronGeometry(1,1).scale(1.67,1.17,1.42).translate(tx+side*.82,h+.71,tz-.37));
    }
  }
  return b.done();
}
