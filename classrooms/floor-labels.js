import {Matrix4,Vector3} from '../vendor/three.module.js';

const previousLayouts = new WeakMap();
const viewMatrix = new Matrix4();
const projected = new Vector3();
const directions = [[0,-1],[0,1],[-.7,-.7],[.7,-.7],[-.7,.7],[.7,.7],[-1,0],[1,0]];

function intersectionArea(left, top, width, height, box) {
  const w = Math.min(left + width, box.right) - Math.max(left, box.left);
  const h = Math.min(top + height, box.bottom) - Math.max(top, box.top);
  return Math.max(0,w) * Math.max(0,h);
}

// Distance to clear a projected bay, allowing for the full size of the button.
function clearDistance(pin, dx, dy) {
  const {bay}=pin;
  const exitX=dx>0?(bay.right+pin.width/2-pin.x)/dx:dx<0?(bay.left-pin.width/2-pin.x)/dx:Infinity;
  const exitY=dy>0?(bay.bottom+pin.height/2-pin.y)/dy:dy<0?(bay.top-pin.height/2-pin.y)/dy:Infinity;
  return Math.max(0,Math.min(exitX,exitY))+3;
}

function choosePosition(pin, width, height, blockers) {
  const halfW = pin.width / 2, halfH = pin.height / 2;
  let best;
  for (const reach of [0,12,26,44,70,100]) {
    for (const [dx,dy] of directions) {
      const distance=clearDistance(pin,dx,dy)+reach;
      const x = Math.max(halfW+3,Math.min(width-halfW-3,pin.x + dx*distance));
      const y = Math.max(halfH+3,Math.min(height-halfH-3,pin.y + dy*distance));
      const left=x-halfW, top=y-halfH;
      let cost=Math.hypot(x-pin.x,y-pin.y);
      for (const box of blockers) cost+=intersectionArea(left,top,pin.width,pin.height,box)*50;
      if (!best || cost<best.cost) best={x,y,cost};
    }
  }
  return best;
}

export function positionFloorLabels(entries,camera,width,height,protectedAreas=[]) {
  if (!entries.length || !width || !height) return;
  const layer=entries[0].label.parentElement, workspace=layer?.parentElement;
  if (!workspace) return;
  viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const listOpen=workspace.classList.contains('floor-list-open');
  let last=previousLayouts.get(entries);
  if (last && last.width===width && last.height===height && last.listOpen===listOpen && last.matrix.equals(viewMatrix)) return;
  if (!last) {
    last={matrix:new Matrix4()};
    previousLayouts.set(entries,last);
  }
  last.matrix.copy(viewMatrix);
  Object.assign(last,{width,height,listOpen});
  const bounds=layer.getBoundingClientRect();
  const blockers=[];
  for (const node of workspace.querySelectorAll('#detail,.map-heading,.map-top,.controls,.mode,.floor-preview-list-toggle')) {
    if (!node.getClientRects().length || getComputedStyle(node).visibility==='hidden') continue;
    const r=node.getBoundingClientRect();
    blockers.push({left:r.left-bounds.left-3,top:r.top-bounds.top-3,right:r.right-bounds.left+3,bottom:r.bottom-bounds.top+3});
  }
  const pins=[];
  for(const polygon of protectedAreas){
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(const point of polygon){
      projected.copy(point).project(camera);
      const x=(1+projected.x)*width/2, y=(1-projected.y)*height/2;
      left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
    }
    blockers.push({left,right,top,bottom});
  }
  for (const {anchor,label,outline} of entries) {
    projected.copy(anchor).project(camera);
    const visible=Math.abs(projected.x)<=1 && Math.abs(projected.y)<=1 && Math.abs(projected.z)<=1;
    label.hidden=!visible;
    if (!visible) continue;
    const x=(1+projected.x)*width/2,y=(1-projected.y)*height/2;
    const bay={left:x-2,right:x+2,top:y-2,bottom:y+2};
    for (const corner of outline || []) {
      projected.copy(corner).project(camera);
      const cx=(1+projected.x)*width/2,cy=(1-projected.y)*height/2;
      bay.left=Math.min(bay.left,cx-2); bay.right=Math.max(bay.right,cx+2);
      bay.top=Math.min(bay.top,cy-2); bay.bottom=Math.max(bay.bottom,cy+2);
    }
    blockers.push(bay);
    pins.push({label,x,y,bay,width:label.offsetWidth,height:label.offsetHeight});
  }
  for (const pin of pins) {
    const {x,y}=choosePosition(pin,width,height,blockers);
    const dx=pin.x-x,dy=pin.y-y;
    const edge=Math.min(1,dx?pin.width/2/Math.abs(dx):Infinity,dy?pin.height/2/Math.abs(dy):Infinity);
    const style=pin.label.style;
    style.left=x+'px';
    style.top=y+'px';
    style.setProperty('--lead-x',dx*edge+'px');
    style.setProperty('--lead-y',dy*edge+'px');
    style.setProperty('--lead-length',Math.hypot(dx,dy)*(1-edge)+'px');
    style.setProperty('--lead-angle',Math.atan2(dy,dx)+'rad');
    blockers.push({left:x-pin.width/2-2,top:y-pin.height/2-2,right:x+pin.width/2+2,bottom:y+pin.height/2+2});
  }
}
