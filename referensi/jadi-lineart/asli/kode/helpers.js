      // ======================= helpers =======================
      const END = 93.8;
      const K = window.K;
      const $ = (id) => document.getElementById(id);
      const F = 1 / 60;
      const NS = "http://www.w3.org/2000/svg";
      const INK = "#f4f1ea", DARK = "#0b0b0b", GOLD = "#ffc53d", RED = "#e5484d", RED2 = "#ff6369", AMB = "#f5a524", GRN = "#30a46c", GRN2 = "#3dd68c", SLATE = "#a7b0c4";
      const SW = 3.5;
      function el(tag, attrs, parent) {
        const e = document.createElementNS(NS, tag);
        for (const k in attrs) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
      }
      function txt(parent, x, y, s, attrs) {
        const e = el("text", Object.assign({ x, y, "text-anchor": "middle" }, attrs), parent);
        e.textContent = s;
        return e;
      }
      const clamp01 = (v) => Math.max(0, Math.min(1, v));
      const io = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
      const eOut = (u) => 1 - Math.pow(1 - u, 3);
      const eIn = (u) => u * u;
      const lin = (u) => u;
      const backOut = (u) => { const c1 = 1.70158, c3 = c1 + 1; return u <= 0 ? 0 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
      const seg = (t, a, b, ease = io) => ease(clamp01((t - a) / (b - a)));
      const lerp = (a, b, u) => a + (b - a) * u;
      const win = (t, a, b, fi = 0.2, fo = 0.2) => Math.min(clamp01((t - a) / fi), clamp01((b - t) / fo));
      const pop = (t, a, d = 0.3) => backOut(clamp01((t - a) / d));
      const f1 = (v) => v.toFixed(1), f3 = (v) => v.toFixed(3);
      const setO = (n, v) => n.setAttribute("opacity", f3(clamp01(v)));
      const setT = (n, s) => n.setAttribute("transform", s);
      const sc = (v) => (Math.abs(v) < 0.0001 ? 0.0001 : v).toFixed(4);
      const TS = (x, y, s = 1, r = 0, dir = 1) => `translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${sc(s * dir)} ${sc(s)})`;
      function mulberry32(a) {
        return function () {
          a |= 0; a = (a + 0x6d2b79f5) | 0;
          let t = Math.imul(a ^ (a >>> 15), 1 | a);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      }
      const rnd = mulberry32(91);
      function keys(t, arr, ease = io) {
        if (t <= arr[0][0]) return arr[0][1];
        for (let i = 0; i < arr.length - 1; i++) {
          const [a, va] = arr[i], [b, vb] = arr[i + 1];
          if (t < b) return lerp(va, vb, ease(clamp01((t - a) / (b - a))));
        }
        return arr[arr.length - 1][1];
      }
      // keyed 2D path: [[t, x, y], ...]
      function keys2(t, arr, ease = io) { return [keys(t, arr.map((k) => [k[0], k[1]]), ease), keys(t, arr.map((k) => [k[0], k[2]]), ease)]; }
      function cubic(p0, p1, p2, p3, u) {
        const a = (1 - u) ** 3, b = 3 * (1 - u) ** 2 * u, c = 3 * (1 - u) * u * u, d = u ** 3;
        return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
      }
      function cubicPath(P, u1, n = 40) {
        let d = "";
        for (let i = 0; i <= n; i++) { const [x, y] = cubic(P[0], P[1], P[2], P[3], (u1 * i) / n); d += (i ? "L" : "M") + f1(x) + " " + f1(y) + " "; }
        return d;
      }
      function arrowHead(P, u1, size = 22) {
        const u = Math.max(0.02, u1);
        const [x, y] = cubic(P[0], P[1], P[2], P[3], u);
        const [x0, y0] = cubic(P[0], P[1], P[2], P[3], Math.max(0, u - 0.03));
        const a = Math.atan2(y - y0, x - x0);
        const p = (da) => f1(x - Math.cos(a + da) * size) + " " + f1(y - Math.sin(a + da) * size);
        return `M${p(0.5)} L${f1(x)} ${f1(y)} L${p(-0.5)}`;
      }
      const S = (extra = {}) => Object.assign({ fill: DARK, stroke: INK, "stroke-width": SW, "stroke-linejoin": "round", "stroke-linecap": "round" }, extra);
      // limb drawn as a tube: wide ink stroke + narrower dark stroke on the same path
      function tube(parent, w, col = INK, fill = DARK) {
        const g = el("g", {}, parent);
        const o = el("path", { d: "", stroke: col, "stroke-width": w, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
        const i = el("path", { d: "", stroke: fill, "stroke-width": w - 2 * SW, fill: "none", "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
        return { g, set(d) { o.setAttribute("d", d); i.setAttribute("d", d); } };
      }
      function redX(parent, r = 22, col = RED) {
        const g = el("g", { opacity: 0 }, parent);
        el("path", { d: `M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`, stroke: "#000", "stroke-width": 14, "stroke-linecap": "round" }, g);
        el("path", { d: `M${-r} ${-r} L${r} ${r} M${r} ${-r} L${-r} ${r}`, stroke: col, "stroke-width": 8, "stroke-linecap": "round" }, g);
        return g;
      }
      function starPath(r, k = 0.45, n = 8) {
        let d = "";
        for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? r * k : r; d += (i ? "L" : "M") + f1(Math.cos(a) * rr) + " " + f1(Math.sin(a) * rr) + " "; }
        return d + "Z";
      }
      function heartPath(s = 1) {
        return `M0 ${18 * s} C ${-30 * s} ${-2 * s}, ${-26 * s} ${-26 * s}, ${-12 * s} ${-26 * s} C ${-4 * s} ${-26 * s}, 0 ${-18 * s}, 0 ${-14 * s} C 0 ${-18 * s}, ${4 * s} ${-26 * s}, ${12 * s} ${-26 * s} C ${26 * s} ${-26 * s}, ${30 * s} ${-2 * s}, 0 ${18 * s} Z`;
      }
      function ik(sx, sy, tx, ty, L1, L2, bendSign = 1) {
        let dx = tx - sx, dy = ty - sy;
        let d = Math.hypot(dx, dy);
        const dm = Math.min(d, L1 + L2 - 1);
        const a = Math.atan2(dy, dx);
        const b = Math.acos(clamp01((L1 * L1 + dm * dm - L2 * L2) / (2 * L1 * dm)) * 1);
        const ex = sx + Math.cos(a + bendSign * b) * L1, ey = sy + Math.sin(a + bendSign * b) * L1;
        const hx = sx + Math.cos(a) * dm, hy = sy + Math.sin(a) * dm;
        return [ex, ey, hx, hy];
      }
