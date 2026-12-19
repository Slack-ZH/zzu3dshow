// In campus coordinates north is -Z. Road shoulders constrain the relief.
// Registration uses the aerial plan; all vertical dimensions are estimates.
import * as T from './vendor/three.module.js';
import {parts,clamp,smooth,randomSource,segmentDistance,inFootprint} from './landscape-mesh.js';
import {roadSections} from './road-model.js';
import {ROAD_PATHS} from './road-layout.js';

export const HOUSHAN_EVIDENCE={
  source:'https://www.zzu.edu.cn/info/1353/6116.htm',
  photoArticle:'https://xyh.univs.cn/a/xyh_xyh_zzdx/240929/1974131.shtml',
  walk:'https://www.bilibili.com/video/BV1W94y197zm/',
  videoSeconds:[81,181,221],
  photographs:['campus24-08.jpg','campus24-09.jpg','BV1W94y197zm-081.jpg','BV1W94y197zm-181.jpg','BV1W94y197zm-221.jpg'].map(f=>'assets/campus-photo-gaps-2026-11-21/回传/'+f),
  observed:['亭云路以北的林地与水潭','层岩、两组落水和石岸','林下浅色步道与树行','木构廊架'],
  estimated:['等高线与水位','亭廊位置、构造和尺寸','林木株数、步道走向与地下水道'],
  modelIsSurveyed:false
};
const {sin,cos,hypot,exp,PI}=Math, tau=PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const blend=(a,b,x)=>smooth((x-a)/(b-a));
const gaussian=(u,v)=>exp(-u*u-v*v);
const roads=ROAD_PATHS.filter(r=>['houde','tianjian','qiushi','ningyun','guangye'].includes(r.id))
  .flatMap(r=>roadSections(r).map(s=>s.polygon)).filter(p=>p.some(([x,z])=>x>-155&&x<155&&z>-700&&z<-250));
const onRoad=(x,z,margin=0)=>roads.some(p=>inFootprint(x,z,p,margin));
const tingyun=x=>-412.05+(x+10)*(x< -10?.0517:.05555);
const ponds=[
  {name:'Houshan_Jiexing_Tan',x:24,z:-496,rx:13,rz:13,y:12.4,phase:.3,sequence:1},
  {name:'Houshan_Yingyue_Tan',x:34,z:-464,rx:20,rz:16.5,y:3.1,phase:2.1,sequence:3},
  {name:'Xingtan_back_corridor_pool',x:-16,z:-365,rx:21,rz:9,y:.51,phase:1.2,sequence:7}
];
function shore(p,a){return 1+.08*sin(3*a+p.phase)+.057*cos(5*a+.1)+.026*sin(8*a+p.phase)}
function radius(p,x,z){
  const u=(x-p.x)/p.rx,v=(z-p.z)/p.rz;
  return hypot(u,v)/shore(p,Math.atan2(v,u));
}
function creekX(z){return z< -411? 1.5+22*blend(-415,-452,z)+3.2*sin((z+411)*.21)*blend(-413,-432,z)
  :1.5-13*blend(-405,-364,z)+3*sin((z+403)*.22)*blend(-404,-385,z)}
function creekY(z){
  if(z< -416)return .51+2.59*blend(-416,-450,z);
  if(z<=-406)return .51;
  return .51;
}
function creekW(z){return 1.65+.32*sin(z*.48)+.5*blend(-419,-450,z)}
function rim(x,z){
  const west=-100-.15*(z+402),east=99+.15*(z+510);
  return Math.min(x-west-6.7,east-x-7.6,z+613-.065*x,tingyun(x)-z-6.2);
}
function elevation(x,z){
  const d=rim(x,z);
  if(d<0)return .16;
  // A long offset crest and two spurs, with the water valley cut into the SE face.
  const u=x+9+.22*(z+525)+3*sin(z*.09),v=z+533-6*sin(x*.055);
  let h=3.3+22*gaussian(u/53,v/54)+8*gaussian((x+28)/30,(z+548)/38)
    +13*gaussian((x+39)/29,(z+484)/39)+12*gaussian((x-43)/36,(z+524)/48)
    +8*gaussian((x-66)/30,(z+472)/31)+3.5*gaussian((x+8)/26,(z+463)/32)
    +1.2*sin(.101*x+.036*z)*cos(.086*z)+.63*sin(.22*x-.094*z)+.33*cos(.31*z+.19*x);
  h=.16+h*blend(0,34,d);
  for(const p of ponds.slice(0,2)){
    const r=radius(p,x,z);
    const bank=p.y-.64+1.03*blend(.82,1.065,r);
    h=mix(bank,h,blend(1.065,1.66,r));
  }
  // Keep a level lip, a short steep scarp, then the receiving basin.
  const lip=1-blend(9,20,Math.abs(x-29));
  const cliff=2.47+9.7*blend(-478.9,-482.9,z);
  h=mix(h,cliff,lip*blend(-495,-486,z)*(1-blend(-477,-470,z)));
  if(z>=-458&&z<=-415){
    const r=Math.abs(x-creekX(z))/creekW(z);
    h=mix(h,creekY(z)-.32+.6*blend(.69,1.32,r), (1-blend(1.32,4.4,r))*blend(-458,-450,z));
  }
  // The timber lookout is set into a cut shelf on the western flank.
  const shelf=blend(6.6,4.25,Math.abs(x-8))*blend(5.4,3.29,Math.abs(z+465));
  return mix(h,9.19,shelf);
}
const x0=-102,z0=-618,step=1.5,nx=146,nz=145;
const heights=new Float32Array((nx+1)*(nz+1));
const idx=(i,j)=>i+j*(nx+1);
for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++)heights[idx(i,j)]=elevation(x0+i*step,z0+j*step);
// Interpolate the *same triangle* as the mesh. The path, roots and shore rocks
// use this surface, including between samples where analytic heights diverge.
export function surface(x,z){
  const a=(x-x0)/step,b=(z-z0)/step,i=Math.floor(a),j=Math.floor(b);
  if(i<0||j<0||i>=nx||j>=nz)return .16;
  const u=a-i,v=b-j,k=idx(i,j);
  return heights[k]*(1-Math.max(u,v))+heights[k+nx+2]*Math.min(u,v)+
    (u>v?heights[k+1]*(u-v):heights[k+nx+1]*(v-u));
}
function mesh(root,name,points,indices,colors,kind,material={}){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.94,side:T.DoubleSide,vertexColors:!!colors,...material}));
  m.name=name;m.userData={kind,estimatedDimensions:true};m.receiveShadow=true;m.castShadow=kind!=='water';root.add(m);
  return m;
}
function terrain(root,trees){
  const pos=[],ix=[],colors=[],occlusion=new Float32Array(heights.length);
  // Local ambient shade remains visible with shadows disabled and in the GLB.
  for(const {x,z,r} of trees){
    const i0=Math.round((x-x0)/step),j0=Math.round((z-z0)/step);
    for(let j=j0-5;j<=j0+5;j++)for(let i=i0-5;i<=i0+5;i++){
      if(i<0||i>nx||j<0||j>nz)continue;
      occlusion[idx(i,j)]+=.56*gaussian((x0+i*step-x)/r,(z0+j*step-z)/r);
    }
  }
  const lo=new T.Color('#415931'),hi=new T.Color('#879854'),soil=new T.Color('#796c48');
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
    const x=x0+i*step,z=z0+j*step,k=idx(i,j),y=heights[k];
    const cover=.46+.22*sin(x*.15+z*.07)+.15*cos(z*.31-x*.16)+.11*cos(x*.61+z*.43)+.05*sin(x*3.3+z);
    const grade=hypot(surface(x+1,z)-y,surface(x,z+1)-y);
    const c=lo.clone().lerp(hi,cover).lerp(soil,.7*blend(.6,1.9,grade)).multiplyScalar(1-.69*clamp(occlusion[k]));
    colors.push(c.r,c.g,c.b);pos.push(x,y,z);
    if(i<nx&&j<nz&&rim(x+step/2,z+step/2)>-.75)ix.push(k,k+nx+2,k+1,k,k+nx+1,k+nx+2);
  }
  const m=mesh(root,'Houshan_irregular_terrain_mesh',pos,ix,colors,'terrain');
  m.userData.source=HOUSHAN_EVIDENCE.source;
}
function pond(root,p){
  const v=[p.x,p.y,p.z],ix=[],c=new T.Color('#214d47').toArray(),n=100;
  for(let j=1;j<=9;j++)for(let i=0;i<n;i++){
    const a=tau*i/n,s=j/9,r=shore(p,a)*s*1.025,x=p.x+cos(a)*p.rx*r,z=p.z+sin(a)*p.rz*r;
    v.push(x,p.y,z);
    const shade=.12+.7*s**3+.07*sin(x*.55+z*.3)+.04*cos(z*2);
    c.push(...new T.Color('#214d47').lerp(new T.Color('#709276'),shade).toArray());
    const k=1+(j-1)*n+i,l=1+(j-1)*n+(i+1)%n;
    if(j===1)ix.push(0,l,k);else ix.push(k-n,l,k,k-n,l-n,l);
  }
  const m=mesh(root,p.name,v,ix,c,'water',{roughness:.32});m.userData.sequence=p.sequence;
}
function stream(root,name,first,last,xAt,yAt,wAt,sequence){
  const n=Math.ceil((last-first)*2),v=[],ix=[],c=[];
  for(let j=0;j<=n;j++){
    const z=mix(first,last,j/n),x=xAt(z),w=wAt(z);
    for(let i=-1;i<=1;i++){
      const k=v.length/3;
      v.push(x+i*w,yAt(z),z);c.push(...new T.Color(sequence===1?(i?'#527965':'#375f51'):(i?'#668572':'#345e56')).toArray());
      if(i<1&&j<n)ix.push(k,k+3,k+1,k+1,k+3,k+4);
    }
  }
  const m=mesh(root,name,v,ix,c,'water',{roughness:.32});
  Object.assign(m.userData,{sequence,underRoad:sequence===5});
}

// Sandstone blocks have an undercut, weathered fascia and a bevel. Adjacent
// strata vary in thickness and project progressively farther toward the pool.
function waterside(root,rnd){
  const stone=parts(root,'Houshan_stratified_rock_face',{kind:'rock-face',waterfallCliff:true});
  const bank=parts(root,'Houshan_stone_banks',{kind:'rock-bank'});
  const grass=parts(root,'Houshan_bank_sedges',{kind:'vegetation'});
  const shades=['#786e5d','#998872','#a18d78','#827666','#938370','#665e51'];
  function slab(batch,x,y,z,w,h,d,yaw,wet=false){
    const color=new T.Color(shades[Math.floor(rnd()*shades.length)]).multiplyScalar(wet?.5:1);
    const ring=[[-.51,-.27],[-.35,-.5],[.27,-.51],[.49,-.29],[.5,.32],[.26,.48],[-.32,.51],[-.5,.32]]
      .map(([u,v])=>[u+(rnd()-.5)*.085,v+(rnd()-.5)*.14,rnd()*.12]);
    const tilt=(rnd()-.5)*.25;
    let prev;
    for(const [level,r,brightness] of [[-.54,.84,.45],[-.31,1,.67],[.27,.99,.88],[.45,.87,1.06]]){
      const row=ring.map(([a,b,t])=>{
        const u=a*w*(r+rnd()*.043),v=b*d*(r+rnd()*.066);
        return [x+u*cos(yaw)-v*sin(yaw),y+h*(level+t+a*tilt),z+u*sin(yaw)+v*cos(yaw)];
      });
      if(prev)for(let i=0;i<8;i++){
        const j=(i+1)%8;
        batch.face(prev[i],row[i],row[j],prev[j],color.clone().multiplyScalar(brightness*(.84+rnd()*.24)));
      }
      prev=row;
    }
    for(let i=0;i<8;i++)batch.face([x,y+h*.55,z],prev[(i+1)%8],prev[i],null,color.clone().multiplyScalar(1.12));
  }
  function tuft(x,y,z,s){
    const tint=['#536c2d','#809142','#939844','#566d37','#a79c55'][Math.floor(rnd()*5)];
    for(let i=0;i<8;i++){
      const a=rnd()*tau,h=s*(.5+rnd()*.65),u=sin(a)*h*.46,v=cos(a)*h*.46;
      const base=[x,y,z],a1=[x+u*.41,y+h*.71,z+v*.41],a2=[a1[0]+.09*s*cos(a),a1[1],a1[2]-.09*s*sin(a)];
      grass.face(base,a1,a2,null,tint);grass.face(a1,[x+u,y+h*(.56+.43*rnd()),z+v],a2,null,tint);
    }
  }
  // Solid backing prevents daylight in the fissures even at oblique angles.
  for(let i=0;i<24;i++){
    const x=17+i,top=12.31-.2*Math.max(0,Math.abs(x-29)-8);
    stone.face([x,2.5,-480.8],[x+1,2.5,-480.8],[x+1,top,-480.8],[x,top,-480.8],'#413d34');
  }
  let bottom=2.57;
  for(const [j,h] of [1.33,.65,1.43,.61,1.24,1.04,.54,1.32,.72,.94].entries()){
    let x=10+rnd()*2+j*.44;
    while(x<46-j*.25){
      const w=2.4+rnd()*5.9,mid=x+w/2,y=bottom+h*.5;
      const z=-481.02+(12.4-y)*.43+.48*cos(mid*.64+j*.92)+rnd()*.45+.027*Math.abs(mid-29);
      const wet=Math.abs(mid-25)<4.2||Math.abs(mid-33)<1.7;
      slab(stone,mid,y,z,w*1.14,h*1.29,4.4+rnd()*1.7,(rnd()-.5)*.15,wet);
      if(!wet&&rnd()<.7)for(let k=0;k<4;k++)tuft(mid+rnd()*1.6,y+h*.45,z+2.05,.42+rnd()*.81);
      x+=w;
    }
    bottom+=h;
  }
  for(let i=0;i<84;i++){
    const x=13+rnd()*33;
    if(x>21.8&&x<27.4||x>31.5&&x<34.1)continue;
    tuft(x,12.25,-479.1-rnd()*2.1,.6+rnd()*1.1);
  }
  for(const p of ponds){
    const n=p.sequence===3?89:58;
    for(let i=0;i<n;i++){
      const a=tau*(i+rnd()*.36)/n,r=shore(p,a)*(.96+rnd()*.095),x=p.x+p.rx*r*cos(a),z=p.z+p.rz*r*sin(a);
      if(p.sequence===3&&(z< -474||z> -456&&Math.abs(x-creekX(z))<3.5))continue;
      if(p.sequence===1&&z> -489&&Math.abs(x-28)<8||p.sequence===7&&z< -368&&Math.abs(x-creekX(z))<3.5)continue;
      const w=1.3+rnd()*2.25,h=.5+rnd()*1.18;
      slab(bank,x,p.y+.04,z,w,h,1.4+rnd()*1.6,a+PI/2);
      if(rnd()<.67)tuft(x,p.y+h*.41,z,.41+rnd()*.71);
    }
  }
  for(let z=-450;z<-371;z+=.82){
    if(Math.abs(z-tingyun(creekX(z)))<5.25)continue;
    for(const sign of [-1,1]){
      const x=creekX(z)+sign*(creekW(z)+rnd()*.42);
      slab(bank,x,creekY(z),z,.65+rnd(),.42+rnd()*.52,.76+rnd()*.65,rnd()*PI);
      if(rnd()<.48)tuft(x,creekY(z)+.19,z,.51+rnd()*.61);
    }
  }
  // Smaller eroded shelves and scattered vegetation veil the sides of the fall.
  for(let i=0;i<83;i++){
    const x=10+37*rnd(),y=3.55+rnd()*8.2;
    if(Math.abs(x-25)<3.26||Math.abs(x-33)<1.36)continue;
    const z=-478.95+(12.3-y)*.43+.35*cos(x);
    slab(stone,x,y,z,1.2+rnd()*3.5,.13+rnd()*.37,2.5+rnd()*.57,.12*sin(x),i%3===1);
    if(i%2===0)tuft(x,y+.16,z+.71,.38+rnd()*.73);
  }
  stone.finish();bank.finish();grass.finish();
}
function waterfall(root,rnd){
  for(const p of ponds)pond(root,p);
  stream(root,'Houshan_spillway',-486.8,-477.82,z=>28+(z+487)*.12,z=>12.395+.135*blend(-487,-479,z),z=>4.95+.58*cos(.61*z),1);
  stream(root,'Houshan_grass_creek_upper',-454,-416,creekX,creekY,creekW,4);
  stream(root,'Houshan_creek_under_Tingyun',-416,-406,creekX,creekY,creekW,5);
  stream(root,'Houshan_grass_creek_lower',-406,-367,creekX,creekY,creekW,6);
  const portals=parts(root,'Houshan_culvert_mouths',{kind:'culvert',underRoad:true});
  for(const sign of [-1,1]){
    const z=tingyun(1.5)+sign*5.05;
    portals.box(1.5,.77,z,5.5,.37,1.1,'#958773',-.055);
    for(const x of [-.91,3.91])portals.box(x,.32,z,.69,.84,1.38,'#776c59',-.055);
  }
  portals.finish();
  const spray=parts(root,'Houshan_waterfall_spray',{kind:'foam'});
  const falls=parts(root,'Houshan_waterfall_continuous_curtain',{kind:'waterfall',sequence:2});
  // Each strand runs from the crest to the plunge pool. Give the spray
  // different travel distances at the ledges and an uneven contact line.
  for(const [cx,w,count] of [[24.9,4.6,32],[32.9,1.46,14]]){
    for(let i=0;i<count;i++){
      const x=cx+w*((i+rnd()*.62)/count-.5),width=w/count*(.29+rnd()*.73);
      const phase=rnd()*tau,offset=rnd()*.41;
      const tint=['#cee6e2','#9cbcb9','#7faaa6','#d4ebe6'][Math.floor(rnd()*4)];
      let prev;
      for(let j=0;j<=21;j++){
        const t=j/21,dx=.094*sin(phase+9*t)*t,wx=width*(.41+.31*rnd()+.29*t);
        const y=12.54-9.47*t,z=-477.96+2.35*Math.sqrt(t)+2.71*t+offset+.1*sin(t*18+phase);
        const row=[[x+dx-wx,y,z],[x+dx+wx,y,z+.038]];
        if(prev)falls.face(prev[0],row[0],row[1],prev[1],rnd()<.86?tint:'#d7eae2');
        prev=row;
        if(j>2&&rnd()<.32){
          const a=x+dx+(rnd()-.5)*.8;
          spray.face([a,y,z+.19],[a+.04,y+.16,z+.16],[a+.064,y,z+.2],null,'#e3f6ec');
        }
      }
    }
    for(let i=0;i<165;i++){
      const x=cx+(rnd()-.5)*(w+1.1),z=-472.84+(rnd()-.5)*2.4,r=.04+.23*rnd(),y=3.13+rnd()*.13;
      spray.face([x-r,y,z],[x,y+r,z-r],[x+r,y,z],[x,y,z+r],rnd()<.48?'#bfddd1':'#e3f2ed');
    }
    for(let j=0;j<13;j++){
      const r=1.2+rnd()*5.3,start=rnd()*PI;
      for(let i=0;i<13;i++){
        const q=(a,d)=>[cx+cos(a)*d,3.136,-473.4+sin(a)*d*.74],a=start+.047*i;
        spray.face(q(a,r),q(a+.047,r),q(a+.047,r+.056),q(a,r+.056),'#88ada3');
      }
    }
  }
  const m=falls.finish();Object.assign(m.material,{transparent:true,opacity:.72,roughness:.24,depthWrite:false});
  spray.finish();
}

const paths=[
  [[-39,-418.9],[-39,-441],[-38,-460],[-33,-476],[-23,-484],[-12,-480],[0,-469],[9,-460],[14,-454],[19,-451]],
  [[-33,-476],[-36,-501],[-29,-524],[-17,-534],[0,-533],[24,-524],[49,-518],[64,-501],[71,-473],[61,-451],[47,-444],[32,-440],[22,-422],[22,-416.3]],
  [[-39,-409.3],[-39,-386],[-36,-373],[-42,-355],[-38,-335],[-35,-323]],
  [[-39,-386],[-22,-383],[-5,-384],[18,-380],[33,-371],[54,-369],[84,-375],[112,-379]]
];
function walkways(root){
  const lane=parts(root,'Houshan_stone_path_steps',{kind:'stone-path'});
  for(const [id,points] of paths.entries()){
    const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));
    const n=Math.ceil(curve.getLength()/.66),width=id===0?1.6:1.22;
    const rows=[];
    for(let i=0;i<=n;i++){
      const u=i/n,p=curve.getPointAt(u),t=curve.getTangentAt(u);
      const row=[-width-.18,-width,0,width,width+.18].map(w=>[p.x+w*t.z,p.z-w*t.x]);
      const y=Math.max(...row.map(([x,z])=>surface(x,z)))+.115;
      rows.push({row,y});
    }
    for(let i=0;i<n;i++){
      const a=rows[i],b=rows[i+1],h=Math.max(a.y,b.y);
      const pt=(r,k,y)=>[r.row[k][0],y,r.row[k][1]];
      const paint=['#c2bba8','#b9b5a5','#c9c2ad','#bfb7a8','#b8b09f'][i%5];
      for(const [k,l,dy] of [[0,1,.108],[1,3,0],[3,4,.108]]){
        const y=h+dy,low=Math.min(a.y,b.y)-.16;
        const P=pt(a,k,y),Q=pt(a,l,y),R=pt(b,l,y),S=pt(b,k,y);
        const near=(p,q)=>p.map((v,j)=>mix(v,q[j],.038));
        lane.face(P,Q,R,S,dy?'#9e9583':paint);
        if(!dy)lane.face([P[0],y+.006,P[2]],[Q[0],y+.006,Q[2]],near(Q,R),near(P,S),'#645d4e');
        lane.face(P,pt(a,k,low),pt(a,l,low),Q,'#887e6d');
        lane.face(S,R,pt(b,l,low),pt(b,k,low),'#998f7e');
        if(dy){
          const base=p=>[p[0],surface(p[0],p[2])-.14,p[2]];
          lane.face(P,S,base(S),base(P),'#877e6b');lane.face(Q,base(Q),base(R),R,'#847b69');
        }
      }
    }
  }
  lane.finish();
}
function timber(root,name,x,y,z,bays){
  const p=parts(root,name,{kind:'timber-shelter',confidence:'low',pending:'位置、跨度与屋面形式为照片推估'});
  const w=3.55*bays,d=bays>3?3.8:5.3,eave=y+3.62;
  p.box(x,y-.14,z,w+.88,.36,d+.87,'#ac9f87');
  if(bays<=3){
    for(let i=-3.5;i<=3.5;i+=.7)for(const s of [-1,1]){
      const a=x+i,b=z+s*2.82,h=Math.max(.32,y-surface(a,b)+.55);
      p.box(a,y-.31-h/2,b,.72,h,.39,'#776c58');
    }
    for(const s of [-1,1])p.box(x+s*3.71,y-.76,z,.42,1.17,5.94,'#796e5a');
  }else{
    for(let j=0;j<2*bays+1;j++){
      const a=x-w/2+j*1.775;
      for(const s of [-1,1]){
        const g=new T.BoxGeometry(.118,.131,2.88);
        g.rotateX(s*.48);p.geometry(g.translate(a,eave+.47,z+s*1.26),'#5b3c29');
      }
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<=bays;i++){
      const a=x-w/2+3.55*i,b=z+s*d/2;
      p.box(a,y+1.79,b,.27,3.59,.27,'#69442c');
      p.box(a,y+.22,b,.42,.44,.42,'#827966');
      p.box(a,eave-.28,z,.23,.24,d+1.03,'#69432c');
      if(i<bays&&!(i===1&&s===1))p.box(a+1.77,y+.48,b,3.56,.19,.42,'#8b5c39');
    }
    p.box(x,eave-.14,z+s*d/2,w+.87,.3,.26,'#775037');
    p.box(x,eave,z+s*(d/2+.74),w+1.7,.16,.19,'#604332');
    for(let i=0;i<5;i++){
      const A=(end,k)=>[x+end*(w/2+.84-k*.27),eave+1.56*(k/5)**1.55,z+s*(d/2+.8)*(1-k/5)];
      p.face(A(-1,i),A(1,i),A(1,i+1),A(-1,i+1),i%2?'#4d514c':'#53574f');
      for(const side of [-1,1])p.face(A(side,i),A(side,i+1),[x+side*(w/2+.84),eave,z],null,'#414945');
    }
  }
  p.box(x,eave+1.58,z,w-.6,.21,.29,'#424740');p.finish();
}
function nearLane(x,z,d){
  return paths.some(path=>path.slice(1).some((p,i)=>segmentDistance(x,z,path[i],p)<d));
}
function forestLayout(rnd){
  const trees=[];
  const add=(x,z,r,row=false)=>{
    if(onRoad(x,z,r+.27)||ponds.some(p=>radius(p,x,z)<1.1+r/26))return;
    if(z>-489&&z<-471&&x>9&&x<49||z>-456&&z<-367&&Math.abs(x-creekX(z))<3+r*.4)return;
    if(Math.abs(x-8)<9&&Math.abs(z+465)<7||Math.abs(x+18)<17&&Math.abs(z+383)<5.9)return;
    if(!row&&(nearLane(x,z,2.9)||Math.abs(x+39)<6.5&&z>-465&&z<-416))return;
    if(trees.some(t=>(t.x-x)**2+(t.z-z)**2<(row?2.4:3.86)**2))return;
    trees.push({x,z,y:surface(x,z),r,row});
  };
  for(let k=0;k<10;k++)for(const sign of [-1,1])add(-39+sign*(2.8+rnd()*.32),-421.7-k*4.37,2.46+rnd()*.64,true);
  for(let i=0;i<2700;i++){
    const x=-96+rnd()*203,z=-611+rnd()*193;
    if(rim(x,z)<1.8||z<-516&&hypot(x+12,z+536)<11)continue;
    add(x,z,2.25+2.24*rnd()+.49*cos(.14*x+.106*z));
  }
  for(let i=0;i<950;i++){
    const x=-102+rnd()*208,z=-405+rnd()*84;
    if(z<tingyun(x)+6||z>-315-.18*(x+50)||nearLane(x,z,3))continue;
    add(x,z,2.15+2.12*rnd());
  }
  return trees;
}
// Radially distorted crowns with a darker underside, random yaw and side boughs.
// Colours are kept on vertices and instances so the exported GLB needs no maps.
export function crownShape(detail=1){
  const g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,c=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=sin(8*x+4*z)*cos(6*z-3*y)+.49*sin(12*y+3*x);
    const s=1+.135*f;
    p.setXYZ(i,x*s,y*(1+.092*f),z*s);
    const light=.77+y*.25+.07*f;
    c.push(light*.95,light,light*.86);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();
  const normal=g.attributes.normal,radial=new T.Vector3(),normalAt=new T.Vector3();
  for(let i=0;i<p.count;i++){
    radial.fromBufferAttribute(p,i).normalize();
    normalAt.fromBufferAttribute(normal,i).lerp(radial,.76).normalize();
    normal.setXYZ(i,...normalAt.toArray());
  }
  return g;
}
function forest(root,trees,rnd){
  const d=new T.Object3D(),n=trees.length;
  const layer=(name,geo,count,kind)=>{
    const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:1,vertexColors:!!geo.attributes.color}),count);
    m.name='Houshan_'+name;m.castShadow=m.receiveShadow=true;
    m.userData={kind,estimatedDimensions:true,terrainAttached:true};root.add(m);return m;
  };
  const trunks=layer('slope_tree_trunks',new T.CylinderGeometry(.62,1,1,7),n,'vegetation-trunk');
  const crowns=layer('slope_tree_crowns',crownShape(2),n,'vegetation');
  const lobes=layer('lateral_boughs',crownShape(1),3*n,'vegetation');
  const shrubs=layer('understory',crownShape(1),n,'understory');
  const branches=layer('branches',new T.CylinderGeometry(.42,1,1,5),n*2,'branches');
  const bases=layer('path_tree_white_bases',new T.CylinderGeometry(.92,1,1,8),trees.filter(t=>t.row).length,'bark');
  const colors=['#476b43','#63824b','#436747','#587349','#73874b','#3a5b42','#577c46','#798d51','#506e42'];
  const set=(m,i,x,y,z,a,b,c,tint,yaw=0,lean=0)=>{
    d.position.set(x,y,z);d.scale.set(a,b,c);d.rotation.set(0,yaw,lean,'YXZ');d.updateMatrix();
    m.setMatrixAt(i,d.matrix);m.setColorAt(i,new T.Color(tint));
  };
  let white=0;
  trees.forEach(({x,y,z,r,row},i)=>{
    const h=(row?7.35:2.9+r*.9)+rnd()*2.5,rad=row?.207:.134+.045*r;
    const hue=colors[Math.floor(rnd()*colors.length)],yaw=rnd()*tau;
    set(trunks,i,x,y+h*.5-.47,z,rad,h+1.14,rad,row?'#948779':'#614e3b');
    if(row)set(bases,white++,x,y+.72,z,rad*1.05,1.68,rad*1.05,'#dedbd0');
    set(crowns,i,x,y+h+r*.42,z,r,r*(.88+rnd()*.45),r*.93,hue,yaw);
    for(let j=0;j<2;j++){
      const a=yaw+j*2.48,u=cos(a),v=-sin(a),q=r*(.61+rnd()*.19);
      set(lobes,3*i+j,x+r*.52*u,y+h+r*(rnd()*.42-.16),z+r*.52*v,q,q*.96,q*.91,hue,a);
      set(branches,2*i+j,x+r*.19*u,y+h-r*.47,z+r*.19*v,rad*.68,r*.97,rad*.68,'#625540',a,-.47);
    }
    set(lobes,3*i+2,x-.49*r*cos(yaw+1.3),y+h+.66*r,z+.49*r*sin(yaw+1.3),.64*r,.78*r,.58*r,hue,yaw+1.3);
    const sx=row?x+Math.sign(x+39)*.88:x+.67*cos(yaw),sz=z+.64*sin(yaw);
    const limit=nearLane(sx,sz,4.4)?.59:1;
    set(shrubs,i,sx,surface(sx,sz)+.42,sz,(1.15+rnd())*limit,(.5+rnd()*.96)*limit,(1+rnd()*.75)*limit,colors[(i+4)%colors.length],yaw);
  });
  // Use clustered willow-like sprigs on the wet rock and on the path verges.
  const patches=[];
  const foliage=randomSource(6116);
  function patch(x,y,z,s){
    for(let j=0;j<6;j++){
      const a=foliage()*tau,dr=foliage()*s*.86;
      const px=x+dr*cos(a),pz=z+dr*sin(a),r=s*(.32+foliage()*.49);
      const py=z< -482||x<0?surface(px,pz)+r*.32:y;
      patches.push([px,py,pz,r]);
    }
  }
  for(let i=0;i<109;i++){
    const x=10+foliage()*38,y=3.9+foliage()*8.3;
    if(Math.abs(x-25)<3.64||Math.abs(x-33)<1.74)continue;
    if(x>17&&x<39&&foliage()<.72)continue;
    patch(x,y,-478.29+(12.35-y)*.43,.33+foliage()*.94);
  }
  for(let i=0;i<130;i++){
    const x=8+foliage()*43,z=-483-foliage()*31;
    if(radius(ponds[0],x,z)<1.08||z>-488&&x>21&&x<36)continue;
    patch(x,surface(x,z),z,.8+foliage()*1.6);
  }
  for(let i=0;i<51;i++){
    const z=-422-i*.96;
    for(const sign of [-1,1]){
      const x=-39+sign*(2.95+foliage()*1.2)+Math.max(0,-441-z)*.075;
      if(!nearLane(x,z,2.94))patch(x,surface(x,z),z,.54+foliage()*.59);
    }
  }
  const clumps=layer('streamside_foliage',crownShape(1),patches.length,'understory');
  for(const [i,[x,y,z,r]] of patches.entries())set(clumps,i,x,y,z,r,r*.83,r*.9,colors[i%colors.length],i*2.4);
  root.userData.slopeTreeCount=n;
}
export function buildHoushan(){
  const root=new T.Group();root.name='Houshan_and_Xingtan_photo_based';
  root.userData={...HOUSHAN_EVIDENCE,district:11,landmarkId:'houshan'};
  const trees=forestLayout(randomSource(91067));
  terrain(root,trees);waterfall(root,randomSource(213));waterside(root,randomSource(307));
  walkways(root);
  timber(root,'Houshan_Wangpu_pavilion',8,9.58,-465,2);
  timber(root,'Houshan_Huilangge',-18,.69,-383,7);
  forest(root,trees,randomSource(2765));root.updateMatrixWorld(true);return root;
}
