// Ο ήρωας ως ρεαλιστικός άνθρωπος με σκελετό και έτοιμες κινήσεις. Είναι ο κανονικός ήρωας του
// παιχνιδιού. Με ?f στη διεύθυνση εμφανίζεται η γυναίκα.
//
// Πώς δένει: ο παλιός ήρωας από στερεά (player) μένει ως «αόρατος σκελετός λογικής». Το παιχνίδι
// συνεχίζει να τον κινεί όπως πάντα· εδώ απλώς κρύβουμε τα κομμάτια του και δείχνουμε στη θέση του
// το μοντέλο, διαλέγοντας κίνηση από την κατάσταση του παιχνιδιού (περπάτημα, σκύψιμο, άλμα, …).
// Αν κάποιο αρχείο δεν φορτώσει, δεν κρύβεται τίποτα και μένει ο παλιός ήρωας.
const HUMAN = { on: true, ready: false };
if (HUMAN.on && THREE.GLTFLoader)
  (function () {
    const GL = new THREE.GLTFLoader(),
      fem = /[?&]f\b/.test(location.search),
      dir = "assets/models/hero" + (fem ? "_f" : ""),
      U = player.userData,
      wrap = new THREE.Group(),
      clips = {},
      B = {},
      BASE = { crawl: {}, climb: {} };
    let mixer = null,
      cur = null,
      body = null,
      lastX = 0,
      lastZ = 0,
      speed = 0;

    GL.load(dir + ".glb", (g) => {
      g.scene.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = true;
        o.frustumCulled = false;
        if (o.isSkinnedMesh) body = o;
      });
      wrap.add(g.scene);
      player.add(wrap);
      wrap.visible = false;
      mixer = new THREE.AnimationMixer(g.scene);
      // Τα κόκαλα που χρειάζονται με το χέρι, μοιρασμένα στις δύο πλευρές όπως τα έχει ο παλιός σκελετός.
      player.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(player.matrixWorld).invert(),
        v = new THREE.Vector3();
      ["upperarm", "lowerarm", "hand", "thigh", "calf"].forEach((n) =>
        ["_l", "_r"].forEach((s) => {
          const b = g.scene.getObjectByName(n + s);
          v.setFromMatrixPosition(b.matrixWorld).applyMatrix4(inv);
          B[n + (v.x < 0 ? "L" : "R")] = b;
        }),
      );
      const pelvis = g.scene.getObjectByName("pelvis"),
        rest = pelvis.position.length();
      GL.load(dir + "_hair.glb", (h) =>
        h.scene.traverse((o) => {
          if (!o.isSkinnedMesh) return;
          o.castShadow = true;
          o.frustumCulled = false;
          o.material.color.setScalar(0.32);
          body.parent.add(o);
          o.bind(body.skeleton, body.bindMatrix);
        }),
      );
      GL.load("assets/models/hero_anims.glb", (a) => {
        const src = a.scene.getObjectByName("pelvis"),
          k = rest / ((src && src.position.length()) || 1);
        a.animations.forEach((c) => {
          c.tracks = c.tracks.filter(
            (t) => /\.quaternion$/.test(t.name) || t.name === "pelvis.position",
          );
          const pt = c.tracks.find((t) => t.name === "pelvis.position");
          if (pt) for (let i = 0; i < pt.values.length; i++) pt.values[i] *= k;
          clips[c.name] = mixer.clipAction(c);
        });
        // Ό,τι κρατά ο ήρωας στο δεξί χέρι περνά στο χέρι του μοντέλου.
        const hold = new THREE.Group();
        hold.position.set(0, 0.09, 0.03);
        hold.rotation.set(0, 0, 0);
        B.handR.add(hold);
        [knife, PRH].forEach((m) => {
          m.position.set(0, 0, m === knife ? 0.1 : 0.22);
          hold.add(m);
        });
        // Η στιγμή της κίνησης «κολύμπι» όπου τα δύο πόδια είναι πιο κοντά μεταξύ τους.
        const sw = clips.Swim_Fwd_Loop,
          fl = g.scene.getObjectByName("foot_l"),
          fr = g.scene.getObjectByName("foot_r"),
          p1 = new THREE.Vector3(),
          p2 = new THREE.Vector3();
        let best = 1e9;
        HUMAN.glide = 0;
        if (sw) {
          sw.play();
          const D = sw.getClip().duration;
          for (let i = 0; i < 24; i++) {
            mixer.setTime((D * i) / 24);
            g.scene.updateMatrixWorld(true);
            const d = fl.getWorldPosition(p1).distanceTo(fr.getWorldPosition(p2));
            if (d < best) {
              best = d;
              HUMAN.glide = (D * i) / 24;
            }
          }
          mixer.setTime(HUMAN.glide);
          g.scene.updateMatrixWorld(true);
          Object.keys(B).forEach((k) => (BASE.crawl[k] = B[k].quaternion.clone()));
          sw.stop();
          mixer.setTime(0);
        }
        clips.Idle_Loop.play();
        mixer.setTime(0);
        Object.keys(B).forEach((k) => (BASE.climb[k] = B[k].quaternion.clone()));
        clips.Idle_Loop.stop();
        U.body.visible = false;
        wrap.visible = true;
        play("Idle_Loop", 0);
        HUMAN.ready = true;
      });
    });

    function play(name, fade, once, rate) {
      const a = clips[name];
      if (!a) return null;
      a.timeScale = rate || 1;
      if (a === cur) return a;
      a.reset();
      a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
      a.clampWhenFinished = !!once;
      a.fadeIn(fade == null ? 0.18 : fade).play();
      if (cur) cur.fadeOut(fade == null ? 0.18 : fade);
      cur = a;
      return a;
    }

    // Στρίβει ένα κόκαλο γύρω από τον άξονα «δεξιά-αριστερά» του ήρωα, όπως έκανε ο παλιός σκελετός.
    const ax = new THREE.Vector3(),
      q = new THREE.Quaternion(),
      qw = new THREE.Quaternion(),
      qp = new THREE.Quaternion();
    // Ο μίκτης κινήσεων δεν ξαναγράφει ένα κόκαλο όταν η κίνηση είναι ακίνητη, οπότε πριν από κάθε
    // διόρθωση με το χέρι το κόκαλο γυρίζει πρώτα στη στάση-βάση. Αλλιώς η στροφή προστίθεται ξανά
    // σε κάθε καρέ και το μέλος γυρίζει ανεξέλεγκτα.
    function rebase(set) {
      for (const k in set) B[k].quaternion.copy(set[k]);
      player.updateMatrixWorld(true);
    }
    function bend(bone, ang) {
      bone.parent.getWorldQuaternion(qp);
      bone.getWorldQuaternion(qw);
      q.setFromAxisAngle(ax, ang);
      bone.quaternion.copy(qp.invert().multiply(q.multiply(qw)));
      bone.updateMatrixWorld(true);
    }

    let atkOn = false;
    HUMAN.tick = function (dt, moving) {
      if (!HUMAN.ready) return;
      const dx = player.position.x - lastX,
        dz = player.position.z - lastZ;
      lastX = player.position.x;
      lastZ = player.position.z;
      if (dt > 0) speed += (Math.min(9, Math.hypot(dx, dz) / dt) - speed) * Math.min(1, dt * 8);
      const air = !climb && (vy !== 0 || jy > (PRI.on ? prGround(PL.x, PL.z) : supportH()) + 0.01);
      wrap.position.set(0, 0, 0);
      let crawl = false;
      if (!cPipe && clips.Swim_Fwd_Loop) clips.Swim_Fwd_Loop.paused = false;
      if (atk > 0 && !atkOn) {
        atkOn = true;
        cur = null;
        play("Sword_Attack", 0.06, true, 2.2);
      }
      if (atk <= 0) atkOn = false;
      if (atkOn) {
        // η επίθεση παίζει μέχρι να τελειώσει ο χρόνος της
      } else if (cPipe) {
        // Μπουσούλημα στους σωλήνες: η πιο κοντινή έτοιμη κίνηση είναι το κολύμπι μπρούμυτα.
        // Η κίνηση παγώνει στη στιγμή που τα πόδια είναι μαζεμένα, και χέρια-πόδια δουλεύουν εναλλάξ
        // με τις γωνίες που δίνει το παιχνίδι, για να μην ανοίγουν τα πόδια σαν βατράχου.
        const a = play("Swim_Fwd_Loop", 0.25);
        a.paused = true;
        a.time = HUMAN.glide;
        wrap.position.set(0, -0.75, 0.9);
        crawl = true;
      } else if (climb) play("Idle_Loop", 0.15);
      else if (air) play(vy > 0 ? "Jump_Start" : "Jump_Loop", 0.1, vy > 0);
      else if (crouchAmt > 0.5)
        play(moving ? "Crouch_Fwd_Loop" : "Crouch_Idle_Loop", 0.2, false, moving ? 1.2 : 1);
      else if (moving)
        speed > 2.6
          ? play("Jog_Fwd_Loop", 0.18, false, clamp(speed / 3.4, 0.8, 1.5))
          : play("Walk_Loop", 0.18, false, clamp(speed / 1.4, 0.7, 1.6));
      else play("Idle_Loop", 0.25);
      mixer.update(dt);
      if (crawl) {
        const sw = Math.sin(ph) * (moving ? 1 : 0.15);
        rebase(BASE.crawl);
        ax.set(1, 0, 0).applyQuaternion(player.getWorldQuaternion(q)).normalize();
        bend(B.upperarmL, sw * 0.35);
        bend(B.upperarmR, -sw * 0.35);
        bend(B.lowerarmL, -0.25 - Math.max(0, sw) * 0.5);
        bend(B.lowerarmR, -0.25 - Math.max(0, -sw) * 0.5);
        bend(B.thighL, -sw * 0.22);
        bend(B.thighR, sw * 0.22);
        bend(B.calfL, Math.max(0, sw) * 0.5);
        bend(B.calfR, Math.max(0, -sw) * 0.5);
      }
      if (climb && !cPipe && !atkOn) {
        // Για το σκαρφάλωμα δεν υπάρχει έτοιμη κίνηση: παίρνουμε τις γωνίες που ήδη υπολογίζει το παιχνίδι.
        rebase(BASE.climb);
        ax.set(1, 0, 0).applyQuaternion(player.getWorldQuaternion(q)).normalize();
        bend(B.upperarmL, U.aL.rotation.x);
        bend(B.lowerarmL, U.eL.rotation.x);
        bend(B.upperarmR, U.aR.rotation.x);
        bend(B.lowerarmR, U.eR.rotation.x);
        bend(B.thighL, U.tL.rotation.x);
        bend(B.calfL, U.kL.rotation.x);
        bend(B.thighR, U.tR.rotation.x);
        bend(B.calfR, U.kR.rotation.x);
      }
    };
    HUMAN.dbg = { wrap, clips, B, cur: () => cur && cur.getClip().name };
  })();
