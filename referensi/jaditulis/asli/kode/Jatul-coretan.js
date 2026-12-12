/* ================= JATUL-CORETAN: the JadiTulis look (loaded after kit.js + library.js, before scenes*.js) =================
   Gaya Coretan Tangan: a cream lined school notebook (always), ballpoint-blue pen lines with light hatching,
   yellow highlighter titles, handwritten captions on a sticky note, chibi characters drawn in pen.
   Character colours: "Merah-Kuning Cabai". Full guide: reference/coretan/visual.md. */
const JT={paper:'#FCFBF4',rule:'rgba(120,160,215,.55)',margin:'rgba(215,38,61,.55)',hole:'#E9E6DA',
  pen:'#2B4C9B',red:'#D7263D',hl:'rgba(255,233,60,.78)',note:'#FFF59A',hatch:'rgba(43,76,155,.22)',iris:'#3A5BB8',
  green:'#2E9E4A',orange:'#F08A24',skin:'#FFE6D2',skin2:'#F0C8A4'};
const JT_HAND='Kalam, "Marker Felt", "Comic Sans MS", cursive';
// the two regular characters (Merah-Kuning Cabai). "kamu" = cewek.
const JT_CEWEK={fem:true,skin:'#FFE6D2',hair:'#8A2A1A',shirt:'#FF2D2D',pants:'#FFC400',bow:'#E94F64'};
const JT_COWOK={fem:false,skin:'#F0C8A4',hair:'#1A1A1A',shirt:'#FFC400',pants:'#E01E1E',glasses:true};

/* ---------- pen basics ---------- */
function jtFill(path,col,o={}){const cx=o.cx||0,cy=o.cy||0,r=o.r||100;               // pale fill, hatching, double pen outline
  ctx.save();ctx.translate(-3,3);ctx.fillStyle=jtMix(col,'#FFFFFF',o.pale==null?.3:o.pale);ctx.fill(path);ctx.restore();
  if(o.hatch!==false){ctx.save();ctx.clip(path);ctx.strokeStyle=JT.hatch;ctx.lineWidth=2.5;for(let k=-r*2;k<r*2;k+=13){ctx.beginPath();ctx.moveTo(cx+k,cy+r*1.2);ctx.lineTo(cx+k+r*.9,cy-r*.2);ctx.stroke();}ctx.restore();}
  ctx.save();ctx.strokeStyle=o.ink||JT.pen;ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=o.lw||4.5;ctx.stroke(path);ctx.translate(2,-1.5);ctx.lineWidth=2;ctx.globalAlpha=.55;ctx.stroke(path);ctx.restore();}
function jtMix(a,b,k){k=clamp(k);const h=s=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)],A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(lerp(v,B[i],k)).toString(16).padStart(2,'0')).join('');}
function jtPen(pts,w=4,col=JT.pen,wob=2.5,k=1){if(k<=0||pts.length<2)return;const n=Math.max(2,Math.ceil(pts.length*clamp(k)));
  ctx.save();ctx.strokeStyle=col;ctx.lineCap='round';ctx.lineJoin='round';for(let pass=0;pass<2;pass++){ctx.beginPath();for(let i=0;i<n;i++){const [x,y]=pts[i];const jx=(rand(i*7+pass*3+Math.round(x))-.5)*wob,jy=(rand(i*5+pass*9+Math.round(y))-.5)*wob;i?ctx.lineTo(x+jx,y+jy):ctx.moveTo(x+jx,y+jy);}
  ctx.globalAlpha=pass?.55:1;ctx.lineWidth=pass?w*.5:w;ctx.stroke();}ctx.restore();}
function jtText(str,x,y,size,col=JT.pen,o={}){ctx.save();ctx.font=`${o.w||700} ${size}px ${JT_HAND}`;ctx.textAlign=o.align||'center';ctx.textBaseline='middle';ctx.translate(x,y);ctx.rotate(o.rot||0);ctx.fillStyle=col;ctx.fillText(str,0,0);ctx.restore();}
function jtTextW(str,size,w=700){ctx.save();ctx.font=`${w} ${size}px ${JT_HAND}`;const m=ctx.measureText(str).width;ctx.restore();return m;}
function jtHighlight(x,y,w,h,rot=-.02,col=JT.hl,k=1){if(k<=0)return;ctx.save();ctx.translate(x-w/2,y);ctx.rotate(rot);const ww=w*clamp(k);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-h/2+4);ctx.lineTo(ww,-h/2);ctx.lineTo(ww+6,h/2-2);ctx.lineTo(-4,h/2+3);ctx.closePath();ctx.fill();ctx.restore();}
function jtArrow(x1,y1,x2,y2,k=1,col=JT.pen,w=4){if(k<=0)return;const n=24,pts=[];const mx=(x1+x2)/2+(y2-y1)*.12,my=(y1+y2)/2-(x2-x1)*.12;for(let i=0;i<=n;i++){const u=i/n;pts.push([(1-u)*(1-u)*x1+2*u*(1-u)*mx+u*u*x2,(1-u)*(1-u)*y1+2*u*(1-u)*my+u*u*y2]);}
  jtPen(pts,w,col,2,k);if(k>=.98){const a=Math.atan2(y2-my,x2-mx);jtPen([[x2-Math.cos(a-.5)*28,y2-Math.sin(a-.5)*28],[x2,y2],[x2-Math.cos(a+.5)*28,y2-Math.sin(a+.5)*28]],w,col,1.5);}}
function jtCircle(x,y,rx,ry,k=1,col=JT.red,w=5){if(k<=0)return;const pts=[];const n=40;for(let i=0;i<=n*1.1;i++){const a=-PI*.6+i/n*TAU;pts.push([x+Math.cos(a)*rx*(1+.04*Math.sin(i)),y+Math.sin(a)*ry]);}jtPen(pts,w,col,2,k);}
function jtStar(x,y,r,col=JT.pen){const p=[];for(let i=0;i<=10;i++){const a=-PI/2+i/10*TAU,rr=i%2?r*.45:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}jtPen(p,3.5,col);}
function jtSweat(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const d=new Path2D();d.moveTo(0,-22);d.quadraticCurveTo(16,6,0,14);d.quadraticCurveTo(-16,6,0,-22);ctx.fillStyle='#8FD0FF';ctx.fill(d);ctx.lineWidth=3;ctx.strokeStyle=JT.pen;ctx.stroke(d);ctx.restore();}
function jtSteam(x,y,s,t){ctx.save();ctx.strokeStyle=JT.hatch.replace('.22','.75');ctx.lineWidth=5*s;ctx.lineCap='round';for(let i=0;i<3;i++){const ph=(t*.6+i/3)%1;ctx.globalAlpha=Math.sin(ph*PI);ctx.beginPath();const bx=x+(i-1)*26*s,by=y-ph*60*s;ctx.moveTo(bx,by);ctx.bezierCurveTo(bx-12*s,by-18*s,bx+12*s,by-30*s,bx,by-46*s);ctx.stroke();}ctx.restore();}

/* ---------- the notebook page (screen space; the paper never zooms, only what is drawn on it) ---------- */
function notebook(t,o={}){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle=JT.paper;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle=JT.rule;ctx.lineWidth=2;for(let y=230;y<H;y+=56){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ctx.strokeStyle=JT.margin;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(110,0);ctx.lineTo(110,H);ctx.stroke();
  ctx.fillStyle=JT.hole;for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(50,300+i*260,16,0,TAU);ctx.fill();}
  // no coffee ring and no pen stars on the page (customer, 2026-11-16): a clean notebook
  ctx.restore();}
// a table / ground drawn as a pen line; the paper below it hides legs (draw it AFTER the characters)
function jtTable(y=1050,o={}){ctx.save();ctx.fillStyle=JT.paper;ctx.fillRect(-400,y,W+800,H-y+800);ctx.strokeStyle=JT.rule;ctx.lineWidth=2;
  for(let yy=230;yy<H+400;yy+=56){if(yy<y)continue;ctx.beginPath();ctx.moveTo(-400,yy);ctx.lineTo(W+400,yy);ctx.stroke();}
  ctx.strokeStyle=JT.margin;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(110,y);ctx.lineTo(110,H+400);ctx.stroke();ctx.restore();
  jtPen([[20,y],[540,y-6],[1060,y+2]],5);jtPen([[30,y+16],[1050,y+20]],2.5);
  ctx.save();ctx.strokeStyle='rgba(43,76,155,.25)';ctx.lineWidth=2;for(let k=0;k<1200;k+=22){ctx.beginPath();ctx.moveTo(k,y+30);ctx.lineTo(k-60,y+110);ctx.stroke();}ctx.restore();}

/* ---------- type ---------- */
// title: small pen line + big red word on a highlighter swipe, underlined. Pops in at t0, fades after t1.
function jtTitle(small,big,t,t0,t1=1e9,o={}){const a=p(t,t0-.05,t0+.25)*(1-p(t,t1,t1+.3));if(a<=0)return;const y=o.y||330,bs=o.size||104;
  ctx.save();ctx.globalAlpha=clamp(a*1.5);if(small)jtText(small,540,y-62,48,JT.pen,{rot:-.02});
  const w=Math.min(900,jtTextW(big,bs)),s=Math.min(bs,bs*900/(jtTextW(big,bs)+1));jtHighlight(540,y+32,w+40,s*.9,-.02,JT.hl,p(t,t0,t0+.3));
  const sc=back(clamp(p(t,t0,t0+.28)));ctx.translate(540,y+28);ctx.scale(sc,sc);jtText(big,0,0,s,o.col||JT.red,{rot:-.02});ctx.restore();
  ctx.save();ctx.globalAlpha=clamp(a*1.5);jtPen([[540-w/2,y+86],[540+w/2,y+80]],4,JT.red,2.5,p(t,t0+.15,t0+.5));ctx.restore();}
// tag: a handwritten label on a highlighter dash, optional pen leader to (lx,ly)
function jtTag(str,x,y,t,t0,o={}){const k=p(t,t0-.05,t0+.3)*(1-p(t,o.t1||1e9,(o.t1||1e9)+.3));if(k<=0)return;const size=o.size||46,w=jtTextW(str,size);
  ctx.save();ctx.globalAlpha=clamp(k*1.6);if(o.lx!=null)jtArrow(x+(o.lx>x?w/2+10:-w/2-10),y+10,o.lx,o.ly,clamp(k*1.2),JT.pen,3.5);
  jtHighlight(x,y,w+30,size*1.25,o.alt?.03:-.03,o.hl||JT.hl,clamp(k*1.3));jtText(str,x,y,size,o.alt?JT.red:JT.pen,{rot:o.alt?.03:-.03});ctx.restore();}
// thought / speech cloud drawn in pen
function jtCloud(x,y,r,k=1,o={}){if(k<=0)return;const p0=[];for(let i=0;i<=40;i++){const a=i/40*TAU,kk=1+.12*Math.sin(i*1.3*TAU/4);p0.push([x+Math.cos(a)*r*1.05*kk,y+Math.sin(a)*r*.75*kk]);}
  ctx.save();ctx.globalAlpha=clamp(k*1.5);ctx.translate(x,y);ctx.scale(back(clamp(k)),back(clamp(k)));ctx.translate(-x,-y);
  ctx.fillStyle='#FFFFFF';ctx.beginPath();p0.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.fill();jtPen(p0,4);
  const tail=o.tail||[-50,r*.9];for(const [dx,dy,rr] of[[tail[0],tail[1],14],[tail[0]*1.5,tail[1]+r*.25,8]]){const q=[];for(let i=0;i<=16;i++){const an=i/16*TAU;q.push([x+dx+Math.cos(an)*rr,y+dy+Math.sin(an)*rr]);}jtPen(q,3);}ctx.restore();}

/* ---------- CHIBI: the JadiTulis character, drawn in pen, fully animatable (every field is a number) ----------
   chibi(x, groundY, H, o) -> {hx,hy,r,hands:[[x,y],[x,y]]}
   o.ch    JT_CEWEK / JT_COWOK (or your own {fem,skin,hair,shirt,pants,bow,glasses})
   o.happy 0..1 (^ ^ eyes, big smile) · o.shock 0..1 (round eyes + O mouth) · o.sad 0..1 · o.blink 0..1 · o.mouth 0..1 (talking)
   o.look [lx,ly] -1..1 · o.tilt (head tilt, rad) · o.bob (px) · o.lean (rad)
   o.arms [{a,b},{a,b}]  arm 0 = screen-left, 1 = screen-right; a = how far the upper arm swings out from hanging down (0..3),
          b = elbow bend (0..2.6, forearm folds upward). Presets in JT_ARM; blend with jtArmMix.
   o.hold  (i,x,y)=>{...} draws a prop in hand i (called before the hand ball, so the hand covers the handle)
   o.sweat 0..1 · o.steam 0..1 · o.blush (default on) · o.t (time, for steam) */
const JT_ARM={rest:{a:.15,b:.12},hip:{a:.5,b:1.2},chest:{a:.35,b:1.5},chin:{a:.45,b:2.3},wave:{a:2.3,b:.7},cheer:{a:2.75,b:.25},
  point:{a:1.45,b:.05},present:{a:1.0,b:.55},up:{a:1.15,b:1.9},fan:{a:1.2,b:1.55},shrug:{a:.9,b:1.9}};
function jtArmMix(A,B,k){return {a:lerp(A.a,B.a,k),b:lerp(A.b,B.b,k)};}
function chibi(x,gy,H,o={}){const ch=o.ch||JT_CEWEK,r=H*.235,bob=o.bob||0,hy=gy-H+r+bob,sy=hy+r,tw=H*.3,th=H*.25,hipY=sy+th;
  ctx.save();if(o.lean){ctx.translate(x,gy);ctx.rotate(o.lean);ctx.translate(-x,-gy);}
  const limb=(pts,w,col)=>{ctx.save();ctx.lineCap='round';ctx.lineJoin='round';const path=()=>{ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));};
    path();ctx.strokeStyle=JT.pen;ctx.lineWidth=w+8;ctx.stroke();path();ctx.strokeStyle=jtMix(col,'#FFFFFF',.3);ctx.lineWidth=w;ctx.stroke();ctx.restore();};
  // legs (usually hidden behind a jtTable)
  for(const sd of[-1,1])limb([[x+sd*tw*.22,hipY],[x+sd*tw*.24,(hipY+gy)/2],[x+sd*tw*.26,gy-tw*.12]],tw*.3,ch.pants);
  for(const sd of[-1,1]){const sp=new Path2D();sp.ellipse(x+sd*tw*.31,gy-tw*.07,tw*.21,tw*.12,0,0,TAU);jtFill(sp,ch.shoes||'#3A3A4A',{hatch:false,lw:3.5,pale:.1});}   // shoes (full-body shots)
  // body
  const tor=new Path2D();tor.roundRect(x-tw/2,sy,tw,th+10,[tw*.3,tw*.3,8,8]);jtFill(tor,ch.shirt,{cx:x,cy:sy+th/2,r:tw*.6});
  // arms
  const al=H*.2,aw=tw*.22,arms=o.arms||[JT_ARM.rest,JT_ARM.rest],hands=[];
  [[-1,0],[1,1]].forEach(([s,i])=>{const A=arms[i],sh=[x+s*tw*.42,sy+th*.12],th1=PI/2-s*A.a,th2=th1-s*A.b;
    const el=[sh[0]+Math.cos(th1)*al*.52,sh[1]+Math.sin(th1)*al*.52],wr=[el[0]+Math.cos(th2)*al*.5,el[1]+Math.sin(th2)*al*.5];
    limb([sh,el,wr],aw,ch.shirt);hands[i]=wr;});
  hands.forEach((w,i)=>{if(o.hold)o.hold(i,w[0],w[1]);const hp=new Path2D();hp.arc(w[0],w[1],aw*.62,0,TAU);jtFill(hp,ch.skin,{cx:w[0],cy:w[1],r:aw*.6,lw:4});});
  // head (+ tilt)
  ctx.save();ctx.translate(x,hy+r*.9);ctx.rotate(o.tilt||0);ctx.translate(-x,-(hy+r*.9));
  if(ch.fem){const hb=new Path2D();hb.ellipse(x,hy+r*.25,r*1.12,r*1.08,0,0,TAU);jtFill(hb,ch.hair,{cx:x,cy:hy+r*.4,r});}
  const hd=new Path2D();hd.ellipse(x,hy,r*1.05,r,0,0,TAU);jtFill(hd,ch.skin,{cx:x,cy:hy,r});
  const ht=new Path2D();if(ch.fem){ht.moveTo(x-r*1.02,hy+r*.05);ht.quadraticCurveTo(x-r*1.0,hy-r*1.22,x,hy-r*1.12);ht.quadraticCurveTo(x+r*1.0,hy-r*1.22,x+r*1.02,hy+r*.05);ht.quadraticCurveTo(x+r*.7,hy-r*.45,x+r*.05,hy-r*.5);ht.quadraticCurveTo(x-r*.5,hy-r*.15,x-r*1.02,hy+r*.05);}
  else{ht.moveTo(x-r*.95,hy-r*.05);for(let i=0;i<=8;i++){const a=PI+i/8*PI,rr=r*(i%2?1.12:1.25);ht.lineTo(x+Math.cos(a)*rr,hy-r*.12+Math.sin(a)*rr*.95);}ht.quadraticCurveTo(x+r*.4,hy-r*.45,x-r*.95,hy-r*.05);}
  jtFill(ht,ch.hair,{cx:x,cy:hy-r*.6,r});
  if(ch.bow){const bw=new Path2D();const bx=x+r*.55,by=hy-r*.85;bw.moveTo(bx,by);bw.lineTo(bx-r*.3,by-r*.2);bw.lineTo(bx-r*.3,by+r*.2);bw.closePath();bw.moveTo(bx,by);bw.lineTo(bx+r*.3,by-r*.2);bw.lineTo(bx+r*.3,by+r*.2);bw.closePath();jtFill(bw,ch.bow,{cx:bx,cy:by,r:r*.3});}
  jtFace(x,hy,r,o);
  if(ch.glasses){ctx.save();ctx.strokeStyle=JT.pen;ctx.lineWidth=4;const gy2=hy+r*.08,gr=r*.27,gx=r*.36;for(const sd of[-1,1]){ctx.beginPath();ctx.arc(x+sd*gx,gy2,gr,0,TAU);ctx.stroke();}ctx.beginPath();ctx.moveTo(x-gx+gr,gy2);ctx.lineTo(x+gx-gr,gy2);ctx.stroke();ctx.restore();}
  if(o.sweat>0){ctx.save();ctx.globalAlpha=clamp(o.sweat);jtSweat(x-r*1.1,hy-r*.5,r/90);jtSweat(x+r*1.15,hy-r*.1,r/120);ctx.restore();}
  if(o.steam>0){ctx.save();ctx.globalAlpha=clamp(o.steam);jtSteam(x,hy-r*1.35,r/80,o.t||0);ctx.restore();}
  ctx.restore();ctx.restore();return {hx:x,hy,r,hands};}
function jtFace(hx,hy,r,o){const ey=hy+r*.08,ex=r*.36,eh=r*.26,ew=r*.19,lk=o.look||[0,0],hap=clamp(o.happy||0),sh=clamp(o.shock||0),bl=clamp(o.blink||0),sad=clamp(o.sad||0);
  for(const sd of[-1,1]){const x=hx+sd*ex+lk[0]*r*.05;
    if(hap>.5){ctx.save();ctx.strokeStyle=JT.pen;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.arc(x,ey+eh*.3,ew*.9,PI*1.15,PI*1.85);ctx.stroke();ctx.restore();}
    else if(bl>.8){jtPen([[x-ew,ey],[x+ew,ey]],4.5,JT.pen,1);}
    else{const k=1+.15*sh,v=1-bl*.8;ctx.fillStyle='#fff';ctx.beginPath();ctx.ellipse(x,ey,ew*k,eh*k*v,0,0,TAU);ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=JT.pen;ctx.stroke();
      ctx.save();ctx.beginPath();ctx.ellipse(x,ey,ew*k,eh*k*v,0,0,TAU);ctx.clip();const ps=lerp(.7,.35,sh);ctx.fillStyle=sh>.5?JT.pen:JT.iris;ctx.beginPath();ctx.ellipse(x+lk[0]*ew*.35,ey+eh*.15+lk[1]*eh*.3,ew*ps,eh*ps*1.03,0,0,TAU);ctx.fill();
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x-ew*.25+lk[0]*ew*.3,ey-eh*.25,ew*.25,0,TAU);ctx.fill();ctx.restore();}
    if(sad>.3){jtPen([[x-sd*ew*1.1,ey-eh*1.25],[x+sd*ew*.6,ey-eh*1.55]],4,JT.pen,1);}}
  const m=Math.max(clamp(o.mouth||0),sh);
  if(m>.12){ctx.fillStyle='#B83A4A';ctx.beginPath();ctx.ellipse(hx,hy+r*.52,r*(.07+.06*m),r*(.05+.1*m),0,0,TAU);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=JT.pen;ctx.stroke();}
  else if(sad>.3){ctx.save();ctx.strokeStyle=JT.pen;ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.arc(hx,hy+r*.62,r*.12,1.15*PI,1.85*PI);ctx.stroke();ctx.restore();}
  else{ctx.save();ctx.strokeStyle=JT.pen;ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.arc(hx,hy+r*.42,r*(.12+.04*hap),.15*PI,.85*PI);ctx.stroke();ctx.restore();}
  if(o.blush!==false){ctx.fillStyle='rgba(240,110,130,.35)';for(const sd of[-1,1]){ctx.beginPath();ctx.ellipse(hx+sd*r*.6,hy+r*.38,r*.16,r*.09,0,0,TAU);ctx.fill();}}}
// idle helper: breathing bob + blink for a character seed
function jtIdle(t,seed=0){return {bob:Math.sin(t*1.8+seed)*4,blink:blinkAt(t,seed+11),tilt:Math.sin(t*.7+seed)*.03};}

/* ---------- small props in pen ---------- */
function jtChili(x,y,s,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);const b=new Path2D();b.moveTo(-10,-60);b.bezierCurveTo(30,-50,34,10,8,62);b.quadraticCurveTo(2,72,-2,62);b.bezierCurveTo(10,10,-6,-30,-22,-48);b.closePath();jtFill(b,'#E0262E',{cx:6,cy:0,r:60,pale:.15});
  const st=new Path2D();st.moveTo(-20,-52);st.quadraticCurveTo(-14,-74,-2,-82);st.lineTo(4,-76);st.quadraticCurveTo(-6,-66,-6,-54);st.closePath();jtFill(st,JT.green,{cx:-8,cy:-64,r:20,lw:3.5});ctx.restore();}
function jtPlate(x,y,w){const p=new Path2D();p.ellipse(x,y,w/2,w*.17,0,0,TAU);jtFill(p,'#FFFFFF',{cx:x,cy:y,r:w/2});const ri=new Path2D();ri.ellipse(x,y,w*.38,w*.12,0,0,TAU);ctx.save();ctx.strokeStyle=JT.pen;ctx.lineWidth=2.5;ctx.stroke(ri);ctx.restore();}

/* ---------- poster header (replaces the Style 1 one): title on highlighter, red underline, sticky-note sticker ---------- */
function posterHeader(title,sticker,o={}){ctx.save();ctx.setTransform(1,0,0,1,0,0);const y=o.y||300,size=o.size||88;
  if(o.eyebrow){const w=jtTextW(o.eyebrow,40);ctx.save();ctx.translate(540,y-70);ctx.rotate(-.02);ctx.fillStyle=JT.pen;ctx.beginPath();ctx.roundRect(-w/2-26,-34,w+52,68,34);ctx.fill();ctx.restore();jtText(o.eyebrow,540,y-68,40,'#FFFFFF',{rot:-.02});}
  const words=title.split(' ');const lines=[];let cur='';for(const wd of words){const tryS=(cur?cur+' ':'')+wd;if(jtTextW(tryS.replace(/\*/g,''),size)>880&&cur){lines.push(cur);cur=wd;}else cur=tryS;}if(cur)lines.push(cur);
  lines.forEach((ln,i)=>{const ly=y+40+i*size*1.08,plain=ln.replace(/\*/g,''),w=jtTextW(plain,size);jtHighlight(540,ly+6,w+36,size*.86,-.02);let x=540-w/2;
    for(const part of ln.split(/(\*[^*]+\*)/)){if(!part)continue;const key=part.startsWith('*'),s2=part.replace(/\*/g,''),pw=jtTextW(s2,size);jtText(s2,x,ly,size,key?JT.red:JT.pen,{align:'left',rot:-.02});if(key)jtCircle(x+pw/2,ly,pw/2+18,size*.6,1,JT.red,5);x+=pw;}});
  if(sticker){const w=jtTextW(sticker,54);ctx.save();ctx.translate(700,1560);ctx.rotate(-.05);ctx.shadowColor='rgba(0,0,0,.2)';ctx.shadowBlur=12;ctx.shadowOffsetY=6;ctx.fillStyle=JT.note;ctx.fillRect(-w/2-36,-56,w+72,112);ctx.restore();jtText(sticker,700,1560,54,JT.red,{rot:-.05});}
  ctx.restore();}

/* ================= OUTDOOR KIT — approved by the customer 2026-11-16 (suasana-komplek-perumahan storyboard, v3: "nah ini okeeee") =================
   Neighbours (same chibi family): jtIbu (Bu Rini, bun), jtBapak (Pak Darto, moustache), jtTukang (Mang Ujang, caping + towel), jtAnak (Dimas, kid).
   Places/props: jtHouse jtFence jtTree jtSun jtLampPost jtGate jtMotor jtBike jtCart jtWateringCan jtDrops jtFlowerPot jtBroom jtSponge jtBubbles jtBall jtSpeed jtDust.
   Ground (draw BEFORE people): jtStreet jtGrass jtKerb + fill to the page bottom: jtRoadFill / jtLawnFill.  Sky: jtSkyCloud jtBirds jtPowerLine jtKite.
   Placement: jtShift(dy, fn) lowers the drawing so the feet sit at y ~1400-1430 (title outside it). Rules: reference/coretan/visual.md. */
// the four neighbours (same chibi family, one accent each, never the pair's red/yellow)
const JT_IBU={fem:true,skin:'#F6D3B5',hair:'#3B2A20',shirt:'#2BB3A3',pants:'#6A4FC4'};
const JT_BAPAK={fem:false,skin:'#E8B98F',hair:'#6A6A6A',shirt:'#3D8BFF',pants:'#3A3A4A'};
const JT_ANAK={fem:false,skin:'#FFDCC0',hair:'#6B3E1E',shirt:'#FF8A00',pants:'#2B4C9B'};
const JT_SAYUR={fem:false,skin:'#D9A47A',hair:'#1A1A1A',shirt:'#2E9E4A',pants:'#8B5A2B'};

/* ---------- people extras ---------- */
function jtIbu(x,gy,H,o={}){const r=H*.235,hy=gy-H+r+(o.bob||0);const b=new Path2D();b.arc(x-r*.15,hy-r*1.15,r*.38,0,TAU);jtFill(b,JT_IBU.hair,{cx:x,cy:hy-r*1.15,r:r*.4});
  return chibi(x,gy,H,{ch:JT_IBU,...o});}
function jtBapak(x,gy,H,o={}){const P=chibi(x,gy,H,{ch:JT_BAPAK,...o});const {hx,hy,r}=P;               // grey moustache
  const m=new Path2D();m.moveTo(hx-r*.32,hy+r*.36);m.quadraticCurveTo(hx-r*.16,hy+r*.22,hx,hy+r*.32);m.quadraticCurveTo(hx+r*.16,hy+r*.22,hx+r*.32,hy+r*.36);m.quadraticCurveTo(hx,hy+r*.44,hx-r*.32,hy+r*.36);
  jtFill(m,'#6A6A6A',{cx:hx,cy:hy+r*.33,r:r*.3,lw:3,hatch:false,pale:0});return P;}
function jtTukang(x,gy,H,o={}){const P=chibi(x,gy,H,{ch:JT_SAYUR,...o});const {hx,hy,r}=P;               // caping (bamboo hat) + towel on the neck
  const c=new Path2D();c.moveTo(hx-r*1.55,hy-r*.55);c.quadraticCurveTo(hx,hy-r*1.9,hx+r*1.55,hy-r*.55);c.quadraticCurveTo(hx,hy-r*.75,hx-r*1.55,hy-r*.55);jtFill(c,'#E8C66A',{cx:hx,cy:hy-r,r:r*1.4,pale:.1});
  for(let k=-2;k<=2;k++)jtPen([[hx,hy-r*1.5],[hx+k*r*.6,hy-r*.68]],2.5,JT.pen,1);
  const tw=new Path2D();tw.roundRect(hx-r*.75,hy+r*.98,r*1.5,r*.22,8);jtFill(tw,'#FFFFFF',{cx:hx,cy:hy+r,r:r*.5,hatch:false});return P;}
const jtAnak=(x,gy,H,o={})=>chibi(x,gy,H,{ch:JT_ANAK,...o});

/* ---------- places and props, all pen + jtFill ---------- */
function jtHouse(x,gy,w,h,wall,roof,o={}){const L=x-w/2;
  const b=new Path2D();b.rect(L,gy-h,w,h);jtFill(b,wall,{cx:x,cy:gy-h/2,r:w*.6});
  const rf=new Path2D();rf.moveTo(L-w*.08,gy-h);rf.lineTo(x,gy-h-h*.58);rf.lineTo(L+w*1.08,gy-h);rf.closePath();jtFill(rf,roof,{cx:x,cy:gy-h-h*.25,r:w*.6,pale:.15});
  for(let k=1;k<4;k++){const yy=gy-h-h*.58*k/4;const hw=(w*.58)*(1-k/4);jtPen([[x-hw,yy],[x+hw,yy]],2,JT.pen,1.5);}           // roof tiles
  const dr=new Path2D();dr.rect(x+w*.08,gy-h*.6,w*.24,h*.6);jtFill(dr,'#A86A3A',{cx:x+w*.2,cy:gy-h*.3,r:w*.2,pale:.2});
  ctx.fillStyle=JT.pen;ctx.beginPath();ctx.arc(x+w*.27,gy-h*.3,Math.max(3,w*.012),0,TAU);ctx.fill();
  const wn=new Path2D();wn.rect(L+w*.12,gy-h*.72,w*.3,h*.34);jtFill(wn,'#BFE6FF',{cx:L+w*.27,cy:gy-h*.55,r:w*.2,pale:.1,hatch:false});
  jtPen([[L+w*.27,gy-h*.72],[L+w*.27,gy-h*.38]],2.5);jtPen([[L+w*.12,gy-h*.55],[L+w*.42,gy-h*.55]],2.5);
  if(o.no!=null){const pl=new Path2D();pl.rect(x+w*.36,gy-h*.78,w*.12,h*.12);jtFill(pl,'#FFFFFF',{hatch:false,lw:2.5});jtText(String(o.no),x+w*.42,gy-h*.72,Math.max(14,w*.07),JT.pen);}
  if(o.lamp){ctx.save();ctx.fillStyle='rgba(255,220,90,.55)';ctx.beginPath();ctx.arc(x+w*.08-12,gy-h*.68,w*.07,0,TAU);ctx.fill();ctx.restore();jtPen([[x+w*.08-12,gy-h*.68-w*.03],[x+w*.08-12,gy-h*.68+w*.03]],3);}}
function jtFence(x0,x1,gy,h,o={}){for(let x=x0;x<=x1;x+=o.gap||38){jtPen([[x,gy],[x,gy-h],[x+6,gy-h-14],[x+12,gy-h]],3);}
  jtPen([[x0-8,gy-h*.75],[x1+12,gy-h*.75]],3.5);jtPen([[x0-8,gy-h*.3],[x1+12,gy-h*.3]],3.5);}
function jtTree(x,gy,s){const tr=new Path2D();tr.moveTo(x-14*s,gy);tr.lineTo(x-9*s,gy-120*s);tr.lineTo(x+9*s,gy-120*s);tr.lineTo(x+14*s,gy);tr.closePath();jtFill(tr,'#8B5A2B',{cx:x,cy:gy-60*s,r:40*s});
  const c=new Path2D();for(let i=0;i<=48;i++){const a=i/48*TAU,rr=(1+.12*Math.sin(a*7))*80*s;const px=x+Math.cos(a)*rr*1.05,py=gy-170*s+Math.sin(a)*rr*.85;i?c.lineTo(px,py):c.moveTo(px,py);}c.closePath();
  jtFill(c,'#4CBF5A',{cx:x,cy:gy-170*s,r:90*s,pale:.2});jtPen([[x-30*s,gy-180*s],[x-10*s,gy-160*s]],2.5);jtPen([[x+25*s,gy-200*s],[x+40*s,gy-175*s]],2.5);}
function jtSun(x,y,r,t=0){const c=new Path2D();c.arc(x,y,r,0,TAU);jtFill(c,'#FFB020',{cx:x,cy:y,r,pale:.1});
  for(let i=0;i<10;i++){const a=i/10*TAU+t*.3;jtPen([[x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*1.3],[x+Math.cos(a)*r*1.65,y+Math.sin(a)*r*1.65]],3.5,'#F08A24',1);}}
function jtLampPost(x,gy,h,on=1){jtPen([[x,gy],[x,gy-h],[x+50,gy-h-10]],6);const l=new Path2D();l.moveTo(x+30,gy-h-14);l.lineTo(x+80,gy-h-14);l.lineTo(x+70,gy-h+14);l.lineTo(x+40,gy-h+14);l.closePath();jtFill(l,'#FFE45C',{hatch:false,lw:3.5,pale:0});
  if(on>0){ctx.save();ctx.globalAlpha=.35*on;ctx.fillStyle='#FFE45C';ctx.beginPath();ctx.moveTo(x+40,gy-h+14);ctx.lineTo(x+70,gy-h+14);ctx.lineTo(x+150,gy-h+190);ctx.lineTo(x-40,gy-h+190);ctx.closePath();ctx.fill();ctx.restore();}}
function jtGate(x,gy,w,h,label){for(const sd of[-1,1]){const px=x+sd*w/2;const pi=new Path2D();pi.rect(px-34,gy-h,68,h);jtFill(pi,'#E9E3D2',{cx:px,cy:gy-h/2,r:80,pale:.1});
    for(let yy=gy-h+40;yy<gy;yy+=46)jtPen([[px-34,yy],[px+34,yy]],2,JT.pen,1);const cap=new Path2D();cap.rect(px-46,gy-h-24,92,26);jtFill(cap,'#D7263D',{hatch:false,lw:3.5});}
  const ar=new Path2D();ar.moveTo(x-w/2-20,gy-h-10);ar.quadraticCurveTo(x,gy-h-150,x+w/2+20,gy-h-10);ar.lineTo(x+w/2+20,gy-h+50);ar.quadraticCurveTo(x,gy-h-90,x-w/2-20,gy-h+50);ar.closePath();jtFill(ar,'#2BB3A3',{cx:x,cy:gy-h-40,r:w*.6,pale:.25});
  jtText(label,x,gy-h-28,46,JT.pen,{rot:0});}
function jtMotor(x,gy,s,col='#D7263D'){ctx.save();ctx.translate(x,gy);ctx.scale(s,s);
  for(const wx of[-120,120]){const w=new Path2D();w.arc(wx,-52,52,0,TAU);jtFill(w,'#4A4A4A',{cx:wx,cy:-52,r:52,pale:.25});const hb=new Path2D();hb.arc(wx,-52,20,0,TAU);jtFill(hb,'#CFCFCF',{hatch:false,lw:3});}
  const b=new Path2D();b.moveTo(-150,-90);b.quadraticCurveTo(-140,-150,-60,-150);b.lineTo(40,-140);b.quadraticCurveTo(70,-100,110,-100);b.lineTo(150,-120);b.lineTo(160,-90);b.quadraticCurveTo(60,-60,-150,-90);b.closePath();jtFill(b,col,{cx:0,cy:-110,r:150,pale:.15});
  const st=new Path2D();st.roundRect(-140,-178,150,34,14);jtFill(st,'#2A2A2A',{hatch:false,pale:.3});
  jtPen([[110,-110],[130,-210],[100,-235]],7);jtPen([[130,-210],[165,-225]],7);
  const lp=new Path2D();lp.arc(150,-180,18,0,TAU);jtFill(lp,'#FFE45C',{hatch:false,lw:3.5,pale:0});ctx.restore();}
function jtBike(x,gy,s,col='#2BB3A3',spin=0){ctx.save();ctx.translate(x,gy);ctx.scale(s,s);
  for(const wx of[-95,95]){ctx.save();ctx.strokeStyle=JT.pen;ctx.lineWidth=6;ctx.beginPath();ctx.arc(wx,-60,60,0,TAU);ctx.stroke();ctx.lineWidth=2;for(let k=0;k<6;k++){const a=k/6*PI+spin;ctx.beginPath();ctx.moveTo(wx+Math.cos(a)*58,-60+Math.sin(a)*58);ctx.lineTo(wx-Math.cos(a)*58,-60-Math.sin(a)*58);ctx.stroke();}ctx.restore();}
  jtPen([[-95,-60],[-20,-60],[60,-140],[-40,-140],[-20,-60]],8,col,1.5);jtPen([[60,-140],[95,-60]],8,col,1.5);jtPen([[-40,-140],[-50,-170]],6);
  const sd=new Path2D();sd.ellipse(-50,-176,32,11,0,0,TAU);jtFill(sd,'#2A2A2A',{hatch:false});jtPen([[60,-140],[66,-190],[40,-200]],6);jtPen([[66,-190],[92,-196]],6);
  const bell=new Path2D();bell.arc(78,-200,8,0,TAU);jtFill(bell,'#FFC400',{hatch:false,lw:2.5,pale:0});ctx.restore();}
function jtCart(x,gy,w,o={}){const h=w*.42,L=x-w/2,top=gy-h-60;
  for(const wx of[L+w*.18,L+w*.82]){const wh=new Path2D();wh.arc(wx,gy-46,46,0,TAU);jtFill(wh,'#8B5A2B',{cx:wx,cy:gy-46,r:46});jtPen([[wx-30,gy-46],[wx+30,gy-46]],2.5);jtPen([[wx,gy-76],[wx,gy-16]],2.5);}
  const bx=new Path2D();bx.rect(L,top,w,h);jtFill(bx,'#F08A24',{cx:x,cy:top+h/2,r:w*.5,pale:.25});for(let k=1;k<3;k++)jtPen([[L,top+h*k/3],[L+w,top+h*k/3]],2.5);
  jtText('SAYUR',x,top+h*.55,w*.13,JT.red,{rot:-.03});
  for(const sd of[-1,1])jtPen([[x+sd*w*.47,top],[x+sd*w*.47,top-w*.62]],6);                                       // poles + striped canopy
  const cv=new Path2D();cv.rect(L-20,top-w*.72,w+40,w*.14);jtFill(cv,'#FFFFFF',{hatch:false});ctx.save();ctx.clip(cv);ctx.fillStyle='rgba(215,38,61,.75)';for(let k=0;k<w+40;k+=60)ctx.fillRect(L-20+k,top-w*.72,30,w*.14);ctx.restore();jtPen([[L-20,top-w*.72],[L+w+20,top-w*.72],[L+w+20,top-w*.58],[L-20,top-w*.58],[L-20,top-w*.72]],4);
  const veg=[[.15,'#4CBF5A',.11],[.33,'#D7263D',.06],[.45,'#D7263D',.06],[.62,'#6A4FC4',.07],[.82,'#4CBF5A',.1]];                // cabbage, tomatoes, eggplant
  veg.forEach(([u,c,rr],i)=>{const v=new Path2D();v.ellipse(L+w*u,top-w*rr*.6,w*rr,w*rr*.8,0,0,TAU);jtFill(v,c,{cx:L+w*u,cy:top-w*rr*.6,r:w*rr,pale:.15});if(c==='#4CBF5A')jtPen([[L+w*u,top-w*rr*1.2],[L+w*u,top]],2.5);});
  for(let k=0;k<3;k++){const cx=L+w*(.52+k*.05),c=new Path2D();c.moveTo(cx-10,top-4);c.lineTo(cx+10,top-4);c.lineTo(cx+2,top-w*.16);c.closePath();jtFill(c,'#F08A24',{hatch:false,lw:3,pale:0});}   // carrots
  if(o.handle!==0)jtPen([[L+w,top+h*.4],[L+w+w*.22,top+h*.1]],7);}
function jtWateringCan(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);const b=new Path2D();b.moveTo(-40,-30);b.lineTo(40,-30);b.lineTo(48,40);b.lineTo(-48,40);b.closePath();jtFill(b,'#2E9E4A',{cx:0,cy:5,r:50,pale:.2});
  jtPen([[40,-10],[105,-50]],8,JT.pen,1);const rs=new Path2D();rs.ellipse(110,-54,14,9,-.5,0,TAU);jtFill(rs,'#2E9E4A',{hatch:false,lw:3});ctx.save();ctx.lineWidth=6;ctx.strokeStyle=JT.pen;ctx.beginPath();ctx.arc(-50,0,26,PI*.5,PI*1.5);ctx.stroke();ctx.restore();ctx.restore();}
function jtDrops(x,y,t,n=5){for(let i=0;i<n;i++){const ph=(t*1.6+i/n)%1;const d=new Path2D();const dx=x+i*14+ph*30,dy=y+ph*170;d.moveTo(dx,dy-12);d.quadraticCurveTo(dx+9,dy+4,dx,dy+8);d.quadraticCurveTo(dx-9,dy+4,dx,dy-12);ctx.save();ctx.globalAlpha=Math.sin(ph*PI);ctx.fillStyle='#8FD0FF';ctx.fill(d);ctx.strokeStyle=JT.pen;ctx.lineWidth=2;ctx.stroke(d);ctx.restore();}}
function jtFlowerPot(x,gy,s){ctx.save();ctx.translate(x,gy);ctx.scale(s,s);const pt=new Path2D();pt.moveTo(-50,-80);pt.lineTo(50,-80);pt.lineTo(38,0);pt.lineTo(-38,0);pt.closePath();jtFill(pt,'#C8643C',{cx:0,cy:-40,r:50,pale:.2});
  for(const [dx,h,c] of[[-25,150,'#FF6FA8'],[5,190,'#FFC400'],[30,140,'#FF2D2D']]){jtPen([[dx*.5,-80],[dx,-h]],4,JT.green);const f=new Path2D();for(let k=0;k<5;k++){const a=k/5*TAU;f.moveTo(dx,-h);f.arc(dx+Math.cos(a)*14,-h+Math.sin(a)*14,11,0,TAU);}jtFill(f,c,{hatch:false,lw:2.5,pale:.05});
    ctx.fillStyle='#FFE45C';ctx.beginPath();ctx.arc(dx,-h,7,0,TAU);ctx.fill();const lf=new Path2D();lf.ellipse(dx*.7+12,-h*.55,16,7,-.6,0,TAU);jtFill(lf,JT.green,{hatch:false,lw:2.5,pale:.1});}ctx.restore();}
function jtBroom(x,y,rot,sc=1){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);jtPen([[0,-70],[0,130]],6,'#8B5A2B',1);for(let k=-6;k<=6;k++)jtPen([[0,130],[k*9,250]],2.5,'#B8862F',1.5);jtPen([[-10,135],[10,135]],5,JT.red,1);ctx.restore();}
function jtSponge(x,y){const s=new Path2D();s.roundRect(x-34,y-22,68,44,10);jtFill(s,'#FFE45C',{hatch:false,lw:3.5,pale:0});ctx.fillStyle='rgba(43,76,155,.35)';for(const [a,b] of[[-14,-6],[8,4],[16,-10],[-6,10]]){ctx.beginPath();ctx.arc(x+a,y+b,3.5,0,TAU);ctx.fill();}}
function jtBubbles(x,y,t,n=9,R=120){for(let i=0;i<n;i++){const ph=(t*.5+i/n)%1,a=i*2.4;const bx=x+Math.cos(a)*R*(.3+.7*rand(i*3)),by=y+Math.sin(a)*R*.5-ph*120,rr=8+14*rand(i*7);ctx.save();ctx.globalAlpha=Math.sin(ph*PI);ctx.fillStyle='rgba(255,255,255,.9)';ctx.beginPath();ctx.arc(bx,by,rr,0,TAU);ctx.fill();ctx.strokeStyle=JT.iris;ctx.lineWidth=2.5;ctx.stroke();ctx.restore();}}
function jtBall(x,y,r,rot){ctx.save();ctx.translate(x,y);ctx.rotate(rot);const b=new Path2D();b.arc(0,0,r,0,TAU);jtFill(b,'#FFFFFF',{hatch:false,lw:4.5});const pg=new Path2D();for(let i=0;i<5;i++){const a=-PI/2+i/5*TAU;i?pg.lineTo(Math.cos(a)*r*.38,Math.sin(a)*r*.38):pg.moveTo(Math.cos(a)*r*.38,Math.sin(a)*r*.38);}pg.closePath();ctx.fillStyle=JT.pen;ctx.fill(pg);
  for(let i=0;i<5;i++){const a=-PI/2+i/5*TAU;jtPen([[Math.cos(a)*r*.38,Math.sin(a)*r*.38],[Math.cos(a)*r*.95,Math.sin(a)*r*.95]],3,JT.pen,1);}ctx.restore();}
function jtSpeed(x,y,len,n=3){for(let i=0;i<n;i++)jtPen([[x,y+i*34],[x-len*(1-i*.2),y+i*34]],4,JT.pen,2);}
function jtDust(x,y,t){for(let i=0;i<4;i++){const ph=(t*1.2+i/4)%1;const c=[];for(let k=0;k<=16;k++){const a=k/16*TAU;c.push([x-ph*60-i*14+Math.cos(a)*(10+ph*16),y-ph*30+Math.sin(a)*(8+ph*12)]);}ctx.save();ctx.globalAlpha=(1-ph)*.8;jtPen(c,2.5,'#B8862F',1);ctx.restore();}}

/* ---------- outdoor ground (drawn BEFORE the people, so their shoes stand on it) ---------- */
function jtStreet(y){jtPen([[30,y],[540,y-4],[1050,y+2]],5);jtPen([[40,y+20],[1040,y+24]],2.5);for(let x=70;x<1040;x+=110)jtPen([[x,y+46],[x+46,y+46]],2.5,'rgba(43,76,155,.45)',1);}
function jtGrass(y,x0=40,x1=1040){jtPen([[x0,y],[x1,y+3]],5,JT.green);for(let x=x0+10;x<x1;x+=34)jtPen([[x,y+2],[x+7,y-22],[x+14,y+2]],3,JT.green,1);}
function jtKerb(y){jtPen([[30,y],[1050,y]],3.5);jtPen([[30,y+12],[1050,y+12]],2,JT.pen,1);}
const JT_FAINT='rgba(43,76,155,.38)';
// below the feet down to the page bottom: a road in pen (centre dashes, manhole, far kerb, paving bricks) — the paper stays visible
function jtRoadFill(y0){for(let x=40;x<1060;x+=150)jtPen([[x,y0+150],[x+80,y0+150]],7,JT.pen,1.5);
  const mh=new Path2D();mh.ellipse(780,y0+260,90,26,0,0,TAU);jtFill(mh,'#9AA3B5',{cx:780,cy:y0+260,r:90,pale:.35});for(let k=-2;k<=2;k++)jtPen([[780+k*30,y0+242],[780+k*30,y0+278]],2,JT.pen,1);
  jtPen([[180,y0+215],[230,y0+235],[260,y0+228]],2.5,JT.pen,1.5);
  jtKerb(y0+340);for(let r=0,yy=y0+366;yy<2100;r++,yy+=44){jtPen([[30,yy],[1050,yy]],2,JT_FAINT,1);for(let x=(r%2)*45;x<1080;x+=90)jtPen([[x,yy-44],[x,yy]],2,JT_FAINT,1);}
  for(const [lx,ly] of[[120,y0+80],[930,y0+420],[400,y0+520]]){const lf=new Path2D();lf.ellipse(lx,ly,16,8,.6,0,TAU);jtFill(lf,'#F08A24',{hatch:false,lw:2.5,pale:.1});}}
// below the feet: a lawn in pen (rows of tufts, stepping stones, small flowers)
function jtLawnFill(y0){for(let r=0,yy=y0+60;yy<2100;r++,yy+=62)for(let x=40+(r%2)*40;x<1060;x+=80){if(rand(r*31+x)<.25)continue;jtPen([[x,yy],[x+6,yy-18],[x+12,yy]],2.8,JT.green,1);}
  for(let k=0;k<6;k++){const sx=545+Math.sin(k*1.3)*50,sy=y0+70+k*120;const st=new Path2D();st.ellipse(sx,sy,62,22,0,0,TAU);jtFill(st,'#D5CFC0',{cx:sx,cy:sy,r:60,pale:.2});}
  for(const [fx,fy,c] of[[170,y0+170,'#FF6FA8'],[880,y0+120,'#FFC400'],[300,y0+380,'#FF2D2D'],[790,y0+430,'#FF6FA8']]){const f=new Path2D();for(let k=0;k<5;k++){const a=k/5*TAU;f.moveTo(fx,fy);f.arc(fx+Math.cos(a)*10,fy+Math.sin(a)*10,8,0,TAU);}jtFill(f,c,{hatch:false,lw:2,pale:.05});}}
// above the scene: sky drawn in pen on the paper
function jtSkyCloud(x,y,s){const pts=[];for(let i=0;i<=44;i++){const a=i/44*TAU;const rr=(1+.2*Math.abs(Math.sin(a*2.5)))*60*s;pts.push([x+Math.cos(a)*rr*1.7,y+Math.sin(a)*rr*.75]);}jtPen(pts,3.5);jtPen([[x-50*s,y+22*s],[x+40*s,y+22*s]],2,JT_FAINT,1);}
function jtBirds(x,y,n,t){for(let i=0;i<n;i++){const bx=x+i*58+Math.sin(t+i)*8,by=y+(i%2)*26,f=Math.sin(t*8+i*1.7)*7;jtPen([[bx-18,by],[bx-8,by-10+f],[bx,by],[bx+8,by-10+f],[bx+18,by]],3.5,JT.pen,1);}}
function jtPowerLine(y,gy,t){for(const px of[85,995]){jtPen([[px,y-40],[px,gy]],7);jtPen([[px-40,y-10],[px+40,y-10]],5);}
  for(const dy of[0,34]){const pts=[];for(let i=0;i<=30;i++){const u=i/30;pts.push([lerp(85,995,u),y-10+dy+Math.sin(u*PI)*55]);}jtPen(pts,2.5,JT.pen,1);}
  for(const u of[.32,.4,.7]){const bx=lerp(85,995,u),by=y-10+Math.sin(u*PI)*55-12,bd=new Path2D();bd.ellipse(bx,by,15,11,0,0,TAU);jtFill(bd,'#6A6A6A',{hatch:false,lw:2.5,pale:.2});ctx.fillStyle=JT.pen;ctx.beginPath();ctx.arc(bx+6,by-3,2.5,0,TAU);ctx.fill();jtPen([[bx+14,by-1],[bx+22,by+1]],2.5,'#F08A24',.5);}}
function jtKite(x,y,t){const k=new Path2D(),sw=Math.sin(t*2)*.1;ctx.save();ctx.translate(x,y);ctx.rotate(sw);k.moveTo(0,-50);k.lineTo(36,0);k.lineTo(0,60);k.lineTo(-36,0);k.closePath();jtFill(k,'#FF2D2D',{cx:0,cy:0,r:50,pale:.15});jtPen([[0,-50],[0,60]],2.5);jtPen([[-36,0],[36,0]],2.5);
  const tl=[];for(let i=0;i<=12;i++)tl.push([Math.sin(i*.8+t*4)*12,60+i*10]);jtPen(tl,2.5);ctx.restore();}
function jtShift(dy,fn){ctx.save();ctx.translate(0,dy);fn();ctx.restore();}

