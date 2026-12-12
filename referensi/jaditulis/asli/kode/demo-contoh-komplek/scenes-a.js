/* ================= SCENES: suasana-komplek-perumahan (helpers now live in Jatul-coretan.js → OUTDOOR KIT) — STORYBOARD ONLY (8 panels, 3 s each) — JadiTulis Coretan Tangan =================
   Six people: kamu (JT_CEWEK), temen (JT_COWOK), Bu Rini (tetangga), Pak Darto (tetangga), Dimas (anak kecil), Mang Ujang (tukang sayur).
   Panel i lives in t = [3i, 3i+3). One notebook page; every place is drawn on the paper in pen. */
const PANEL=3;
const ramp=(t,a,b)=>eio(p(t,a,b));
/* ---------- the 8 panels (v3: drawing lowered so feet reach y ~1400-1430, sky above and ground below fill the page; faces stay inside y 250-1250) ---------- */
// 1 · XLS — the gate of Komplek Melati at sunset, kamu & temen walking in
function p1(t){jtSun(830,600,50,t);jtSkyCloud(230,560,.7);jtBirds(470,520,3,t);
  jtShift(170,()=>{for(const [x,c,r] of[[180,'#7FC8F8','#D7263D'],[340,'#FFB4A2','#F08A24'],[740,'#B8E07A','#D7263D'],[900,'#FFD27A','#2BB3A3']])jtHouse(x,960,150,110,c,r);
    jtTree(265,960,.5);jtTree(820,960,.5);
    jtPen([[460,960],[-80,1760]],4);jtPen([[620,960],[1160,1760]],4);for(let k=0;k<8;k++){const u=k/8,u2=u+.06;jtPen([[540,960+u*800],[540,960+u2*800]],4+u*7,JT.pen,1);}
    for(let yy=1280;yy<1760;yy+=80){const xl=460-(yy-960)*540/800,xr=620+(yy-960)*540/800;for(let x=40;x<xl-30;x+=70)jtPen([[x,yy],[x+6,yy-18],[x+12,yy]],2.8,JT.green,1);for(let x=xr+30;x<1060;x+=70)jtPen([[x,yy],[x+6,yy-18],[x+12,yy]],2.8,JT.green,1);}
    jtGate(540,1060,600,420,'Komplek Melati');
    const I=jtIdle(t,1),J=jtIdle(t,4),wk=Math.sin(t*6)*5;
    chibi(455,1222+wk,330,{ch:JT_CEWEK,bob:I.bob,blink:I.blink,happy:.8,look:[.6,0],arms:[JT_ARM.rest,JT_ARM.wave]});
    chibi(625,1222-wk,340,{ch:JT_COWOK,bob:J.bob,blink:J.blink,happy:.7,look:[-.6,0]});});
  jtTitle('suasana sore di','KOMPLEK PERUMAHAN',t,.1,1e9);}
// 2 · LS — front yards: kamu waters the flowers, Bu Rini sweeps next door
function p2(t){jtSkyCloud(300,320,.75);jtSkyCloud(800,380,.6);jtPowerLine(470,1300,t);
  jtShift(190,()=>{jtHouse(290,960,400,320,'#7FC8F8','#D7263D',{no:12});jtHouse(790,960,400,320,'#FFB4A2','#F08A24',{no:14,lamp:true});
    jtFence(130,960,1030,90,{gap:46});jtPen([[545,1030],[545,700]],3);jtGrass(1225);jtLawnFill(1225);
    const I=jtIdle(t,1),K=jtIdle(t,7),sw=Math.sin(t*5);
    jtFlowerPot(600,1228,.85);
    const A=chibi(235,1225,640,{ch:JT_CEWEK,bob:I.bob,blink:I.blink,happy:.7,look:[.7,.4],arms:[JT_ARM.rest,{a:1.3,b:.35}],hold:(i,x,y)=>{if(i===1)jtWateringCan(x+40,y+6,.9);}});
    const [hx,hy]=A.hands[1];jtDrops(hx+125,hy-40,t,6);
    jtIbu(830,1225,640,{bob:K.bob,blink:K.blink,look:[-.3,.5],happy:.3,arms:[{a:.6+.12*sw,b:.25},JT_ARM.rest],hold:(i,x,y)=>{if(i===0)jtBroom(x,y,.3+.1*sw,.62);}});
    jtDust(690,1215,t);});}
// 3 · MS — Pak Darto washes his motorbike in the carport
function p3(t){jtSkyCloud(260,300,.6);jtBirds(640,290,3,t);
  jtShift(180,()=>{const gd=new Path2D();gd.rect(120,420,840,800);jtFill(gd,'#E9E3D2',{cx:540,cy:820,r:600,pale:.2});for(let y=470;y<880;y+=36)jtPen([[160,y],[920,y]],2,JT.pen,1);
    const aw=new Path2D();aw.moveTo(70,430);aw.lineTo(1010,430);aw.lineTo(960,330);aw.lineTo(120,330);aw.closePath();jtFill(aw,'#D7263D',{cx:540,cy:380,r:500,pale:.2});for(let x=170;x<960;x+=70)jtPen([[x,335],[x-8,425]],2,JT.pen,1);
    jtStreet(1222);jtRoadFill(1222);
    const I=jtIdle(t,3),sc=Math.sin(t*7);
    jtMotor(670,1222,1.2,'#D7263D');jtBubbles(650,1000,t,12,170);
    const bk=new Path2D();bk.moveTo(830,1130);bk.lineTo(930,1130);bk.lineTo(915,1222);bk.lineTo(845,1222);bk.closePath();jtFill(bk,'#3D8BFF',{cx:880,cy:1176,r:60});jtBubbles(880,1120,t+.5,5,40);
    jtBapak(300,1222,860,{bob:I.bob,blink:I.blink,happy:.85,look:[.8,.2],tilt:.04,arms:[JT_ARM.rest,{a:1.05+.12*sc,b:.5}],hold:(i,x,y)=>{if(i===1)jtSponge(x+30,y);}});});
  jtTag('cuci motor tiap sore',700,400,t,.3,{alt:true});}
// 4 · LS — Dimas rides his bike past, temen jogs and waves
function p4(t){jtSkyCloud(760,330,.7);jtPowerLine(470,1100,t);jtKite(250,330,t);
  jtShift(200,()=>{for(const [x,c,r] of[[230,'#FFD27A','#2BB3A3'],[540,'#B8E07A','#D7263D'],[850,'#7FC8F8','#F08A24']])jtHouse(x,900,280,220,c,r);jtTree(385,900,.6);jtTree(700,900,.6);
    jtKerb(960);for(let x=90;x<1000;x+=150)jtPen([[x,1100],[x+70,1100]],5,JT.pen,1);jtStreet(1228);jtRoadFill(1228);
    const I=jtIdle(t,4),run=Math.sin(t*9),bx=lerp(590,720,clamp(t/PANEL));
    chibi(250,1226-Math.abs(run)*8,620,{ch:JT_COWOK,bob:I.bob,blink:I.blink,happy:.8,look:[.6,0],lean:.06,sweat:.8,arms:[jtArmMix(JT_ARM.chest,JT_ARM.hip,.5+.5*run),JT_ARM.wave]});
    const D=jtIdle(t,9);
    jtAnak(bx-20,1120,360,{bob:D.bob,blink:D.blink,happy:1,look:[-.5,0],arms:[{a:1.1,b:.4},{a:1.35,b:.3}],lean:.05});
    jtBike(bx,1228,1.2,'#2BB3A3',t*8);jtSpeed(bx-170,1010,150);
    jtText('kring! kring!',bx+90,640,58,JT.red,{rot:-.12});});}
// 5 · MS — Mang Ujang pushes his vegetable cart: "Sayuuur!", Bu Rini behind the cart
function p5(t){jtSkyCloud(220,330,.65);jtBirds(820,300,3,t);
  jtShift(170,()=>{jtStreet(1225);jtRoadFill(1225);const I=jtIdle(t,5),K=jtIdle(t,7),sh=.6+.4*Math.abs(Math.sin(t*4));
    jtIbu(810,1162,460,{bob:K.bob,blink:K.blink,happy:.6,look:[-.2,.6],arms:[JT_ARM.present,JT_ARM.rest]});
    jtCart(700,1225,440,{handle:0});
    jtTukang(300,1225,760,{bob:I.bob,blink:I.blink,mouth:sh,look:[.6,-.2],arms:[jtArmMix(JT_ARM.up,JT_ARM.cheer,.4),{a:.6,b:0}],hold:(i,x,y)=>{if(i===1)jtPen([[x-10,y],[486,y+70]],8,'#8B5A2B',1);}});
    jtTag('Mang Ujang lewat',700,1160,t,.4,{alt:true,size:40});});
  jtCloud(660,450,140,1,{tail:[-150,90]});jtText('Sayuuur!',660,450,64,JT.red,{rot:-.05});}
// 6 · CU — Bu Rini whispers to kamu over the fence (the fence in front, bodies seen through it)
function p6(t){const I=jtIdle(t,1),K=jtIdle(t,7),sh=ramp(t,1,1.6);
  jtIbu(300,1712,1100,{bob:K.bob,blink:K.blink,mouth:.35+.25*Math.sin(t*10),look:[.9,0],tilt:.1,arms:[JT_ARM.rest,JT_ARM.chin]});
  chibi(790,1712,1100,{ch:JT_CEWEK,bob:I.bob,blink:I.blink,shock:sh,look:[-.9,0],tilt:-.08*sh});
  for(let x=70;x<1060;x+=88){const pk=new Path2D();pk.moveTo(x,1920);pk.lineTo(x,1200);pk.lineTo(x+36,1165);pk.lineTo(x+72,1200);pk.lineTo(x+72,1920);pk.closePath();jtFill(pk,'#F2E2C4',{cx:x+36,cy:1400,r:120,pale:.15});}
  for(const yy of[1260,1440]){const rl=new Path2D();rl.rect(40,yy,1000,34);jtFill(rl,'#C99A5B',{cx:540,cy:yy+17,r:500,pale:.2});}
  jtCloud(540,330,120,1,{tail:[-60,80]});jtText('psst... tau nggak?',540,330,44,JT.pen);
  jtText('!',990,520,110,JT.red,{rot:.15});}
// 7 · ECU — Dimas' ball flies into Pak Darto's yard
function p7(t){const D=jtIdle(t,9),k=ramp(t,.2,1.6);
  jtAnak(540,960+2000-470,2000,{bob:D.bob,blink:0,shock:1,look:[.8,-.9],tilt:-.05});
  const bx=lerp(160,860,k),by=lerp(900,330,k)-Math.sin(k*PI)*120;jtArrow(160,920,860,340,k*.95,JT.red,5);jtBall(bx,by,58,t*6);
  jtTag('bolaku!',260,300,t,.2,{alt:true,size:56});}
// 8 · LS — evening: all six together on the street, lamps on, waving
function p8(t){jtBirds(160,520,3,t);jtSkyCloud(840,560,.55);
  jtShift(150,()=>{jtSun(540,860,60,t);for(const [x,c,r] of[[180,'#7FC8F8','#D7263D'],[540,'#FFB4A2','#F08A24'],[900,'#B8E07A','#2BB3A3']])jtHouse(x,900,300,220,c,r,{lamp:true});
    jtLampPost(985,1228,580,1);jtKerb(965);jtStreet(1230);jtRoadFill(1230);
    const w=Math.sin(t*6)*.25;
    jtBapak(200,962,440,{...jtIdle(t,3),happy:.9,arms:[JT_ARM.rest,jtArmMix(JT_ARM.wave,JT_ARM.cheer,.5+w)]});
    jtTukang(540,962,440,{...jtIdle(t,5),happy:.8,arms:[jtArmMix(JT_ARM.wave,JT_ARM.cheer,.5-w),JT_ARM.rest]});
    jtIbu(860,962,440,{...jtIdle(t,7),happy:.9,arms:[JT_ARM.rest,jtArmMix(JT_ARM.wave,JT_ARM.cheer,.5+w)]});
    chibi(425,1230,500,{ch:JT_CEWEK,...jtIdle(t,1),happy:1,arms:[jtArmMix(JT_ARM.wave,JT_ARM.cheer,.5-w),JT_ARM.rest]});
    chibi(655,1230,500,{ch:JT_COWOK,...jtIdle(t,4),happy:1,arms:[JT_ARM.rest,jtArmMix(JT_ARM.wave,JT_ARM.cheer,.5+w)]});
    jtAnak(540,1240,340,{...jtIdle(t,9),happy:1,arms:[JT_ARM.cheer,JT_ARM.cheer]});});
  jtTitle('sore di komplek:','RAME & RUKUN',t,.2,1e9,{y:300});}

const PANELS=[p1,p2,p3,p4,p5,p6,p7,p8];
function scene(t){notebook(t,{stars:false});const i=Math.min(PANELS.length-1,Math.floor(t/PANEL));PANELS[i](t-i*PANEL);}
function render(t){clearAll();scene(t);ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;}
function poster(t,title,sub){clearAll();scene(t);ctx.setTransform(1,0,0,1,0,0);posterHeader(title,sub,{y:300,size:88});}
