// Τρισδιάστατα μοντέλα (glTF) που αντικαθιστούν τα «κουτιά».
// Κάθε έπιπλο χτίζεται πρώτα με κουτιά, όπως πριν. Όταν φορτώσει το μοντέλο, τα κουτιά
// κρύβονται και μπαίνει το μοντέλο στη θέση τους. Αν το μοντέλο δεν φορτώσει (π.χ. χωρίς
// δίκτυο, ή άνοιγμα του index.html με διπλό κλικ), μένουν τα κουτιά και το παιχνίδι παίζει.
// Οι συγκρούσεις (ob) και το σκαρφάλωμα (SH) δεν αλλάζουν: μετράνε τα ίδια κουτιά.
const MODELS = { dir: "assets/models/", on: true, cache: {}, wait: {}, loaded: 0, failed: 0 };

// group: το THREE.Group με τα κουτιά.  file: όνομα αρχείου .glb.
// size: [πλάτος, ύψος, βάθος] που πρέπει να πιάσει το μοντέλο.
// o.base: το y του πάτου μέσα στο group (0 αν το group ακουμπά στο πάτωμα).
// o.fit: "stretch" γεμίζει ακριβώς το size, "uniform" κρατά τις αναλογίες του μοντέλου.
// o.ry: επιπλέον στροφή, αν το μοντέλο κοιτάζει αλλού.  o.keep: παιδιά του group που δεν κρύβονται.
// o.done: τρέχει μόλις μπει το μοντέλο.
function useModel(group, file, size, o) {
  o = o || {};
  if (!MODELS.on || !THREE.GLTFLoader) return;
  const place = (src) => {
    const m = src.clone(true);
    m.rotation.y = o.ry || 0;
    m.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(m),
      s = b.getSize(new THREE.Vector3());
    let sx = size[0] / s.x,
      sy = size[1] / s.y,
      sz = size[2] / s.z;
    if (o.fit !== "stretch") sx = sy = sz = Math.min(sx, sy, sz);
    const w = new THREE.Group();
    w.add(m);
    w.scale.set(sx, sy, sz);
    const c = b.getCenter(new THREE.Vector3());
    w.position.set(-c.x * sx, (o.base || 0) - b.min.y * sy, -c.z * sz + (o.z || 0));
    m.traverse((q) => {
      if (q.isMesh) {
        q.castShadow = true;
        q.receiveShadow = true;
      }
    });
    group.children.forEach((k) => {
      if (!(o.keep || []).includes(k)) k.visible = false;
    });
    group.add(w);
    if (o.done) o.done();
  };
  if (MODELS.cache[file]) return place(MODELS.cache[file]);
  if (MODELS.wait[file]) return void MODELS.wait[file].push(place);
  MODELS.wait[file] = [place];
  new THREE.GLTFLoader().load(
    MODELS.dir + file,
    (g) => {
      MODELS.cache[file] = g.scene;
      MODELS.loaded++;
      MODELS.wait[file].forEach((f) => f(g.scene));
      delete MODELS.wait[file];
    },
    undefined,
    (e) => {
      MODELS.failed++;
      delete MODELS.wait[file];
      console.warn("Το μοντέλο " + file + " δεν φόρτωσε. Μένουν τα κουτιά.", e);
    },
  );
}
