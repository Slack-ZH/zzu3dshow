import * as THREE from './vendor/three.module.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

// North is -Z. The 2019 map distinguishes the bathhouse to the north and
// Zhengweiju to the south. At 1:34 that southern neighbour's sign is just
// beyond the left-hand glazed return. The paved forecourt is to the east.
const mapCenter=[208,2322];
export const HEYUAN_CANTEEN_EVIDENCE={
 district:9,mapCenter,map:'assets/campus-map.jpg',crossCheckMap:'assets/campus-map-2019.png',
 referenceImages:['assets/campus-exterior-2026-11-20/dy7680434231596113317-095.jpg','assets/campus-vr-2026-12-17/dorm-he.jpg','assets/dorm-aerial-2026-11-22/he-20260111.jpg'],
 video:'https://www.douyin.com/video/7680434231596113317',seconds:[94,95,96],
 published:'2026-09-01',captureDate:null,modelIsSurveyed:false,
 observed:['Long dark-framed glass shopfront with blue bands','Gold signs above the doors and on the transom','Pale steps and projecting glazed corner at the south end','Red upper walls with rectangular dark windows, light piers and short roof rails'],
 estimated:['Shopfront assigned to eastern forecourt using map and sign of southern neighbour','Registration within the mapped roof, roof height, post centres, number and widths of obscured bays, stair rise and door angles'],
 excluded:['Unseen shopfront continuation and interiors','The adjacent bathhouse and Zhengweiju building']
};

const colours={
 red:'#984f49',brickShadow:'#7d4643',coping:'#c6b4a0',pier:'#d5c9b7',roof:'#a99c87',
 frame:'#322e2d',rail:'#565451',glass:'#47626b',transom:'#728792',darkGlass:'#394749',
 blue:'#3789a8',gold:'#d7aa53',goldDark:'#9c763f',tread:'#c2bbb2',riser:'#afa9a1',paving:'#afa497'
};

// Outlines of the distinct characters on the two photographed signs,
// from Noto Sans SC. Stored as short paths so the same lettering is present in
// the browser, the GLB and offline exports without a font or texture loader.
function signShape(character){
 const path=new THREE.ShapePath();
 const ops=glyphs[character].match(/[MLQZ][^MLQZ]*/g);
 for(const op of ops){
  const cmd=op[0],args=op.slice(1).trim().split(/ +/).map(v=>Number(v)/100);
  if(cmd==='M')path.moveTo(...args);
  else if(cmd==='L')path.lineTo(...args);
  else if(cmd==='Q')path.quadraticCurveTo(...args);
  else path.currentPath.closePath();
 }
 return path.toShapes(false);
}

export function buildHeyuanCanteen(){
 const root=new THREE.Group();
 root.name='Heyuan_first_canteen';
 root.position.set((mapCenter[0]/1920-.5)*1000,0,(mapCenter[1]/3859-.5)*2010);
 // Local +X goes north along the building. Local +Z faces the forecourt.
 root.rotation.y=Math.PI/2-.018;
 root.scale.set(1.022,1,1.13);
 root.userData={...HEYUAN_CANTEEN_EVIDENCE,source:'photo-and-official-map'};
 const groups=new Map(),materials=new Map();
 function add(part,colour,geometry){
  if(!groups.has(part))groups.set(part,new Map());
  const bucket=groups.get(part);
  if(!bucket.has(colour))bucket.set(colour,[]);
  if(geometry.index){const flat=geometry.toNonIndexed();geometry.dispose();geometry=flat;}
  geometry.deleteAttribute('uv');
  bucket.get(colour).push(geometry);
 }
 function box(part,color,x0,x1,y0,y1,z0,z1){
  const geo=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0);
  geo.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  add(part,color,geo);
 }
 function sign(text,size,startX,baseline,front,pitch){
  for(const [i,char] of Array.from(text).entries()){
   const geom=new THREE.ExtrudeGeometry(signShape(char),{depth:.045/size,bevelEnabled:false,curveSegments:3});
   geom.scale(size,size,size);geom.translate(startX+i*pitch,baseline,front);
   add('Heyuan_storefront_letters','gold',geom);
  }
 }
 const low=.50, head=4.30, ceiling=6.94;
 const shell='Heyuan_canteen_envelope',upper='Heyuan_red_upper_wall',window='Heyuan_upper_windows';
 const front='Heyuan_glass_storefront',turn='Heyuan_projecting_return',steps='Heyuan_entry_steps';
 const back=-13.5,frontZ=12.5,left=-22.4,right=22.4;
 const start=-17.22,end=13.80;
 box(shell,'riser',left,right,-1,.04,back,frontZ);
 box(shell,'roof',left,right,.04,low,back,frontZ);
 box(shell,'brickShadow',left,right,low,ceiling,back,back+.22);
 box(shell,'brickShadow',left,left+.21,low,ceiling,back+.22,frontZ);
 box(shell,'brickShadow',right-.21,right,low,ceiling,back+.22,frontZ);
 box(shell,'roof',left,right,ceiling,ceiling+.19,back,frontZ);
 box(shell,'red',end,right-.21,low,ceiling,frontZ-.18,frontZ);
 box(shell,'coping',end,right,ceiling+.19,ceiling+.29,frontZ-.30,frontZ+.09);
 // Upper glazing sits behind real wall openings. Between the photographed
 // piers the three-pane bands share opaque heads and sills.
 const n=6,bay=(end-start)/n;
 box(upper,'red',start,end,head,4.61,frontZ-.26,frontZ);
 box(upper,'red',start,end,6.09,ceiling,frontZ-.26,frontZ);
 for(let i=0;i<n;i++){
  const a=start+i*bay,b=a+bay,lo=a+.36,hi=b-.30;
  box(upper,'red',a,lo,4.61,6.09,frontZ-.26,frontZ);
  box(upper,'red',hi,b,4.61,6.09,frontZ-.26,frontZ);
  box(window,'darkGlass',lo,hi,4.61,6.09,frontZ-.25,frontZ-.20);
  for(let j=1;j<3;j++)box(window,'frame',lo+j*(hi-lo)/3-.035,lo+j*(hi-lo)/3+.035,4.61,6.09,frontZ-.20,frontZ-.12);
  if(i>0&&i%2===0)box(upper,'pier',a-.14,a+.17,head,ceiling+.17,frontZ,frontZ+.08);
 }
 // Along the top edge the parapet is interrupted by short stretches of open railing.
 const spans=[[start,-12.8],[-10,5.0],[7.8,end]];
 for(const [a,b] of spans){
  box(upper,'red',a,b,ceiling+.19,7.91,frontZ-.25,frontZ);
  box(upper,'coping',a-.03,b+.03,7.91,8.00,frontZ-.31,frontZ+.04);
 }
 for(const [a,b] of [[-12.8,-10],[5.0,7.8]]){
  for(const y of [7.43,7.66,7.90])box(upper,'rail',a,b,y,y+.045,frontZ-.13,frontZ-.08);
  box(upper,'rail',(a+b)/2-.03,(a+b)/2+.03,ceiling+.19,7.94,frontZ-.18,frontZ-.13);
 }
 // Ground-level glazing is in front of the upper wall, with dark jambs,
 // separated transoms and narrow blue markings across the door glass.
 const face=13.02,transomY=2.94,glassDepth=.045;
 box(front,'frame',start,end,head-.18,head,frontZ-.26,face+.12);
 box(front,'frame',start,end,transomY-.055,transomY+.055,face-.15,face+.03);
 const panes=12,pitch=(end-start)/panes,jamb=.075;
 for(let i=0;i<panes;i++){
  const a=start+i*pitch,b=a+pitch;
  box(front,'frame',a,a+jamb,low,head-.18,face-.13,face+.045);
  box(front,'transom',a+jamb,b,transomY+.055,head-.18,face-glassDepth,face);
  if(i===9){
   // The camera approaches a dark door opening next to the signed glass.
   box(front,'darkGlass',a+jamb,b,low,transomY-.055,face-.72,face-.67);
   box(front,'frame',a+jamb,a+jamb+.055,low,transomY-.055,face-.67,face);
   box(front,'frame',b-.055,b,low,transomY-.055,face-.67,face);
   continue;
  }
  box(front,i%3===0?'darkGlass':'glass',a+jamb,b,low+.09,transomY-.055,face-glassDepth,face);
  box(front,'frame',a+jamb,b,low,low+.09,face-.12,face+.025);
  if(i!==8&&i!==10)box(front,'blue',a+jamb,b,1.41,1.46,face,face+.008);
  if(i===3||i===6||i===10)box(front,'coping',b-.20,b-.17,1.18,1.53,face+.008,face+.063);
 }
 box(front,'frame',end-.075,end,low,head-.18,face-.13,face+.045);
 box(front,'frame',start+pitch*2,start+pitch*6,transomY+.055,head-.18,face+.006,face+.09);
 // The gold text is on the glazing and along the upper edge of the canopy.
 const plaqueX=start+pitch*8+.28;
 sign('匆匆那年',.46,plaqueX,3.68,face+.014,.49);
 sign('一楼餐厅',.46,plaqueX,3.15,face+.014,.49);
 sign('荷园一餐厅',.73,start+pitch*2.4,head+.02,face+.07,1.40);

 // Short projecting red wing terminates the south end of the glazed strip.
 const tip=15.02,openingL=left+.52,openingR=start-.48;
 box(turn,'red',left,openingL,low,7.75,frontZ-.05,tip);
 box(turn,'red',openingR,start,low,7.75,frontZ-.05,tip);
 box(turn,'red',openingL,openingR,6.86,7.75,frontZ-.05,tip);
 box(turn,'coping',left-.02,start+.02,7.75,7.85,frontZ-.05,tip+.035);
 box(turn,'darkGlass',openingL,openingR,low,6.86,tip-.40,tip-.34);
 const centre=(openingL+openingR)/2;
 box(turn,'frame',centre-.055,centre+.055,low,6.86,tip-.34,tip-.23);
 box(turn,'frame',openingL,openingR,3.80,3.91,tip-.34,tip-.23);
 box(turn,'red',left,start,ceiling+.19,8.90,9.85,frontZ);
 box(turn,'coping',left-.06,start+.06,8.90,9.00,9.80,frontZ+.05);
 // Three treads run parallel to the storefront; split solids at the risers.
 const rise=(low-.08)/3;
 box(steps,'tread',left,right,.05,.08,tip+.85,tip+5.20);
 box(steps,'tread',start,end,.05,low,frontZ,face+1.14);
 for(let j=1;j<=2;j++){
  const near=face+1.14+(j-1)*.43;
  box(steps,'tread',start,end,.05,low-j*rise,near,near+.43);
 }
 box(steps,'paving',start,end,.05,.08,face+2.00,tip+.85);
 // The short metal guard sits on the landing at the return shown in the left of the photo.
 box(steps,'tread',left,start,.05,low,frontZ,tip+.65);
 for(const y of [low+.32,low+.55,low+.80])box(steps,'rail',left+.25,start-.40,y,y+.045,tip+.51,tip+.56);
 for(const x of [left+.25,(left+start)/2,start-.45])box(steps,'rail',x,x+.05,low,low+.84,tip+.46,tip+.51);
 // January north-up trace: short raised rear wing, perpendicular bands
 // across the south roof and the lower unstriped field above the entrance.
 const rear='Heyuan_raised_rear',south='Heyuan_south_roof_bands',roofY=ceiling+.19;
 box(rear,'red',-1.4,right,roofY,10.15,back,-3.45);
 box(rear,'coping',-1.4,right,10.15,10.34,back,-3.45);
 box(rear,'roof',-1.1,right-.3,10.34,10.41,back+.3,-3.75);
 for(let j=0;j<10;j++){
  const x=-.84+2.26*j;
  box(rear,'darkGlass',x,x+1.36,8.26,9.44,-3.45,-3.38);
  box(rear,'pier',x+.65,x+.71,8.26,9.44,-3.38,-3.32);
 }
 box(south,'red',left,-1.4,roofY,8.47,back,9.75);
 box(south,'coping',left,-1.4,8.47,8.66,back,9.75);
 box(south,'roof',left+.36,-1.76,8.66,8.7,back+.35,9.4);
 for(let j=0;j<4;j++){
  const x=left+1.35+4.86*j;
  box(south,'rail',x,x+2.02,8.7,9.19,back+1.2,8.9-j*.32);
 }
 for(const x of [2.2,4.5,6.8,14.4,16.7]){
  box(rear,'coping',x,x+1.4,roofY,7.86,.05,2.22);
  box(rear,'rail',x+.2,x+1.2,7.86,7.91,.29,1.99);
 }
 root.updateMatrix();
 // Derive the registered envelope from the same local wall lines as the
 // rendered shell, including the projecting glass corner and the entry.
 root.userData.footprints=[[ [left,back],[right,back],[right,frontZ],[end,frontZ],
   [end,face+2],[start,face+2],[start,tip+.65],[left,tip+.65] ].map(([x,z])=>{
    const v=new THREE.Vector3(x,0,z).applyMatrix4(root.matrix);return [v.x,v.z];
 })];
 for(const [part,byColor] of groups){
  const group=new THREE.Group();group.name=part;
  for(const [key,items] of byColor){
   if(!materials.has(key))materials.set(key,new THREE.MeshStandardMaterial({
    color:colours[key],roughness:['glass','transom','darkGlass'].includes(key)?.36:.86
   }));
   const mesh=new THREE.Mesh(mergeGeometries(items,false),materials.get(key));
   mesh.name=part+'_'+key;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
   items.forEach(g=>g.dispose());
  }
  root.add(group);
 }
 return root;
}

// Scaled to a 100-unit em. Q holds one quadratic control and its endpoint.
const glyphs={
 荷:'M35 56L95 56L95 46L35 46ZM76 51L87 51L87 3Q87 -1 86 -3Q84 -5 81 -6Q78 -8 74 -8Q69 -8 63 -8Q63 -6 62 -3Q60 0 59 2Q62 2 65 2Q68 1 71 1Q73 1 74 1Q75 2 76 2Q76 2 76 4ZM25 61L35 58Q32 51 28 44Q23 38 19 32Q14 27 9 23Q9 24 7 25Q6 27 5 29Q4 31 3 32Q9 37 15 45Q21 53 25 61ZM41 39L69 39L69 10L41 10L41 18L59 18L59 30L41 30ZM36 39L46 39L46 4L36 4ZM6 78L95 78L95 68L6 68ZM27 85L38 85L38 60L27 60ZM62 85L73 85L73 60L62 60ZM16 39L27 49L27 49L27 -9L16 -9Z',
 园:'M35 44L45 44Q44 37 44 31Q43 25 41 21Q38 16 35 13Q31 10 24 7Q24 9 22 11Q20 14 19 15Q26 17 29 21Q33 25 34 30Q35 36 35 44ZM53 44L62 44L62 21Q62 19 62 19Q63 18 64 18Q64 18 65 18Q66 18 66 18Q67 18 68 18Q69 18 69 18Q70 18 70 19Q71 19 71 21Q71 23 72 28Q73 27 75 26Q78 25 79 24Q79 19 78 15Q77 12 75 11Q73 10 70 10Q70 10 69 10Q67 10 66 10Q65 10 64 10Q63 10 62 10Q58 10 56 11Q54 12 54 14Q53 17 53 21ZM21 46L78 46L78 37L21 37ZM27 63L73 63L73 54L27 54ZM8 80L93 80L93 -9L82 -9L82 70L18 70L18 -9L8 -9ZM14 6L86 6L86 -4L14 -4Z',
 一:'M4 45L96 45L96 33L4 33Z',
 餐:'M24 85L33 85L33 67L24 67ZM28 80L50 80L50 74L28 74ZM53 81L84 81L84 73L53 73ZM18 73L26 71Q23 67 19 62Q14 58 8 54Q7 55 6 57Q4 59 3 60Q8 62 12 66Q16 70 18 73ZM19 70L41 70L41 64L14 64ZM39 70L40 70L42 71L48 67Q44 60 38 55Q32 50 25 46Q18 42 10 39Q9 41 8 43Q6 45 5 46Q12 48 18 51Q25 55 31 59Q36 64 39 69ZM82 81L84 81L85 81L91 78Q88 71 84 65Q79 60 73 56Q67 52 60 49Q59 51 58 53Q56 55 55 57Q61 58 66 62Q72 65 76 69Q80 74 82 79ZM15 56L20 60Q23 59 25 57Q28 55 30 54L24 49Q23 51 20 53Q17 55 15 56ZM53 66L58 72Q64 69 71 66Q77 62 83 59Q89 55 92 52L86 45Q82 49 77 52Q71 56 65 60Q59 63 53 66ZM28 35L78 35L78 10L28 10L28 16L68 16L68 29L28 29ZM82 16L89 11Q85 8 81 5Q77 2 73 -1L67 3Q70 5 72 7Q75 9 78 12Q80 14 82 16ZM28 25L71 25L71 20L28 20ZM43 40L52 42Q54 39 55 37Q57 34 58 32L49 30Q48 32 47 35Q45 37 43 40ZM53 53Q56 50 61 48Q66 45 72 43Q78 40 85 39Q91 37 97 36Q96 35 94 32Q93 30 92 28Q85 29 79 31Q72 34 66 36Q60 39 55 43Q49 46 45 50ZM50 58L58 54Q52 47 44 42Q36 37 28 33Q19 29 10 26Q9 28 7 30Q5 32 4 34Q13 36 21 40Q30 43 38 48Q45 52 50 58ZM47 7L52 12Q57 11 62 9Q67 8 72 6Q77 4 82 2Q86 0 89 -2L84 -9Q81 -7 76 -5Q72 -3 67 -1Q62 1 57 3Q52 5 47 7ZM21 -8L21 -2L25 1L54 4Q53 3 53 0Q53 -2 53 -3Q43 -5 37 -5Q31 -6 28 -7Q25 -7 23 -7Q22 -8 21 -8ZM21 -8Q21 -7 20 -4Q19 -2 18 -1Q19 0 21 1Q23 3 23 6L23 35L33 35L33 0Q33 0 32 -1Q30 -1 29 -2Q27 -3 25 -4Q23 -5 22 -6Q21 -7 21 -8Z',
 厅:'M17 79L95 79L95 69L17 69ZM12 79L22 79L22 42Q22 37 22 30Q22 23 21 16Q19 9 17 3Q15 -4 11 -9Q11 -8 9 -6Q7 -5 6 -4Q4 -3 3 -2Q6 3 8 8Q10 14 11 20Q11 25 12 31Q12 37 12 42ZM27 56L94 56L94 46L27 46ZM57 51L68 51L68 4Q68 0 67 -3Q66 -5 63 -6Q59 -8 54 -8Q49 -8 42 -8Q42 -6 41 -3Q40 0 39 3Q42 2 45 2Q49 2 51 2Q54 2 55 2Q56 2 57 3Q57 3 57 5Z',
 匆:'M23 69L85 69L85 59L23 59ZM81 69L92 69Q92 69 92 68Q92 67 92 66Q92 64 92 64Q91 47 91 35Q90 23 89 15Q88 8 87 3Q86 -1 85 -3Q83 -6 81 -7Q79 -8 76 -8Q73 -9 69 -9Q65 -9 61 -8Q61 -6 60 -3Q59 0 57 2Q62 2 65 2Q69 2 71 2Q72 2 73 2Q74 2 75 3Q76 5 77 9Q78 13 79 20Q79 28 80 39Q81 50 81 67ZM26 85L37 82Q34 73 30 65Q26 57 21 49Q17 42 11 37Q10 38 9 39Q7 41 5 42Q3 43 2 44Q7 49 12 55Q16 62 20 69Q23 77 26 85ZM40 65L50 63Q45 43 36 27Q27 11 14 0Q13 1 12 3Q10 4 9 5Q7 7 6 8Q18 17 27 32Q35 47 40 65ZM60 65L71 64Q69 48 65 34Q61 21 54 10Q48 -1 39 -8Q38 -7 37 -6Q35 -5 33 -3Q32 -2 30 -1Q39 5 45 15Q51 25 55 38Q58 50 60 65ZM18 40L25 48Q31 45 38 42Q45 39 51 35Q58 32 63 28Q69 24 73 20L66 11Q62 15 57 19Q51 23 45 27Q38 31 32 34Q25 37 18 40Z',
 那:'M5 80L45 80L45 70L5 70ZM6 56L46 56L46 47L6 47ZM5 34L45 34L45 25L5 25ZM40 80L51 80Q51 80 51 79Q51 77 51 76Q51 75 51 74Q50 58 50 46Q50 35 50 26Q50 18 50 12Q49 7 49 3Q48 0 47 -1Q46 -4 44 -5Q42 -6 40 -7Q38 -7 35 -7Q32 -7 28 -7Q28 -5 27 -2Q26 2 25 4Q28 4 30 4Q33 4 34 4Q36 4 36 4Q37 4 38 6Q38 7 39 11Q39 15 40 23Q40 32 40 45Q40 58 40 77ZM19 76L29 76Q29 62 28 49Q28 37 26 26Q24 16 21 7Q17 -2 12 -9Q11 -8 9 -6Q8 -5 6 -3Q4 -2 3 -1Q8 5 12 13Q15 21 16 31Q18 40 18 52Q19 63 19 76ZM58 80L89 80L89 70L68 70L68 -8L58 -8ZM85 80L87 80L89 80L96 75Q93 68 90 60Q86 52 83 46Q88 41 90 37Q93 33 94 29Q95 26 95 22Q95 17 93 14Q92 10 89 8Q88 7 86 7Q84 6 82 6Q80 6 77 5Q75 5 72 6Q72 8 71 11Q70 13 69 15Q72 15 74 15Q76 15 77 15Q78 15 80 15Q81 16 82 16Q84 17 84 19Q85 21 85 23Q85 28 82 33Q80 38 72 44Q74 48 76 52Q78 57 80 61Q81 66 83 70Q84 73 85 76Z',
 年:'M26 85L36 82Q34 75 30 68Q26 61 22 55Q18 49 13 44Q12 45 11 46Q9 48 7 49Q6 50 4 51Q9 55 13 60Q17 66 20 72Q24 78 26 85ZM27 73L91 73L91 63L22 63ZM20 50L88 50L88 40L31 40L31 18L20 18ZM4 23L96 23L96 13L4 13ZM50 68L61 68L61 -9L50 -9Z',
 楼:'M38 66L95 66L95 58L38 58ZM37 31L95 31L95 22L37 22ZM61 85L71 85L71 39L61 39ZM42 79L50 82Q51 79 54 76Q56 72 57 69L48 65Q47 68 45 72Q43 76 42 79ZM83 83L92 79Q90 76 87 72Q85 68 83 66L76 69Q77 71 78 73Q80 76 81 78Q82 81 83 83ZM60 63L67 60Q64 55 60 51Q56 46 51 43Q46 39 42 37Q41 38 39 40Q37 43 35 44Q40 46 44 49Q49 52 53 55Q57 59 60 63ZM72 62Q75 59 79 56Q83 53 88 50Q93 47 97 45Q95 44 93 41Q92 39 90 37Q86 40 81 43Q77 47 73 51Q68 55 65 59ZM42 11L48 18Q57 15 65 12Q74 9 81 5Q89 2 94 -1L87 -8Q82 -5 75 -2Q68 1 59 5Q51 8 42 11ZM76 25L86 23Q84 16 80 11Q76 5 71 2Q65 -2 57 -4Q49 -7 38 -8Q38 -6 37 -4Q36 -1 34 0Q47 1 55 4Q64 7 69 12Q74 17 76 25ZM5 66L35 66L35 56L5 56ZM17 85L26 85L26 -9L17 -9ZM17 59L23 57Q22 51 20 44Q19 37 17 31Q15 25 12 20Q10 14 8 10Q7 12 6 14Q5 16 4 17Q3 19 3 21Q5 24 7 28Q9 33 11 38Q13 43 14 49Q16 54 17 59ZM26 53Q27 52 28 50Q30 47 32 44Q34 41 36 39Q37 36 38 35L32 28Q31 30 30 33Q28 36 27 39Q25 42 23 45Q22 48 21 49ZM42 11Q45 15 48 19Q51 24 53 29Q56 34 58 39L68 37Q66 32 64 28Q61 23 59 18Q56 14 54 11Z'
};
