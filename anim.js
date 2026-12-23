/* Animace postav a boje v temném S.T.A.L.K.E.R. komiksovém stylu (window.ANIM).
   - Hlavní postava: skutečné ručně tuší kreslené sprity našeho kapucového S.T.A.L.K.E.R. hrdiny
     (12 snímků chůze art/man_{front,back,side}{0..3}.webp + 6 bojových póz art/man_act_*.webp).
   - Chůze: plynulý 4-fázový krokový cyklus bez hopskání, jemný stín a prach pod botami.
   - Boj: skutečná bojová póza podle zbraně (pistole, brokovnice, puška, nůž, ostnatá pálka, zápalná láhev),
     záblesk hlavně, stopa střely/broků, zpětný ráz, švih, parabolický hod láhve, laser dronu/strážce a kroky nepřátel. */
(function (root) {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const ART = "art/";
  const ms = (n) => Math.max(30, Math.round(n / (root.FIGHT_SPEED === 2 ? 2 : 1)));
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  };

  // Přednačtení všech 18 spritů hlavní postavy, aby při prvním kroku ani výstřelu neblikly
  const WALK_SRC = {};
  ["front", "back", "side"].forEach((v) => {
    [0, 1, 2, 3].forEach((f) => {
      const url = `${ART}man_${v}${f}.webp`;
      WALK_SRC[v + f] = url;
      const im = new Image(); im.src = url;
    });
  });
  const ACT_SRC = {};
  ["pistol", "shotgun", "rifle", "knife", "bat", "firebomb"].forEach((w) => {
    const url = `${ART}man_act_${w}.webp`;
    ACT_SRC[w] = url;
    const im = new Image(); im.src = url;
  });

  // Rozměry a ukotvení chodidel v SVG jednotkách (dlaždice C = 40)
  // Walk sprite: 220x280, chodidla v (110, 268) -> 56 x 71.27, kotva (28, 68.2)
  const WALK_BOX = { x: -28, y: -68.2, w: 56, h: 71.27 };
  // Combat sprite: 320x280, chodidla v (130, 268) -> 81.45 x 71.27, kotva (33.1, 68.2)
  const ACT_BOX = { x: -33.1, y: -68.2, w: 81.45, h: 71.27 };

  // Plynulé sekvence kroků (u pohledu zepředu drží deník stabilně v obou rukou)
  const WALK_SEQ = {
    front: [1, 0, 3, 0],
    back:  [1, 2, 3, 2],
    side:  [1, 2, 3, 2]
  };

  function drawMolotovProj(g) {
    el("path", { d: "M-1.5,-5 L1.5,-5 L1.5,-1.5 L3.5,1 L3.5,6.5 L-3.5,6.5 L-3.5,1 L-1.5,-1.5 Z", fill: "#5a6646", stroke: "#121116", "stroke-width": 1.1 }, g);
    el("path", { d: "M0,-5 Q2.5,-8.5 0,-11 Q-2.5,-8.5 0,-5 Z", fill: "#f2c14e", stroke: "#c85a32", "stroke-width": 0.9 }, g);
  }

  function createPlayer(parent) {
    const rootG = el("g", { class: "stalker-rig" }, parent);
    const shadow = el("ellipse", { cx: 0, cy: 1.5, rx: 13.5, ry: 4.4, fill: "rgba(8,8,12,.58)" }, rootG);
    const flipG = el("g", { class: "stalker-flip" }, rootG);
    const bodyG = el("g", { class: "stalker-body" }, flipG);
    const img = el("image", {
      href: WALK_SRC.front0,
      x: WALK_BOX.x, y: WALK_BOX.y, width: WALK_BOX.w, height: WALK_BOX.h,
      preserveAspectRatio: "none"
    }, bodyG);

    let view = "front", left = false, walking = false, timer = 0, stepIdx = 0, acting = false;

    function applyBox(box) {
      img.setAttribute("x", box.x);
      img.setAttribute("y", box.y);
      img.setAttribute("width", box.w);
      img.setAttribute("height", box.h);
    }

    function renderWalkFrame(frameNum, bobY) {
      flipG.setAttribute("transform", left ? "scale(-1 1)" : "");
      applyBox(WALK_BOX);
      img.setAttribute("href", WALK_SRC[view + frameNum] || WALK_SRC.front0);
      bodyG.setAttribute("transform", bobY ? `translate(0 ${bobY})` : "");
      shadow.setAttribute("rx", bobY ? "14.5" : "13.5");
    }

    function setPose(v, l) {
      view = v || "front";
      left = !!l;
      if (!walking && !acting) renderWalkFrame(0, 0);
    }

    function setWalkPhase(v, l, distTiles) {
      view = v || view;
      left = !!l;
      if (acting) return;
      if (timer) { clearInterval(timer); timer = 0; }
      walking = true;
      const sq = WALK_SEQ[view] || WALK_SEQ.side;
      const idx = Math.floor(distTiles * 3.6) % sq.length;
      const bob = -Math.abs(Math.sin(distTiles * Math.PI * 1.8)) * 1.3;
      renderWalkFrame(sq[idx], Number(bob.toFixed(2)));
    }

    function startWalk(v, l) {
      view = v || view;
      left = !!l;
      if (acting) return;
      if (!walking) {
        walking = true;
        const seq = WALK_SEQ[view] || WALK_SEQ.side;
        renderWalkFrame(seq[stepIdx % seq.length], -1);
        timer = setInterval(() => {
          if (!walking || acting) return;
          stepIdx = (stepIdx + 1) % 4;
          const sq = WALK_SEQ[view] || WALK_SEQ.side;
          const bob = (stepIdx % 2 === 0) ? -1.1 : 0;
          renderWalkFrame(sq[stepIdx], bob);
        }, 105);
      }
    }

    function stopWalk() {
      walking = false;
      if (timer) { clearInterval(timer); timer = 0; }
      if (!acting) renderWalkFrame(0, 0);
    }

    function playAttack(wpnId, fromX, fromY, toX, toY, fxLayer) {
      stopWalk();
      acting = true;
      const dx = toX - fromX, dy = toY - fromY;
      left = dx < 0;
      const dir = left ? -1 : 1;
      flipG.setAttribute("transform", left ? "scale(-1 1)" : "");

      const actKey = ACT_SRC[wpnId] ? wpnId : (wpnId === "fists" ? "knife" : "pistol");
      applyBox(ACT_BOX);
      img.setAttribute("href", ACT_SRC[actKey]);
      bodyG.setAttribute("transform", "");

      const isMelee = wpnId === "knife" || wpnId === "bat" || wpnId === "fists";
      if (isMelee) {
        bodyG.setAttribute("transform", "translate(-2.5 0)");
        setTimeout(() => {
          bodyG.setAttribute("transform", "translate(6.5 0)");
          if (fxLayer) {
            const ang = Math.atan2(dy, dx);
            const mx = fromX + Math.cos(ang) * 24, my = fromY - 26 + Math.sin(ang) * 18;
            const perp = ang + Math.PI / 2;
            const x1 = mx - Math.cos(perp) * 15, y1 = my - Math.sin(perp) * 15;
            const x2 = mx + Math.cos(perp) * 15, y2 = my + Math.sin(perp) * 15;
            const cx = mx + Math.cos(ang) * 13, cy = my + Math.sin(ang) * 13;
            const sl = el("path", { d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, class: "fx-slash" }, fxLayer);
            setTimeout(() => sl.remove(), ms(240));
            spawnSparks(fxLayer, toX, toY - 20, 6, "#f2c14e");
          }
        }, ms(65));
      } else {
        const barrelX = wpnId === "rifle" ? 42 : wpnId === "shotgun" ? 36 : 24;
        const barrelY = wpnId === "pistol" ? 44 : 46;
        const bx = fromX + dir * barrelX;
        const by = fromY - barrelY;
        const ty = toY - 22;
        const rad = Math.atan2(ty - by, toX - bx);

        setTimeout(() => {
          const kick = wpnId === "shotgun" ? -5 : wpnId === "rifle" ? -4 : -2.5;
          bodyG.setAttribute("transform", `translate(${kick} -0.5)`);
          if (fxLayer) {
            spawnMuzzleFlash(fxLayer, bx, by, rad, wpnId === "shotgun" ? 1.4 : 1.05);
            if (wpnId === "shotgun") {
              [-0.13, -0.04, 0.05, 0.13].forEach((off) => {
                const dist = Math.hypot(toX - bx, ty - by);
                spawnTracer(fxLayer, bx, by, bx + Math.cos(rad + off) * dist, by + Math.sin(rad + off) * dist, 1.5);
              });
            } else {
              spawnTracer(fxLayer, bx, by, toX, ty, wpnId === "rifle" ? 2.4 : 1.9);
            }
            spawnSmoke(fxLayer, bx, by);
            spawnSparks(fxLayer, toX, ty, wpnId === "shotgun" ? 7 : 4, "#f2c14e");
          }
        }, ms(70));
      }

      setTimeout(() => {
        acting = false;
        view = "side";
        renderWalkFrame(0, 0);
      }, ms(380));
    }

    function playThrow(fromX, fromY, toX, toY, fxLayer, onImpact) {
      stopWalk();
      acting = true;
      left = toX < fromX;
      flipG.setAttribute("transform", left ? "scale(-1 1)" : "");
      applyBox(ACT_BOX);
      img.setAttribute("href", ACT_SRC.firebomb);
      bodyG.setAttribute("transform", "translate(-2 0)");

      setTimeout(() => {
        bodyG.setAttribute("transform", "translate(4 0)");
        if (!fxLayer) { if (onImpact) onImpact(); return; }
        const proj = el("g", {}, fxLayer);
        drawMolotovProj(proj);
        const t0 = performance.now(), dur = ms(320);
        const sx = fromX, sy = fromY - 38, ex = toX, ey = toY - 8;
        const step = (now) => {
          const u = Math.min(1, (now - t0) / dur);
          const x = sx + (ex - sx) * u;
          const arc = Math.sin(u * Math.PI) * 46;
          const y = sy + (ey - sy) * u - arc;
          proj.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(u * 540).toFixed(0)})`);
          if (u < 1) requestAnimationFrame(step);
          else {
            proj.remove();
            spawnExplosion(fxLayer, ex, ey);
            if (onImpact) onImpact();
          }
        };
        requestAnimationFrame(step);
      }, ms(90));

      setTimeout(() => {
        acting = false;
        view = "side";
        renderWalkFrame(0, 0);
      }, ms(360));
    }

    renderWalkFrame(0, 0);
    return { root: rootG, setPose, startWalk, setWalkPhase, stopWalk, playAttack, playThrow };
  }

  function spawnMuzzleFlash(fx, x, y, rad, sc) {
    const s = sc || 1;
    const g = el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rad * 180 / Math.PI).toFixed(1)}) scale(${s})` }, fx);
    el("polygon", { points: "0,0 7,-4 4,-1 14,0 4,1 7,4 0,0", class: "fx-flash" }, g);
    setTimeout(() => g.remove(), 200);
  }

  function spawnTracer(fx, x1, y1, x2, y2, w) {
    const l = el("line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), "stroke-width": w || 1.8, class: "fx-tracer" }, fx);
    setTimeout(() => l.remove(), 230);
  }

  function spawnLaser(fx, x1, y1, x2, y2) {
    const l1 = el("line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), "stroke-width": 4, opacity: ".45", class: "fx-laser" }, fx);
    const l2 = el("line", { x1: x1.toFixed(1), y1: y1.toFixed(1), x2: x2.toFixed(1), y2: y2.toFixed(1), "stroke-width": 1.6, class: "fx-laser" }, fx);
    spawnSparks(fx, x2, y2, 6, "#ff6854");
    setTimeout(() => { l1.remove(); l2.remove(); }, 350);
  }

  function spawnSmoke(fx, x, y) {
    const c = el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 4, class: "fx-smoke" }, fx);
    setTimeout(() => c.remove(), 560);
  }

  function spawnSparks(fx, x, y, n, col) {
    for (let i = 0; i < (n || 4); i++) {
      const a = Math.random() * Math.PI * 2, d = 5 + Math.random() * 10;
      const sp = el("circle", { cx: (x + Math.cos(a) * d).toFixed(1), cy: (y + Math.sin(a) * d).toFixed(1), r: (1.2 + Math.random() * 1.4).toFixed(1), fill: col || "#f2c14e", class: "fx-spark" }, fx);
      setTimeout(() => sp.remove(), 330);
    }
  }

  function spawnExplosion(fx, x, y) {
    const c1 = el("circle", { cx: x, cy: y, r: 8, class: "boom" }, fx);
    spawnSparks(fx, x, y, 10, "#f2c14e");
    spawnSmoke(fx, x - 6, y - 4);
    spawnSmoke(fx, x + 7, y - 6);
    setTimeout(() => c1.remove(), 800);
  }

  function spawnDust(fx, x, y) {
    if (!fx) return;
    const c = el("circle", { cx: x.toFixed(1), cy: (y - 2).toFixed(1), r: 2.6, class: "fx-smoke" }, fx);
    setTimeout(() => c.remove(), 460);
  }

  function stepFoe(imgEl, type, stepIdx) {
    if (!imgEl) return;
    const isQuad = type === "dog" || type === "boar" || type === "rat";
    const isFly = type === "drone";
    if (isFly) {
      imgEl.style.transform = "rotate(-6deg) translateY(-2px)";
      setTimeout(() => { imgEl.style.transform = ""; }, ms(160));
      return;
    }
    const dir = stepIdx % 2 ? 1 : -1;
    imgEl.style.transform = isQuad
      ? `translateY(-2px) scaleX(1.06) rotate(${dir * 4}deg)`
      : `translateY(-1.5px) rotate(${dir * 3.2}deg)`;
    setTimeout(() => { imgEl.style.transform = ""; }, ms(155));
  }

  function foeShoot(type, fromX, fromY, toX, toY, fxLayer) {
    if (!fxLayer) return;
    const sy = fromY - (type === "drone" ? 28 : 24);
    const ty = toY - 22;
    if (type === "drone" || type === "guard") {
      spawnLaser(fxLayer, fromX, sy, toX, ty);
    } else if (type === "boss") {
      const rad = Math.atan2(ty - sy, toX - fromX);
      [-0.1, 0, 0.1].forEach((off) => {
        const d = Math.hypot(toX - fromX, ty - sy);
        const l = el("line", { x1: fromX, y1: sy, x2: fromX + Math.cos(rad + off) * d, y2: sy + Math.sin(rad + off) * d, class: "fx-nail" }, fxLayer);
        setTimeout(() => l.remove(), ms(230));
      });
      spawnSparks(fxLayer, toX, ty, 5, "#cfd6dc");
    } else {
      const rad = Math.atan2(ty - sy, toX - fromX);
      spawnMuzzleFlash(fxLayer, fromX + Math.cos(rad) * 14, sy + Math.sin(rad) * 10, rad, 0.95);
      spawnTracer(fxLayer, fromX + Math.cos(rad) * 14, sy + Math.sin(rad) * 10, toX, ty, 1.8);
      spawnSmoke(fxLayer, fromX + Math.cos(rad) * 14, sy + Math.sin(rad) * 10);
      spawnSparks(fxLayer, toX, ty, 4, "#f2c14e");
    }
  }

  function foeMelee(imgEl, fromX, fromY, toX, toY, fxLayer, isHuman) {
    const dx = Math.max(-12, Math.min(12, (toX - fromX) * 0.3));
    const dy = Math.max(-10, Math.min(10, (toY - fromY) * 0.3));
    if (imgEl) {
      imgEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.08)`;
      setTimeout(() => { imgEl.style.transform = ""; }, ms(230));
    }
    if (fxLayer) {
      const ty = toY - 22;
      if (isHuman) {
        const sl = el("path", { d: `M${toX - 10},${ty - 10} Q${toX + 4},${ty} ${toX - 8},${ty + 12}`, class: "fx-slash" }, fxLayer);
        setTimeout(() => sl.remove(), ms(230));
      } else {
        [-5, 0, 5].forEach((off) => {
          const sl = el("line", { x1: toX - 9 + off, y1: ty - 9, x2: toX + 7 + off, y2: ty + 9, stroke: "#d9958b", "stroke-width": 2.2, class: "fx-tracer" }, fxLayer);
          setTimeout(() => sl.remove(), ms(240));
        });
      }
    }
  }

  root.ANIM = { createPlayer, stepFoe, foeShoot, foeMelee, spawnDust, spawnExplosion };
})(window);
