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

// Το σώμα και οι κινήσεις είναι ξεχωριστά αρχεία: οι κινήσεις δένονται στα κόκαλα με το όνομά τους.
const GL = new THREE.GLTFLoader();
const SKINS = [],
  RAW = {};
let BODY = null;

// Οι κινήσεις γράφτηκαν για σκελετό με άλλον προσανατολισμό στη ρίζα (Bip01) από αυτόν του δέρματος.
// Δοκιμάζουμε τις 24 ορθές στροφές πάνω στη στάση ηρεμίας και κρατάμε εκείνη όπου το σώμα στέκεται
// όρθιο, με το κεφάλι πάνω και τα δάχτυλα των ποδιών μπροστά. Τη γράφουμε μία φορά μέσα σε κάθε κλιπ.
function calibrate() {
  const bip = BODY.getObjectByName("Bip01"),
    head = BODY.getObjectByName("Bip01_Head"),
    foot = BODY.getObjectByName("Bip01_L_Foot"),
    toe = BODY.getObjectByName("Bip01_L_Toe0"),
    v = new THREE.Vector3(),
    a = new THREE.Vector3(),
    b = new THREE.Vector3();
  const idle = mixer.clipAction(RAW.idle);
  idle.play();
  mixer.update(0.2);
  const q0 = bip.quaternion.clone();
  const span = () => {
    man.updateMatrixWorld(true);
    const box = new THREE.Box3();
    SKINS.forEach((m) => {
      m.skeleton.update();
      const pos = m.geometry.attributes.position;
      for (let i = 0; i < pos.count; i += 41)
        box.expandByPoint(m.boneTransform(i, v).applyMatrix4(m.matrixWorld));
    });
    return box;
  };
  let best = null,
    score = -1e9;
  for (let x = 0; x < 4; x++)
    for (let y = 0; y < 4; y++)
      for (let z = 0; z < 4; z++) {
        const c = new THREE.Quaternion().setFromEuler(
          new THREE.Euler((x * Math.PI) / 2, (y * Math.PI) / 2, (z * Math.PI) / 2),
        );
        bip.quaternion.copy(q0).premultiply(c);
        const box = span(),
          up = head.getWorldPosition(a).y - foot.getWorldPosition(b).y,
          fwd = toe.getWorldPosition(a).z - foot.getWorldPosition(b).z,
          sc = box.max.y - box.min.y + up + fwd * 3;
        if (sc > score) {
          score = sc;
          best = c;
        }
      }
  bip.quaternion.copy(q0).premultiply(best);
  BODY.position.y -= span().min.y; // τα πόδια στο πάτωμα
  idle.stop();
  mixer.uncacheAction(RAW.idle);
  const q = new THREE.Quaternion();
  Object.values(RAW).forEach((c) => {
    const t = c.tracks.find((k) => k.name === "Bip01.quaternion");
    if (t)
      for (let i = 0; i < t.values.length; i += 4) {
        q.fromArray(t.values, i).premultiply(best);
        q.toArray(t.values, i);
      }
  });
}
const CLIPS = ["idle", "walk", "sneak", "run", "crouch", "crouch_in", "crouch_out", "door"];
GL.load(
  "human.glb",
  (g) => {
    g.scene.traverse((o) => {
      if (o.isSkinnedMesh) {
        o.castShadow = true;
        o.frustumCulled = false;
      }
    });
    // Το μοντέλο βγήκε από 3ds Max. Τα κόκαλα μπαίνουν πρώτα στη στάση όπου «δέθηκε» το δέρμα,
    // ώστε όσα δεν τα κινεί κάποιο κλιπ (δάχτυλα, πρόσωπο) να έχουν σωστό μήκος και θέση.
    g.scene.traverse((o) => {
      if (o.isSkinnedMesh) {
        SKINS.push(o);
        o.castShadow = true;
        o.frustumCulled = false;
      }
    });
    SKINS[0].skeleton.pose();
    BODY = g.scene;
    man.add(g.scene);
    mixer = new THREE.AnimationMixer(g.scene);
    let left = CLIPS.length;
    CLIPS.forEach((n) =>
      GL.load(
        "anim/" + n + ".glb",
        (a) => {
          const c = a.animations[0];
          // Η μετατόπιση της λεκάνης μένει μόνο σε ύψος: ο χαρακτήρας κινείται από τον κώδικα, όχι από το κλιπ.
          c.tracks = c.tracks.filter((t) => !/\.scale$/.test(t.name));
          RAW[n] = c;
          if (!--left) {
            calibrate();
            CLIPS.forEach((k) => (clips[k] = mixer.clipAction(RAW[k])));
            play("idle", 0);
            state.textContent = "έτοιμο";
          }
        },
        undefined,
        () => (state.textContent = "μια κίνηση δεν φόρτωσε"),
      ),
    );
  },
  undefined,
  () => (state.textContent = "το μοντέλο δεν φόρτωσε"),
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
  if (e.code === "KeyC") act("crouch");
  if (e.code === "KeyF") act("torch");
  if (e.code === "KeyE") act("door");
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
    if (busy > 0 || !clips.idle) return;
    crouch = !crouch;
    document.getElementById("bCrouch").classList.toggle("on", crouch);
    const a = play(crouch ? "crouch_in" : "crouch_out", 0.15, true);
    busy = a ? a.getClip().duration - 0.15 : 0;
  } else if (busy <= 0 && clips.idle && !crouch) {
    const a = play("door", 0.2, true);
    busy = a ? a.getClip().duration - 0.2 : 0;
  }
}
[
  ["bTorch", "torch"],
  ["bCrouch", "crouch"],
  ["bDoor", "door"],
].forEach((b) =>
  document.getElementById(b[0]).addEventListener("pointerdown", (e) => {
    e.preventDefault();
    act(b[1]);
  }),
);

const NAMES = {
  idle: "στάση",
  walk: "περπάτημα",
  sneak: "αργό βήμα",
  run: "τρέξιμο",
  crouch: "σκυμμένος",
  crouch_in: "σκύβει",
  crouch_out: "σηκώνεται",
  door: "δοκιμάζει πόρτα",
};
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
          sp = crouch ? 0.9 : run ? 3.8 : 1.5,
          dir = Math.atan2(-mx, -mz) + yaw;
        man.position.x = Math.max(-18, Math.min(18, man.position.x + Math.sin(dir) * sp * dt));
        man.position.z = Math.max(-18, Math.min(18, man.position.z + Math.cos(dir) * sp * dt));
        face = dir;
        play(crouch ? "sneak" : run ? "run" : "walk");
      } else play(crouch ? "crouch" : "idle");
    }
    let d = face - man.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    man.rotation.y += d * Math.min(1, dt * 10);
    mixer.update(dt);
    if (cur) state.textContent = NAMES[cur.getClip().name] || cur.getClip().name;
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
