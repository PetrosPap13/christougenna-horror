// Δοκιμαστική σελίδα: ένας άνθρωπος με σκελετό και πραγματικές κινήσεις, μέσα σε χώρο που θυμίζει
// την αίθουσα. Δεν είναι το παιχνίδι και δεν αγγίζει τον κώδικά του. Σκοπός: να κριθεί η κίνηση.
const rend = new THREE.WebGLRenderer({ antialias: true });
rend.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
rend.setSize(innerWidth, innerHeight);
rend.outputEncoding = THREE.sRGBEncoding;
rend.toneMapping = THREE.ACESFilmicToneMapping;
rend.toneMappingExposure = 0.95;
rend.shadowMap.enabled = true;
rend.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(rend.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0c0806);
scene.fog = new THREE.FogExp2(0x0c0806, 0.05);
const cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.1, 80);
const fit = () => {
  cam.aspect = innerWidth / innerHeight;
  cam.fov = innerWidth < innerHeight ? 92 : 70;
  cam.updateProjectionMatrix();
  rend.setSize(innerWidth, innerHeight);
};
addEventListener("resize", fit);
fit();

// Χώρος: πάτωμα και τοίχοι με τις υφές της αίθουσας, ζεστό φως από ψηλά.
const TL = new THREE.TextureLoader();
const pbr = (name, rx, ry, lift) => {
  const m = new THREE.MeshStandardMaterial({ color: 0x3a2a20, roughness: 1 });
  const t = (k, srgb) =>
    TL.load("../assets/textures/" + name + "_" + k + ".jpg", (x) => {
      x.wrapS = x.wrapT = THREE.RepeatWrapping;
      x.repeat.set(rx, ry);
      x.anisotropy = 8;
      if (srgb) x.encoding = THREE.sRGBEncoding;
      m.color.setScalar(lift || 1);
      m.needsUpdate = true;
    });
  m.map = t("diff", true);
  m.normalMap = t("nor");
  m.roughnessMap = t("rough");
  return m;
};
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), pbr("floor", 9, 9));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const wallM = pbr("wall", 13, 2, 1.7);
[
  [0, -20, 0],
  [0, 20, Math.PI],
  [-20, 0, Math.PI / 2],
  [20, 0, -Math.PI / 2],
].forEach((w) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 6), wallM);
  m.position.set(w[0], 3, w[1]);
  m.rotation.y = w[2];
  scene.add(m);
});
scene.add(new THREE.AmbientLight(0x8c7a68, 0.22));
const lamp = new THREE.PointLight(0xffc890, 1.1, 30);
lamp.position.set(0, 5.5, 0);
scene.add(lamp);
const fire = new THREE.PointLight(0xff7a30, 1.0, 18);
fire.position.set(-8, 1.2, -17);
scene.add(fire);

// Ο άνθρωπος.
const state = document.getElementById("state");
const man = new THREE.Group();
scene.add(man);
let mixer = null,
  cur = null;
const clips = {};
const torch = new THREE.SpotLight(0xfff0d0, 0, 26, 0.55, 0.5);
torch.castShadow = true;
torch.shadow.mapSize.set(1024, 1024);
man.add(torch);
man.add(torch.target);
torch.position.set(0.25, 1.35, 0.3);
torch.target.position.set(0.25, 0.9, 8);

// Σώμα και κινήσεις είναι δύο αρχεία του ίδιου δημιουργού με κοινά ονόματα κοκάλων. Από τις κινήσεις
// κρατάμε τις στροφές των κοκάλων και τη θέση της λεκάνης, φερμένη στην κλίμακα του σώματος.
const GL = new THREE.GLTFLoader();
const WHO = /[?&]f\b/.test(location.search) ? "human_f.glb?v=5" : "human.glb?v=5";
let body = null;
const HAIR = 0.32; // πόσο σκούρα τα μαλλιά
const fail = () => (state.textContent = "το μοντέλο δεν φόρτωσε");
GL.load(
  WHO,
  (g) => {
    g.scene.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.frustumCulled = false;
        if (o.material.map) o.material.map.anisotropy = 8;
        if (o.isSkinnedMesh) body = o;
      }
    });
    man.add(g.scene);
    // Τα μαλλιά είναι ξεχωριστό αρχείο με τον ίδιο σκελετό: τα δένουμε στα κόκαλα του σώματος.
    GL.load(WHO.replace("human", "hair"), (h) => {
      h.scene.traverse((o) => {
        if (!o.isSkinnedMesh) return;
        o.castShadow = true;
        o.frustumCulled = false;
        o.material.color.setScalar(HAIR);
        body.parent.add(o);
        o.bind(body.skeleton, body.bindMatrix);
      });
    });
    const pelvis = g.scene.getObjectByName("pelvis"),
      rest = pelvis.position.clone();
    mixer = new THREE.AnimationMixer(g.scene);
    GL.load(
      "anims.glb?v=5",
      (a) => {
        const src = a.scene.getObjectByName("pelvis"),
          k = rest.length() / (src ? src.position.length() || 1 : 1);
        a.animations.forEach((c) => {
          c.tracks = c.tracks.filter(
            (t) => /\.quaternion$/.test(t.name) || t.name === "pelvis.position",
          );
          const pt = c.tracks.find((t) => t.name === "pelvis.position");
          if (pt) for (let i = 0; i < pt.values.length; i++) pt.values[i] *= k;
          clips[c.name] = mixer.clipAction(c);
        });
        play("Idle_Loop", 0);
        state.textContent = "έτοιμο";
      },
      undefined,
      fail,
    );
  },
  undefined,
  fail,
);

// Αλλαγή κίνησης με ομαλό πέρασμα από τη μία στην άλλη.
function play(name, fade, once) {
  const a = clips[name];
  if (!a || a === cur) return a;
  a.reset();
  a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
  a.clampWhenFinished = !!once;
  a.fadeIn(fade == null ? 0.2 : fade).play();
  if (cur) cur.fadeOut(fade == null ? 0.2 : fade);
  cur = a;
  return a;
}

// Χειρισμός: χειριστήριο αφής ή W A S D, σύρσιμο για την κάμερα, κουμπιά για τις ενέργειες.
const keys = {};
addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "Space") act("jump");
  if (e.code === "KeyC") act("crouch");
  if (e.code === "KeyF") act("torch");
  if (e.code === "KeyE") act("attack");
});
addEventListener("keyup", (e) => (keys[e.code] = false));
const joy = document.getElementById("joy"),
  knob = document.getElementById("knob");
let jx = 0,
  jy = 0,
  jid = null;
const jmove = (e) => {
  const r = joy.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2),
    dy = e.clientY - (r.top + r.height / 2);
  const d = Math.hypot(dx, dy),
    mx = r.width / 2 - 20;
  if (d > mx) {
    dx *= mx / d;
    dy *= mx / d;
  }
  jx = dx / mx;
  jy = dy / mx;
  knob.style.transform = "translate(" + dx + "px," + dy + "px)";
};
joy.addEventListener("pointerdown", (e) => {
  jid = e.pointerId;
  joy.setPointerCapture(jid);
  jmove(e);
});
joy.addEventListener("pointermove", (e) => e.pointerId === jid && jmove(e));
const jend = (e) => {
  if (e.pointerId !== jid) return;
  jid = null;
  jx = jy = 0;
  knob.style.transform = "";
};
joy.addEventListener("pointerup", jend);
joy.addEventListener("pointercancel", jend);
let yaw = 0,
  look = null;
rend.domElement.addEventListener("pointerdown", (e) => (look = { id: e.pointerId, x: e.clientX }));
rend.domElement.addEventListener("pointermove", (e) => {
  if (!look || e.pointerId !== look.id) return;
  yaw -= (e.clientX - look.x) * 0.006;
  look.x = e.clientX;
});
addEventListener("pointerup", (e) => look && e.pointerId === look.id && (look = null));

let crouch = false,
  busy = 0,
  lit = false;
function act(what) {
  if (what === "torch") {
    lit = !lit;
    torch.intensity = lit ? 2.4 : 0;
    document.getElementById("bTorch").classList.toggle("on", lit);
  } else if (what === "crouch") {
    crouch = !crouch;
    document.getElementById("bCrouch").classList.toggle("on", crouch);
  } else if (busy <= 0 && clips.Idle_Loop) {
    const a = play(what === "jump" ? "Jump_Start" : "Sword_Attack", 0.1, true);
    busy = a ? a.getClip().duration : 0;
  }
}
[
  ["bTorch", "torch"],
  ["bCrouch", "crouch"],
  ["bJump", "jump"],
  ["bAttack", "attack"],
].forEach((b) =>
  document.getElementById(b[0]).addEventListener("pointerdown", (e) => {
    e.preventDefault();
    act(b[1]);
  }),
);

const clock = new THREE.Clock();
let face = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  let mx = jx + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    mz = jy + (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
  const mag = Math.min(1, Math.hypot(mx, mz));
  if (busy > 0) busy -= dt;
  if (mixer) {
    if (busy <= 0) {
      if (mag > 0.08) {
        const run = mag > 0.75 && !crouch,
          sp = crouch ? 1.3 : run ? 4.2 : 1.7,
          dir = Math.atan2(-mx, -mz) + yaw;
        man.position.x = Math.max(-18, Math.min(18, man.position.x + Math.sin(dir) * sp * dt));
        man.position.z = Math.max(-18, Math.min(18, man.position.z + Math.cos(dir) * sp * dt));
        face = dir;
        play(crouch ? "Crouch_Fwd_Loop" : run ? "Jog_Fwd_Loop" : "Walk_Loop");
      } else play(crouch ? "Crouch_Idle_Loop" : lit ? "Idle_Torch_Loop" : "Idle_Loop");
    }
    let d = face - man.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    man.rotation.y += d * Math.min(1, dt * 10);
    mixer.update(dt);
    state.textContent = cur ? cur.getClip().name.replace(/_/g, " ") : "";
  }
  fire.intensity = 0.9 + Math.sin(clock.elapsedTime * 9) * 0.15;
  const back = innerWidth < innerHeight ? 3.8 : 3;
  cam.position.set(
    man.position.x - Math.sin(yaw) * back,
    2.1,
    man.position.z - Math.cos(yaw) * back,
  );
  cam.lookAt(man.position.x, 1.15, man.position.z);
  rend.render(scene, cam);
}
loop();
