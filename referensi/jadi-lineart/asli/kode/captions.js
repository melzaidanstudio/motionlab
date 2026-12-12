      // ======================= captions =======================
      const W = window.CAP_W, PHR = window.CAP_PHR;
      const SPENT = { color: "rgba(255,255,255,0.45)", fontWeight: 400 };
      const capEl = $("cap");
      PHR.forEach((p, pi) => {
        const end = pi + 1 < PHR.length ? W[PHR[pi + 1].a][1] - 3 * F : END;
        for (let k = p.a; k <= p.b; k++) {
          const line = document.createElement("div");
          line.className = "cl";
          let active = null;
          for (let i = p.a; i <= k; i++) {
            const s = document.createElement("span");
            s.className = "w" + (i === k || i === p.em ? " on" : "");
            s.textContent = W[i][0];
            if (p.em === i) {
              const box = document.createElement("span");
              box.className = "box";
              box.innerHTML = '<span class="fill"></span><span class="e et"></span><span class="e er"></span><span class="e eb"></span><span class="e el"></span><span class="h h1"></span><span class="h h2"></span>';
              s.appendChild(box);
              const t0 = W[i][1] + 3 * F;
              const q = (c) => box.querySelector(c);
              root.fromTo([q(".h1"), q(".h2")], { scale: 0 }, { scale: 1, duration: 4 * F, ease: "back.out(2.4)" }, t0);
              root.fromTo([q(".et"), q(".eb")], { scaleX: 0 }, { scaleX: 1, duration: 3 * F, ease: "none" }, t0 + 2 * F);
              root.fromTo([q(".er"), q(".el")], { scaleY: 0 }, { scaleY: 1, duration: 3 * F, ease: "none" }, t0 + 5 * F);
              root.fromTo(q(".fill"), { opacity: 0 }, { opacity: 1, duration: 6 * F, ease: "none" }, t0 + 2 * F);
            }
            line.appendChild(s);
            if (i < k) line.appendChild(document.createTextNode(" "));
            if (i === k) active = s;
          }
          capEl.appendChild(line);
          const t = W[k][1];
          const tNext = k < p.b ? W[k + 1][1] : end;
          root.set(line, { opacity: 1 }, t);
          root.set(line, { opacity: 0 }, tNext);
          root.fromTo(active, { filter: "blur(8px)", opacity: 0.6 }, { filter: "blur(0px)", opacity: 1, duration: 3 * F, ease: "none" }, t);
          if (k < p.b && k !== p.em) root.set(active, SPENT, tNext - F);
        }
      });
      window.__timelines["main"] = root;
    </script>
  </body>
</html>
