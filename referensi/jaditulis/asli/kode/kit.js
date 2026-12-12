/* ================= KIT (JadiTulis): engine helpers only — timing, camera, transitions, light, grade. The old Harinesia cartoon look (people, actor/actor4 rig, cat, HUD cards, kinetic type, style-1 poster) was removed on 2026-11-16; the look lives in Jatul-coretan.js =================
   `mv.py build` injects this file after the template's Style 1 kit and before the video's scenes*.js.
   One-line API: reference/shared/kit-api.md. Never redefine these names in scenes*.js: a second `const` with the
   same name is a SyntaxError and the whole page goes blank. Deterministic only (rand(i), t).
   Palette extras (SK) and the OFF snapshot canvas used by xfade/iris: */
const SK={mouth:'#7A1E2C',tongue:'#F07A8C',purple:'#7B5CD6',purpleL:'#B79CFF',hairY:'#3A2618',shirtY:'#FF6B6B'};
const OFF=document.createElement('canvas');OFF.width=W*SS;OFF.height=H*SS;const octx=OFF.getContext('2d');  // SS: 1:1 with cv

/* ---------- backgrounds ---------- */
// vertical gradient background; dotsBG = soft drifting dots on top
function bgGrad(c1,c2){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(1,c2);ctx.fillStyle=g;ctx.fillRect(-W,-H,3*W,3*H);}  // oversized: a camera pan/zoom-out under camApply never shows the edge
function dotsBG(t,col='rgba(255,255,255,.45)'){
  for(let i=0;i<24;i++){const x=(rand(i)*W+t*30*(rand(i+40)-.5)+W*4)%W,y=(rand(i+9)*H-t*(10+rand(i+3)*14)+H*4)%H;
    ctx.beginPath();ctx.arc(x,y,10+rand(i+5)*26,0,TAU);ctx.fillStyle=col;ctx.fill();}
}

/* ---------- timing + camera feel: mouth sync, shake, flash; transitions swipe / xfade / iris (A, B = draw functions) ---------- */
// mouth openness 0..1 while a word of the given lines is being spoken
function talkAt(t,lines){
  const w=WORDS.find(o=>t>=o.t0&&t<o.t1&&(!lines||lines.includes(o.li)));if(!w)return 0;
  const n=Math.max(1,Math.round((w.t1-w.t0)/0.16));return Math.abs(Math.sin(p(t,w.t0,w.t1)*PI*n));
}
// [dx,dy] screen shake decaying over d s from t0; flash = white flash peaking at T0
function shake(t,t0,d=0.3,amp=18){const k=p(t,t0,t0+d);if(k<=0||k>=1)return[0,0];const a=amp*(1-k);return[Math.sin(t*90)*a,Math.cos(t*77)*a];}
function flash(t,T0,d=0.18){const a=1-Math.abs(t-T0)/d;if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.restore();}
function streaks(k){const a=bell(k);if(a<=0)return;ctx.save();ctx.globalAlpha=a*0.85;ctx.fillStyle='#fff';
  for(let i=0;i<14;i++){const y=rand(i+50)*H,w=200+rand(i+60)*500,x=(1-k)*W*1.6-rand(i+70)*700-300;ctx.fillRect(x,y,w,8+rand(i+80)*14);}ctx.restore();}
// swipe A out left / B in from the right with white speed streaks; xfade = crossfade (match cut); iris = circle reveal of B at cx,cy
function swipe(t,a,b,A,B){const k=eio(p(t,a,b));ctx.save();ctx.beginPath();ctx.rect(0,0,W*(1-k),H);ctx.clip();ctx.translate(-W*k,0);A();ctx.restore();ctx.save();ctx.beginPath();ctx.rect(W*(1-k),0,W*k+1,H);ctx.clip();ctx.translate(W*(1-k),0);B();ctx.restore();streaks(k);}
function snap(){octx.setTransform(1,0,0,1,0,0);octx.globalAlpha=1;octx.drawImage(cv,0,0);}
function clearAll(){ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.setLineDash([]);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);}
function xfade(t,a,b,A,B){const k=eio(p(t,a,b));A();snap();clearAll();B();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1-k;ctx.drawImage(OFF,0,0,W,H);ctx.globalAlpha=1;}
function iris(t,a,b,A,B,cx,cy){const k=eio(p(t,a,b)),R=k*1500;B();snap();clearAll();A();ctx.setTransform(1,0,0,1,0,0);
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.clip();ctx.drawImage(OFF,0,0,W,H);ctx.restore();
  ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.lineWidth=26;ctx.strokeStyle='#fff';ctx.stroke();ctx.lineWidth=8;ctx.strokeStyle=C.navy;ctx.stroke();}

/* ================= CORE-2 (v2): light · palette · brand · end card =================
   Everything above this line is the original Style 1 kit, unchanged. These layer on top of it:
   nothing here replaces a helper, so an old video still renders exactly as before if it calls none
   of them. One-line API: reference/shared/kit-api.md -> "CORE-2". */

/* ---------- P: scene palettes ---------- */
// A scene picks ONE palette; a video uses at most 3, one per act, and switches only on an act boundary.
// shade() and rimLight() read PAL.cur, so once the palette is set every shadow and rim in the scene
// matches automatically - that is what stops raw hex values appearing in scenes*.js.
const PAL={
  day   :{sky:['#CFEAFF','#EAF7FF'],far:'#A8CFE8',shadowHue:212,rim:'#FFF6DC',accent:'#FFD23F'}, // hook, penjelasan, payoff
  dusk  :{sky:['#FFC48A','#FF8E6E'],far:'#C97E72',shadowHue:268,rim:'#FFD9A8',accent:'#FFD23F'}, // pindah babak, rewind
  night :{sky:['#122A4A','#0A1729'],far:'#1E3C62',shadowHue:222,rim:'#8FC8FF',accent:'#4FB3FF'}, // simulasi malam
  lab   :{sky:['#0D1F2B','#071219'],far:'#14323F',shadowHue:190,rim:'#4FD6FF',accent:'#4FD6FF'}, // cut-away, x-ray, mekanisme
  danger:{sky:['#4A1016','#2A0A0E'],far:'#6E1F26',shadowHue:348,rim:'#FF9A86',accent:'#FFD23F'}, // gong, hal buruk
  warm  :{sky:['#FFE6BC','#FFC98A'],far:'#E0B183',shadowHue: 26,rim:'#FFFBEF',accent:'#FFD23F'}  // end card, kesimpulan
};
PAL.cur=PAL.day;
// setPal('night') -> paints that palette's sky gradient and makes it the one shade()/rimLight() read.
// setPal('night',false) only switches the palette (when the scene paints its own background).
function setPal(name,paint=true){
  const q=PAL[name];if(!q)throw new Error('no palette: '+name+' (have: '+Object.keys(PAL).filter(k=>k!=='cur').join(' ')+')');
  PAL.cur=q;if(paint)bgGrad(q.sky[0],q.sky[1]);return q;
}

/* ---------- S (v3): semantic colours - the same meaning in every video ---------- */
// PAL is the mood of a scene; SEM is what a colour MEANS, and it never changes from video to video, so a
// viewer who has seen three videos reads red as "heat" before the narrator says it. Only the part being
// talked about gets a SEM colour; everything else stays in the palette. One SEM colour per meaning per frame.
const SEM={
  heat  :C.red,     // panas, listrik, arus, bahaya
  safe  :C.green,   // aman, hangat yang wajar, normal, berhasil
  magnet:C.blue,    // magnet, gaya tarik, medan
  focus :C.yellow,  // "bagian INI, sekarang" - the one thing the narrator is naming
  hot   :'#FF8A1F', // lebih panas dari seharusnya, overload, kelebihan
  cold  :C.cyan     // dingin, es, pendinginan
};
// semGlow(kind,x,y,r,a) - a SEM-coloured pool of light on the part being named (glowPool underneath).
function semGlow(kind,x,y,r,a=0.45){glowPool(x,y,r,SEM[kind]||SEM.focus,a);}
// semFocus(t,t0,path) - the "bagian ini" outline: a yellow stroke that arrives with a little overshoot
// and then breathes, around a Path2D you already drew. Key t0 to the word that names the part.
function semFocus(t,t0,path,o={}){
  const k=p(t,t0,t0+0.25);if(k<=0)return;
  const col=SEM[o.kind||'focus'],pulse=0.5+0.5*Math.sin((t-t0)*TAU*1.2);
  ctx.save();ctx.strokeStyle=col;ctx.lineJoin='round';
  ctx.lineWidth=(o.lw||10)*(0.85+0.3*pulse)*back(k);ctx.globalAlpha=k;
  ctx.shadowColor=col;ctx.shadowBlur=18*pulse;ctx.stroke(path);ctx.restore();
}

/* ---------- L: light and form ---------- */
// One light for the whole channel: upper-left, ~121 deg. Every shade sits on the opposite side of it,
// so two objects drawn in different scenes still agree about where the sun is.
const LIGHT={x:-0.52,y:-0.85};
const _hex=v=>('0'+Math.round(clamp(v,0,1)*255).toString(16)).slice(-2);
function _hsl(hex){                       // '#rrggbb' -> [h 0..360, s 0..1, l 0..1]
  const n=parseInt(hex.slice(1),16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
  const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;let h=0,s=0;
  if(d){s=l>0.5?d/(2-mx-mn):d/(mx+mn);
    h=60*(mx===r?((g-b)/d+(g<b?6:0)):mx===g?((b-r)/d+2):((r-g)/d+4));}
  return [h,s,l];
}
function _rgb(h,s,l){                      // [h,s,l] -> '#rrggbb'
  h=((h%360)+360)%360;s=clamp(s,0,1);l=clamp(l,0,1);
  const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;
  const v=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];
  return '#'+_hex(v[0]+m)+_hex(v[1]+m)+_hex(v[2]+m);
}
const _rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
function _mix(a,b,k){                      // blend two '#rrggbb' in RGB; k 0 = a, 1 = b
  k=clamp(k);const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
  return '#'+_hex(lerp(x>>16&255,y>>16&255,k)/255)+_hex(lerp(x>>8&255,y>>8&255,k)/255)+_hex(lerp(x&255,y&255,k)/255);
}
// shade: NOT colour x black - and NOT an HSL hue rotation either. Rotating a warm hue toward a blue
// shadowHue takes the short way round through red, and dropping L on an already saturated colour blows
// its chroma up; together they paint a vivid stripe instead of a shadow (first version of this did
// exactly that). What works is what flat illustrators do by hand: blend toward ONE deep muted ambient
// colour built from the palette's shadowHue. The hue bends toward the ambient, chroma falls, and it
// can never go garish. hueTo overrides the palette for a one-off (a coloured light).
function shade(col,k=0.16,hueTo=null){
  const to=hueTo==null?PAL.cur.shadowHue:hueTo;
  return _mix(col,_rgb(to,0.42,0.28),clamp(k*1.9,0,0.85));
}
// tint: the lit side - blend toward the warm key light, so it washes out instead of just brightening.
function tint(col,k=0.14,hueTo=46){
  return _mix(col,_rgb(hueTo,0.55,0.92),clamp(k*1.5,0,0.9));
}
// haze: push something into the far plane - toward the sky, losing contrast (atmospheric perspective).
function haze(col,k=0.35){return _mix(col,PAL.cur.sky[1],clamp(k));}
// formFill(path,col,{cx,cy,r,k,d,hi}) - base fill + a shade crescent on the side away from LIGHT + a
// soft highlight where the light lands. `path` is a Path2D so the same shape gets filled, shaded and
// stroked without being rebuilt. cx,cy = the shape's centre (the highlight is placed from it), r = its
// rough radius - for a WIDE, FLAT shape (a torso, a card) pass the SMALLER half-dimension, or the
// highlight ellipse is sized for a sphere and reads as a stain on it. Stroke the path yourself afterwards, with a line weight from the hero/prop/bg table.
function formFill(path,col,o={}){
  const r=o.r||60,cx=o.cx||0,cy=o.cy||0,k=o.k==null?0.16:o.k,d=o.d==null?r*0.40:o.d;
  ctx.save();
  ctx.fillStyle=col;ctx.fill(path);
  ctx.clip(path);
  ctx.fillStyle=shade(col,k,o.hueTo);ctx.fill(path);                       // shade the whole shape...
  ctx.save();ctx.translate(LIGHT.x*d,LIGHT.y*d);ctx.fillStyle=col;ctx.fill(path);ctx.restore();  // ...then put the base back, offset into the light
  const hi=o.hi==null?0.6:o.hi;
  if(hi>0){
    ctx.globalAlpha=hi;ctx.translate(cx+LIGHT.x*r*0.42,cy+LIGHT.y*r*0.46);ctx.rotate(-0.55);
    ctx.beginPath();ctx.ellipse(0,0,r*0.44,r*0.21,0,0,TAU);ctx.fillStyle=tint(col,0.55);ctx.fill();
  }
  ctx.restore();
}
// rimLight(path,{col,w,a,d}) - back light along the edge AWAY from LIGHT. Clipped to the shape and
// offset into the light, so only the far rim catches it. Use it when the background is dark.
function rimLight(path,o={}){
  const w=o.w||9,d=o.d==null?w*1.9:o.d;   // d sets how far round the rim wraps: bigger d = shorter arc
  ctx.save();ctx.clip(path);ctx.translate(LIGHT.x*d,LIGHT.y*d);
  ctx.lineWidth=w*2;ctx.strokeStyle=o.col||PAL.cur.rim;ctx.lineJoin='round';
  ctx.globalAlpha=o.a==null?0.8:o.a;ctx.stroke(path);ctx.restore();
}
// groundShadow(x,y,rx,lift,{a,blur,sq,col,s}) - contact shadow. lift 0 = sitting on the surface
// (tight + dark), 1 = max height (wide + faint), so the same call also reads out how high a jump is.
// MANDATORY for anything resting on anything: without it every object reads as a sticker.
// s = the camera scale it is drawn inside (ctx.filter blur is in device px, not world px).
function groundShadow(x,y,rx,lift=0,o={}){
  const k=1-clamp(lift),bl=(o.blur==null?9+22*(1-k):o.blur)*SS*(o.s==null?1:o.s);
  ctx.save();ctx.globalAlpha=(o.a==null?0.34:o.a)*(0.3+0.7*k);
  if(bl>0)ctx.filter=`blur(${bl.toFixed(1)}px)`;
  ctx.beginPath();ctx.ellipse(x,y,rx*(1+0.5*(1-k)),rx*(o.sq==null?0.17:o.sq),0,0,TAU);
  ctx.fillStyle=o.col||shade(PAL.cur.far,0.55);ctx.fill();
  ctx.filter='none';ctx.restore();
}
// softForm(path,col,{cx,cy,r,k,hi}) - formFill's volume with NO hard edge: base fill, then a radial
// falloff into shade() away from LIGHT and a soft lit spot toward it. For faces and cloth: formFill's
// crescent is a hard line, and on a face it reads as a crease along the jaw, not as light.
function softForm(path,col,o={}){
  const r=o.r||60,cx=o.cx||0,cy=o.cy||0,k=o.k==null?0.55:o.k,hi=o.hi==null?0.35:o.hi;
  const lx=cx+LIGHT.x*r*0.4,ly=cy+LIGHT.y*r*0.4,sh=shade(col,0.5);
  ctx.save();ctx.fillStyle=col;ctx.fill(path);ctx.clip(path);
  const g=ctx.createRadialGradient(lx,ly,r*0.35,lx,ly,r*1.5);
  g.addColorStop(0,_rgba(sh,0));g.addColorStop(0.5,_rgba(sh,k*0.25));g.addColorStop(1,_rgba(sh,k));
  ctx.fillStyle=g;ctx.fill(path);
  if(hi>0){const hc=tint(col,0.5),h=ctx.createRadialGradient(lx,ly,0,lx,ly,r*0.6);
    h.addColorStop(0,_rgba(hc,hi));h.addColorStop(1,_rgba(hc,0));ctx.fillStyle=h;ctx.fill(path);}
  ctx.restore();
}
// glowPool(x,y,r,col,a) - a pool of light added on top (lamp, phone screen, window at night).
function glowPool(x,y,r,col,a=0.5){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,_rgba(col,1));g.addColorStop(1,_rgba(col,0));
  ctx.save();ctx.globalAlpha=a;ctx.globalCompositeOperation='lighter';
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();ctx.restore();
}

/* ---------- T: timing ---------- */
// The numbers the Detail Floor refers to, in one place so code and rules can't drift apart.
const TIME={antic:[0.07,0.13],pop:[0.18,0.32],settle:[0.25,0.45],stagger:[0.04,0.08],hold:0.4,blink:[2.5,4.5]};
// antic(x) -> the whole move: pulls BACK below 0 first, crosses the target, then settles with real
// decay. This is the one that reads as "animated by a person" rather than "eased". `amt` = how far it
// pulls back, `part` = how much of the window the pull-back takes.
function antic(x,amt=0.17,part=0.26){
  x=clamp(x);
  if(x<part)return -amt*Math.sin((x/part)*PI);
  const u=(x-part)/(1-part);
  return 1-Math.exp(-4.4*u)*Math.cos(u*PI*2.35);
}
// spring(x,freq,damp) -> settle without the pull-back: overshoots and decays. Use it where elastic()
// sounds canned; damp down / freq up = looser, damp up = tighter.
function spring(x,freq=2.35,damp=4.4){x=clamp(x);return 1-Math.exp(-damp*x)*Math.cos(x*PI*freq);}
// stagger(i,t,t0,{step,dur,ease}) -> item i's OWN 0..1 progress. A group of 3+ never arrives together:
// each item leaves `step` s after the one before it. 5 chips at the default costs 0.24 s in total.
function stagger(i,t,t0,o={}){
  const step=o.step==null?0.06:o.step,dur=o.dur==null?0.26:o.dur;
  return (o.ease||back)(p(t,t0+i*step,t0+i*step+dur));
}
// squash(v,k) -> [sx,sy], volume preserving. v>0 stretches vertically (falling, accelerating),
// v<0 squashes (the frame it lands). Drive v from the velocity, not from time.
function squash(v,k=0.3){const sy=1+k*v;return [1/sy,sy];}
// breathe(t,seed) -> a scale multiplier around 1. Every character gets one, with a different seed, so
// nothing on screen is ever completely frozen and no two characters breathe in sync.
function breathe(t,seed=0,o={}){
  return 1+(o.amt==null?0.015:o.amt)*Math.sin((t*(o.rate==null?0.4:o.rate)+rand(seed+21))*TAU);
}
// blinkAt(t,seed) -> lid 0..1 (1 = shut), for drawEyes' `lid`. Blinks land at pseudo-random intervals
// inside TIME.blink, offset per seed, so two characters never blink on the same frame.
function blinkAt(t,seed=0,o={}){
  const lo=o.lo==null?TIME.blink[0]:o.lo,hi=o.hi==null?TIME.blink[1]:o.hi,dur=o.dur==null?0.13:o.dur;
  let x=rand(seed+7)*lo;
  for(let i=0;i<64;i++){
    if(t<x)return 0;
    if(t<x+dur)return bell((t-x)/dur);
    x+=lerp(lo,hi,rand(seed*13+i+3));
  }
  return 0;
}

/* ---------- S: staging ---------- */
// Shot sizes as subject height / frame height. Two consecutive scenes never share one, and every video
// has at least one ECU and one XLS - the cheapest fix on the whole list, and it costs no code at all.
const SHOTS={XLS:0.15,LS:0.30,MS:0.50,CU:0.75,ECU:1.25};
// shotScale('CU', objH) -> the camera scale that makes a world object objH tall fill that shot size.
// Feed it straight into a camAt keyframe so the beat sheet's shot column and the camera agree.
function shotScale(name,objH){
  const f=SHOTS[name];if(!f)throw new Error('no shot size: '+name+' (have: '+Object.keys(SHOTS).join(' ')+')');
  return f*H/objH;
}
// atmo(a) - one flat veil of the sky colour over everything drawn so far. This is what pushes the far
// plane back: distance reads as lost contrast, not as smaller shapes.
function atmo(a=0.3){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=a;ctx.fillStyle=PAL.cur.sky[1];ctx.fillRect(0,0,W,H);ctx.restore();}
// nearCol(col,k) - the colour a near-plane shape is painted in: dark and desaturated so it frames
// without competing. haze() is its far-plane counterpart.
function nearCol(col,k=0.62){return _mix(col,_rgb(PAL.cur.shadowHue,0.5,0.12),clamp(k));}
// plane(z,draw,o) - run a draw callback with that plane's treatment.
//   'far'  : contrast pulled down, then an atmo() veil. Draw it WITHOUT outlines.
//   'mid'  : the subject, untouched - full chroma, hero line weight.
//   'near' : ctx.filter blur, so it reads as out of focus. Take its colours through nearCol().
// A frame that leaves 'near' empty is a decision, not an oversight.
function plane(z,draw,o={}){
  if(z==='mid'){draw();return;}
  if(z==='far'){
    ctx.save();ctx.globalAlpha=o.a==null?0.82:o.a;draw();ctx.restore();
    atmo(o.haze==null?0.3:o.haze);return;
  }
  ctx.save();ctx.filter=`blur(${((o.blur==null?13:o.blur)*SS*(o.s==null?1:o.s)).toFixed(1)}px)`;
  draw();ctx.filter='none';ctx.restore();
}
// nearFrame(side,col,o) - a ready-made out-of-focus blob cropping one corner, for when the near plane
// has nothing of its own to hold. side: 'bl' 'br' 'tl' 'tr'.
function nearFrame(side='bl',col=null,o={}){
  const c=nearCol(col||PAL.cur.far,o.k),X=side[1]==='l'?-40:W+40,Y=side[0]==='t'?-40:H+40,
        rx=o.rx||440,ry=o.ry||230,rot=o.rot==null?(side[1]==='l'?-0.42:0.42):o.rot;
  plane('near',()=>{
    ctx.save();ctx.translate(X,Y);ctx.rotate(rot);
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,TAU);ctx.fillStyle=c;ctx.fill();ctx.restore();
  },o);
}
// focus(draw,px,s) - draw something out of focus (px = blur radius in world px, s = camera scale).
// rackFocus(t,a,b,from,to) -> the px to feed it, so focus can pull from one plane to another on a word.
function focus(draw,px,s=1){
  if(px<=0.2){draw();return;}
  ctx.save();ctx.filter=`blur(${(px*SS*s).toFixed(1)}px)`;draw();ctx.filter='none';ctx.restore();
}
function rackFocus(t,a,b,from=0,to=16){return lerp(from,to,eio(p(t,a,b)));}

/* ---------- G: grade (one pass at the end of render, before the caption) ---------- */
// grain() exists for the odd scene that wants it stronger than the global one, but DON'T switch it on
// for a whole video: measured on a 158-frame test it took the render from 18 s to 59 s (3.4x) and the
// file from 514 KB to 735 KB (+43%). The grain every video gets is applied by ffmpeg in mv.py instead,
// on the already-downscaled frames, inside an encode it was doing anyway - same look, no cost.
const _GRAIN=(()=>{
  const c=document.createElement('canvas');c.width=c.height=256;
  const g=c.getContext('2d'),d=g.createImageData(256,256);
  for(let i=0;i<256*256;i++){const v=128+(rand(i*1.7+5)-0.5)*250;
    d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=v;d.data[i*4+3]=255;}
  g.putImageData(d,0,0);return c;
})();
let _GP=null;
function grain(a=0.035){
  if(a<=0)return;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.scale(1/SS,1/SS);   // grain lives in device pixels
  if(!_GP)_GP=ctx.createPattern(_GRAIN,'repeat');
  ctx.globalAlpha=a;ctx.globalCompositeOperation='overlay';
  ctx.fillStyle=_GP;ctx.fillRect(0,0,W*SS,H*SS);ctx.restore();
}
// wash(col,a) - one colour over a whole act, so the babak hangs together even across cuts.
function wash(col,a=0.12){
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=a;ctx.fillStyle=col;ctx.fillRect(0,0,W,H);ctx.restore();
}
// bloom(a,px) - real bloom: the frame itself, blurred and added back. Measured at ~21 ms/frame, so it
// is affordable - but it only means anything where there IS a light source, so keep it per scene.
function bloom(a=0.18,px=26){
  snap();ctx.save();ctx.setTransform(1,0,0,1,0,0);
  ctx.globalAlpha=a;ctx.globalCompositeOperation='lighter';ctx.filter=`blur(${(px*SS).toFixed(1)}px)`;
  ctx.drawImage(OFF,0,0,W,H);ctx.filter='none';ctx.restore();
}
// grade(t,o) - the PER-SCENE grade. Call it at the END of render(t) and BEFORE drawCaption(t):
// captions are UI, they stay crisp and at full contrast on top of it. The passes that apply to the
// whole video (vignette, and grain if you ever want it) are done by ffmpeg in mv.py, where they cost
// almost nothing - see render()'s docstring for the measurements. So with no options this call only
// resets the drawing state, and everything here is opt-in per scene:
//   o: {wash, washA}  one colour over an act, cheap (+11% render)
//      {bloom, bloomPx} only where the scene HAS a light source (~21 ms/frame)
//      {vig}  extra vignette on top of the global one, for one scene (+37% render if left on)
//      {grain} extra grain for one scene (expensive: +240% render - read render()'s docstring first)
function grade(t,o={}){
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter='none';
  if(o.bloom)bloom(o.bloom,o.bloomPx);
  if(o.wash)wash(o.wash,o.washA);
  if(o.vig)vignette(o.vig);
  if(o.grain)grain(o.grain);
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}

/* ---------- motion helpers: vel() + smear() (kept from the old actor section; smearIn() uses them) ---------- */
// vel(fn,t,dt) -> [dx,dy]: how far fn(t)->[x,y] moved since the previous frame. Deterministic, and the
// only honest way to know whether something is actually fast enough to deserve a smear.
function vel(fn,t,dt=1/60){const a=fn(t-dt),b=fn(t);return [b[0]-a[0],b[1]-a[1]];}
// smear(draw,dx,dy,{n,a,min}) - the 2-3 ghosts behind a fast entrance, drawn BEFORE the real thing.
// Below `min` px of travel it draws nothing, so it can be left in a scene permanently and only shows
// up on the frames that are genuinely fast. This is the cheapest thing that reads as "real animator".
function smear(draw,dx,dy,o={}){
  const n=o.n||3,a=o.a==null?0.3:o.a;
  if(Math.hypot(dx,dy)<(o.min==null?6:o.min))return;
  ctx.save();
  for(let i=n;i>=1;i--){const k=i/(n+1);
    ctx.globalAlpha=a*(1-k);ctx.save();ctx.translate(-dx*k*n,-dy*k*n);draw();ctx.restore();}
  ctx.restore();
}

/* ---------- A5: entrance vocabulary ---------- */
// HOW a thing arrives tells the viewer WHAT KIND of thing it is. When every element pops with back(),
// that signal is wasted and the viewer never learns to tell a step chip from a label from a prop.
// One table, obeyed in every video, is most of what makes a channel feel designed instead of assembled.
// Every entrance has a matching exit (fadeOut): something that simply vanishes reads as a bug.
const ENTER={
  chip :{dur:0.22,ease:eo},     // wipes in from its left edge, always as a staggered group
  label:{dur:0.28,ease:back},   // the dashed leader draws FIRST, the pill lands on its end
  prop :{dur:0.32,ease:antic},  // drops, squashes on the landing frame, settles
  draw :{dur:0.90,ease:eio},    // a diagram strokes itself on (pair it with strokeSub)
  num  :{dur:0.80,ease:eo},     // counts up and settles
  stamp:{dur:0.18,ease:back},   // slams with a shake, then held to the cut (drawStamp)
  chara:{dur:0.30,ease:antic}   // dips, rises, and starts breathing
};
const ent=(kind,t,t0)=>ENTER[kind].ease(p(t,t0,t0+ENTER[kind].dur));
const fadeOut=(t,t1,dur=0.2)=>1-p(t,t1,t1+dur);
// enterChip(str,x,y,t,t0,i,o) -> 0..1. A step/number chip, wiped in from its left edge. Chips always
// arrive as a group, so the stagger is built in: pass the index and they can never land together.
function enterChip(str,x,y,t,t0,i=0,o={}){
  const size=o.size||42;
  const k=stagger(i,t,t0,{step:o.step==null?0.06:o.step,dur:ENTER.chip.dur,ease:ENTER.chip.ease});
  if(k<=0)return 0;
  ctx.save();
  ctx.font=`700 ${size}px ${FONT}`;
  const w=ctx.measureText(str).width+size*(o.padX==null?0.7:o.padX)*2,h=size*1.55;
  ctx.beginPath();ctx.rect(x-w/2-8,y-h,w*k+8,h*2);ctx.clip();
  pill(str,x,y,size,o.bg||C.navy,o.fg||'#fff',{padX:o.padX,a:o.a});
  ctx.restore();
  return k;
}
// enterLabel(str,x,y,lx,ly,t,t0,o) -> 0..1. A tag, in the order that matters: the leader DRAWS from
// the thing being named out to the label, and only then does the pill land. It sends the eye to the
// object before it hands over the word - tag() pops both at once, which wastes that.
function enterLabel(str,x,y,lx,ly,t,t0,o={}){
  const kl=eo(p(t,t0,t0+0.16));if(kl<=0)return 0;
  const kp=ENTER.label.ease(p(t,t0+0.12,t0+0.12+ENTER.label.dur));
  ctx.save();ctx.globalAlpha=(o.a==null?1:o.a);
  ctx.setLineDash([12,10]);ctx.lineWidth=6;ctx.strokeStyle=o.line||C.navy;
  ctx.beginPath();ctx.moveTo(lx,ly);ctx.lineTo(lerp(lx,x,kl),lerp(ly,y,kl));ctx.stroke();ctx.setLineDash([]);
  ctx.beginPath();ctx.arc(lx,ly,10*back(kl),0,TAU);ctx.fillStyle=C.yellow;ctx.fill();ctx.lineWidth=5;ctx.stroke();
  ctx.restore();
  if(kp>0)pill(str,x,y,o.size||34,o.bg||'#fff',o.fg||C.navy,{s:kp,a:clamp(kp*2)*(o.a==null?1:o.a)});
  return kp;
}
// enterProp(t,t0,draw,o) -> 0..1. An object arriving: drops from `from` px up, squashes on the landing
// frame, settles. `draw` is drawn at the origin, so translate to where it lands first. `base` = the y
// of the object's footprint in local coords, so the squash pivots on the ground, not on its middle.
function enterProp(t,t0,draw,o={}){
  const k=p(t,t0,t0+(o.dur==null?ENTER.prop.dur:o.dur));if(k<=0)return 0;
  const y=lerp(-(o.from==null?700:o.from),0,antic(k,o.amt==null?0.10:o.amt,0.18));
  const [sx,sy]=squash(-bell(clamp((k-0.52)/0.3))*(o.sq==null?0.9:o.sq)),b=o.base||0;
  ctx.save();ctx.translate(0,y+b);ctx.scale(sx,sy);ctx.translate(0,-b);draw();ctx.restore();
  return k;
}
// enterNum(t,t0,to,o) -> the number to print, counting up. A big figure that just pops is a label;
// one that counts is a scale the viewer can feel. numFmt turns it into 1.300.000.
function enterNum(t,t0,to,o={}){
  const from=o.from||0,k=ENTER.num.ease(p(t,t0,t0+(o.dur==null?ENTER.num.dur:o.dur)));
  const v=from+(to-from)*k;
  return o.int===false?v:Math.round(v);
}
const numFmt=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
// enterChar(t,t0,draw,o) -> 0..1. A character arriving: dips (anticipation), rises, settles. Pair it
// with breathe() and blinkAt() so that the moment it lands it is alive rather than parked.
function enterChar(t,t0,draw,o={}){
  const k=p(t,t0,t0+(o.dur==null?ENTER.chara.dur:o.dur));if(k<=0)return 0;
  ctx.save();ctx.globalAlpha=clamp(k*5);
  ctx.translate(0,lerp(o.from==null?90:o.from,0,antic(k,o.amt==null?0.22:o.amt,0.30)));
  draw();ctx.restore();
  return k;
}

/* ---------- A4: a camera that breathes ---------- */
// camAt() only moves where there is a keyframe; between them the camera is locked solid, and nothing
// in a film or an ad is ever locked solid. cam() adds the two things that were missing: a constant
// slow drift, and - on request - a handheld micro-tremor for a tense beat (different from shake(),
// which is for impacts). Parallax then comes free, because the three planes already exist.
const PARALLAX={far:0.45,mid:1,near:1.6};
// cam(keys,t,{seed,drift,tense,ax,ay}) -> a camera object for camApply(). `drift` scales the idle
// movement (1 = ~1% of the frame over ~6 s, never zero); `tense` is the handheld amplitude in px.
function cam(keys,t,o={}){
  // a static shot with nothing but drift is a normal thing to want, and camAt() needs two keyframes
  // to interpolate between - so accept one and hold it, instead of throwing on keys[i+1][0]
  if(keys.length<2)keys=[keys[0],[keys[0][0]+1e6,keys[0][1],keys[0][2],keys[0][3]]];
  const [cx,cy,s]=camAt(keys,t),seed=o.seed||0,da=o.drift==null?1:o.drift;
  let dx=da*W*0.010*Math.sin((t*0.16+rand(seed+31))*TAU);
  let dy=da*H*0.006*Math.sin((t*0.11+rand(seed+57))*TAU);
  const ds=1+da*0.008*Math.sin((t*0.09+rand(seed+73))*TAU);
  let rot=0;
  if(o.tense){                                  // re-rolled ~14x/s: a tremor, not a wobble
    const amp=o.tense===true?2.5:o.tense,f=Math.floor(t*14);
    dx+=amp*(rand(f+seed)*2-1);dy+=amp*(rand(f+seed+99)*2-1);
    rot=amp*0.00035*(rand(f+seed+7)*2-1);
  }
  return {cx,cy,s:s*ds,bx:keys[0][1],by:keys[0][2],dx,dy,rot,
          ax:o.ax==null?W/2:o.ax,ay:o.ay==null?H/2:o.ay};
}
// camApply(c,z,draw) - run `draw` under the camera for plane z. The far plane only travels 45% of the
// camera's pan and the near plane 160%, which is the strongest depth cue a flat frame has - and it
// costs nothing once plane() is already splitting the scene up.
function camApply(c,z,draw){
  const k=PARALLAX[z]==null?1:PARALLAX[z];
  ctx.save();
  ctx.translate(c.ax+c.dx*k,c.ay+c.dy*k);
  if(c.rot)ctx.rotate(c.rot);
  ctx.scale(c.s,c.s);
  ctx.translate(-lerp(c.bx,c.cx,k),-lerp(c.by,c.cy,k));
  draw();ctx.restore();
}

/* ---------- X1: transitions 2 ---------- */
// The three originals (swipe, xfade, iris) all move the FRAME. These move the eye instead.
// mblur(t,draw,{n,shutter}) - true motion blur for the handful of frames that need it: render the
// SAME draw(t') at n sub-times across the shutter and composite at 1/n. It is an approximation (alpha
// accumulation, not a real average) but at these speeds the difference is invisible. 60 fps already
// removes most judder, so keep this for the 0.2-0.3 s around a whip or a slam, never a whole scene.
function mblur(t,draw,o={}){
  const n=o.n||6,sh=(o.shutter==null?0.5:o.shutter)/60;
  ctx.save();ctx.globalAlpha=1/n;
  for(let i=0;i<n;i++)draw(t-sh*(i/(n-1)-0.5));
  ctx.restore();
}
// whip(t,a,b,A,B,{dir,n,span}) - a whip pan. Both scenes travel a full frame width and are smeared
// ALONG the direction of travel by drawing n offset copies: canvas has no directional blur, and an
// isotropic one just looks out of focus. The smear peaks mid-move and is gone before B settles, which
// is what reads as a camera whipping round rather than a panel sliding. Costs n x two scene draws, but
// only on the ~15 frames of the move, and only while it is actually fast.
function whip(t,a,b,A,B,o={}){
  const k=eio(p(t,a,b)),dir=o.dir==null?1:o.dir,n=o.n||5,sp=bell(k);
  const ax=-dir*W*k,bx=dir*W*(1-k);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=PAL.cur.sky[1];ctx.fillRect(0,0,W,H);ctx.restore();
  const at=(fn,off)=>{ctx.save();ctx.translate(off,0);fn();ctx.restore();};
  if(sp<0.12){at(A,ax);at(B,bx);}
  else{
    const span=(o.span==null?W*0.17:o.span)*sp;
    ctx.save();ctx.globalAlpha=1/n;
    for(let i=0;i<n;i++){const u=(i/(n-1)-0.5)*span;at(A,ax+u);at(B,bx+u);}
    ctx.restore();
  }
  streaks(k);
}
// smearIn(t,t0,draw,{fx,fy,dur,n,a}) - an element flying in with its own smear. The path is known, so
// the travel per frame is known: no velocity bookkeeping in the scene file.
function smearIn(t,t0,draw,o={}){
  const dur=o.dur==null?0.26:o.dur,fx=o.fx==null?-W*0.9:o.fx,fy=o.fy||0;
  if(t<t0)return 0;
  const pos=tt=>{const k=eo(clamp((tt-t0)/dur));return [lerp(fx,0,k),lerp(fy,0,k)];};
  const [x,y]=pos(t),[vx,vy]=vel(pos,t);
  const at=()=>{ctx.save();ctx.translate(x,y);draw();ctx.restore();};
  smear(at,vx,vy,{n:o.n,a:o.a});
  at();
  return clamp((t-t0)/dur);
}

/* ---------- A3: shape morph and the match cut ---------- */
// swipe/xfade/iris/whip all move the FRAME. None of them move a SHAPE. These do,
// and they are the one thing here people call out without knowing why: the viewer watches one object
// CHANGE MEANING instead of two scenes being spliced, so attention carries across the cut with no gap.
// The topics are full of round things that can become each other - sun, earth, ball, coin, clock,
// droplet, hole - so the raw material is already there.
// Everything is built on buildPath(), which already produces an even polyline with cumulative lengths.
function _cen(pts){let x=0,y=0;for(const q of pts){x+=q[0];y+=q[1];}return [x/pts.length,y/pts.length];}
const _area=pts=>{let s=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];s+=a[0]*b[1]-b[0]*a[1];}return s/2;};
// resample(P,n) -> n points spaced evenly along P by ARC LENGTH. Even spacing is what stops a slow
// side of the shape dragging while a fast side races.
function resample(P,n){const out=[];for(let i=0;i<n;i++)out.push(pathAt(P,P.len*i/n));return out;}
// shape builders: closed buildPath objects, ready for morphPair(). Same winding, so they never fold.
function shapeCircle(cx,cy,r){return buildPath([cx+r,cy],[['A',cx,cy,r,0,TAU]]);}
function shapeRect(x,y,w,h){return buildPath([x,y],[['L',x+w,y],['L',x+w,y+h],['L',x,y+h],['L',x,y]]);}
function shapePoly(cx,cy,r,n,rot=0){
  const segs=[];for(let i=1;i<=n;i++){const a=rot+i*TAU/n;segs.push(['L',cx+r*Math.cos(a),cy+r*Math.sin(a)]);}
  return buildPath([cx+r*Math.cos(rot),cy+r*Math.sin(rot)],segs);
}
function shapeStar(cx,cy,R,r,n,rot=0){
  const segs=[];for(let i=1;i<=2*n;i++){const a=rot+i*PI/n,rr=i%2?r:R;segs.push(['L',cx+rr*Math.cos(a),cy+rr*Math.sin(a)]);}
  return buildPath([cx+R*Math.cos(rot),cy+R*Math.sin(rot)],segs);
}
// morphPair(A,B,{n}) -> a prepared pair. Two jobs that a naive lerp gets wrong: it matches the two
// WINDINGS (opposite winding turns the morph inside out) and finds the rotational offset that costs
// the least travel (without it the shape twists on its way across). The offset search is O(n^2), so
// build the pair ONCE outside render() and reuse it every frame.
function morphPair(A,B,o={}){
  const n=o.n||96,a=resample(A,n);
  let b=resample(B,n);
  if(Math.sign(_area(a))!==Math.sign(_area(b)))b=b.slice().reverse();
  const ca=_cen(a),cb=_cen(b);
  let off=0,best=Infinity;
  for(let s=0;s<n;s++){
    let d=0;
    for(let i=0;i<n;i+=3){const q=b[(i+s)%n];
      d+=(a[i][0]-ca[0]-(q[0]-cb[0]))**2+(a[i][1]-ca[1]-(q[1]-cb[1]))**2;}
    if(d<best){best=d;off=s;}
  }
  return {a,b,n,off};
}
// morph(pair,k,{ease}) -> Path2D of the shape k of the way across. Fill it, shade it with formFill,
// stroke it - it is an ordinary path.
function morph(pr,k,o={}){
  const e=o.ease?o.ease(clamp(k)):clamp(k),P=new Path2D();
  for(let i=0;i<pr.n;i++){
    const s=pr.a[i],q=pr.b[(i+pr.off)%pr.n];
    const x=lerp(s[0],q[0],e),y=lerp(s[1],q[1],e);
    i?P.lineTo(x,y):P.moveTo(x,y);
  }
  P.closePath();return P;
}
// matchCut(t,a,b,A,B,pair,paint) - the two scenes crossfade underneath while the SHAPE carries across
// the cut, morphing from what it was into what it becomes. Best on an act boundary: "this is the
// thing" -> "this is how it works". `paint(path,k)` is your own fill/stroke of the morphing shape.
function matchCut(t,a,b,A,B,pr,paint,o={}){
  const k=eio(p(t,a,b));
  A();snap();clearAll();B();
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1-k;ctx.drawImage(OFF,0,0,W,H);ctx.globalAlpha=1;
  if(paint)paint(morph(pr,k,o),k);
}
