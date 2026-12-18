{
  [
    [-12, -42],
    [10, -48],
    [-8, -62],
    [12, -64],
  ].forEach((p) => {
    const l = new THREE.PointLight(0xffe6b8, 1.5, 26, 1.4);
    l.position.set(p[0], 5.4, p[1]);
    scene.add(l);
  });
  const pl = new THREE.PointLight(0xfff2d8, 2.2, 16, 1.3);
  pl.position.set(-15.5, 3.4, -52);
  scene.add(pl);
}

{
  const k = tree.userData.keep;
  tree.children.slice().forEach((c) => {
    if (!c.isLight && k && !k.has(c)) tree.remove(c);
  });
}

const GN = { sees: false, lost: 0, target: null, cd: 0 };
function gDlg(n, t) {
  let d = document.getElementById("gdlg");
  if (!d) {
    d = document.createElement("div");
    d.id = "gdlg";
    d.style.cssText =
      "position:fixed;left:50%;bottom:calc(150px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:60;width:min(560px,84vw);padding:10px 16px 12px;background:rgba(10,4,6,.86);border:1px solid #d9b25a;border-radius:8px;color:#f3e6c4;font:1rem Georgia,serif;pointer-events:none;display:none;box-shadow:0 0 18px #000";
    document.body.appendChild(d);
  }
  d.innerHTML =
    '<b style="color:#d9b25a;letter-spacing:.1em;font-size:.8rem">' + n + "</b><br>" + t;
  d.style.display = "block";
  clearTimeout(gDlg.t);
  gDlg.t = setTimeout(() => {
    d.style.display = "none";
  }, 4200);
}
function callEvz() {
  if (GN.cd > 0) return;
  GN.cd = 1;
  setTimeout(() => {
    GN.cd = 0;
  }, 25000);
  gDlg("GENERAL", "Evzones! An intruder in the house! To me, all of you!");
  try {
    speak("GENERAL", "Evzones! An intruder in the house! To me!");
  } catch (e) {}
  if (AW.filter((f) => f.gd).length < 10)
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * 6.283,
        rad = 6 + Math.random() * 7,
        f = HALL.mk(
          i % 3,
          clamp(santa.position.x + Math.cos(a) * rad, -13, 13),
          clamp(santa.position.z + Math.sin(a) * rad, ZN + 2, 7),
        );
      f.gd = true;
      AW.push(f);
    }
  awT = Math.max(awT, 40);
  noise(0.8, 0.5);
  snd(60, 1, "sawtooth", 0.4, -30);
}
function evzStep(f, i, dt) {
  const T = GN.target;
  if (T && st === "chase") {
    const R = 1 + (i % 4) * 0.6,
      tx = T[0] + Math.cos(i * 2.4) * R,
      tz = T[1] + Math.sin(i * 2.4) * R,
      dx = tx - f.g.position.x,
      dz = tz - f.g.position.z,
      dd = Math.hypot(dx, dz);
    if (dd > 0.6) {
      f.g.rotation.y = Math.atan2(dx, dz);
      f.j.rotation.x = Math.abs(Math.sin(performance.now() / 300 + i)) * 0.9;
      const sp = 2.7 * dt;
      f.g.position.x += (dx / dd) * sp;
      f.g.position.z += (dz / dd) * sp;
    }
  }
  if (
    Math.hypot(PL.x - f.g.position.x, PL.z - f.g.position.z) < 1.4 &&
    lvl === "down" &&
    !climb &&
    !cPipe &&
    PL.y < 2.5
  )
    finish(false);
}
