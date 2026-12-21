/* Animace postav a boje v temném S.T.A.L.K.E.R. komiksovém stylu (window.ANIM).
   - Hlavní postava: ručně tuší kreslená SVG loutka v kapucovém kabátě s kloubovými nohami, rukama a zbraní.
   - Chůze: plynulý 60fps krokový cyklus (žádné hopskání jako figurka!), střídání nohou, švih ruky, prach pod botami.
   - Boj: míření a výstřel podle zbraně (pistole, brokovnice, puška, nůž, pálka, zápalná láhev), záblesk hlavně,
     stopa střely, zpětný ráz, nábojnice, dým; u nepřátel kroky/běh, laser dronu/strážce, hřebíky Šrotaře, výpad. */
(function (root) {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    if (attrs) Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (parent) parent.appendChild(n);
    return n;
  };

  // Paleta hlavní postavy (sladěná s naším konceptem S.T.A.L.K.E.R. stalkera)
  const C = {
    ink: "#121116",
    coat: "#656e57",
    coatD: "#49513f",
    coatL: "#7b846b",
    scarf: "#a54a3b",
    scarfD: "#783126",
    pants: "#32373d",
    pantsD: "#23272c",
    boot: "#493526",
    bootD: "#2d1f16",
    pack: "#5a4e3c",
    diary: "#824d2f",
    skin: "#cdb491",
    hoodIn: "#18161c",
    patch: "#847359",
    gun: "#3a3f46",
    gunL: "#666e78",
    wood: "#6e472b",
    steel: "#8f98a0"
  };

  function drawWeaponShape(g, wpnId) {
    g.innerHTML = "";
    if (!wpnId || wpnId === "fists") return;
    if (wpnId === "pistol") {
      el("path", { d: "M0,-2 L11,-2 L11,1.5 L4,1.5 L2.5,6 L-0.5,6 L0.5,1.5 L0,1.5 Z", fill: C.gun, stroke: C.ink, "stroke-width": 1.2 }, g);
      el("line", { x1: 2, y1: -0.7, x2: 10, y2: -0.7, stroke: C.gunL, "stroke-width": 0.8 }, g);
    } else if (wpnId === "shotgun") {
      el("path", { d: "M-8,1 L-1,-1 L-1,2.5 L-7,4.5 Z", fill: C.wood, stroke: C.ink, "stroke-width": 1.2 }, g);
      el("rect", { x: -1, y: -2.4, width: 17, height: 3.4, rx: 0.6, fill: C.gun, stroke: C.ink, "stroke-width": 1.2 }, g);
      el("line", { x1: 0, y1: -1.1, x2: 15, y2: -1.1, stroke: C.gunL, "stroke-width": 0.9 }, g);
    } else if (wpnId === "rifle") {
      el("path", { d: "M-9,1.2 L-1,-1 L-1,2.4 L-8,4.2 Z", fill: C.wood, stroke: C.ink, "stroke-width": 1.2 }, g);
      el("rect", { x: -1, y: -1.8, width: 21, height: 2.6, rx: 0.5, fill: C.gun, stroke: C.ink, "stroke-width": 1.1 }, g);
      el("rect", { x: 2, y: -4.2, width: 8, height: 1.8, rx: 0.6, fill: C.gunL, stroke: C.ink, "stroke-width": 0.9 }, g);
    } else if (wpnId === "knife") {
      el("rect", { x: -2, y: -1.2, width: 5, height: 2.6, rx: 0.6, fill: C.wood, stroke: C.ink, "stroke-width": 1.1 }, g);
      el("path", { d: "M3,-1.6 L13,-0.4 L10,1.6 L3,1.4 Z", fill: C.steel, stroke: C.ink, "stroke-width": 1.1 }, g);
    } else if (wpnId === "bat") {
      el("path", { d: "M-1,-1.2 L16,-3.2 L17,1.2 L-1,1.4 Z", fill: C.wood, stroke: C.ink, "stroke-width": 1.2 }, g);
      el("path", { d: "M9,-2.5 L11,1 M12,-2.9 L14,1.1", stroke: C.ink, "stroke-width": 1 }, g);
    } else if (wpnId === "firebomb") {
      el("path", { d: "M1,-4 L4,-4 L4,-1 L6,1 L6,6 L-1,6 L-1,1 L1,-1 Z", fill: "#5a6646", stroke: C.ink, "stroke-width": 1.1 }, g);
      el("path", { d: "M2.5,-4 Q4,-7 2,-9 Q0,-7 2.5,-4 Z", fill: "#f2c14e", stroke: "#c85a32", "stroke-width": 0.8 }, g);
    }
  }

  // Vytvoří kloubovou SVG postavu (chodidla v 0, 0; výška ~48 jednotek)
  function createPlayer(parent) {
    const rootG = el("g", { class: "stalker-rig" }, parent);
    const shadow = el("ellipse", { cx: 0, cy: 1.5, rx: 12, ry: 4, fill: "rgba(8,8,12,.58)" }, rootG);
    const flipG = el("g", { class: "stalker-flip" }, rootG);
    const bodyG = el("g", { class: "stalker-body" }, flipG);

    // Zbraně / končetiny jsou oddělené pro plynulou chůzi a střelbu
    const legBack = el("g", { class: "leg-b", transform: "translate(-3 -15)" }, bodyG);
    el("path", { d: "M-2.6,0 L2.6,0 L3.2,11 L-2.4,11 Z", fill: C.pantsD, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, legBack);
    el("path", { d: "M-3,10 L4.5,10 L5.8,14.5 L-3.2,14.5 Z", fill: C.bootD, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, legBack);

    const armBack = el("g", { class: "arm-b", transform: "translate(-6 -30)" }, bodyG);
    el("path", { d: "M-2.6,0 L2.6,0 L2.2,12 L-2.6,12 Z", fill: C.coatD, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, armBack);
    el("circle", { cx: 0, cy: 13.5, r: 2.4, fill: C.skin, stroke: C.ink, "stroke-width": 1.3 }, armBack);

    const packG = el("g", { class: "pack" }, bodyG);
    el("rect", { x: -11, y: -32, width: 7.5, height: 14, rx: 2, fill: C.pack, stroke: C.ink, "stroke-width": 1.5 }, packG);
    el("line", { x1: -10.5, y1: -26, x2: -4, y2: -26, stroke: C.ink, "stroke-width": 1.1 }, packG);

    const legFront = el("g", { class: "leg-f", transform: "translate(3 -15)" }, bodyG);
    el("path", { d: "M-2.8,0 L2.8,0 L3.3,11 L-2.5,11 Z", fill: C.pants, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, legFront);
    el("path", { d: "M-3.2,10 L4.8,10 L6.2,14.5 L-3.4,14.5 Z", fill: C.boot, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, legFront);

    // Kabát (dlouhý S.T.A.L.K.E.R. anorak se záplatami a šrafováním)
    const coatG = el("g", { class: "coat" }, bodyG);
    const coatPath = el("path", {
      d: "M-9.5,-32 C-10.5,-24 -11,-17 -11.5,-10 L10.5,-10 C10,-17 9.5,-24 8.5,-32 Z",
      fill: C.coat, stroke: C.ink, "stroke-width": 1.7, "stroke-linejoin": "round"
    }, coatG);
    el("line", { x1: 0.5, y1: -30, x2: 0.5, y2: -10.5, stroke: C.ink, "stroke-width": 1.1, opacity: ".7" }, coatG);
    // Záplata na kabátě + šrafy
    el("rect", { x: 3.5, y: -18, width: 4.5, height: 4, fill: C.patch, stroke: C.ink, "stroke-width": 1 }, coatG);
    el("path", { d: "M-8,-22 L-5,-19 M-8.5,-18 L-4.5,-14.5 M-8,-14 L-5,-11.5", stroke: C.ink, "stroke-width": 0.9, opacity: ".55" }, coatG);

    // Terakotová šála
    const scarfG = el("g", { class: "scarf" }, bodyG);
    el("path", { d: "M-7.5,-33 Q0,-30 7.5,-33 Q8.5,-29 6.5,-27.5 Q0,-25.5 -6.5,-27.5 Q-8.5,-29 -7.5,-33 Z", fill: C.scarf, stroke: C.ink, "stroke-width": 1.5 }, scarfG);
    const scarfTail = el("path", { d: "M-3,-28 L2,-28 L3,-21 L-2,-22 Z", fill: C.scarfD, stroke: C.ink, "stroke-width": 1.3 }, scarfG);

    // Kapucová hlava se stínem přes oči
    const headG = el("g", { class: "head", transform: "translate(0 -38)" }, bodyG);
    el("path", {
      d: "M-8.5,5 C-9.5,-2 -8,-9 0,-10.5 C8,-9 9.5,-2 8.5,5 Q0,7.5 -8.5,5 Z",
      fill: C.coatL, stroke: C.ink, "stroke-width": 1.7, "stroke-linejoin": "round"
    }, headG);
    const faceG = el("g", { class: "face" }, headG);
    el("ellipse", { cx: 0, cy: -0.5, rx: 5.5, ry: 6, fill: C.hoodIn, stroke: C.ink, "stroke-width": 1.2 }, faceG);
    el("path", { d: "M-4.3,0.5 Q0,5.2 4.3,0.5 Q0,2.2 -4.3,0.5 Z", fill: C.skin, opacity: ".85" }, faceG);
    // Jemný šraf přes horní půlku obličeje (tajemný pohled)
    el("path", { d: "M-4,-2 L4,-2 M-3.5,-0.5 L3.5,-0.5", stroke: C.ink, "stroke-width": 1.1, opacity: ".8" }, faceG);
    // Kšilt kapuce
    el("path", { d: "M-6.8,-3.5 Q0,-6.5 6.8,-3.5 Q0,-1.2 -6.8,-3.5 Z", fill: C.coatD, stroke: C.ink, "stroke-width": 1.3 }, faceG);

    // Přední ruka s deníkem (nebo se zbraní při boji)
    const armFront = el("g", { class: "arm-f", transform: "translate(6 -30)" }, bodyG);
    el("path", { d: "M-2.6,0 L2.6,0 L2.8,12.5 L-2.4,12.5 Z", fill: C.coatL, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, armFront);
    // Bílý obvaz na zápěstí (odkaz na příběh!)
    el("rect", { x: -2.5, y: 9.8, width: 5, height: 2.6, fill: "#e6dac0", stroke: C.ink, "stroke-width": 0.9 }, armFront);
    el("circle", { cx: 0.2, cy: 13.8, r: 2.5, fill: C.skin, stroke: C.ink, "stroke-width": 1.3 }, armFront);
    const diaryG = el("g", { class: "diary", transform: "translate(-3.5 9.5) rotate(-8)" }, armFront);
    el("rect", { x: 0, y: 0, width: 6.5, height: 8, rx: 1, fill: C.diary, stroke: C.ink, "stroke-width": 1.3 }, diaryG);
    el("line", { x1: 2, y1: 0.5, x2: 2, y2: 7.5, stroke: C.scarf, "stroke-width": 1 }, diaryG);

    // Střelecká / bojová paže (zobrazuje se při výstřelu a útoku)
    const aimArm = el("g", { class: "aim-arm", transform: "translate(3 -28)", display: "none" }, bodyG);
    el("path", { d: "M-2,-2.2 L10,-2 L10,2.2 L-2,2.4 Z", fill: C.coatL, stroke: C.ink, "stroke-width": 1.5, "stroke-linejoin": "round" }, aimArm);
    el("circle", { cx: 10.5, cy: 0, r: 2.4, fill: C.skin, stroke: C.ink, "stroke-width": 1.2 }, aimArm);
    const weaponG = el("g", { class: "weapon", transform: "translate(11 0)" }, aimArm);

    let view = "front", left = false, walking = false, raf = 0, phase = 0, lastT = 0, aiming = false;

    function applyView() {
      flipG.setAttribute("transform", left ? "scale(-1 1)" : "");
      if (view === "back") {
        faceG.setAttribute("display", "none");
        packG.setAttribute("display", "");
        packG.setAttribute("transform", "translate(7 0) scale(1.15 1)");
        diaryG.setAttribute("display", "none");
        scarfTail.setAttribute("d", "M-2,-28 L3,-28 L4,-22 L-1,-21 Z");
        coatPath.setAttribute("d", "M-9.5,-32 C-10.5,-24 -11,-17 -11.5,-10 L11.5,-10 C11,-17 10.5,-24 9.5,-32 Z");
      } else if (view === "side") {
        faceG.setAttribute("display", "");
        faceG.setAttribute("transform", "translate(2.4 0) scale(.85 1)");
        packG.setAttribute("display", "");
        packG.setAttribute("transform", "translate(0 0)");
        diaryG.setAttribute("display", aiming ? "none" : "");
        scarfTail.setAttribute("d", "M-5,-29 L-1,-28 L-6,-22 L-9,-24 Z");
        coatPath.setAttribute("d", "M-7.5,-32 C-8.5,-24 -9.5,-17 -10,-10 L8.5,-10 C7.8,-17 7,-24 6.5,-32 Z");
      } else {
        faceG.setAttribute("display", "");
        faceG.setAttribute("transform", "");
        packG.setAttribute("display", "none");
        diaryG.setAttribute("display", aiming ? "none" : "");
        scarfTail.setAttribute("d", "M-3,-28 L2,-28 L3,-21 L-2,-22 Z");
        coatPath.setAttribute("d", "M-9.5,-32 C-10.5,-24 -11,-17 -11.5,-10 L10.5,-10 C10,-17 9.5,-24 8.5,-32 Z");
      }
    }

    function poseWalk(p) {
      const s = Math.sin(p);
      const c = Math.cos(p);
      const liftL = Math.max(0, s);
      const liftR = Math.max(0, -s);
      // Přirozené drobné klesání těla v kroku (NE hopskání figurky!)
      const bob = -Math.abs(s) * 1.3;
      bodyG.setAttribute("transform", `translate(0 ${bob.toFixed(2)})`);
      shadow.setAttribute("rx", (11.5 + Math.abs(s) * 1.4).toFixed(2));

      if (view === "side") {
        const aF = s * 28;
        const aB = -s * 28;
        legFront.setAttribute("transform", `translate(1 -15) rotate(${aF.toFixed(1)}) translate(0 ${(-liftL * 2.2).toFixed(1)})`);
        legBack.setAttribute("transform", `translate(-1 -15) rotate(${aB.toFixed(1)}) translate(0 ${(-liftR * 2.2).toFixed(1)})`);
        armFront.setAttribute("transform", `translate(2 -30) rotate(${(-s * 18).toFixed(1)})`);
        armBack.setAttribute("transform", `translate(-2 -30) rotate(${(s * 22).toFixed(1)})`);
        coatG.setAttribute("transform", `rotate(${(s * 2.5).toFixed(1)} 0 -30)`);
      } else {
        // Pohled zepředu / zezadu: zřetelné střídání kroků nohou (zdvih a posun)
        legFront.setAttribute("transform", `translate(3.5 ${( -15 - liftL * 3.4).toFixed(1)}) rotate(${(s * 6).toFixed(1)})`);
        legBack.setAttribute("transform", `translate(-3.5 ${( -15 - liftR * 3.4).toFixed(1)}) rotate(${(-s * 6).toFixed(1)})`);
        armFront.setAttribute("transform", `translate(7.5 -30) rotate(${(-s * 10).toFixed(1)})`);
        armBack.setAttribute("transform", `translate(-7.5 -30) rotate(${(s * 14).toFixed(1)})`);
        coatG.setAttribute("transform", `rotate(${(c * 1.5).toFixed(1)} 0 -30)`);
      }
      headG.setAttribute("transform", `translate(0 ${(-38 + bob * 0.35).toFixed(2)})`);
    }

    function poseIdle() {
      bodyG.setAttribute("transform", "");
      shadow.setAttribute("rx", "11.5");
      if (view === "side") {
        legFront.setAttribute("transform", "translate(1.5 -15)");
        legBack.setAttribute("transform", "translate(-2 -15)");
        armFront.setAttribute("transform", "translate(2 -30)");
        armBack.setAttribute("transform", "translate(-2.5 -30)");
      } else {
        legFront.setAttribute("transform", "translate(3.5 -15)");
        legBack.setAttribute("transform", "translate(-3.5 -15)");
        armFront.setAttribute("transform", "translate(7.5 -30)");
        armBack.setAttribute("transform", "translate(-7.5 -30)");
      }
      coatG.setAttribute("transform", "");
      headG.setAttribute("transform", "translate(0 -38)");
    }

    function tick(now) {
      if (!walking) return;
      if (!lastT) lastT = now;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      phase += dt * 13.5; // svižný realistický krok
      poseWalk(phase);
      raf = requestAnimationFrame(tick);
    }

    function setPose(v, l) {
      view = v || "front";
      left = !!l;
      applyView();
      if (!walking) poseIdle();
    }

    function startWalk(v, l) {
      view = v || view;
      left = !!l;
      applyView();
      if (!walking) {
        walking = true;
        lastT = 0;
        raf = requestAnimationFrame(tick);
      }
    }

    function stopWalk() {
      walking = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      poseIdle();
    }

    // Míření, výstřel nebo švih zbraní směrem na cíl (úhel v souřadnicích SVG)
    function playAttack(wpnId, fromX, fromY, toX, toY, fxLayer) {
      stopWalk();
      const dx = toX - fromX, dy = toY - fromY;
      left = dx < 0;
      view = "side";
      aiming = true;
      applyView();
      armFront.setAttribute("display", "none");
      aimArm.setAttribute("display", "");
      drawWeaponShape(weaponG, wpnId);

      // Lokální úhel paže (při left=true je skupina zrcadlená)
      const adx = left ? -dx : dx;
      const deg = Math.max(-55, Math.min(55, Math.atan2(dy, Math.max(8, adx)) * 180 / Math.PI));
      const isMelee = wpnId === "knife" || wpnId === "bat" || wpnId === "fists";

      if (isMelee) {
        // Rozmach a seknutí / úder
        aimArm.setAttribute("transform", `translate(3 -28) rotate(${(deg - 52).toFixed(1)})`);
        bodyG.setAttribute("transform", "translate(-2 0)");
        setTimeout(() => {
          aimArm.setAttribute("transform", `translate(3 -28) rotate(${(deg + 38).toFixed(1)})`);
          bodyG.setAttribute("transform", "translate(5 0)");
          if (fxLayer) {
            const ang = Math.atan2(dy, dx);
            const mx = fromX + Math.cos(ang) * 24, my = fromY - 22 + Math.sin(ang) * 20;
            const perp = ang + Math.PI / 2;
            const x1 = mx - Math.cos(perp) * 14, y1 = my - Math.sin(perp) * 14;
            const x2 = mx + Math.cos(perp) * 14, y2 = my + Math.sin(perp) * 14;
            const cx = mx + Math.cos(ang) * 12, cy = my + Math.sin(ang) * 12;
            const sl = el("path", { d: `M${x1.toFixed(1)},${y1.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`, class: "fx-slash" }, fxLayer);
            setTimeout(() => sl.remove(), 260);
            spawnSparks(fxLayer, toX, toY - 18, 5, "#f2c14e");
          }
        }, 75);
      } else {
        // Střelba: zamíření -> záblesk hlavně + stopa střely + zpětný ráz + dým
        aimArm.setAttribute("transform", `translate(3 -28) rotate(${deg.toFixed(1)})`);
        const rad = Math.atan2(dy, dx);
        const barrelLen = wpnId === "rifle" ? 30 : wpnId === "shotgun" ? 26 : 20;
        const bx = fromX + Math.cos(rad) * barrelLen;
        const by = fromY - 26 + Math.sin(rad) * (barrelLen * 0.7);
        const ty = toY - 18;

        setTimeout(() => {
          // Zpětný ráz
          const kick = wpnId === "shotgun" ? 16 : wpnId === "rifle" ? 12 : 8;
          aimArm.setAttribute("transform", `translate(1 -28) rotate(${(deg - kick).toFixed(1)})`);
          bodyG.setAttribute("transform", "translate(-2.5 0)");
          if (fxLayer) {
            spawnMuzzleFlash(fxLayer, bx, by, rad, wpnId === "shotgun" ? 1.35 : 1);
            if (wpnId === "shotgun") {
              [-0.12, -0.04, 0.05, 0.13].forEach((off) => {
                const dist = Math.hypot(toX - bx, ty - by);
                const tx2 = bx + Math.cos(rad + off) * dist;
                const ty2 = by + Math.sin(rad + off) * dist;
                spawnTracer(fxLayer, bx, by, tx2, ty2, 1.5);
              });
            } else {
              spawnTracer(fxLayer, bx, by, toX, ty, wpnId === "rifle" ? 2.4 : 1.8);
            }
            spawnSmoke(fxLayer, bx, by);
            spawnSparks(fxLayer, toX, ty, wpnId === "shotgun" ? 7 : 4, "#f2c14e");
          }
        }, 65);
      }

      setTimeout(() => {
        aiming = false;
        aimArm.setAttribute("display", "none");
        armFront.setAttribute("display", "");
        bodyG.setAttribute("transform", "");
        applyView();
        poseIdle();
      }, 420);
    }

    // Hod zápalnou láhví po parabolické dráze
    function playThrow(fromX, fromY, toX, toY, fxLayer, onImpact) {
      stopWalk();
      left = toX < fromX;
      view = "side";
      aiming = true;
      applyView();
      armFront.setAttribute("display", "none");
      aimArm.setAttribute("display", "");
      drawWeaponShape(weaponG, "firebomb");
      aimArm.setAttribute("transform", "translate(2 -28) rotate(-55)");

      setTimeout(() => {
        aimArm.setAttribute("transform", "translate(4 -28) rotate(18)");
        weaponG.innerHTML = "";
        if (!fxLayer) { if (onImpact) onImpact(); return; }
        const proj = el("g", {}, fxLayer);
        drawWeaponShape(proj, "firebomb");
        const t0 = performance.now(), dur = 360;
        const sx = fromX, sy = fromY - 26, ex = toX, ey = toY - 8;
        const step = (now) => {
          const u = Math.min(1, (now - t0) / dur);
          const x = sx + (ex - sx) * u;
          const arc = Math.sin(u * Math.PI) * 44;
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
      }, 90);

      setTimeout(() => {
        aiming = false;
        aimArm.setAttribute("display", "none");
        armFront.setAttribute("display", "");
        applyView();
        poseIdle();
      }, 360);
    }

    applyView();
    poseIdle();
    return { root: rootG, setPose, startWalk, stopWalk, playAttack, playThrow };
  }

  // ---------- Komiksové bojové efekty ----------
  function spawnMuzzleFlash(fx, x, y, rad, sc) {
    const s = sc || 1;
    const g = el("g", { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(rad * 180 / Math.PI).toFixed(1)}) scale(${s})` }, fx);
    el("polygon", {
      points: "0,0 7,-4 4,-1 13,0 4,1 7,4 0,0",
      class: "fx-flash"
    }, g);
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

  // Animace kroku nepřítele (konec klouzání soch!)
  function stepFoe(imgEl, type, stepIdx) {
    if (!imgEl) return;
    const isQuad = type === "dog" || type === "boar" || type === "rat";
    const isFly = type === "drone";
    if (isFly) {
      imgEl.style.transform = "rotate(-6deg) translateY(-2px)";
      setTimeout(() => { imgEl.style.transform = ""; }, 180);
      return;
    }
    const dir = stepIdx % 2 ? 1 : -1;
    if (isQuad) {
      imgEl.style.transform = `translateY(-2px) scaleX(1.06) rotate(${dir * 4}deg)`;
    } else {
      imgEl.style.transform = `translateY(-1.5px) rotate(${dir * 3.2}deg)`;
    }
    setTimeout(() => { imgEl.style.transform = ""; }, 175);
  }

  // Střelba nepřítele (laser, kulky, hřebíky)
  function foeShoot(type, fromX, fromY, toX, toY, fxLayer) {
    if (!fxLayer) return;
    const sy = fromY - (type === "drone" ? 28 : 24);
    const ty = toY - 18;
    if (type === "drone" || type === "guard") {
      spawnLaser(fxLayer, fromX, sy, toX, ty);
    } else if (type === "boss") {
      const rad = Math.atan2(ty - sy, toX - fromX);
      [-0.1, 0, 0.1].forEach((off) => {
        const d = Math.hypot(toX - fromX, ty - sy);
        const l = el("line", { x1: fromX, y1: sy, x2: fromX + Math.cos(rad + off) * d, y2: sy + Math.sin(rad + off) * d, class: "fx-nail" }, fxLayer);
        setTimeout(() => l.remove(), 250);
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

  // Kontaktní útok nepřítele (výpad + drápy / úder)
  function foeMelee(imgEl, fromX, fromY, toX, toY, fxLayer, isHuman) {
    const dx = Math.max(-12, Math.min(12, (toX - fromX) * 0.3));
    const dy = Math.max(-10, Math.min(10, (toY - fromY) * 0.3));
    if (imgEl) {
      imgEl.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(1.08)`;
      setTimeout(() => { imgEl.style.transform = ""; }, 260);
    }
    if (fxLayer) {
      const ty = toY - 18;
      if (isHuman) {
        const sl = el("path", { d: `M${toX - 10},${ty - 10} Q${toX + 4},${ty} ${toX - 8},${ty + 12}`, class: "fx-slash" }, fxLayer);
        setTimeout(() => sl.remove(), 250);
      } else {
        [-5, 0, 5].forEach((off) => {
          const sl = el("line", { x1: toX - 9 + off, y1: ty - 9, x2: toX + 7 + off, y2: ty + 9, stroke: "#d9958b", "stroke-width": 2.2, class: "fx-tracer" }, fxLayer);
          setTimeout(() => sl.remove(), 260);
        });
      }
    }
  }

  root.ANIM = { createPlayer, stepFoe, foeShoot, foeMelee, spawnDust, spawnExplosion };
})(window);
