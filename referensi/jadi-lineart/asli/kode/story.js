      // ======================= world build =======================
      const GROUND = 1300;
      const SKY = $("sky"), BACK = $("back"), TREES = $("trees"), FXB = $("fxBack"), ACT = $("actors"), FXF = $("fxFront"), OVL = $("ovl"), S2 = $("stage2");

      // ---- sky (screen space): stars + full moon ----
      const rs = mulberry32(5);
      for (let k = 0; k < 46; k++) el("circle", { cx: f1(rs() * 1080), cy: f1(620 + rs() * 560), r: f1(0.8 + rs() * 1.8), fill: INK, opacity: f3(0.15 + rs() * 0.35) }, SKY);
      const moonG = el("g", {}, SKY);
      const moonGlow = el("circle", { cx: 0, cy: 0, r: 230, fill: "url(#gMoonGlow)" }, moonG);
      el("circle", { cx: 0, cy: 0, r: 64, fill: "#fff1c2", stroke: GOLD, "stroke-width": 4 }, moonG);
      el("path", { d: "M-24 -18 a10 10 0 1 0 1 0 M18 12 a14 14 0 1 0 1 0 M-8 28 a6 6 0 1 0 1 0 M26 -30 a5 5 0 1 0 1 0", fill: "none", stroke: "#e0c27a", "stroke-width": 2.4 }, moonG);
      const moonShade = el("circle", { cx: 0, cy: 0, r: 66, fill: "#0b0b0b", "clip-path": "url(#cpMoon)", opacity: 0 }, moonG);

      // ---- back: distant forest, ground, fence, river ----
      { let d = "M-1600 1300 ";
        for (let x = -1600; x <= 3400; x += 90) d += `Q${x + 45} ${f1(1196 - 40 * Math.abs(Math.sin(x * 0.013)))} ${x + 90} 1300 `;
        el("path", { d, fill: "#0e0e0e", stroke: SLATE, "stroke-width": 2, opacity: 0.5 }, BACK); }
      el("path", { d: "M-1600 1300 L1720 1300 M2020 1300 L3400 1300", stroke: INK, "stroke-width": SW }, BACK);
      for (let x = -1500; x < 3300; x += 70) if (x < 1700 || x > 2040) el("path", { d: `M${x} ${1318 + (x % 140 ? 12 : 0)} l26 0`, stroke: INK, "stroke-width": 2, opacity: 0.28 }, BACK);
      // river
      el("path", { d: "M1720 1300 Q1736 1340 1780 1346 L1960 1346 Q2004 1340 2020 1300 Z", fill: "#0d141c", stroke: INK, "stroke-width": SW, "stroke-linejoin": "round" }, BACK);
      const waves = [0, 1, 2].map((k) => el("path", { d: "", stroke: "#7fa6c9", "stroke-width": 2.6, fill: "none", opacity: 0.8, "stroke-linecap": "round" }, BACK));
      // reeds by the river
      el("path", { d: "M1700 1300 q-6 -60 -20 -90 M1690 1300 q4 -50 18 -76 M2040 1300 q6 -56 20 -84 M2052 1300 q-2 -44 -14 -66", stroke: INK, "stroke-width": 2.4, fill: "none", opacity: 0.7 }, BACK);
      // garden fence (kebun boundary)
      el("path", { d: "M690 1180 L1010 1180 M690 1232 L1010 1232", stroke: INK, "stroke-width": SW }, BACK);
      for (let x = 700; x <= 1000; x += 75) el("path", S({ d: `M${x - 8} 1300 L${x - 8} 1148 L${x} 1136 L${x + 8} 1148 L${x + 8} 1300 Z` }), BACK);
      // cracks (kemarau), drawn on as dash offset
      const cracks = [];
      [[-900, 1700], [-700, 1500], [-480, 1300], [-260, 1100], [-40, 900], [190, 700], [430, 520]].forEach(([x], k) => {
        const d = `M${x} 1302 l18 10 l-8 9 l22 6 l-6 8 M${x + 40} 1302 l-10 14 l14 6 M${x + 110} 1302 l12 8 l-10 12 l20 4`;
        cracks.push(el("path", { d, stroke: AMB, "stroke-width": 2.6, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-dasharray": "90", "stroke-dashoffset": "90", opacity: 0.85 }, BACK));
      });

      // ---- banana plantation ----
      const BT = [-760, -540, -300, -60, 180, 420].map((x, k) => bananaTree(TREES, x, 380, 0.68, k % 2 ? -1 : 1));
      BT.forEach((T) => setO(T.g, 0.5));
      const FT_X = [-420, -160, 100, 340, 580];
      const FT = FT_X.map((x, k) => bananaTree(TREES, x, 430, 1, k % 2 ? -1 : 1));
      // the monkeys' tree and the wild fruit tree across the river
      bigTree(TREES, 1300);
      const wild = el("g", { transform: "translate(2350 1300)" }, TREES);
      el("path", S({ d: "M-22 0 Q-14 -120 -20 -230 L20 -230 Q14 -120 24 0 Z" }), wild);
      [[-90, -300, 90], [60, -330, 100], [-10, -400, 90]].forEach(([cx, cy, r]) => el("circle", { cx, cy, r, fill: DARK, stroke: SLATE, "stroke-width": SW }, wild));
      [[-90, -300, 86], [60, -330, 96], [-10, -400, 86]].forEach(([cx, cy, r]) => el("circle", { cx, cy, r, fill: DARK }, wild));
      [[-110, -280], [-60, -330], [40, -300], [90, -360], [0, -420], [-40, -380], [110, -300], [20, -350]].forEach(([x, y]) => el("circle", { cx: x, cy: y, r: 11, fill: "#1d2a14", stroke: GRN2, "stroke-width": 2.6 }, wild));

      // ---- actors ----
      const fxHalo = el("circle", { cx: 0, cy: 0, r: 170, fill: "url(#gHalo)", opacity: 0 }, FXB);
      const ELE = elephant(ACT);
      const giftW = el("g", { opacity: 0 }, ACT);
      bunch(giftW, 0.9);
      const G = [0, 1, 2, 3, 4, 5].map(() => monkey(ACT));
      const CM = [0, 1, 2, 3].map(() => monkey(ACT, true));
      const CMfruit = CM.map(() => el("circle", { cx: 0, cy: 0, r: 9, fill: "#1d2a14", stroke: GRN2, "stroke-width": 2.6 }, ACT));

      // ---- fx front: hearts, stars, shout arcs, ring, ghost bunch at trunk ----
      const HEARTS = [0, 1, 2, 3].map(() => { const g = el("g", { opacity: 0 }, FXF); el("path", { d: heartPath(0.9), fill: INK, stroke: "#000", "stroke-width": 2 }, g); return g; });
      const STARS = [0, 1, 2, 3].map(() => {
        const g = el("g", { opacity: 0 }, FXF);
        el("path", { d: starPath(34), fill: RED, stroke: "#000", "stroke-width": 3, "stroke-linejoin": "round" }, g);
        el("path", { d: "M0 -50 L0 -66 M35 -35 L46 -46 M50 0 L66 0 M-35 -35 L-46 -46 M-50 0 L-66 0", stroke: INK, "stroke-width": 4, "stroke-linecap": "round" }, g);
        return g;
      });
      const ARCS = G.map(() => [0, 1, 2].map(() => el("path", { d: "M0 -22 Q14 0 0 22", stroke: RED2, "stroke-width": 4.5, fill: "none", "stroke-linecap": "round", opacity: 0 }, FXF)));
      const ringRed = el("ellipse", { cx: 0, cy: 0, rx: 10, ry: 10, fill: "none", stroke: RED2, "stroke-width": 5, "stroke-dasharray": "12 10", opacity: 0 }, FXF);
      const ringCalm = el("ellipse", { cx: 0, cy: 0, rx: 10, ry: 10, fill: "none", stroke: SLATE, "stroke-width": 4, "stroke-dasharray": "12 10", opacity: 0 }, FXF);
      const ghostTrunk = el("g", { opacity: 0 }, FXF);
      bunch(ghostTrunk, 0.9, true);
      const breath = [0, 1, 2].map(() => el("circle", { cx: 0, cy: 0, r: 6, fill: "none", stroke: INK, "stroke-width": 2.4, opacity: 0 }, FXF));

      // ---- screen-space bubbles (positioned from world anchors) ----
      function bubbleArt(parent, w = 260, h = 150, tail = -1) {
        const g = el("g", { opacity: 0 }, parent);
        el("rect", { x: -w / 2, y: -h / 2, width: w, height: h, rx: 30, fill: DARK, stroke: INK, "stroke-width": SW }, g);
        const tx = tail * 40;
        el("path", { d: `M${tx - 18} ${h / 2 - 2} L${tx + tail * 26} ${h / 2 + 46} L${tx + 18} ${h / 2 - 2}`, fill: DARK, stroke: INK, "stroke-width": SW, "stroke-linejoin": "round" }, g);
        el("path", { d: `M${tx - 16} ${h / 2 - 2} L${tx + 16} ${h / 2 - 2}`, stroke: DARK, "stroke-width": 7 }, g);
        const c = el("g", {}, g);
        return { g, c };
      }
      // "Terima kasih" -> crossed out heart
      const bNo = bubbleArt(OVL, 200, 140, 1);
      el("path", { d: heartPath(1.6), fill: INK, stroke: "#000", "stroke-width": 2, transform: "translate(0 8)" }, bNo.c);
      const bNoX = redX(bNo.c, 40);
      // "Kok cuma setandan?"
      const bKok = bubbleArt(OVL, 250, 170, 1);
      { const b = bunch(bKok.c, 0.95); setT(b, "translate(-40 -58)"); }
      txt(bKok.c, 66, 34, "?", { "font-size": 96, "font-weight": 700, fill: RED2 });
      // "Maaf, kebunku sendiri kering" -> bare tree + empty bunch + cracks
      const bMaaf = bubbleArt(OVL, 260, 190, -1);
      { const tg = el("g", { transform: "translate(-40 66) scale(0.3)" }, bMaaf.c);
        el("path", { d: "M-30 0 L-20 -300 L20 -300 L30 0 Z", fill: DARK, stroke: INK, "stroke-width": 9, "stroke-linejoin": "round" }, tg);
        [[-150, 200, 40], [-40, 210, 10], [-10, 200, 60]].forEach(([a, L, dr]) => el("path", { d: leafPath(L, dr), transform: `translate(0 -296) rotate(${a})`, fill: DARK, stroke: INK, "stroke-width": 8 }, tg));
        el("ellipse", { cx: 120, cy: -150, rx: 56, ry: 74, fill: "none", stroke: AMB, "stroke-width": 8, "stroke-dasharray": "18 12" }, tg);
        el("path", { d: "M-150 4 l34 18 l-14 16 l38 10 M60 4 l-16 24 l28 10", stroke: AMB, "stroke-width": 9, fill: "none", "stroke-linejoin": "round", "stroke-linecap": "round" }, tg); }
      // "Daunnya masih hijau. Dia pasti menyembunyikan pisangnya."
      const bHide = bubbleArt(OVL, 260, 170, 1);
      { const b = bunch(bHide.c, 0.8); setT(b, "translate(-36 -50)");
        el("path", { d: leafPath(170, 20), transform: "translate(-112 -2) rotate(-12)", fill: "#0b1a12", stroke: GRN2, "stroke-width": 4 }, bHide.c); }
      txt(bHide.c, 80, 34, "?", { "font-size": 96, "font-weight": 700, fill: RED2 });
      // closing: gift (pemberian) vs monthly envelope (kewajiban)
      const bGift = bubbleArt(OVL, 330, 170, -1);
      const bGiftL = el("g", { transform: "translate(-78 50)" }, bGift.c);
      giftBox(bGiftL, 0.95);
      const bGiftR = el("g", { opacity: 0, transform: "translate(80 6)" }, bGift.c);
      envelope(bGiftR, 0.9, SLATE);
      { const x = redX(bGiftR, 34); setO(x, 1); }

      // ======================= overlay: five full moons =======================
      const ovE = el("g", { opacity: 0 }, OVL);
      el("rect", { x: 0, y: 0, width: 1080, height: 1920, fill: "#070707", opacity: 0.985 }, ovE);
      const MOON5 = [0, 1, 2, 3, 4].map((i) => {
        const g = el("g", { transform: `translate(${540 + (i - 2) * 160} 720)` }, ovE);
        const off = el("circle", { cx: 0, cy: 0, r: 46, fill: "#101010", stroke: SLATE, "stroke-width": 3, "stroke-dasharray": "8 7" }, g);
        const glow = el("circle", { cx: 0, cy: 0, r: 120, fill: "url(#gMoonGlow)", opacity: 0 }, g);
        const on = el("circle", { cx: 0, cy: 0, r: 46, fill: "#fff1c2", stroke: GOLD, "stroke-width": 4, opacity: 0 }, g);
        const wait = el("circle", { cx: 0, cy: 0, r: 52, fill: "none", stroke: GOLD, "stroke-width": 4, "stroke-dasharray": "10 8", opacity: 0 }, g);
        const num = txt(g, 0, 98, String(i + 1), { "font-size": 34, fill: SLATE });
        return { g, off, on, glow, wait, num };
      });
      const E2 = elephant(ovE);
      const M2 = monkey(ovE);
      const B2 = el("g", { opacity: 0 }, ovE); bunch(B2, 1.05);
      const H2 = el("g", { opacity: 0 }, ovE); el("path", { d: heartPath(1.4), fill: INK, stroke: "#000", "stroke-width": 2 }, H2);
      const P2arr = el("path", { d: "", stroke: RED2, "stroke-width": 5, "stroke-dasharray": "12 9", fill: "none", "stroke-linecap": "round" }, ovE);

      // ======================= overlay: CTA =======================
      const ovC = el("g", { opacity: 0 }, OVL);
      el("rect", { x: 0, y: 0, width: 1080, height: 1920, fill: "#070707", opacity: 0.72 }, ovC);
      const ctaB = el("g", {}, ovC);
      el("path", { d: "M-230 -120 L230 -120 Q262 -120 262 -88 L262 60 Q262 92 230 92 L-60 92 L-130 150 L-118 92 L-230 92 Q-262 92 -262 60 L-262 -88 Q-262 -120 -230 -120 Z", fill: "#14100a", stroke: GOLD, "stroke-width": 5, "stroke-linejoin": "round" }, ctaB);
      txt(ctaB, 0, 10, "Viral", { "font-size": 120, "font-style": "italic", fill: GOLD });
      const ctaCur = el("rect", { x: 150, y: -50, width: 6, height: 76, fill: INK }, ctaB);

      // ======================= stage 2 (screen space) =======================
      // lens: a monkey hugging the bunch it thinks is his
      const s2Lens = el("g", { opacity: 0 }, S2);
      el("circle", { cx: 540, cy: 1150, r: 180, fill: "#0e0e0e", stroke: SLATE, "stroke-width": 4, "stroke-dasharray": "12 10" }, s2Lens);
      const M3 = monkey(S2);
      const L3b = el("g", { opacity: 0 }, S2); bunch(L3b, 0.95);
      const lensPulse = el("circle", { cx: 540, cy: 1150, r: 180, fill: "none", stroke: GOLD, "stroke-width": 5, opacity: 0 }, S2);
      // term
      const termG = el("g", { opacity: 0 }, S2);
      const term = el("text", { x: 540, y: 800, "text-anchor": "middle", "font-size": 92, "font-style": "italic", fill: GOLD }, termG);
      const TSP = ["takut", "rugi"].map((w, i) => { const s = document.createElementNS(NS, "tspan"); s.textContent = (i ? " " : "") + w; s.setAttribute("fill-opacity", "0"); term.appendChild(s); return s; });
      const termSub = txt(termG, 540, 870, "loss aversion", { "font-size": 42, "font-style": "italic", fill: SLATE, opacity: 0 });
      // the scale: one banana gained vs one banana lost
      const s2Sc = el("g", { opacity: 0 }, S2);
      el("path", { d: "M540 900 L540 1300 M450 1300 L630 1300", stroke: INK, "stroke-width": 6, "stroke-linecap": "round" }, s2Sc);
      el("path", S({ d: "M510 1300 L540 1250 L570 1300 Z" }), s2Sc);
      const beam = el("g", {}, s2Sc);
      el("rect", { x: -290, y: -9, width: 580, height: 18, rx: 9, fill: DARK, stroke: INK, "stroke-width": SW }, beam);
      el("circle", { cx: 0, cy: 0, r: 14, fill: GOLD, stroke: INK, "stroke-width": 3 }, beam);
      function panArt(col) {
        const g = el("g", {}, s2Sc);
        el("path", { d: "M0 0 L-90 170 M0 0 L90 170", stroke: col, "stroke-width": 2.6, opacity: 0.8 }, g);
        el("path", { d: "M-110 170 Q0 236 110 170 Z", fill: DARK, stroke: col, "stroke-width": SW, "stroke-linejoin": "round" }, g);
        const c = el("g", {}, g);
        return { g, c };
      }
      const panL = panArt(GRN2), panR = panArt(RED2);
      const gainB = el("g", { opacity: 0 }, panL.c);
      banana(gainB, -22, 172, -30, 2.0);
      el("circle", { cx: 66, cy: 120, r: 24, fill: "#0d2a1b", stroke: GRN2, "stroke-width": 3 }, gainB);
      el("path", { d: "M54 120 L78 120 M66 108 L66 132", stroke: GRN2, "stroke-width": 5, "stroke-linecap": "round" }, gainB);
      const lossB = el("g", { opacity: 0 }, panR.c);
      banana(lossB, -22, 172, -30, 2.0, true);
      el("circle", { cx: 66, cy: 120, r: 24, fill: "#2a0d0e", stroke: RED2, "stroke-width": 3 }, lossB);
      el("path", { d: "M54 120 L78 120", stroke: RED2, "stroke-width": 5, "stroke-linecap": "round" }, lossB);
      const labL = txt(s2Sc, 0, 0, "keuntungan", { "font-size": 36, fill: GRN2, opacity: 0 });
      const labR = txt(s2Sc, 0, 0, "kehilangan", { "font-size": 36, fill: RED2, opacity: 0 });
      // every month: moons drop bananas onto a pile the monkey ends up hugging
      const s2Mo = el("g", { opacity: 0 }, S2);
      const MOON6 = [0, 1, 2, 3, 4, 5].map((i) => {
        const x = 230 + i * 124, y = 740 + (i % 2) * 34;
        const g = el("g", { transform: `translate(${x} ${y})` }, s2Mo);
        el("circle", { cx: 0, cy: 0, r: 34, fill: "#101010", stroke: SLATE, "stroke-width": 3, "stroke-dasharray": "7 6" }, g);
        const on = el("circle", { cx: 0, cy: 0, r: 34, fill: "#fff1c2", stroke: GOLD, "stroke-width": 3, opacity: 0 }, g);
        return { x, y, on };
      });
      const PILE = [];
      for (let k = 0; k < 18; k++) {
        const row = k < 7 ? 0 : k < 12 ? 1 : k < 16 ? 2 : 3;
        const inRow = [7, 5, 4, 2][row], idx = k - [0, 7, 12, 16][row];
        const px = 470 + (idx - (inRow - 1) / 2) * 34, py = 1294 - row * 26;
        const n = el("g", { opacity: 0 }, s2Mo);
        banana(n, 0, 0, -60 + ((k * 37) % 50), 1.25);
        PILE.push({ n, px, py, t0: 0, sx: 0, sy: 0 });
      }
      const ringOwn = el("ellipse", { cx: 520, cy: 1180, rx: 10, ry: 10, fill: "none", stroke: GOLD, "stroke-width": 5, "stroke-dasharray": "14 10", opacity: 0 }, s2Mo);
      // neighbours
      const s2Nb = el("g", { opacity: 0 }, S2);
      const hsL = house(s2Nb, 250, 280, SLATE), hsR = house(s2Nb, 830, 280, SLATE);
      setO(hsL, 0.55); setO(hsR, 0.55);
      const pG = person(s2Nb, true), pN = person(s2Nb, false);
      const nbGift = el("g", { opacity: 0 }, s2Nb); giftBox(nbGift, 0.85);
      const nbEnv = [0, 1, 2].map(() => { const g = el("g", { opacity: 0 }, s2Nb); envelope(g, 0.75); return g; });
      const nbGhost = el("g", { opacity: 0 }, s2Nb);
      el("rect", { x: -36, y: -24, width: 72, height: 48, rx: 4, fill: "none", stroke: SLATE, "stroke-width": 3, "stroke-dasharray": "7 6" }, nbGhost);
      const nbGhostX = redX(nbGhost, 30); setO(nbGhostX, 1);
      const nbHeart = el("g", { opacity: 0 }, s2Nb); el("path", { d: heartPath(1.2), fill: INK, stroke: "#000", "stroke-width": 2 }, nbHeart);
      const cal = el("g", { opacity: 0 }, s2Nb);
      el("rect", { x: -80, y: -70, width: 160, height: 150, rx: 10, fill: "#101010", stroke: INK, "stroke-width": SW }, cal);
      el("rect", { x: -80, y: -70, width: 160, height: 36, rx: 10, fill: "#2a2108", stroke: GOLD, "stroke-width": 3 }, cal);
      el("path", { d: "M-46 -84 L-46 -58 M46 -84 L46 -58", stroke: INK, "stroke-width": 6, "stroke-linecap": "round" }, cal);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) el("rect", { x: -62 + c * 32, y: -20 + r * 30, width: 22, height: 20, rx: 3, fill: "none", stroke: INK, "stroke-width": 2, opacity: 0.5 }, cal);
      const calPage = el("rect", { x: -80, y: -34, width: 160, height: 114, rx: 6, fill: "#181818", stroke: INK, "stroke-width": 2.4, opacity: 0 }, cal);
      const anger = el("path", { d: "M-14 -6 Q-4 -4 -6 -14 M6 -14 Q4 -4 14 -6 M14 6 Q4 4 6 14 M-6 14 Q-4 4 -14 6", stroke: RED2, "stroke-width": 5, fill: "none", "stroke-linecap": "round", opacity: 0 }, s2Nb);
      const nbStar = el("g", { opacity: 0 }, s2Nb);
      el("path", { d: starPath(34), fill: RED, stroke: "#000", "stroke-width": 3 }, nbStar);
      const nbArrow = el("path", { d: "", stroke: RED2, "stroke-width": 6, "stroke-dasharray": "13 9", fill: "none", "stroke-linecap": "round" }, s2Nb);

      // ======================= motion data =======================
      const TREE_P = [[1290, 1300], [1400, 1300], [1510, 1300], [1140, 975], [1460, 948], [1620, 1300]];
      const FENCE_P = [[790, 1180], [895, 1180], [1000, 1180], [1110, 1300], [1220, 1300], [1330, 1300]];
      const NIGHT_P = [[630, -1], [520, 1], [392, -1], [288, 1], [152, -1], [-108, 1]];
      const CALM_P = [[2150, 1], [2290, -1], [2430, 1], [2570, -1]];
      const MS = 1.2;
      const tDrop1 = K.h_pisang + 0.75, tDrop2 = K.s_bawah + 0.35;
      const BREAK = [[4, K.m_patah + 0.15], [3, K.m_patah + 0.6], [2, K.m_batang + 0.2], [1, K.m_batang + 0.65]];
      const inS = (t, a, b) => t >= a && t < b;
      const HOOK_END = K.s_kebun, SET_END = K.e_sekali, ESC_END = K.f_tahun, FEN_END = K.k_lalu, DRY_END = K.m_tidak, DBT_END = K.m_malam, NGT_END = K.t_dan, TW_END = K.l_dalam, S2_END = K.c_jadi;

      function eleState(t) {
        const st = { x: 900, y: GROUND, s: 0.8, dir: 1, vis: 1, walk: 0, walkA: 0, tip: [300, -40], hold: 0, sleep: 0, sad: 0, smile: 0.5, t };
        if (t < HOOK_END) {
          st.tip = [keys(t, [[0, 330], [K.h_pisang, 330], [tDrop1, 340], [tDrop1 + 0.6, 300]]), keys(t, [[0, -160], [K.h_pisang, -160], [tDrop1, -46], [tDrop1 + 0.6, -40]])];
          st.hold = t < tDrop1 ? 1 : 0;
          st.smile = 0.8;
        } else if (t < ESC_END) {
          const [x, m] = mv(t, K.s_jadi + 0.1, K.s_bawah, 200, 900);
          st.x = x; st.walk = x * 0.02; st.walkA = m;
          st.hold = t < tDrop2 ? 1 : 0;
          st.tip = t < K.s_bawah ? [330, -160] : [keys(t, [[K.s_bawah, 330], [tDrop2, 340], [tDrop2 + 0.6, 300]]), keys(t, [[K.s_bawah, -160], [tDrop2, -46], [tDrop2 + 0.6, -40]])];
          st.smile = 0.8 + 0.2 * seg(t, K.s_terima, K.s_terima + 0.3);
        } else if (t < FEN_END) {
          st.x = 430; st.hold = 1;
          st.tip = [keys(t, [[ESC_END, 320], [K.f_setiap, 320], [K.f_setiap + 0.6, 330]]), keys(t, [[ESC_END, -150], [K.f_setiap + 0.6, -150]])];
          st.smile = 0.4 * (1 - seg(t, K.f_kok, K.f_kok + 0.4));
          st.sad = 0.45 * seg(t, K.f_setandan, K.f_setandan + 0.5);
        } else if (t < DBT_END) {
          const [x, m] = mv(t, K.k_purnama + 0.1, K.k_belalai + 0.2, 110, 430);
          st.x = x; st.walk = x * 0.02; st.walkA = m; st.smile = 0;
          st.sad = 0.5 + 0.5 * seg(t, K.k_maaf, K.k_maaf + 0.4);
          const lift = seg(t, K.k_kosong - 0.1, K.k_kosong + 0.35) * (1 - seg(t, K.k_maaf + 0.4, K.k_maaf + 0.9));
          st.tip = [lerp(300, 336, lift), lerp(-40, -170, lift)];
          st.headR = -6 * lift;
        } else if (t < NGT_END) {
          st.x = -620; st.sleep = 1; st.smile = 0; st.wake = seg(t, K.m_pelit - 0.1, K.m_pelit + 0.2);
          st.sad = st.wake;
        } else if (t < TW_END) {
          st.x = 430; st.sad = 0.9; st.smile = 0;
        } else {
          st.x = 230; st.sad = 0.7; st.smile = 0; st.tip = [292, -36];
          if (t >= K.c_pemberian - 0.4 && t < K.c_karena) { const l = seg(t, K.c_pemberian - 0.4, K.c_pemberian) * (1 - seg(t, K.c_karena - 0.5, K.c_karena)); st.headR = -8 * l; st.sad = lerp(0.7, 0.2, l); }
        }
        return st;
      }
      function mv(t, t0, t1, x0, x1) {
        const x = lerp(x0, x1, seg(t, t0, t1));
        return [x, t > t0 && t < t1 ? win(t, t0, t1, 0.15, 0.15) : 0];
      }

      function monkeyState(i, t) {
        const st = { x: 0, y: GROUND, s: MS, dir: -1, vis: 1, pa: MP.rest, pb: MP.rest, pu: 1, mood: "smile", red: 0, angry: 0, headR: 0, bow: 0, t, sit: 1, jump: 0 };
        const P = (a, b, u) => { st.pa = MP[a]; st.pb = MP[b || a]; st.pu = u === undefined ? 1 : u; };
        if (t < ESC_END) {
          [st.x, st.y] = TREE_P[i]; st.dir = i === 4 ? -1 : -1;
          if (t < HOOK_END) {
            st.mood = "smile"; st.headR = 4 * Math.sin(t * 1.3 + i);
            const g = seg(t, K.h_benci - 0.05, K.h_benci + 0.3);
            st.red = g; st.angry = g; if (g > 0.5) { st.mood = "frown"; st.headR = -6; }
            P("rest", "palms", seg(t, tDrop1, tDrop1 + 0.4) * (1 - g));
          } else {
            const b = seg(t, K.s_terima - 0.1, K.s_terima + 0.3);
            st.bow = b * (1 - seg(t, SET_END - 0.3, SET_END)); P("rest", "bow", st.bow);
            st.mood = "smile";
          }
          return st;
        }
        if (t < DBT_END) {
          [st.x, st.y] = FENCE_P[i]; st.dir = -1; st.red = 1; st.mood = "smug"; P("cross");
          st.headR = -8;
          if (t < FEN_END) {
            if (i === 1 && t >= K.f_bertanya) { P("cross", "palms", seg(t, K.f_bertanya, K.f_kok)); st.mood = t < K.f_setandan + 0.5 ? "open" : "smug"; st.headR = -4; }
          } else if (t < DRY_END) {
            const a = seg(t, K.k_kosong, K.k_kosong + 0.4); st.angry = a; if (a > 0.5) st.mood = "frown";
          } else {
            st.angry = 1; st.mood = "frown";
            st.headR = -6 + 14 * Math.sin((t - DRY_END) * 16) * win(t, DRY_END, K.m_percaya + 0.3, 0.1, 0.2);
            if (i === 0 && t >= K.m_daun - 0.2) { P("cross", "point", seg(t, K.m_daun - 0.2, K.m_daun + 0.15)); st.pointer = st.pu; st.mood = "open"; st.headR = -10; }
          }
          return st;
        }
        if (t < NGT_END) {
          const [x, d] = NIGHT_P[i]; st.x = x; st.dir = d; st.red = 1; st.angry = 1; st.mood = "frown";
          const ti = BREAK.find((b) => b[0] === [4, 4, 3, 3, 2, 1][i]);
          const tb = ti ? ti[1] : K.m_batang;
          if (t < K.m_patah - 0.2) { P("rest"); st.mood = "smug"; st.angry = 0.6; }
          else if (t < K.m_teriak) { P("rest", "up", seg(t, K.m_patah - 0.2, K.m_patah + 0.1)); st.jump = 18 * Math.abs(Math.sin(t * 9 + i)) * (t < tb ? 1 : 0.3); st.lean = t > tb ? -12 * seg(t, tb, tb + 0.3) : 0; st.mood = "open"; }
          else { P("up", "shout", seg(t, K.m_teriak, K.m_teriak + 0.25)); st.mood = "open"; st.jump = 10 * Math.abs(Math.sin(t * 7 + i * 1.3)); st.headR = -14; st.dir = i % 2 ? -1 : 1; }
          return st;
        }
        if (t < TW_END) {
          [st.x, st.y] = FENCE_P[i]; st.dir = -1; st.red = 1; st.angry = 1; st.mood = "frown"; P("cross"); st.headR = -6;
          if (t >= K.t_mengamuk) { P("cross", "shout", seg(t, K.t_mengamuk, K.t_mengamuk + 0.2)); st.mood = "open"; st.jump = 10 * Math.abs(Math.sin(t * 8 + i)); }
          return st;
        }
        st.vis = 0; return st;
      }
      function calmState(i, t) {
        const [x, d] = CALM_P[i];
        const st = { x, y: GROUND, s: MS * 0.95, dir: d, vis: t < TW_END ? 1 : 0, pa: MP.eat, pb: MP.rest, pu: 0, mood: "chew", t, sit: 1 };
        const bite = Math.pow(Math.max(0, Math.sin(t * 1.8 + i * 1.7)), 4);
        st.pu = bite * 0.6;
        st.headR = 6 * bite;
        return st;
      }
      function treeState(k, t, back) {
        const st = { fruit: 1, ghost: 0, broke: 0, green: 0, sway: Math.sin(t * 0.9 + k * 1.3) * 1.2, fallDir: k % 2 ? -1 : 1 };
        if (t >= K.k_pohon) {
          const t0 = K.k_pohon + (back ? 0.1 : 0.15 * k);
          st.fruit = 1 - seg(t, t0, t0 + 0.5);
          st.ghost = t < TW_END || t >= S2_END ? 0.75 * seg(t, t0 + 0.2, t0 + 0.6) : 0;
        }
        if (t >= K.m_hijau - 0.1 && t < DBT_END) st.green = 1;
        if (!back) {
          const b = BREAK.find((q) => q[0] === k);
          if (b && t >= b[1] && t < S2_END + 999) {
            if (t < NGT_END || t >= S2_END) st.broke = eIn(seg(t, b[1], b[1] + 0.45, lin));
          }
          if (b && t >= b[1] && t >= NGT_END && t < S2_END) st.broke = 1;
        }
        return st;
      }

      // ======================= camera =======================
      const C = (t, x, s, e, gs = 1330) => ({ t, f: [x, 1300 - (gs - 1000) / s], s, e });
      const CAMK = [
        C(0, 1150, 0.6), C(K.h_justru - 0.1, 1180, 0.64, "lin"), C(K.h_kelak, 1280, 1.0), C(HOOK_END - 0.02, 1290, 1.08, "lin"),
        C(HOOK_END, -380, 0.62, "jump"), C(K.s_jadi, 150, 0.62, "lin"), C(K.s_bawah, 1000, 0.7), C(K.s_terima - 0.2, 1300, 0.95), C(SET_END - 0.02, 1300, 1.0, "lin"),
        C(ESC_END - 0.02, 1300, 1.02, "lin"),
        C(ESC_END, 800, 0.82, "jump"), C(K.f_kok - 0.3, 820, 0.86, "lin"), C(K.f_kok + 0.4, 920, 1.2), C(FEN_END - 0.02, 920, 1.25, "lin"),
        C(FEN_END, -60, 0.6, "jump"), C(K.k_pohon, 60, 0.62, "lin"), C(K.k_pohon + 0.7, 340, 1.02, "io", 1340), C(K.k_purnama - 0.02, 340, 1.05, "lin", 1340),
        C(K.k_purnama, 380, 0.82, "jump"), C(K.k_maaf, 580, 0.98), C(DRY_END - 0.02, 600, 1.0, "lin"),
        C(DRY_END + 0.3, 920, 1.1), C(K.m_daun, 920, 1.1, "lin"), C(K.m_daun + 0.6, 560, 0.74), C(DBT_END - 0.02, 540, 0.76, "lin"),
        C(DBT_END, -160, 0.7, "jump"), C(K.m_tidur - 0.3, -200, 0.72, "lin"), C(K.m_tidur + 0.5, -520, 1.0), C(K.m_patah - 0.1, -500, 1.03, "lin"), C(K.m_patah + 0.5, 420, 0.92), C(K.m_teriak, 440, 0.96, "lin"), C(K.m_teriak + 0.7, 300, 0.88), C(K.m_pelit + 0.1, 260, 0.9, "lin"), C(NGT_END - 0.02, -300, 0.95),
        C(NGT_END, 900, 0.95, "jump"), C(K.t_kawanan, 900, 0.98, "lin"), C(K.t_sungai + 0.1, 2360, 0.92), C(K.t_mengamuk - 0.35, 2370, 0.96, "lin"), C(K.t_mengamuk + 0.3, 900, 0.95), C(TW_END, 900, 1.0, "lin"),
        C(S2_END, 260, 1.2, "jump"), C(K.x_mau, 280, 0.74), C(END, 280, 0.72, "lin"),
      ];
      const SHAKE = BREAK.map(([k, t0]) => [t0 + 0.4, 0.35, 10]).concat([[K.h_benci, 0.3, 6]]);
      function cam(t) {
        let i = 0;
        while (i < CAMK.length - 1 && t >= CAMK[i + 1].t) i++;
        const a = CAMK[i], b = CAMK[Math.min(i + 1, CAMK.length - 1)];
        let u = 1;
        if (b.t > a.t) { const v = clamp01((t - a.t) / (b.t - a.t)); u = b.e === "lin" ? v : b.e === "jump" ? 0 : io(v); }
        let fx = lerp(a.f[0], b.f[0], u), fy = lerp(a.f[1], b.f[1], u);
        const s = lerp(a.s, b.s, u);
        SHAKE.forEach(([t0, d, A]) => { if (t >= t0 && t < t0 + d) { const k = 1 - (t - t0) / d; fx += (Math.sin((t - t0) * 70) * A * k) / s; fy += (Math.cos((t - t0) * 83) * A * 0.7 * k) / s; } });
        return { fx, fy, s };
      }
      const camT = (fx, fy, s) => `translate(${(540 - fx * s).toFixed(2)} ${(1000 - fy * s).toFixed(2)}) scale(${s.toFixed(4)})`;
      const w2s = (c, x, y) => [540 + (x - c.fx) * c.s, 1000 + (y - c.fy) * c.s];
      // moon in screen space, per scene
      const MOONK = [[0, 300, 690], [HOOK_END, 860, 690], [ESC_END, 250, 690], [FEN_END, 840, 700], [K.k_purnama, 260, 690], [DRY_END, 220, 690], [DBT_END, 820, 690], [NGT_END, 230, 690], [S2_END, 800, 690]];
      function moonPos(t) {
        let i = 0; while (i < MOONK.length - 1 && t >= MOONK[i + 1][0]) i++;
        const [t0, x, y] = MOONK[i];
        return [x - 18 * (t - t0) / 6, y];
      }

      // ======================= render =======================
      const WORLD = $("world"), CAM = $("cam"), DIM = $("dim"), EDGE = $("edgeR"), TINT = $("tint"), NIGHT = $("night");
      function drawPath(pathEl, headEl, P, u) {
        pathEl.setAttribute("d", u > 0.001 ? cubicPath(P, u) : "");
        if (headEl) headEl.setAttribute("d", u > 0.02 ? arrowHead(P, u, 24) : "");
      }
      function placeBubble(B, c, wx, wy, vis, dy = -150, dx = 0) {
        setO(B.g, vis);
        if (vis <= 0) return;
        const [x, y] = w2s(c, wx, wy);
        setT(B.g, TS(Math.max(170, Math.min(910, x + dx)), Math.max(720, y + dy), 0.6 + 0.4 * Math.min(1, vis * 1.4)));
      }
      const headW = (st) => [st.x + st.dir * 18 * st.s, st.y - 190 * st.s - (st.jump || 0) * st.s];

      function renderWorld(t) {
        const c = cam(t);
        setT(CAM, camT(c.fx, c.fy, c.s));
        // moon + phases ("Tahun berganti")
        const [mx, my] = moonPos(t);
        setT(moonG, `translate(${f1(mx)} ${f1(my)})`);
        const ph = win(t, K.f_tahun, K.f_ucapan + 0.1, 0.15, 0.2);
        setO(moonShade, ph);
        moonShade.setAttribute("cx", f1(140 * Math.cos((t - K.f_tahun) * 7.5)));
        setO(moonGlow, t >= DBT_END && t < NGT_END ? 0.55 : 1);
        // overlays: tint (kemarau), night, dim, red edge
        TINT.setAttribute("opacity", f3(t >= FEN_END && t < DBT_END ? 0.16 * seg(t, FEN_END, FEN_END + 0.8) : t >= S2_END ? 0.1 : 0));
        NIGHT.setAttribute("opacity", f3(t >= DBT_END && t < NGT_END ? 0.18 * seg(t, DBT_END, DBT_END + 0.6) : 0));
        DIM.setAttribute("opacity", f3(Math.max(0.3 * win(t, K.h_benci - 0.1, HOOK_END, 0.2, 0.1), 0.4 * win(t, NGT_END, K.t_kawanan + 0.1, 0.15, 0.3), 0.35 * win(t, K.t_mengamuk, TW_END, 0.2, 0.2))));
        EDGE.setAttribute("opacity", f3(Math.max(0.5 * win(t, K.h_benci - 0.1, HOOK_END, 0.2, 0.1), 0.6 * win(t, NGT_END, K.t_kawanan, 0.15, 0.3), 0.3 * win(t, K.m_teriak, NGT_END, 0.3, 0.1), 0.5 * win(t, K.t_mengamuk, TW_END, 0.2, 0.3))));
        // cracks
        cracks.forEach((p, k) => p.setAttribute("stroke-dashoffset", f1(t >= FEN_END ? 90 * (1 - seg(t, K.k_kemarau + k * 0.12, K.k_kemarau + k * 0.12 + 0.6)) : 90)));
        waves.forEach((w, k) => { let d = ""; const y = 1314 + k * 10; for (let x = 1760 + k * 20; x < 1960; x += 40) { const o = ((t * 30 + k * 13) % 40); d += `M${f1(x + o - 20)} ${y} q10 -6 20 0 `; } w.setAttribute("d", d); });
        // trees
        BT.forEach((T, k) => poseTree(T, treeState(k, t, true)));
        FT.forEach((T, k) => { poseTree(T, treeState(k, t, false)); setO(T.g, t >= S2_END ? 0.72 : 1); });
        // elephant
        const es = eleState(t);
        poseEle(ELE, es);
        if (es.wake !== undefined) { setO(ELE.eyeO, es.wake); setO(ELE.eyeC, 1 - es.wake); }
        // ghost bunch at the empty trunk
        const gv = win(t, K.k_kosong, K.k_maaf + 0.6, 0.15, 0.3);
        setO(ghostTrunk, gv);
        if (gv > 0) setT(ghostTrunk, TS(es.x + (es.tip[0] + 10) * es.s, GROUND + (es.tip[1] - 6) * es.s, es.s));
        // breathing while asleep
        breath.forEach((b, k) => {
          const u = ((t - DBT_END) * 0.8 + k / 3) % 1;
          const v = t >= DBT_END && t < K.m_pelit ? 1 : 0;
          setO(b, v * (1 - u) * 0.7);
          if (v) { b.setAttribute("cx", f1(es.x + 300 * es.s + u * 40)); b.setAttribute("cy", f1(GROUND - 60 - u * 70)); b.setAttribute("r", f1(5 + u * 12)); }
        });
        // gift bunch on the ground
        let gvis = 0, gx = 0;
        if (t >= tDrop1 && t < HOOK_END) { gvis = 1; gx = 900 + 0.8 * 350; }
        if (t >= tDrop2 && t < ESC_END) { gvis = 1; gx = 900 + 0.8 * 350; }
        setO(giftW, gvis);
        if (gvis) setT(giftW, `translate(${f1(gx)} ${f1(GROUND - 98)})`);
        const hv = Math.max(win(t, K.h_pisang2 - 0.1, K.h_benci, 0.2, 0.3), 0);
        setO(fxHalo, hv * 0.9); setT(fxHalo, TS(gx || 1180, GROUND - 60, 0.9));
        // monkeys
        const ms = G.map((_, i) => monkeyState(i, t));
        ms.forEach((st, i) => poseMonkey(G[i], st));
        const cs = CM.map((_, i) => calmState(i, t));
        cs.forEach((st, i) => {
          poseMonkey(CM[i], st);
          const [ex, ey, hx, hy] = ik(10, -110, lerp(MP.eat[0][0], MP.rest[0][0], st.pu), lerp(MP.eat[0][1], MP.rest[0][1], st.pu), 46, 46, 1);
          setO(CMfruit[i], st.vis); setT(CMfruit[i], TS(st.x + st.dir * (hx + 6) * st.s, st.y + (hy - 6) * st.s, st.s));
        });
        // hearts ("Terima kasih, Tuan Gajah")
        HEARTS.forEach((h, k) => {
          const i = [0, 1, 2, 5][k], t0 = K.s_terima + k * 0.12, u = (t - t0) / 1.3;
          if (u < 0 || u > 1 || t >= ESC_END) { setO(h, 0); return; }
          const [hx, hy] = headW(ms[i]);
          setT(h, TS(hx, hy - 30 - 70 * eOut(u), 1.1 * pop(t, t0, 0.25)));
          setO(h, 1 - seg(u, 0.6, 1));
        });
        // stars when the trunks snap
        BREAK.forEach(([k, t0], j) => {
          const r = t - t0 - 0.38, g = STARS[j];
          if (r < 0 || r > 0.5 || t >= NGT_END) { setO(g, 0); return; }
          setO(g, 1 - seg(r, 0.25, 0.5));
          setT(g, TS(FT_X[k], 1108, pop(t, t0 + 0.38, 0.15), r * 60));
        });
        // shouting arcs
        ARCS.forEach((arr, i) => arr.forEach((a, k) => {
          const st = ms[i];
          const on = (t >= K.m_teriak && t < NGT_END) || (t >= K.t_mengamuk && t < TW_END);
          if (!on || st.vis <= 0) { setO(a, 0); return; }
          const u = ((t * 1.3 + k / 3 + i * 0.17) % 1);
          const [hx, hy] = headW(st);
          setO(a, (1 - u) * 0.95);
          setT(a, TS(hx + st.dir * (40 + 90 * u) * st.s, hy + 40 * st.s, (0.8 + 1.2 * u) * st.s, 0, st.dir));
        }));
        // rings in the twist
        const rc = win(t, K.t_kawanan + 0.6, K.t_mengamuk - 0.2, 0.2, 0.25);
        setO(ringCalm, rc);
        if (rc > 0) { const p = pop(t, K.t_kawanan + 0.6, 0.35); ringCalm.setAttribute("cx", 2360); ringCalm.setAttribute("cy", 1190); ringCalm.setAttribute("rx", f1(320 * p)); ringCalm.setAttribute("ry", f1(170 * p)); }
        const rr = win(t, K.t_dulu - 0.1, TW_END, 0.15, 0.3);
        setO(ringRed, rr);
        if (rr > 0) { const p = pop(t, K.t_dulu - 0.1, 0.35); ringRed.setAttribute("cx", 1060); ringRed.setAttribute("cy", 1130); ringRed.setAttribute("rx", f1(340 * p)); ringRed.setAttribute("ry", f1(200 * p)); }

        // bubbles (screen space)
        const g1 = headW(ms[1]);
        const vNo = t < FEN_END ? win(t, K.f_ucapan, K.f_setiap + 0.2, 0.15, 0.25) : 0;
        placeBubble(bNo, c, g1[0], g1[1], vNo, -130, 40);
        setO(bNoX, seg(t, K.f_berhenti, K.f_berhenti + 0.15)); setT(bNoX, TS(0, 0, pop(t, K.f_berhenti, 0.25)));
        placeBubble(bKok, c, g1[0], g1[1], t < FEN_END ? win(t, K.f_kok, FEN_END, 0.12, 0.25) : 0, -150, 40);
        const eh = [es.x + 250 * es.s, GROUND - 340 * es.s];
        placeBubble(bMaaf, c, eh[0], eh[1], t >= FEN_END && t < DRY_END ? win(t, K.k_maaf, DRY_END, 0.12, 0.25) : 0, -175, 90);
        const g0 = headW(ms[0]);
        placeBubble(bHide, c, g0[0], g0[1], t >= DRY_END && t < DBT_END ? win(t, K.m_sembunyi - 0.3, DBT_END, 0.12, 0.2) : 0, -165, 30);
        placeBubble(bGift, c, eh[0], eh[1], t >= S2_END ? win(t, K.c_pemberian - 0.1, K.c_karena, 0.15, 0.3) : 0, -140, 110);
        setO(bGiftR, seg(t, K.c_bukan, K.c_bukan + 0.15)); setT(bGiftR, TS(80, 6, pop(t, K.c_bukan, 0.3)));

        // overlay: five moons
        const vE = win(t, SET_END - 0.05, ESC_END, 0.3, 0.25);
        setO(ovE, vE);
        if (vE > 0) {
          const TT = [K.e_sekali, K.e_kedua, K.e_ketiga, K.e_kelima, K.e_kelima];
          MOON5.forEach((m, i) => {
            const on = TT[i] > 0 && t >= TT[i];
            setO(m.on, on ? 1 : 0); setO(m.glow, on ? 0.7 : 0);
            setT(m.on, on ? `scale(${sc(pop(t, TT[i], 0.3))})` : "scale(1)");
            setO(m.num, on || (i === 3 && t >= K.e_menunggu) ? 1 : 0.4);
            m.num.setAttribute("fill", on ? GOLD : SLATE);
          });
          const w4 = t >= K.e_menunggu && t < K.e_kelima ? 0.6 + 0.4 * Math.sin((t - K.e_menunggu) * 8) : 0;
          setO(MOON5[3].wait, w4);
          // count index
          const n = t >= K.e_kelima ? 5 : t >= K.e_ketiga ? 3 : t >= K.e_kedua ? 2 : 1;
          const tc = [0, K.e_sekali, K.e_kedua, K.e_ketiga, 0, K.e_kelima][n];
          // elephant delivers
          const reach = keys(t, [[tc - 0.05, 0], [tc + 0.25, 1], [tc + 0.7, 0]]);
          poseEle(E2, { x: 265, y: 1330, s: 0.62, dir: 1, vis: 1, tip: [lerp(300, 380, reach), lerp(-40, -60, reach)], sad: n === 5 ? 0.6 * seg(t, K.e_menagih, K.e_menagih + 0.3) : 0, smile: n === 5 ? 0 : 0.7, t });
          setO(B2, 1); setT(B2, TS(520, 1218, pop(t, tc + 0.15, 0.3)));
          // the monkey's attitude per moon
          const mst = { x: 790, y: 1330, s: 1.95, dir: -1, vis: 1, pa: MP.rest, pb: MP.rest, pu: 1, mood: "smile", red: 0, angry: 0, headR: 0, bow: 0, t, sit: 1 };
          if (n === 1) { mst.bow = seg(t, K.e_sekali + 0.2, K.e_sekali + 0.5); mst.pa = MP.rest; mst.pb = MP.bow; mst.pu = mst.bow; }
          else if (n === 2) { const u = seg(t, K.e_kedua, K.e_kedua + 0.3); mst.pa = MP.bow; mst.pb = MP.cross; mst.pu = u; mst.mood = "smug"; mst.headR = -14 * u; mst.bow = 1 - u; }
          else if (n === 3) { const u = seg(t, K.e_ketiga, K.e_ketiga + 0.3); mst.pa = MP.cross; mst.pb = MP.palms; mst.pu = u; mst.mood = "smug"; mst.headR = lerp(-14, -26, seg(t, K.e_menunggu, K.e_menunggu + 0.3)); }
          else { const u = seg(t, K.e_kelima, K.e_kelima + 0.25); mst.pa = MP.palms; mst.pb = MP.point; mst.pu = u; mst.pointer = u; const r = seg(t, K.e_menagih - 0.1, K.e_menagih + 0.2); mst.red = r; mst.angry = Math.max(u * 0.6, r); mst.mood = r > 0.3 ? "open" : "frown"; mst.headR = -6; }
          poseMonkey(M2, mst);
          setO(H2, win(t, K.e_hadiah, K.e_kedua, 0.1, 0.2)); setT(H2, TS(760, 920 - 30 * seg(t, K.e_hadiah, K.e_kedua), pop(t, K.e_hadiah, 0.3)));
          const pa = seg(t, K.e_menagih, K.e_menagih + 0.35);
          drawPath(P2arr, null, [[640, 1080], [560, 1030], [480, 1040], [420, 1120]], pa);
          setO(P2arr, pa > 0 ? 1 : 0);
        }
        // overlay: CTA
        const vC = t >= K.x_mau ? seg(t, K.x_mau, K.x_mau + 0.4) : 0;
        setO(ovC, vC);
        if (vC > 0) {
          setT(ctaB, TS(540, 980, pop(t, K.x_ketik - 0.05, 0.35)));
          setO(ctaB, seg(t, K.x_ketik - 0.05, K.x_ketik + 0.1));
          setO(ctaCur, Math.sin(t * 9) > 0 ? 1 : 0);
        }
      }

      function renderStage(t) {
        // lens
        const vL = win(t, TW_END + 0.1, K.l_kehilangan + 0.1, 0.3, 0.3);
        setO(s2Lens, vL);
        setT(s2Lens, `translate(540 1150) scale(${sc(lerp(0.9, 1, seg(t, TW_END, TW_END + 0.4, eOut)))}) translate(-540 -1150)`);
        setO(L3b, vL); setT(L3b, TS(500, 1190, 1.0));
        const lp = seg(t, K.l_loss, K.l_loss + 0.5, lin);
        setO(lensPulse, t >= K.l_loss && t < K.l_loss + 0.5 ? 1 - lp : 0);
        setT(lensPulse, `translate(540 1150) scale(${sc(1 + 0.25 * lp)}) translate(-540 -1150)`);
        // term
        setO(termG, win(t, K.l_loss - 0.05, K.l_kehilangan + 0.2, 0.1, 0.3));
        setT(termG, `translate(0 ${f1(-40 * seg(t, K.l_kehilangan - 0.1, K.l_kehilangan + 0.2))})`);
        [K.l_takut, K.l_rugi].forEach((t0, i) => TSP[i].setAttribute("fill-opacity", f3(seg(t, t0, t0 + 0.12, lin))));
        setO(termSub, seg(t, K.l_loss, K.l_loss + 0.2));
        // scale
        const vS = win(t, K.l_kehilangan - 0.1, K.l_pisang + 0.1, 0.3, 0.3);
        setO(s2Sc, vS);
        if (vS > 0) {
          const tip = 16 * seg(t, K.l_berat - 0.05, K.l_berat + 0.5, backOut);
          const a = (tip * Math.PI) / 180;
          setT(beam, `translate(540 900) rotate(${f1(tip)})`);
          const Lx = 540 - 270 * Math.cos(a), Ly = 900 - 270 * Math.sin(a), Rx = 540 + 270 * Math.cos(a), Ry = 900 + 270 * Math.sin(a);
          setT(panL.g, `translate(${f1(Lx)} ${f1(Ly)})`); setT(panR.g, `translate(${f1(Rx)} ${f1(Ry)})`);
          setO(lossB, seg(t, K.l_kehilangan, K.l_kehilangan + 0.15)); setT(lossB, `translate(0 0) scale(${sc(pop(t, K.l_kehilangan, 0.3))})`);
          setO(gainB, seg(t, K.l_keuntungan, K.l_keuntungan + 0.15)); setT(gainB, `scale(${sc(pop(t, K.l_keuntungan, 0.3))})`);
          labL.setAttribute("x", f1(Lx)); labL.setAttribute("y", f1(Ly + 260)); labR.setAttribute("x", f1(Rx)); labR.setAttribute("y", f1(Ry + 260));
          setO(labR, seg(t, K.l_kehilangan, K.l_kehilangan + 0.2)); setO(labL, seg(t, K.l_keuntungan, K.l_keuntungan + 0.2));
        }
        // every month
        const vM = win(t, K.l_pisang - 0.1, K.b_dan + 0.05, 0.3, 0.3);
        setO(s2Mo, vM);
        poseMonkey(M3, vL > 0 ? { x: 600, y: 1300, s: 1.6, dir: -1, vis: vL, pa: MP.hug, pu: 1, mood: "smug", red: 1, angry: 0.4, headR: -8, t, sit: 1 } : { x: 625, y: 1310, s: 1.9, dir: -1, vis: vM, pa: MP.palms, pb: MP.hug, pu: seg(t, K.l_lama, K.l_lama + 0.4), mood: t >= K.l_milik ? "smug" : "smile", red: seg(t, K.l_milik, K.l_milik + 0.3), angry: 0, headR: -6 + 10 * seg(t, K.l_milik, K.l_milik + 0.3), t, sit: 1 });
        if (vM > 0) {
          const t0 = K.l_pisang + 0.1, step = Math.max(0.28, (K.l_lama - t0) / 6);
          MOON6.forEach((m, i) => setO(m.on, t >= t0 + i * step ? 1 : 0));
          PILE.forEach((p, k) => {
            const m = MOON6[Math.floor(k / 3)], tk = t0 + Math.floor(k / 3) * step + (k % 3) * 0.06;
            const u = seg(t, tk, tk + 0.4, eIn);
            setO(p.n, t >= tk ? 1 : 0);
            if (t >= tk) setT(p.n, `translate(${f1(lerp(m.x, p.px, u))} ${f1(lerp(m.y + 40, p.py, u))})`);
          });
          const ro = win(t, K.l_milik, K.b_dan, 0.15, 0.3);
          setO(ringOwn, ro);
          const rp = pop(t, K.l_milik, 0.35);
          ringOwn.setAttribute("rx", f1(300 * rp)); ringOwn.setAttribute("ry", f1(210 * rp));
        }
        // neighbours
        const vN = win(t, K.b_dan - 0.1, S2_END, 0.3, 0.3);
        setO(s2Nb, vN);
        if (vN > 0) {
          const g1 = { x: 360, dir: 1, s: 1, mood: "smile", hx: 34, hy: -112 };
          const n1 = { x: 730, dir: -1, s: 1, mood: "flat", hx: 34, hy: -112 };
          // gift once
          const gu = seg(t, K.b_bantuan1 + 0.1, K.b_hadiah - 0.1);
          const gOn = t >= K.b_bantuan1 && t < K.b_bantuan2;
          setO(nbGift, gOn ? 1 : 0);
          if (gOn) {
            setT(nbGift, `translate(${f1(lerp(450, 640, gu))} ${f1(1170 - 60 * Math.sin(Math.PI * gu))})`);
            g1.hx = lerp(100, 120, gu); g1.hy = -150; n1.hx = lerp(40, 100, gu); n1.hy = lerp(-112, -150, gu);
            if (t >= K.b_hadiah - 0.2) n1.mood = "smile";
          }
          setO(nbHeart, win(t, K.b_hadiah, K.b_bantuan2, 0.1, 0.2)); setT(nbHeart, TS(730, 900 - 30 * seg(t, K.b_hadiah, K.b_bantuan2), pop(t, K.b_hadiah, 0.3)));
          // monthly envelopes
          setO(cal, win(t, K.b_bantuan2 - 0.1, S2_END, 0.2, 0.3));
          setT(cal, TS(540, 790, pop(t, K.b_bantuan2 - 0.1, 0.3)));
          const flip = t >= K.b_bantuan2 ? ((t - K.b_bantuan2) * 1.6) % 1 : 0;
          setO(calPage, t >= K.b_bantuan2 && t < K.b_berhenti ? 1 - flip : 0);
          setT(calPage, `translate(0 -34) scale(1 ${sc(1 - flip)}) translate(0 34)`);
          const span = (K.b_gaji2 - K.b_bantuan2) / 3;
          nbEnv.forEach((e, k) => {
            const t0 = K.b_bantuan2 + 0.1 + k * span, u = seg(t, t0, t0 + span * 0.7);
            const on = t >= t0 && t < t0 + span * 0.85 && t < K.b_gaji2;
            setO(e, on ? 1 : 0);
            if (on) setT(e, `translate(${f1(lerp(450, 640, u))} ${f1(1150 - 40 * Math.sin(Math.PI * u))})`);
          });
          if (t >= K.b_bantuan2 && t < K.b_gaji2) { g1.hx = 100; g1.hy = -150; n1.hx = 100; n1.hy = -150; g1.mood = "flat"; n1.mood = "flat"; }
          // stops
          if (t >= K.b_gaji2) {
            g1.hx = 110; g1.hy = -170; g1.bx = 60; g1.by = -170; g1.mood = "frown";
            const a = seg(t, K.b_berhenti, K.b_dirampok + 0.2);
            n1.angry = a; n1.mood = a > 0.4 ? "open" : "flat";
            n1.hx = lerp(80, 150, seg(t, K.b_dirampok, K.b_dirampok + 0.3)); n1.hy = lerp(-150, -250, seg(t, K.b_dirampok, K.b_dirampok + 0.3));
          }
          setO(nbGhost, t >= K.b_gaji2 ? seg(t, K.b_berhenti - 0.1, K.b_berhenti + 0.1) : 0);
          setT(nbGhost, TS(545, 1140, pop(t, K.b_berhenti - 0.1, 0.3)));
          setO(anger, seg(t, K.b_dirampok - 0.1, K.b_dirampok));
          setT(anger, TS(778 + 3 * Math.sin(t * 20), 950, 1.5 * pop(t, K.b_dirampok - 0.1, 0.25)));
          drawPath(nbArrow, null, [[650, 1000], [600, 960], [530, 960], [480, 990]], seg(t, K.b_dirampok, K.b_dirampok + 0.35));
          posePerson(pG, g1); posePerson(pN, n1);
        }
      }

      function render(t) {
        const wOff = t < S2_END - 3 ? seg(t, TW_END - 0.3, TW_END + 0.2) : 1 - seg(t, S2_END - 0.3, S2_END + 0.2);
        setO(WORLD, 1 - wOff);
        if (wOff > 0.001 && wOff < 0.999) { WORLD.setAttribute("filter", "url(#fWorld)"); $("fWorldB").setAttribute("stdDeviation", f1(14 * wOff)); }
        else WORLD.removeAttribute("filter");
        if (wOff < 0.999) renderWorld(t);
        const s2 = seg(t, TW_END - 0.1, TW_END + 0.3) * (1 - seg(t, S2_END - 0.4, S2_END));
        setO(S2, s2);
        if (s2 > 0.001 && s2 < 0.999) { S2.setAttribute("filter", "url(#fStage)"); $("fStageB").setAttribute("stdDeviation", f1(14 * (1 - s2))); }
        else S2.removeAttribute("filter");
        if (s2 > 0.001) renderStage(t);
      }

      // ======================= timeline =======================
      window.__timelines = window.__timelines || {};
      const root = gsap.timeline({ paused: true });
      const clock = { t: 0 };
      root.to(clock, { t: END, duration: END, ease: "none", onUpdate: () => render(clock.t) }, 0);
      render(0);
      const fadeIn = (n, t, d = 0.25) => root.fromTo(n, { opacity: 0 }, { opacity: 1, duration: d, ease: "power2.out" }, t);
      const fadeOut = (n, t, d = 0.2) => root.to(n, { opacity: 0, duration: d, ease: "power2.in" }, t);
      fadeIn($("tagPsi"), K.l_dalam - 0.05); fadeOut($("tagPsi"), K.l_kehilangan - 0.3);
      fadeIn($("tagRugi"), K.l_kehilangan - 0.05); fadeOut($("tagRugi"), K.b_dan - 0.25);
      fadeIn($("tagTet"), K.b_dan); fadeOut($("tagTet"), S2_END - 0.3);
      fadeIn($("tagCta"), K.x_ketik);
      fadeIn($("cite"), K.l_aversion); fadeOut($("cite"), K.l_kehilangan - 0.1);
      fadeOut($("foot"), TW_END - 0.3); fadeIn($("foot"), S2_END);
