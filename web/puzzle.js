// The art is always 1200 by 900 world units (or transposed). A group stores a
// single quarter-turn and translation from the solved picture. Moving or spreading it can never
// introduce drift between its members, and joining tests do not depend on zoom.
const Puzzle = (() => {
  const layouts = {
    10: [[3,4,3], [3,3,3]],
    20: [Array(4).fill(5), Array(4).fill(4)],
    36: [Array(6).fill(6), Array(5).fill(6)],
    64: [Array(8).fill(8), Array(7).fill(8)],
    100:[Array(10).fill(10), Array(8).fill(11)]
  };
  const clamp = (x,lo,hi) => Math.min(hi, Math.max(x,lo));
  const canvas = (w,h) => Object.assign(document.createElement('canvas'), {width:w, height:h});
  // True whimsy pieces, not a decorative drawing on top of a rectangle.
  // Counterparts have the same closed contour removed using the even-odd rule.
  const shapes = [
    'M-44-44 Q-47-51-41-48L-15-30Q0-34 15-30L41-48Q47-51 44-44L42-10Q57 25 23 38Q0 46-23 38Q-57 25-42-10Z',
    'M-22-9C-64-69-16-67-9-14H9C16-67 64-69 22-9C62 21 27 47 0 45C-27 47-62 21-22-9Z',
    'M-30 43Q-16 20-30 3L-47 15Q-45-14-25-24L-30-43-10-33 12-51 8-29Q19-24 23-11L46 6Q53 25 37 26L12 21 14 43Z',
    'M0-15C-48-70-64-20-30 5C-62 50-16 58 0 22C16 58 62 50 30 5C64-20 48-70 0-15Z'
  ];
  function cut(source,n,magic) {
    const {width:W, height:H} = source;
    const portrait = H>W;
    const rows = layouts[n][Number(magic)];
    const rh = 900/rows.length;
    const list = [], byRow = [];
    rows.forEach((cols,row)=>{
      byRow.push([]);
      for (let col=0; col<cols; col++){
        const w=1200/cols, x=w*col, y=rh*row;
        const tile = {id:list.length, x:portrait?y:x, y:portrait?x:y,
          w:portrait?rh:w, h:portrait?w:rh, links: new Set(), sides:[[],[],[],[]]};
        list.push(tile); byRow[row].push(tile);
      }
    });
    function link(a,b) { a.links.add(b.id); b.links.add(a.id); }
    // Generate each shared seam once, including unequal 3/4/3 row boundaries.
    // It is traversed in reverse by the other piece, down to its Bezier handles.
    function seam(a,b,side,x,y,dx,dy) {
      const len = Math.hypot(dx,dy), unit=Math.min(len,a.w,a.h,b.w,b.h);
      const depth = (Math.random()<.5?1:-1)*unit;
      const at = (u,v)=>[x+dx*u-dy/len*depth*v, y+dy*u+dx/len*depth*v];
      const mid = .46+Math.random()*.08;
      let pts = [at(0,0)];
      if (magic) pts.push(at(.32,.08),at(.68,-.08));
      else if (len>Math.min(a.w,a.h,b.w,b.h)*.39) {
        const d=unit/len;
        const tab=(u,v)=>at(mid+u*d,v);
        pts.push(tab(-.29,.04),tab(-.04,-.09),tab(-.09,.025),
          tab(-.23,.29),tab(.23,.29),tab(.09,.025),
          tab(.04,-.09),tab(.29,.04));
      } else pts.push(at(.33,0),at(.66,0));
      pts.push(at(1,0));
      a.sides[side].push(pts);
      b.sides[(side+2)%4].unshift([...pts].reverse());
      link(a,b);
    }
    byRow.forEach((row,r)=>{
      row.forEach((a,i)=>{
        if (row[i+1]) seam(a,row[i+1],1,(i+1)*1200/row.length,r*rh,0,rh);
      });
      const below = byRow[r+1];
      if (!below) return;
      for(let i=row.length-1;i>=0;i--) for(let j=below.length-1;j>=0;j--){
        const l=Math.max(i/row.length,j/below.length)*1200;
        const u=Math.min((i+1)/row.length,(j+1)/below.length)*1200;
        if (u>l+.1) seam(row[i],below[j],2,u,(r+1)*rh,l-u,0);
      }
    });
    const map=([x,y])=>portrait?[y,x]:[x,y];
    byRow.forEach((row,r)=>row.forEach((a,i)=>{
      const x=i*1200/row.length, y=r*rh, u=(i+1)*1200/row.length, v=(r+1)*rh;
      const corners=[[x,y],[u,y],[u,v],[x,v]];
      a.path=new Path2D(); a.path.moveTo(...map(corners[0]));
      a.sides.forEach((segments,k)=>{
        if (!segments.length) a.path.lineTo(...map(corners[(k+1)%4]));
        for (const pts of segments)
          for(let t=1;t<pts.length;t+=3)
            a.path.bezierCurveTo(...map(pts[t]),...map(pts[t+1]),...map(pts[t+2]));
      });
      a.path.closePath(); delete a.sides;
    }));
    const cells = list.length, whimsy=n-cells;
    for (let i=0; i<whimsy; i++){
      const frame=list[Math.floor((i+.5)*cells/whimsy)];
      const size=Math.min(frame.w,frame.h)*.75;
      const x=frame.x+frame.w/2, y=frame.y+frame.h/2;
      const path=new Path2D();
      path.addPath(new Path2D(shapes[i%4]),new DOMMatrix().translate(x,y).scale(size/100));
      frame.path.addPath(path);
      const inset={id:list.length,x:x-size/2,y:y-size/2,w:size,h:size,path,links:new Set(),inset:true};
      frame.frame=true;
      list.push(inset); link(frame,inset);
    }
    const stride=W; // entire 2W x 2H surface at 2 world units per sample
    for(const a of list) {
      // Read pixels ONLY from a geometry mask, never from imported pictures.
      const border=Math.ceil(Math.min(a.w,a.h)*.28)+6;
      const x=2*Math.floor((a.x-border)/2), y=2*Math.floor((a.y-border)/2);
      const m=canvas(Math.ceil(a.w/2+border+2),Math.ceil(a.h/2+border+2));
      const c=m.getContext('2d'); c.setTransform(.5,0,0,.5,-x/2,-y/2);
      c.fill(a.path,'evenodd');
      const data=c.getImageData(0,0,m.width,m.height).data;
      let l=W,r=0,t=H,b=0;
      const mask=[];
      for(let j=0;j<m.height;j++) for(let i=0;i<m.width;i++) {
        const alpha=data[4*(j*m.width+i)+3];
        if(!alpha) continue;
        const px=x+i*2, py=y+j*2;
        l=Math.min(l,px);r=Math.max(r,px+2);t=Math.min(t,py);b=Math.max(b,py+2);
        if(alpha>127) mask.push((py+H/2)/2*stride+(px+W/2)/2);
      }
      a.mask=Int32Array.from(mask); a.bounds={l,r,t,b};
      // Retain original SVG artwork at usable display resolution. Cap the
      // reusable sprite cache at 2x; never allocate a new bitmap per drag.
      a.scale=source.master&&Math.min(innerWidth/W,innerHeight/H)*(devicePixelRatio||1)>1 ? 2 : 1;
      a.sprite=canvas((r-l+4)*a.scale,(b-t+4)*a.scale);
      const s=a.sprite.getContext('2d');
      s.scale(a.scale,a.scale);s.translate(2-l,2-t);
      s.save(); s.clip(a.path,'evenodd'); s.drawImage(source.master||source,0,0,W,H); s.restore();
      s.strokeStyle='#ffffffb0'; s.lineWidth=2; s.stroke(a.path);
    }
    return list;
  }
  // Positive quarter turns follow the canvas's clockwise y-down convention.
  function turn(x,y,q) {
    switch(q&3) {
      case 1:return {x:-y,y:x};
      case 2:return {x:-x,y:-y};
      case 3:return {x:y,y:-x};
      default:return {x,y};
    }
  }
  class Board {
    constructor(source,n,magic,rotating=false) {
      this.source=source;
      this.W=source.width; this.H=source.height;
      this.parts=cut(source,n,magic);
      this.groups=[];
      this.rotating=rotating;
      this.angles=this.parts.map(p=>rotating?p.id%4:0);
      this.tray=this.parts.map(p=>p.id);
      for(let i=n-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [this.tray[i],this.tray[j]]=[this.tray[j],this.tray[i]];
        if(rotating){
          const k=Math.floor(Math.random()*(i+1));
          [this.angles[i],this.angles[k]]=[this.angles[k],this.angles[i]];
        }
      }
      this.occupied=new Uint8Array(this.W*this.H);
      this.unit=Math.min(...this.parts.filter(p=>!p.inset).map(p=>Math.min(p.w,p.h)));
      this.tolerance=this.unit*(n===10?.33:.38);
    }
    group(ids,x=0,y=0,q=this.angles[ids[0]]) {
      const boxes=ids.map(id=>this.parts[id].bounds);
      const l=Math.min(...boxes.map(b=>b.l)), r=Math.max(...boxes.map(b=>b.r));
      const t=Math.min(...boxes.map(b=>b.t)), b=Math.max(...boxes.map(b=>b.b));
      const a=turn(l,t,q),z=turn(r,b,q);
      return {ids,x,y,q,l:Math.min(a.x,z.x),r:Math.max(a.x,z.x),t:Math.min(a.y,z.y),b:Math.max(a.y,z.y)};
    }
    rotate(g) {
      if(!this.rotating)return g;
      const next=this.group(g.ids,0,0,(g.q+1)%4);
      // Keep the pivot at the center of the whole cluster, not its first piece.
      const x=g.x+(g.l+g.r-next.l-next.r)/2,y=g.y+(g.t+g.b-next.t-next.b)/2;
      return {...next,...this.bound(next,x,y)};
    }
    mask(a,q) {
      if(!q)return a.mask;
      if(!a.rotated)a.rotated=[];
      if(!a.rotated[q]){
        // Rotate the sampling cell centers exactly, then flatten back to the
        // occupancy stride. Offset indices may be negative until translated.
        const ox=this.W/4,oy=this.H/4;
        a.rotated[q]=a.mask.map(index=>{
          const x=index%this.W-ox+.5,y=Math.floor(index/this.W)-oy+.5;
          const p=turn(x,y,q);
          return (p.y+oy-.5)*this.W+p.x+ox-.5;
        });
      }
      return a.rotated[q];
    }
    bound(g,x,y) {
      const round=a=>Math.round(a/2)*2;
      return {x:clamp(round(x),-this.W/2-g.l,1.5*this.W-g.r),
              y:clamp(round(y),-this.H/2-g.t,1.5*this.H-g.b)};
    }
    hit(x,y,ctx) {
      for(let i=this.groups.length-1;i>=0;i--){
        const g=this.groups[i];
        const local=turn(x-g.x,y-g.y,-g.q);
        if(g.ids.some(id=>ctx.isPointInPath(this.parts[id].path,local.x,local.y,'evenodd'))) return g;
      }
    }
    fits(g,x,y,stamp=false) {
      const off=y/2*this.W+x/2, grid=this.occupied;
      for(const id of g.ids) {
        const mask=this.mask(this.parts[id],g.q);
        for(let i=0;i<mask.length;i++) {
          const index=off+mask[i];
          if (stamp) grid[index]=1;
          else if(grid[index]) return false;
        }
      }
      return true;
    }
    // Leave unaffected pieces in place. Move colliding groups to the closest free
    // space, testing the actual silhouettes rather than their bounding rectangles.
    spread(dropped,others,view) {
      this.occupied.fill(0);
      const fixed=[], movable=[];
      const reserve=g=>{this.fits(g,g.x,g.y,true);fixed.push(g);};
      reserve(dropped);
      for(const g of others) {
        if(this.fits(g,g.x,g.y)) reserve(g);
        else movable.push(g);
      }
      movable.sort((a,b)=>b.ids.length-a.ids.length);
      const step=Math.max(10,Math.round(this.unit*.16));
      for(const g of movable) {
        let best=null, score=Infinity;
        for(let rad=step;rad<=Math.hypot(this.W*2,this.H*2);rad+=step){
          if(rad>score+step) break;
          const count=Math.ceil(Math.PI*2*rad/step);
          for(let i=0;i<count;i++){
            const angle=i*Math.PI*2/count;
            const {x,y}=this.bound(g,g.x+rad*Math.cos(angle),g.y+rad*Math.sin(angle));
            // Bounds can map an entire arc back onto the same occupied edge.
            if(Math.abs(x-g.x-rad*Math.cos(angle))>step || Math.abs(y-g.y-rad*Math.sin(angle))>step) continue;
            const dist=Math.hypot(x-g.x,y-g.y);
            const hidden=view?Math.max(0,view.l-g.l-x,g.r+x-view.r,view.t-g.t-y,g.b+y-view.b):0;
            const rank=dist+Math.min(this.unit,hidden*2);
            if(rank<score && this.fits(g,x,y)) {score=rank; best={...g,x,y};}
          }
        }
        if(!best) return null;
        reserve(best);
      }
      return fixed;
    }
    drop(selection,x,y,view,q=selection.q) {
      // No live state changes until all groups fit. A cancelled gesture or a
      // failed placement therefore restores the prior group and tray atomically.
      let current=this.group(selection.ids,0,0,this.rotating?q:0);
      Object.assign(current,this.bound(current,x,y));
      let others=this.groups.filter(g=>g!==selection);
      const close=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)<this.tolerance;
      const atHome=current.q===0&&close(current,{x:0,y:0});
      if(atHome) current.x=current.y=0;
      let joined=0;
      while(true) {
        const neighbors=new Set(current.ids.flatMap(id=>[...this.parts[id].links]));
        const near=others.filter(g=>g.q===current.q&&close(current,g)&&g.ids.some(id=>neighbors.has(id)));
        near.sort((a,b)=>Math.hypot(a.x-current.x,a.y-current.y)-Math.hypot(b.x-current.x,b.y-current.y));
        if(!near.length) break;
        const next=near[0];
        const anchor=!joined&&!atHome?next:current;
        current=this.group(current.ids.concat(next.ids),anchor.x,anchor.y,current.q);
        Object.assign(current,this.bound(current,current.x,current.y));
        others=others.filter(g=>g!==next);
        joined++;
      }
      let packed=this.spread(current,others,view);
      if(!packed) return null;
      this.groups=packed.slice(1).concat(current);
      this.tray=this.tray.filter(id=>!current.ids.includes(id));
      return {group:current,joined,atHome,won:current.q===0&&current.ids.length===this.parts.length};
    }
  }
  return {Board, canvas, clamp, turn};
})();
