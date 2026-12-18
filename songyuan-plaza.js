import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {triangulateCell} from './vertical-cell.js';

// Origin and arc envelopes read on the north-up, 1920 x 3859 campus map.
// The two wings are on the SAME side of the circle, separated by the east approach.
export const SONGYUAN_PLAZA={
  centerPixels:[559,899], map:'assets/campus-map.jpg',
  referenceImages:[
    'assets/campus-exterior-2026-11-20/BV1Ls5KzhEcB-256.jpg',
    'assets/campus-exterior-2026-11-20/BV1Ls5KzhEcB-241.jpg',
    'assets/campus-exterior-2026-11-19/dy-aerial-054s.jpg',
    'assets/campus-life-2026-11-18/douyin-aerial-060s.jpg',
    'assets/campus-exterior-2026-11-19/BV1YqhVzWEzj-0041s.jpg',
    'assets/campus-exterior-2026-11-19/BV1YqhVzWEzj-0056s.jpg'
  ],
  observed:['circular paved court with broken planting border','No.7 and No.6 curved blocks east of court',
    'shop arcade and shallow arch lintels','brick piers, white balconies and dark horizontal rails',
    'raised planting beds and flared-head lamps'],
  estimated:['facade radii and angles','floor heights and bay counts','planting breaks and lamps','unseen roof and rear details'],
  modelIsSurveyed:false
};

const rad=THREE.MathUtils.degToRad;
const point=(r,a)=>[r*Math.cos(rad(a)),r*Math.sin(rad(a))];
const base=.22;
const palette={brick:'#a55f4f',shade:'#654846',concrete:'#e7dfce',stone:'#b9ac95',tile:'#cbbfa6',
  glass:'#596e70',rail:'#494941',roof:'#a19b8e',asphalt:'#aba79b',grass:'#82935c',inlay:'#948679',
  signRed:'#a25754',signBlue:'#577687',bark:'#786447',leaf:'#64805c',leafLight:'#82966a',lamp:'#70756b',lampGlass:'#e1dcc6'};

export function buildSongyuanPlaza(){
  const plaza=new THREE.Group();
  plaza.name='Songyuan_circular_plaza';
  const [px,pz]=SONGYUAN_PLAZA.centerPixels;
  plaza.position.set((px/1920-.5)*1000,0,(pz/3859-.5)*2010);
  plaza.userData={district:8,landmarkId:'songyuan-plaza',...SONGYUAN_PLAZA};
  const materials=new Map(),buckets=new Map();
  function add(part,geometry,color){
    if(geometry.index){const flat=geometry.toNonIndexed();geometry.dispose();geometry=flat;}
    geometry.deleteAttribute('uv');
    if(!buckets.has(part))buckets.set(part,new Map());
    const byColor=buckets.get(part);
    if(!byColor.has(color))byColor.set(color,[]);
    byColor.get(color).push(geometry);
  }
  function cell(part,poly,y0,y1,color){
    add(part,triangulateCell(poly,Array.isArray(y0)?y0:[0,0,y0],[0,0,y1]),color);
  }
  // Split on a common angular grid so different layers and adjoining facade
  // details use the same chords even where their ends lie between grid lines.
  function circlePoint(r,a){
    const lo=Math.floor(a/2)*2,t=(a-lo)/2,p=point(r,lo),q=point(r,lo+2);
    return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  }
  function arc(r,a,b){
    const pts=[circlePoint(r,a)];
    for(let i=(Math.floor(a/2)+1)*2;i<b-1e-7;i+=2)pts.push(point(r,i));
    pts.push(circlePoint(r,b));return pts;
  }
  function strip(part,a,b,r0,r1,y0,y1,color){
    cell(part,[...arc(r0,a,b),...arc(r1,a,b).reverse()],y0,y1,color);
  }
  function round(part,rTop,rBottom,h,x,y,z,color,segments=16){
    add(part,new THREE.CylinderGeometry(rTop,rBottom,h,segments).translate(x,y+h/2,z),color);
  }
  function closedRing(part,r0,r1,y0,y1,color){
    for(let a=0;a<360;a+=90)strip(part,a,a+90,r0,r1,y0,y1,color);
  }
  const ground='Plaza_paving',garden='Plaza_planting',lighting='Plaza_lamps';
  // Separate intersecting approaches in plan: the east side fans out from
  // the circular lane to the shop fronts; the western straight wings stand away from it.
  cell(ground,arc(18.25,0,358),-1,base,'tile');
  closedRing(ground,18.25,18.55,-1,base,'stone');
  closedRing(ground,18.55,23.5,-1,base,'tile');
  closedRing(ground,23.5,28,-1,base,'asphalt');
  strip(ground,-75,75,28,42.5,-1,base,'tile');
  // Relative curves traced on the vertical 4:16 frame. The western walk
  // cuts into the disk and interrupts the ornamental pattern.
  const inlay='Plaza_radial_inlay';
  function stroke(points,width){
    const left=[],right=[];
    for(let i=0;i<points.length;i++){
      const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      left.push([points[i][0]-dz/length*width/2,points[i][1]+dx/length*width/2]);
      right.push([points[i][0]+dz/length*width/2,points[i][1]-dx/length*width/2]);
    }
    cell(inlay,[...left,...right.reverse()],base,base+.032,'inlay');
  }
  for(const r of [4.15,9.35,16.85,17.55])strip(inlay,-153,153,r,r+.19,base,base+.032,'inlay');
  for(const a of [-151,-28,24,152])stroke([point(.22,a),point(17.93,a)],.23);
  for(const z of [-12.35,12.2]){
    const path=new THREE.QuadraticBezierCurve(new THREE.Vector2(-11.6,z*.95),new THREE.Vector2(1.1,z*1.1),new THREE.Vector2(11.3,z));
    stroke(path.getPoints(20).map(p=>[p.x,p.y]),.26);
  }
  for(const x of [-6.4,6.6]){
    const path=new THREE.QuadraticBezierCurve(new THREE.Vector2(x,-16.1),new THREE.Vector2(x*1.6,0),new THREE.Vector2(x,16));
    stroke(path.getPoints(28).map(p=>[p.x,p.y]),.23);
  }
  for(const x of [-17.4,-16.5,-15.6,-14.7,-13.8]) {
    const half=Math.sqrt(Math.max(0,7.1**2-(x+18.25)**2))*.85;
    stroke([[x,-half],[x,half]],.12);
  }
  for(const [a,b] of [[-153,-115],[-109,-67],[-63,-28],[-23,18],[24,62],[67,112],[118,151]]){
    strip(garden,a,b,20.3,22.8,base,base+.35,'stone');
    strip(garden,a+.65,b-.65,20.55,22.55,base+.35,base+.70,'grass');
  }
  // The elongated island on the axis separates the two eastern approaches.
  const eastBed=[[29.5,-3.5],[32,-4.1],[42,-4.1],[42,4.1],[32,4.1],[29.5,3.5]];
  cell(garden,eastBed,base,base+.30,'stone');
  cell(garden,eastBed.map(([x,z])=>[36+(x-36)*.94,z*.92]),base+.30,base+.56,'grass');
  function pine(r,a,scale){
    const [x,z]=point(r,a),y=base+.62;
    round(garden,.15*scale,.23*scale,4.5*scale,x,y,z,'bark',8);
    for(const [i,dx,dz,spread,lift] of [[0,-.6,.2,1.65,3.8],[1,.55,-.3,1.48,4.65],[2,-.25,.05,1.24,5.55],[3,.1,.05,.9,6.5]]){
      const crown=new THREE.IcosahedronGeometry(1,1).scale(spread*scale,(i===3?1.48:1.22)*scale,spread*.9*scale);
      add(garden,crown.rotateY(rad(a+i*67)).translate(x+dx*scale,y+lift*scale,z+dz*scale),i%2?'leafLight':'leaf');
    }
  }
  for(const [a,b] of [[-62,-33],[34,61]]){
    strip(garden,a,b,31.7,35,base,base+.5,'stone');
    strip(garden,a+.55,b-.55,31.95,34.75,base+.5,base+.62,'grass');
    for(const [i,offset] of [5,15,22].entries())pine(33.2,a+offset,.86+i*.07);
    const [x,z]=point(29.7,(a+b)/2);
    round(lighting,.12,.18,4.15,x,base,z,'lamp',10);
    round(lighting,.58,.13,.65,x,base+4.15,z,'lampGlass',12);
    round(lighting,.17,.62,.13,x,base+4.8,z,'lamp',12);
  }

  function wing(number,start,end){
    const part='Songyuan_'+number, bays=8,span=(end-start)/bays,rFront=42.5,rBack=53.5;
    const courtWall=44.1,storeSign=3.65,storey=3.15,first=4.35,eave=first+4*storey;
    // Continuous main wall with real open recesses on the courtyard side.
    strip(part,start,end,courtWall,rBack,-1,eave,'brick');
    strip(part,start,end,rFront,courtWall,-1,base,'tile');
    strip(part,start,end,rFront,courtWall,storeSign+.59,first,'concrete');
    for(let i=0;i<bays;i++){
      const a=start+i*span,b=a+span,mid=(a+b)/2;
      strip(part,a,a+.68,rFront,courtWall,base,storeSign,'brick');
      strip(part,a+.68,b,courtWall-.09,courtWall,base+.08,storeSign-.28,'glass');
      strip(part,mid-.08,mid+.08,courtWall-.12,courtWall-.09,base+.08,storeSign-.28,'rail');
      const signColor=['signRed','signBlue','concrete','signRed'][i%4];
      strip(part,a,b,rFront,rFront+.28,storeSign,storeSign+.59,signColor);
      // A sequence of short sloped soffits forms the shallow shop arches.
      const archStart=a+.68, archSpan=b-archStart;
      for(let j=0;j<8;j++){
        const u=j/8,v=(j+1)/8,ang0=archStart+archSpan*u,ang1=archStart+archSpan*v;
        const h0=storeSign-.53+.40*Math.sin(Math.PI*u),h1=storeSign-.53+.40*Math.sin(Math.PI*v);
        const p=circlePoint(rFront,ang0),q=circlePoint(rFront,ang1),dx=q[0]-p[0],dz=q[1]-p[1];
        const factor=(h1-h0)/(dx*dx+dz*dz),sx=dx*factor,sz=dz*factor;
        strip(part,ang0,ang1,rFront,rFront+.39,[sx,sz,h0-sx*p[0]-sz*p[1]],storeSign,'concrete');
      }
      for(let f=0;f<4;f++){
        const y=first+f*storey;
        strip(part,a,a+.59,rFront,courtWall,y,y+storey,'brick');
        strip(part,a+.59,b,rFront,courtWall,y,y+.23,'concrete');
        strip(part,mid-.12,mid+.12,rFront,courtWall,y+.23,y+storey,'concrete');
        for(const [lo,hi] of [[a+.59,mid-.12],[mid+.12,b]]){
          strip(part,lo+.22,hi-.24,courtWall-.08,courtWall,y+.50,y+2.76,'glass');
          strip(part,lo+.12,lo+.26,rFront+.09,rFront+.21,y+.23,y+1.21,'rail');
          for(const h of [.54,.86,1.17])strip(part,lo,hi,rFront,rFront+.09,y+h,y+h+.065,'rail');
        }
        // Light-framed openings in the outward facade visible on the near wing.
        strip(part,a+.8,b-.55,rBack,rBack+.07,y+.70,y+2.58,'concrete');
        strip(part,a+1.15,b-.9,rBack+.07,rBack+.12,y+.87,y+2.39,'glass');
      }
    }
    strip(part,start,end,rFront,rBack,eave,eave+.26,'concrete');
    strip(part,start,end,rFront+.65,rBack,eave+.26,eave+1.55,'concrete');
    for(let i=0;i<bays*2;i++){
      const a=start+i*span/2;
      strip(part,a+.53,a+span/2-.53,rFront+.54,rFront+.65,eave+.55,eave+1.23,'glass');
    }
    strip(part,start,end,rFront+.25,rBack+.25,eave+1.55,eave+1.75,'roof');
    for(const r of [rFront+.25,rBack-.08])strip(part,start,end,r,r+.28,eave+1.75,eave+2.15,'stone');
    // Two brick stair-head projections per visible curved roof.
    for(const f of [.45,.91]){
      const a=start+f*(end-start);
      strip(part,a,a+2.9,rFront+2.2,rBack-1.5,eave+1.75,eave+3.45,'brick');
      strip(part,a,a+2.9,rFront+2.2,rBack-1.5,eave+3.45,eave+3.62,'roof');
    }
  }
  wing(7,-75,-13);
  wing(6,16,75);
  for(const [part,byColor] of buckets){
    const group=new THREE.Group();group.name=part;plaza.add(group);
    for(const [color,geometries] of byColor){
      if(!materials.has(color))materials.set(color,new THREE.MeshStandardMaterial({color:palette[color],roughness:.86}));
      const mesh=new THREE.Mesh(mergeGeometries(geometries,false),materials.get(color));
      mesh.name=part+'_'+color;mesh.castShadow=true;mesh.receiveShadow=true;
      group.add(mesh);geometries.forEach(g=>g.dispose());
    }
  }
  return plaza;
}
