// σωλήνες (γκρι): μπαίνεις μέσα και μπουσουλάς, τρύπα κάθε 2 m.
const PY = 10,
  PYf = PY - 0.62,
  TREE_TOP = PYf,
  WTOP = PYf,
  PR = 0.85;
const sq = (h1, h2, d) => {
    const sh = new THREE.Shape();
    sh.moveTo(-h1, -h1);
    sh.lineTo(h1, -h1);
    sh.lineTo(h1, h1);
    sh.lineTo(-h1, h1);
    sh.closePath();
    const ho = new THREE.Path();
    ho.moveTo(-h2, -h2);
    ho.lineTo(-h2, h2);
    ho.lineTo(h2, h2);
    ho.lineTo(h2, -h2);
    ho.closePath();
    sh.holes.push(ho);
    const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    return g;
  },
  fr = (a, b) => {
    const sh = new THREE.Shape();
    sh.moveTo(-a, -a);
    sh.lineTo(a, -a);
    sh.lineTo(a, a);
    sh.lineTo(-a, a);
    sh.closePath();
    const ho = new THREE.Path();
    ho.moveTo(-b, -b);
    ho.lineTo(-b, b);
    ho.lineTo(b, b);
    ho.lineTo(b, -b);
    ho.closePath();
    sh.holes.push(ho);
    return new THREE.ShapeGeometry(sh);
  };
// Χαμηλό metalness: χωρίς αντανακλάσεις περιβάλλοντος, ένα «πολύ μεταλλικό» υλικό βγαίνει σχεδόν μαύρο.
const PM = new THREE.MeshStandardMaterial({
    color: 0x8d9096,
    metalness: 0.3,
    roughness: 0.45,
    side: THREE.DoubleSide,
  }),
  PM2 = new THREE.MeshStandardMaterial({ color: 0x6f7378, metalness: 0.3, roughness: 0.5 });
useTex(PM, "pipe", 5, 1);
useTex(PM2, "pipe", 5, 1);
const pipeX = (x0, x1, z, y, r, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), 2 * r, 2 * r), m || PM2);
  q.position.set((x0 + x1) / 2, y, z);
  scene.add(q);
};
const pipeZ = (z0, z1, x, y, r, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(2 * r, 2 * r, Math.abs(z1 - z0)), m || PM2);
  q.position.set(x, y, (z0 + z1) / 2);
  scene.add(q);
};
const pipeY = (y0, y1, x, z, r, m) => {
  const q = new THREE.Mesh(new THREE.BoxGeometry(2 * r, Math.abs(y1 - y0), 2 * r), m || PM2);
  q.position.set(x, (y0 + y1) / 2, z);
  scene.add(q);
};
const cam2 = new THREE.PerspectiveCamera(60, 1, 0.1, 90);
cam2.up.set(0, 0, -1);
[
  [-14.2, -1.25],
  [1.25, 14.2],
].forEach(([x0, x1]) => {
  {
    const L = x1 - x0,
      cx = (x0 + x1) / 2,
      o = PR + 0.04,
      w = 2 * PR + 0.16;
    [
      [L, 0.08, w, 0, o, 0],
      [L, 0.08, w, 0, -o, 0],
      [L, w, 0.08, 0, 0, o],
      [L, w, 0.08, 0, 0, -o],
    ].forEach((a) => {
      const q = new THREE.Mesh(new THREE.BoxGeometry(a[0], a[1], a[2]), PM2);
      q.position.set(cx + a[3], PY + a[4], TZ + a[5]);
      scene.add(q);
    });
  }
  box(x1 - x0, 0.06, 1.1, 0x6f7378, (x0 + x1) / 2, PYf - 0.03, TZ);
});
const chamber = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), PM);
chamber.position.set(TX, PY, TZ);
scene.add(chamber);
[-12, -8, -4, 4, 8, 12].forEach((x) => {
  const r = new THREE.Mesh(sq(PR + 0.14, PR + 0.075, 0.12), PM2);
  r.rotation.y = Math.PI / 2;
  r.position.set(x, PY, TZ);
  scene.add(r);
  pipeY(PY + PR, H, x, TZ, 0.05);
  const b = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffc070 }),
  );
  b.position.set(x + 2, PY + PR - 0.1, TZ);
  scene.add(b);
});
for (let hx = -14; hx <= 14; hx += 4) {
  if (Math.abs(hx) < 1.2) continue;
  const d1 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshBasicMaterial({ color: 0 }),
  );
  d1.rotation.x = -Math.PI / 2;
  d1.position.set(hx, PYf + 0.035, TZ);
  scene.add(d1);
  const r1 = new THREE.Mesh(fr(0.23, 0.17), new THREE.MeshBasicMaterial({ color: 0x4a4d52 }));
  r1.rotation.x = -Math.PI / 2;
  r1.position.set(hx, PYf + 0.036, TZ);
  scene.add(r1);
  const d2 = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshBasicMaterial({ color: 0 }),
  );
  d2.rotation.x = Math.PI / 2;
  d2.position.set(hx, PY - PR - 0.01, TZ);
  scene.add(d2);
  const r2 = new THREE.Mesh(
    fr(0.24, 0.17),
    new THREE.MeshBasicMaterial({ color: 0x4a4d52, side: THREE.DoubleSide }),
  );
  r2.rotation.x = Math.PI / 2;
  r2.position.set(hx, PY - PR - 0.012, TZ);
  scene.add(r2);
}
pipeY(5.4, PY, -14.85, TZ, 0.12);
pipeY(5.4, PY, 14.85, TZ, 0.12);
pipeZ(-33, 6, -9, PY + 1.4, 0.13);
pipeZ(-33, 6, 9, PY + 1.4, 0.13);
pipeX(-14.7, 14.7, -5, PY + 1.4, 0.11);
pipeX(-14.7, 14.7, -30, PY + 1.4, 0.11);
const pmk = [-14.3, 14.3].map((x) => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff3030 }),
  );
  m.position.set(x, PY + 1.05, TZ);
  scene.add(m);
  return m;
});
// φακός στην κάμερα// φακός στην κάμερα
// δεύτερος κύριος σωλήνας: κάθετος στους άλλους, από τον νότιο τοίχο (πάνω από τον 2ο όροφο) μέχρι το δέντρο
{
  const z0 = TZ + 1.25,
    z1 = 14.2,
    len = z1 - z0,
    cz = (z0 + z1) / 2;
  {
    const o = PR + 0.04,
      w = 2 * PR + 0.16;
    [
      [w, 0.08, len, 0, o, 0],
      [w, 0.08, len, 0, -o, 0],
      [0.08, w, len, o, 0, 0],
      [0.08, w, len, -o, 0, 0],
    ].forEach((a) => {
      const q = new THREE.Mesh(new THREE.BoxGeometry(a[0], a[1], a[2]), PM2);
      q.position.set(TX + a[3], PY + a[4], cz + a[5]);
      scene.add(q);
    });
  }
  box(1.1, 0.06, len, 0x6f7378, TX, PYf - 0.03, cz);
  for (let z = 12; z >= -16; z -= 4) {
    const r = new THREE.Mesh(sq(PR + 0.14, PR + 0.075, 0.12), PM2);
    r.position.set(TX, PY, z);
    scene.add(r);
    pipeY(PY + PR, H, TX, z, 0.05);
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xffc070 }),
    );
    b.position.set(TX, PY + PR - 0.1, z - 2);
    scene.add(b);
  }
  for (let hz = 14; hz >= -18; hz -= 4) {
    const d1 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicMaterial({ color: 0 }),
    );
    d1.rotation.x = -Math.PI / 2;
    d1.position.set(TX, PYf + 0.035, hz);
    scene.add(d1);
    const r1 = new THREE.Mesh(fr(0.23, 0.17), new THREE.MeshBasicMaterial({ color: 0x4a4d52 }));
    r1.rotation.x = -Math.PI / 2;
    r1.position.set(TX, PYf + 0.036, hz);
    scene.add(r1);
    const d2 = new THREE.Mesh(
      new THREE.PlaneGeometry(0.34, 0.34),
      new THREE.MeshBasicMaterial({ color: 0 }),
    );
    d2.rotation.x = Math.PI / 2;
    d2.position.set(TX, PY - PR - 0.01, hz);
    scene.add(d2);
    const r2 = new THREE.Mesh(
      fr(0.24, 0.17),
      new THREE.MeshBasicMaterial({ color: 0x4a4d52, side: THREE.DoubleSide }),
    );
    r2.rotation.x = Math.PI / 2;
    r2.position.set(TX, PY - PR - 0.012, hz);
    scene.add(r2);
  }
  pipeY(IY + 0.2, PY, TX, 14.85, 0.12);
  const mk = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xff3030 }),
  );
  mk.position.set(TX, PY + 1.05, 14.3);
  scene.add(mk);
  pmk.push(mk);
}
// πυκνή ατμόσφαιρα: σκόνη στον αέρα και ομίχλη στο πάτωμα
const DN = 900,
  dp = new Float32Array(DN * 3);
for (let i = 0; i < DN; i++) {
  dp[i * 3] = (Math.random() - 0.5) * 34;
  dp[i * 3 + 1] = Math.random() * 12;
  dp[i * 3 + 2] = (Math.random() - 0.5) * 34;
}
const dstG = new THREE.BufferGeometry();
dstG.setAttribute("position", new THREE.BufferAttribute(dp, 3));
const dust = new THREE.Points(
  dstG,
  new THREE.PointsMaterial({
    color: 0xaa9a90,
    size: 0.07,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  }),
);
scene.add(dust);
function cloudTex() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d");
  for (let i = 0; i < 60; i++) {
    const px = Math.random() * 128,
      py = Math.random() * 128,
      r = 15 + Math.random() * 30,
      g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, "rgba(255,255,255,.35)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  }
  const tx = new THREE.CanvasTexture(c);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
  tx.repeat.set(6, 10);
  return tx;
}
const mistT = cloudTex();
[0.35, 0.8].forEach((y) => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 50),
    new THREE.MeshBasicMaterial({
      map: mistT,
      color: 0x9a8a9a,
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, y, -10);
  scene.add(m);
});
const torch = new THREE.SpotLight(0xfff0d0, 2.6, 36, 0.6, 0.55);
torch.position.set(0.35, -0.25, 0);
torch.target.position.set(0, 0, -10);
cam.add(torch);
cam.add(torch.target);
scene.add(cam);
