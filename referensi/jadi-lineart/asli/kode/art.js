      // ======================= art: bananas =======================
      const BAN_D = "M0 0 C 4 -16, 16 -30, 34 -36 C 38 -36, 39 -32, 36 -29 C 24 -22, 14 -10, 9 3 Z";
      function banana(parent, x, y, rot, s = 1, ghost = false) {
        const g = el("g", { transform: TS(x, y, s, rot) }, parent);
        if (ghost) el("path", { d: BAN_D, fill: "none", stroke: RED2, "stroke-width": 2.4, "stroke-dasharray": "5 4", "stroke-linejoin": "round" }, g);
        else {
          el("path", { d: BAN_D, fill: GOLD, stroke: "#5c3d00", "stroke-width": 2, "stroke-linejoin": "round" }, g);
          el("path", { d: "M33 -35 l4 -3", stroke: "#3a2600", "stroke-width": 3, "stroke-linecap": "round" }, g);
          el("path", { d: "M6 -6 C 12 -18, 20 -26, 30 -31", stroke: "#fff2c4", "stroke-width": 1.6, fill: "none", opacity: 0.7 }, g);
        }
        return g;
      }
      // a bunch (setandan): stalk on top at (0,0), hands of bananas below, fruit pointing up
      function bunch(parent, s = 1, ghost = false) {
        const g = el("g", {}, parent);
        const inner = el("g", { transform: `scale(${s})` }, g);
        el("path", { d: "M0 -14 L0 96", stroke: ghost ? RED2 : "#8a6a2a", "stroke-width": 7, "stroke-linecap": "round", "stroke-dasharray": ghost ? "6 5" : "none" }, inner);
        [[14, 5, 26], [44, 5, 24], [74, 4, 20]].forEach(([y, n, w]) => {
          for (let k = 0; k < n; k++) {
            const u = n > 1 ? k / (n - 1) - 0.5 : 0;
            const dir = u < 0 ? -1 : 1;
            const b = banana(inner, u * w * 2.2, y + Math.abs(u) * 6, u * 50 - 8, 0.95, ghost);
            if (u < 0) setT(b, `translate(${f1(u * w * 2.2)} ${f1(y + Math.abs(u) * 6)}) scale(-0.95 0.95) rotate(${f1(-u * 50 - 8)})`);
          }
        });
        return g;
      }
      // ======================= art: banana tree (origin = foot of the stem) =======================
      function leafPath(L, droop) {
        return `M0 0 Q${f1(L * 0.25)} ${f1(-46)} ${f1(L * 0.6)} ${f1(-40 + droop * 0.3)} Q${f1(L * 0.9)} ${f1(-26 + droop * 0.7)} ${f1(L)} ${f1(droop)} Q${f1(L * 0.78)} ${f1(14 + droop * 0.6)} ${f1(L * 0.45)} ${f1(20 + droop * 0.2)} Q${f1(L * 0.18)} 18 0 0 Z`;
      }
      function bananaTree(parent, x, h = 430, s = 1, flip = 1) {
        const g = el("g", { transform: TS(x, 1300, s, 0, flip) }, parent);
        const stump = el("g", {}, g);
        el("path", S({ d: `M-30 0 L-25 -190 L25 -190 L30 0 Z` }), stump);
        el("path", { d: "M-10 -8 L-8 -180 M12 -8 L10 -170", stroke: INK, "stroke-width": 1.6, opacity: 0.35 }, stump);
        const jag = el("path", { d: "M-26 -188 l10 -16 l8 12 l9 -18 l8 14 l9 -10 l8 16", stroke: INK, "stroke-width": 3, fill: DARK, "stroke-linejoin": "round", opacity: 0 }, stump);
        const top = el("g", {}, g);
        el("path", S({ d: `M-25 -186 L-18 ${-h} L18 ${-h} L25 -186 Z` }), top);
        el("path", { d: `M-6 -200 L-4 ${-h + 20} M10 -210 L8 ${-h + 30}`, stroke: INK, "stroke-width": 1.6, opacity: 0.35 }, top);
        const leaves = [], LV = [[-160, 250, 70], [-120, 230, 40], [-70, 190, 10], [-20, 200, 30], [-5, 240, 60], [30, 220, 80]];
        LV.forEach(([ang, L, dr]) => {
          const lg = el("g", { transform: `translate(0 ${-h + 6}) rotate(${ang})` }, top);
          const p = el("path", { d: leafPath(L, dr), fill: DARK, stroke: INK, "stroke-width": 3, "stroke-linejoin": "round" }, lg);
          let v = "";
          for (let k = 1; k < 6; k++) { const u = k / 6; v += `M${f1(L * u)} ${f1(-6 + dr * u * u * 0.6)} l${f1(12)} ${f1(-28 + dr * 0.1)} M${f1(L * u)} ${f1(-4 + dr * u * u * 0.6)} l${f1(10)} ${f1(14)} `; }
          const vn = el("path", { d: v, stroke: INK, "stroke-width": 1.4, fill: "none", opacity: 0.4 }, lg);
          const mid = el("path", { d: `M0 0 Q${f1(L * 0.5)} -18 ${f1(L)} ${f1(dr)}`, stroke: INK, "stroke-width": 2, fill: "none", opacity: 0.7 }, lg);
          leaves.push({ p, vn, mid });
        });
        const fruit = el("g", {}, top);
        el("path", { d: `M8 ${-h + 14} Q60 ${-h + 30} 64 ${-h + 92}`, stroke: "#8a6a2a", "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, fruit);
        const bn = bunch(fruit, 0.95); setT(bn, `translate(64 ${-h + 92})`);
        el("path", { d: `M64 ${-h + 196} q-12 16 0 34 q12 -18 0 -34 Z`, fill: "#3a1220", stroke: INK, "stroke-width": 2 }, fruit);
        const ghost = el("g", { opacity: 0 }, top);
        el("path", { d: `M8 ${-h + 14} Q60 ${-h + 30} 64 ${-h + 92}`, stroke: INK, "stroke-width": 4, fill: "none", "stroke-linecap": "round", opacity: 0.6 }, ghost);
        el("ellipse", { cx: 64, cy: -h + 140, rx: 42, ry: 54, fill: "none", stroke: AMB, "stroke-width": 2.5, "stroke-dasharray": "7 6" }, ghost);
        return { g, top, stump, jag, leaves, fruit, ghost, h };
      }
      function poseTree(T, st) {
        // st: fruit 0..1, ghost 0..1, broke 0..1 (fall angle), green 0..1, sway
        setO(T.fruit, st.fruit); setO(T.ghost, st.ghost);
        setO(T.jag, st.broke > 0.01 ? 1 : 0);
        setT(T.top, `rotate(${f1(st.broke * 74 * (st.fallDir || 1) + (st.sway || 0))} 0 -190)` + (st.broke > 0 ? ` translate(0 ${f1(-st.broke * 6)})` : ""));
        const col = st.green > 0.5 ? GRN2 : INK;
        T.leaves.forEach((l) => { l.p.setAttribute("stroke", col); l.mid.setAttribute("stroke", col); l.p.setAttribute("fill", st.green > 0.5 ? "#0b1a12" : DARK); });
      }

      // ======================= art: elephant (faces right, feet at 0,0) =======================
      function elephant(parent) {
        const g = el("g", {}, parent);
        const inner = el("g", {}, g);
        const tail = el("path", { d: "M-212 -230 Q-236 -180 -226 -140", stroke: INK, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, inner);
        el("path", { d: "M-232 -146 l-6 16 M-226 -142 l0 18 M-220 -146 l6 15", stroke: INK, "stroke-width": 3, "stroke-linecap": "round" }, inner);
        const legsFar = [tube(inner, 56, "#cfcac0"), tube(inner, 56, "#cfcac0")];
        const body = el("g", {}, inner);
        el("path", S({ d: "M-214 -196 Q-224 -322 -70 -334 Q76 -342 146 -272 Q172 -206 146 -148 Q118 -96 40 -100 L-140 -100 Q-210 -108 -214 -196 Z" }), body);
        el("path", { d: "M-150 -128 Q-40 -120 60 -128 M-196 -230 Q-200 -270 -170 -296", stroke: INK, "stroke-width": 2, fill: "none", opacity: 0.4 }, body);
        el("path", { d: "M-120 -300 q10 8 20 0 M-60 -310 q10 8 20 0 M0 -306 q10 8 20 0", stroke: INK, "stroke-width": 1.6, fill: "none", opacity: 0.3 }, body);
        const legsNear = [tube(inner, 58), tube(inner, 58)];
        const feet = [0, 1, 2, 3].map((k) => el("path", { d: "M-18 -6 q4 -6 8 0 M-4 -6 q4 -6 8 0 M10 -6 q4 -6 8 0", stroke: k < 2 ? "#cfcac0" : INK, "stroke-width": 2, fill: "none" }, inner));
        const head = el("g", {}, inner);
        const trunk = tube(head, 40);
        const trunkTicks = el("path", { d: "", stroke: INK, "stroke-width": 2, fill: "none", opacity: 0.55 }, head);
        el("path", S({ d: "M96 -286 Q120 -372 214 -360 Q298 -348 300 -272 Q302 -226 276 -206 L244 -196 Q170 -186 132 -214 Z" }), head);
        const tusk = el("path", { d: "M250 -204 Q262 -168 300 -172", stroke: INK, "stroke-width": 9, fill: "none", "stroke-linecap": "round" }, head);
        const mouth = el("path", { d: "", stroke: INK, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, head);
        const ear = el("g", {}, head);
        el("path", S({ d: "M160 -318 Q60 -336 48 -246 Q42 -160 116 -146 Q156 -160 170 -220 Z" }), ear);
        el("path", { d: "M148 -298 Q78 -310 70 -246 Q66 -184 116 -170 Q144 -184 152 -226", stroke: GOLD, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, ear);
        const eyeO = el("g", {}, head);
        el("circle", { cx: 240, cy: -282, r: 9, fill: INK }, eyeO);
        el("circle", { cx: 242, cy: -284, r: 3.4, fill: DARK }, eyeO);
        const eyeC = el("path", { d: "M229 -282 Q240 -274 251 -282", stroke: INK, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round", opacity: 0 }, head);
        const brow = el("path", { d: "", stroke: INK, "stroke-width": 3.5, fill: "none", "stroke-linecap": "round" }, head);
        const held = el("g", { opacity: 0 }, head);
        { const b = bunch(held, 0.9); setT(b, "translate(0 0)"); }
        return { g, inner, tail, legsFar, legsNear, feet, body, head, trunk, trunkTicks, mouth, ear, eyeO, eyeC, brow, held };
      }
      // st: x, s, dir, vis, walk, walkA, tip [x,y] (local), hold 0/1, sleep 0..1, sad 0..1, smile 0..1, earF
      function poseEle(E, st) {
        setO(E.g, st.vis);
        if (st.vis <= 0) return;
        setT(E.g, TS(st.x, st.y || 1300, st.s, 0, st.dir));
        const sl = st.sleep || 0, ph = st.walk || 0, A = st.walkA || 0;
        const drop = 96 * sl;
        const bob = -Math.abs(Math.sin(ph)) * 6 * A + drop;
        const LX = [-150, 70, -110, 110];
        [0, 1, 2, 3].forEach((k) => {
          const phase = ph + [0, Math.PI, Math.PI, 0][k];
          const sw = Math.sin(phase) * 34 * A, lift = Math.max(0, Math.sin(phase + 1.2)) * 16 * A;
          const hx = LX[k], hy = -150 + bob;
          const fx = hx + sw + (sl ? (k % 2 ? 46 : -40) * sl : 0), fy = Math.min(-28, -28 - lift + 0 * sl);
          const legY = sl > 0 ? lerp(fy, -24, sl) : fy;
          const d = `M${hx} ${f1(hy)} L${f1((hx + fx) / 2)} ${f1((hy + legY) / 2)} L${f1(fx)} ${f1(legY)}`;
          (k < 2 ? E.legsFar[k] : E.legsNear[k - 2]).set(d);
          setT(E.feet[k], `translate(${f1(fx)} ${f1(legY + 26 - 2)})`);
        });
        setT(E.body, `translate(0 ${f1(bob)})`);
        E.tail.setAttribute("transform", `translate(0 ${f1(bob)}) rotate(${f1(Math.sin((st.t || 0) * 2.2) * 6)} -212 -230)`);
        const hr = (st.headR || 0) + 8 * sl + 4 * (st.sad || 0);
        setT(E.head, `translate(0 ${f1(bob + 10 * (st.sad || 0))}) rotate(${f1(hr)} 150 -230)`);
        setT(E.ear, `rotate(${f1((st.earF || 0) * 8 + 10 * (st.sad || 0) + Math.sin((st.t || 0) * 1.7) * 2)} 160 -300)`);
        // trunk from base to tip with a slight hook at the end
        const B = [276, -236];
        const tip0 = st.tip || [300, -40], tip = [tip0[0], tip0[1] - drop - 10 * (st.sad || 0)];
        const P1 = [B[0] + 34, B[1] + 50], P2 = [tip[0] + 18, lerp(B[1], tip[1], 0.55)], P3 = tip;
        const curl = st.hold ? -1 : 1;
        E.trunk.set(cubicPath([B, P1, P2, P3], 1, 24) + ` L${f1(P3[0] + 14 * curl)} ${f1(P3[1] + (st.hold ? -10 : -6))}`);
        let tk = "";
        for (let k = 2; k < 9; k++) {
          const u = k / 10, [x, y] = cubic(B, P1, P2, P3, u), [x2, y2] = cubic(B, P1, P2, P3, u + 0.02);
          const a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2;
          tk += `M${f1(x + Math.cos(a) * 9)} ${f1(y + Math.sin(a) * 9)} L${f1(x + Math.cos(a) * 17)} ${f1(y + Math.sin(a) * 17)} `;
        }
        E.trunkTicks.setAttribute("d", tk);
        setO(E.held, st.hold || 0);
        setT(E.held, `translate(${f1(tip[0] + 10)} ${f1(tip[1] - 6)})`);
        // face
        setO(E.eyeO, 1 - sl); setO(E.eyeC, sl);
        const sd = st.sad || 0, sm = st.smile || 0;
        E.mouth.setAttribute("d", `M234 -206 Q246 ${f1(-206 + 8 * sm - 8 * sd)} 258 ${f1(-210 + 2 * sd)}`);
        E.brow.setAttribute("d", sd > 0.05 ? `M226 ${f1(-298 + 2 * sd)} L252 ${f1(-306 + 10 * sd)}` : "");
      }

      // ======================= art: monkey (faces right, feet at 0,0) =======================
      function monkey(parent, calm = false) {
        const g = el("g", {}, parent);
        const inner = el("g", {}, g);
        const tail = el("path", { d: "M-26 -46 Q-80 -40 -82 -96 Q-84 -136 -56 -134 Q-36 -132 -44 -112", stroke: INK, "stroke-width": 6, fill: "none", "stroke-linecap": "round" }, inner);
        const legB = tube(inner, 22), legF = tube(inner, 22);
        const armB = tube(inner, 18);
        const torso = el("g", {}, inner);
        el("path", S({ d: "M-30 -60 Q-38 -112 -2 -124 Q32 -128 32 -92 Q34 -52 4 -46 Q-24 -44 -30 -60 Z" }), torso);
        el("path", { d: "M2 -110 Q20 -100 18 -76 Q14 -58 0 -58", stroke: INK, "stroke-width": 2, fill: "none", opacity: 0.45 }, torso);
        const head = el("g", {}, inner);
        el("circle", S({ cx: -20, cy: -158, r: 12 }), head);
        el("circle", { cx: -20, cy: -158, r: 5, fill: "none", stroke: INK, "stroke-width": 1.6, opacity: 0.5 }, head);
        el("circle", S({ cx: 4, cy: -156, r: 30 }), head);
        el("path", { d: "M-8 -176 q6 -8 12 -2 q4 -8 10 -2", stroke: INK, "stroke-width": 2.2, fill: "none" }, head);
        const face = el("path", { d: "M2 -170 Q12 -182 22 -172 Q32 -182 40 -168 Q44 -150 40 -138 Q30 -124 14 -128 Q0 -132 2 -150 Z", fill: "#1a1612", stroke: INK, "stroke-width": 2.4, "stroke-linejoin": "round" }, head);
        const eyes = [el("circle", { cx: 16, cy: -160, r: 3.8, fill: INK }, head), el("circle", { cx: 31, cy: -160, r: 3.8, fill: INK }, head)];
        const glow = el("g", { opacity: 0 }, head);
        [16, 31].forEach((x) => el("circle", { cx: x, cy: -160, r: 9, fill: "url(#gRed)" }, glow));
        const brow = el("path", { d: "", stroke: INK, "stroke-width": 3, fill: "none", "stroke-linecap": "round" }, head);
        const lid = el("path", { d: "", stroke: INK, "stroke-width": 2.6, fill: "none", "stroke-linecap": "round" }, head);
        el("ellipse", { cx: 30, cy: -146, rx: 3, ry: 2, fill: INK, opacity: 0.8 }, head);
        const mouth = el("path", { d: "", stroke: INK, "stroke-width": 2.6, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, head);
        const armF = tube(inner, 18);
        const handF = el("circle", { cx: 0, cy: 0, r: 8, fill: DARK, stroke: INK, "stroke-width": 2.6 }, inner);
        const handB = el("circle", { cx: 0, cy: 0, r: 8, fill: DARK, stroke: INK, "stroke-width": 2.6 }, inner);
        const finger = el("path", { d: "", stroke: INK, "stroke-width": 5, fill: "none", "stroke-linecap": "round" }, inner);
        return { g, inner, tail, legB, legF, armB, armF, handF, handB, finger, torso, head, face, eyes, glow, brow, lid, mouth, calm };
      }
      // pose presets for the two hands (local, monkey faces right). shoulder at (8,-110)
      const MP = {
        rest: [[20, -62], [-2, -64]],
        bow: [[34, -100], [28, -96]],
        cross: [[-12, -92], [30, -96]],
        palms: [[66, -88], [56, -84]],
        point: [[92, -146], [-4, -70]],
        shout: [[38, -150], [22, -150]],
        up: [[30, -218], [6, -212]],
        hug: [[40, -76], [30, -70]],
        eat: [[30, -138], [16, -80]],
      };
      // st: x,y,s,dir,vis, pose (name or [a,b,u]), bow 0..1, mood: smile|smug|frown|open|calm, red 0..1, angry 0..1, headR, sit, jump
      function poseMonkey(M, st) {
        setO(M.g, st.vis);
        if (st.vis <= 0) return;
        setT(M.g, TS(st.x, st.y, st.s, 0, st.dir));
        const bow = st.bow || 0, jump = st.jump || 0;
        setT(M.inner, `translate(0 ${f1(-jump)}) rotate(${f1(bow * 28 + (st.lean || 0))} 0 -50)`);
        // legs: crouch
        const sit = st.sit === undefined ? 1 : st.sit;
        const kx = lerp(6, 26, sit), ky = lerp(-30, -34, sit);
        M.legB.set(`M-12 -56 L${f1(-14 + kx * 0.6)} ${f1(ky)} L${f1(-6 + sit * 4)} -2`);
        M.legF.set(`M8 -54 L${f1(8 + kx)} ${f1(ky - 4)} L${f1(10 + sit * 6)} -2`);
        const pa = st.pa || MP.rest, pb = st.pb || pa, u = st.pu === undefined ? 1 : st.pu;
        const hF = [lerp(pa[0][0], pb[0][0], u), lerp(pa[0][1], pb[0][1], u)];
        const hB = [lerp(pa[1][0], pb[1][0], u), lerp(pa[1][1], pb[1][1], u)];
        const wob = st.wave ? Math.sin((st.t || 0) * 18) * 8 : 0;
        hF[1] += wob; hB[1] -= wob;
        const [ex, ey, hx, hy] = ik(10, -110, hF[0], hF[1], 46, 46, 1);
        M.armF.set(`M10 -110 L${f1(ex)} ${f1(ey)} L${f1(hx)} ${f1(hy)}`);
        const [ex2, ey2, hx2, hy2] = ik(-6, -112, hB[0], hB[1], 46, 46, 1);
        M.armB.set(`M-6 -112 L${f1(ex2)} ${f1(ey2)} L${f1(hx2)} ${f1(hy2)}`);
        M.handF.setAttribute("cx", f1(hx)); M.handF.setAttribute("cy", f1(hy));
        M.handB.setAttribute("cx", f1(hx2)); M.handB.setAttribute("cy", f1(hy2));
        const pt = st.pointer || 0;
        M.finger.setAttribute("d", pt > 0.05 ? `M${f1(hx)} ${f1(hy)} l${f1(18 * pt)} ${f1(-8 * pt)}` : "");
        setT(M.head, `rotate(${f1((st.headR || 0) - bow * 6)} 4 -130)`);
        M.tail.setAttribute("transform", `rotate(${f1(Math.sin((st.t || 0) * 1.6 + st.x) * 5)} -26 -46)`);
        // face
        const red = st.red || 0, ang = st.angry || 0;
        M.eyes.forEach((e) => { e.setAttribute("fill", red > 0.5 ? RED2 : INK); e.setAttribute("r", red > 0.5 ? 4.6 : 3.8); });
        setO(M.glow, red * (0.7 + 0.3 * Math.sin((st.t || 0) * 9)));
        M.brow.setAttribute("d", ang > 0.05 ? `M8 ${f1(-170 + 4 * ang)} L22 ${f1(-166 + 2 * ang)} M26 ${f1(-166 + 2 * ang)} L39 ${f1(-172 + 4 * ang)}` : "");
        M.brow.setAttribute("stroke", red > 0.5 ? RED2 : INK);
        const mood = st.mood || "smile";
        let md = "";
        if (mood === "smile") md = "M18 -139 Q27 -131 36 -139";
        else if (mood === "smug") md = "M18 -137 Q28 -136 37 -142";
        else if (mood === "frown") md = "M18 -134 Q27 -142 36 -134";
        else if (mood === "open") md = "M18 -141 Q27 -144 36 -141 Q34 -126 27 -126 Q20 -126 18 -141 Z";
        else if (mood === "calm") md = "M20 -138 Q27 -134 34 -138";
        else if (mood === "chew") md = `M20 -138 Q27 ${f1(-134 + 3 * Math.sin((st.t || 0) * 12))} 34 -138`;
        M.mouth.setAttribute("d", md);
        M.mouth.setAttribute("fill", mood === "open" ? (red > 0.5 ? "#5a0f14" : "#2a1010") : "none");
        M.mouth.setAttribute("stroke", mood === "open" && red > 0.5 ? RED2 : INK);
        M.lid.setAttribute("d", mood === "smug" ? "M10 -163 L22 -162 M26 -162 L37 -163" : mood === "calm" ? "M11 -161 Q16 -165 21 -161 M26 -161 Q31 -165 36 -161" : "");
        setO(M.eyes[0], mood === "calm" ? 0 : 1); setO(M.eyes[1], mood === "calm" ? 0 : 1);
      }

      // ======================= art: big tree where the monkeys live (origin at foot) =======================
      function bigTree(parent, x) {
        const g = el("g", { transform: `translate(${x} 1300)` }, parent);
        el("path", S({ d: "M-60 0 Q-40 -120 -46 -300 Q-50 -380 -120 -450 L-96 -466 Q-40 -420 -20 -380 Q-6 -470 40 -520 L64 -502 Q26 -450 22 -380 Q60 -420 130 -440 L136 -414 Q64 -392 34 -330 Q30 -150 60 0 Z" }), g);
        el("path", { d: "M-20 -40 Q-14 -160 -24 -280 M14 -60 Q8 -180 14 -300", stroke: INK, "stroke-width": 1.6, fill: "none", opacity: 0.35 }, g);
        // canopy: scalloped blobs
        const C = [[-170, -560, 120], [-40, -640, 150], [120, -580, 130], [10, -500, 120], [-120, -470, 90], [170, -470, 90]];
        C.forEach(([cx, cy, r]) => el("circle", { cx, cy, r, fill: DARK, stroke: INK, "stroke-width": SW }, g));
        C.forEach(([cx, cy, r]) => el("circle", { cx, cy, r: r - 4, fill: DARK }, g));
        el("path", { d: "M-230 -540 q20 -14 40 0 M-90 -680 q20 -14 40 0 M60 -640 q20 -14 40 0 M150 -520 q20 -14 40 0 M-40 -560 q20 -14 40 0", stroke: INK, "stroke-width": 2, fill: "none", opacity: 0.45 }, g);
        // the two branches stay on top so monkeys can sit on them
        el("path", S({ d: "M-46 -300 Q-130 -330 -200 -330 L-200 -312 Q-120 -310 -40 -282 Z" }), g);
        el("path", S({ d: "M30 -330 Q110 -360 200 -356 L200 -338 Q120 -336 34 -306 Z" }), g);
        return g;
      }

      // ======================= art: people (stage 2) =======================
      function person(parent, gold) {
        const g = el("g", {}, parent);
        const inner = el("g", {}, g);
        const legs = tube(inner, 28); legs.set("M-14 -120 L-18 -4 M14 -120 L18 -4");
        el("path", S({ d: "M-30 -6 L-6 -6 L-6 4 L-34 4 Z M8 -6 L36 -6 L40 4 L8 4 Z" }), inner);
        const backArm = tube(inner, 24);
        el("path", S({ d: "M-40 -252 Q0 -264 40 -252 L46 -112 L-46 -112 Z" }), inner);
        el("path", { d: "M-16 -258 L0 -230 L16 -258", stroke: INK, "stroke-width": 2.5, fill: "none" }, inner);
        const head = el("g", {}, inner);
        el("circle", { cx: 0, cy: -296, r: 36, fill: gold ? GOLD : DARK, stroke: INK, "stroke-width": SW }, head);
        const eye = el("circle", { cx: 14, cy: -302, r: 4.5, fill: gold ? DARK : INK }, head);
        const brow = el("path", { d: "", stroke: gold ? DARK : RED2, "stroke-width": 4, fill: "none", "stroke-linecap": "round" }, head);
        const mouth = el("path", { d: "", stroke: gold ? DARK : INK, "stroke-width": 3.4, fill: "none", "stroke-linecap": "round" }, head);
        const arm = tube(inner, 24);
        const hand = el("circle", { cx: 0, cy: 0, r: 12, fill: DARK, stroke: INK, "stroke-width": 3 }, inner);
        return { g, inner, head, eye, brow, mouth, arm, backArm, hand, gold };
      }
      function posePerson(p, st) {
        setT(p.g, TS(st.x, st.y || 1300, st.s || 1, 0, st.dir || 1));
        const [ex, ey, hx, hy] = ik(30, -236, st.hx === undefined ? 34 : st.hx, st.hy === undefined ? -112 : st.hy, 100, 100, 1);
        p.arm.set(`M30 -236 L${f1(ex)} ${f1(ey)} L${f1(hx)} ${f1(hy)}`);
        p.hand.setAttribute("cx", f1(hx)); p.hand.setAttribute("cy", f1(hy));
        const bx = st.bx === undefined ? -34 : st.bx, by = st.by === undefined ? -116 : st.by;
        const [ex2, ey2, hx2, hy2] = ik(-28, -236, bx, by, 100, 100, -1);
        p.backArm.set(`M-28 -236 L${f1(ex2)} ${f1(ey2)} L${f1(hx2)} ${f1(hy2)}`);
        const m = st.mood || "flat";
        p.mouth.setAttribute("d", m === "smile" ? "M6 -282 Q18 -270 30 -284" : m === "frown" ? "M8 -274 Q18 -284 30 -274" : m === "open" ? "M10 -284 Q20 -270 30 -284" : "M10 -280 L28 -280");
        const a = st.angry || 0;
        p.brow.setAttribute("d", a > 0.05 ? `M4 ${f1(-318 + 2 * a)} L26 ${f1(-312 + 8 * a)}` : "");
        p.mouth.setAttribute("stroke", a > 0.5 ? RED2 : p.gold ? DARK : INK);
        setT(p.head, `rotate(${f1(st.headR || 0)} 0 -260)`);
      }
      function giftBox(parent, s = 1) {
        const g = el("g", { transform: `scale(${s})` }, parent);
        el("rect", { x: -40, y: -60, width: 80, height: 60, rx: 4, fill: DARK, stroke: INK, "stroke-width": SW }, g);
        el("rect", { x: -46, y: -76, width: 92, height: 18, rx: 4, fill: DARK, stroke: INK, "stroke-width": SW }, g);
        el("path", { d: "M0 -76 L0 0", stroke: GOLD, "stroke-width": 8 }, g);
        el("path", { d: "M0 -76 Q-30 -110 -26 -84 Q-22 -72 0 -76 Q22 -72 26 -84 Q30 -110 0 -76", fill: "none", stroke: GOLD, "stroke-width": 5, "stroke-linejoin": "round" }, g);
        return g;
      }
      function envelope(parent, s = 1, col = INK) {
        const g = el("g", { transform: `scale(${s})` }, parent);
        el("rect", { x: -48, y: -32, width: 96, height: 64, rx: 5, fill: DARK, stroke: col, "stroke-width": SW }, g);
        el("path", { d: "M-46 -28 L0 6 L46 -28", stroke: col, "stroke-width": 3, fill: "none", "stroke-linejoin": "round" }, g);
        return g;
      }
      function house(parent, x, w = 300, col = INK) {
        const g = el("g", {}, parent);
        el("path", { d: `M${x - w / 2} 1300 L${x - w / 2} ${1300 - 230} L${x + w / 2} ${1300 - 230} L${x + w / 2} 1300`, fill: "#0d0d0d", stroke: col, "stroke-width": SW, "stroke-linejoin": "round" }, g);
        el("path", { d: `M${x - w / 2 - 30} ${1300 - 224} L${x} ${1300 - 380} L${x + w / 2 + 30} ${1300 - 224} Z`, fill: DARK, stroke: col, "stroke-width": SW, "stroke-linejoin": "round" }, g);
        el("rect", { x: x - 50, y: 1300 - 170, width: 100, height: 80, fill: "#141414", stroke: col, "stroke-width": 3 }, g);
        el("path", { d: `M${x} ${1300 - 170} L${x} ${1300 - 90} M${x - 50} ${1300 - 130} L${x + 50} ${1300 - 130}`, stroke: col, "stroke-width": 2 }, g);
        return g;
      }
