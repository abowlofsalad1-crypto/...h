// Realistic NPC models for NyaForge. Only the looks change: physics, grabbing and ragdolls stay as they were.
const T = Forge.THREE;
const done = new WeakSet();
const V = (x, y, z) => new T.Vector3(x, y, z);
const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .7, ...o });
const SKINS = ['#e8b48f', '#f2cbae', '#c58a62', '#8a583a'];
const HAIRS = ['#2a1b12', '#5a381f', '#111012', '#b98c45'];
const pants = ['#2c3a55', '#33343a', '#5a4c3a'];
const shoe = mat('#1c1b1d', { roughness: .45 }), sole = mat('#d8d4cc');
const eyeW = mat('#f1eee8', { roughness: .25 }), iris = mat('#3b2a1c', { roughness: .15 }), lip = mat('#a85d58', { roughness: .45 });
const looks = new WeakMap(); // one look per NPC, keyed by its group or chest

function add(p, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); p.add(o); return o;
}
const sphere = new T.SphereGeometry(1, 20, 14);
const blob = (p, m, x, y, z, sx, sy, sz) => add(p, sphere, m, x, y, z, sx, sy, sz);
const capsule = (p, m, r, len, x, y, z) => add(p, new T.CapsuleGeometry(r, len, 5, 10), m, x, y, z);

// A smooth tapered shape: list of [height, radius], bottom to top.
function shape(points, depth = 1) {
  const curve = new T.SplineCurve(points.map(([y, r]) => new T.Vector2(r, y)));
  const g = new T.LatheGeometry(curve.getPoints(28).map(p => new T.Vector2(Math.max(0, p.x), p.y)), 28);
  g.scale(1, 1, depth); g.computeVertexNormals(); return g;
}
function swap(m, geo, box) { geo.userData.box = box; m.geometry = geo; }

function decorate(m, look, isLeft) {
  const g = m.geometry, p = g.parameters ?? {};
  const box = g.userData.box ?? [p.width, p.height, p.depth];
  if (!box[0]) return;
  const key = box[0] + 'x' + box[1];
  const flat = m.scale.z < 1 ? 1 : .66; // realism mode already flattens the torso
  const recolor = c => { m.material.color.set(c); m.material.map = null; m.material.needsUpdate = true; };
  const skin = look.skin;

  if (key === '0.26x0.2') {
    swap(m, shape([[-.115, 0], [-.11, .09], [-.05, .097], [.03, .128], [.075, .132], [.1, .1], [.118, .045], [.12, 0]], flat), box);
    add(m, new T.CylinderGeometry(.036, .043, .085, 16), skin, 0, .13, 0, 1, 1, flat === 1 ? 1.4 : 1);
    for (const s of [-1, 1]) blob(m, m.material, s * .12, .058, 0, .05, .045, .062);
  } else if (key === '0.24x0.2') {
    swap(m, shape([[-.11, 0], [-.095, .08], [-.04, .12], [.03, .105], [.1, .094], [.115, 0]], flat), box);
    recolor(look.pants);
    add(m, new T.CylinderGeometry(.103, .106, .025, 24), shoe, 0, .045, 0, 1, 1, flat);
  } else if (key === '0.085x0.2') {
    swap(m, shape([[-.11, 0], [-.095, .03], [-.02, .033], [.05, .043], [.095, .037], [.11, 0]]), box);
  } else if (key === '0.075x0.2') {
    swap(m, shape([[-.105, 0], [-.095, .021], [-.03, .027], [.045, .035], [.095, .028], [.105, 0]]), box);
    m.material = skin;
    blob(m, skin, 0, -.128, 0, .028, .038, .018);
    for (let i = 0; i < 4; i++) capsule(m, skin, .0065, i === 0 || i === 3 ? .026 : .034, -.019 + i * .0127, -.177, 0);
    capsule(m, skin, .008, .028, (isLeft ? 1 : -1) * .03, -.137, .006).rotation.z = (isLeft ? 1 : -1) * .6;
  } else if (key === '0.11x0.23') {
    swap(m, shape([[-.125, 0], [-.11, .037], [-.05, .046], [.05, .059], [.11, .05], [.125, 0]]), box);
    recolor(look.pants);
  } else if (key === '0.095x0.22') {
    swap(m, shape([[-.115, 0], [-.105, .028], [-.04, .034], [.04, .045], [.1, .038], [.12, 0]]), box);
    recolor(look.pants);
    blob(m, shoe, 0, -.122, .028, .047, .034, .088);
    blob(m, sole, 0, -.14, .028, .05, .014, .092);
  } else if (key === '0.13x0.05') {
    const jaw = new T.SphereGeometry(1, 24, 14); jaw.scale(.062, .036, .072); jaw.translate(0, .004, .018);
    swap(m, jaw, box); m.material = skin;
  } else if (key === '0.096x0.18') {
    const s = isLeft ? -1 : 1, cx = -s * .048;
    const half = new T.SphereGeometry(1, 28, 22, isLeft ? -Math.PI / 2 : Math.PI / 2, Math.PI);
    half.scale(.09, .112, .098); half.translate(cx, 0, 0);
    swap(m, half, box);
    const face = skin.clone(); face.side = T.DoubleSide; m.material = face;
    for (const c of m.children) if (c.geometry?.parameters?.radius === .012) c.visible = false;
    blob(m, eyeW, cx + s * .031, .012, .087, .017, .01, .009);
    blob(m, iris, cx + s * .031, .012, .095, .007, .007, .003);
    blob(m, face, cx + s * .031, .023, .088, .022, .006, .013);
    capsule(m, look.hair, .0045, .03, cx + s * .033, .04, .092).rotation.z = Math.PI / 2 + s * -.08;
    blob(m, face, cx + s * .006, -.012, .096, .011, .026, .016);
    blob(m, face, cx + s * .012, -.028, .097, .011, .009, .011);
    blob(m, lip, cx + s * .013, -.056, .086, .018, .006, .008);
    blob(m, face, cx + s * .089, -.004, -.005, .012, .027, .018);
    const hair = new T.SphereGeometry(1, 28, 16, isLeft ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, 1.5);
    hair.scale(.096, .12, .105);
    add(m, hair, look.hair, cx, .006, -.006).rotation.x = -.45;
  }
}

function lookFor(owner, shirtColor) {
  let l = looks.get(owner);
  if (!l) {
    const pick = a => a[Math.random() * a.length | 0];
    l = { skin: mat(pick(SKINS), { roughness: .6 }), hair: mat(pick(HAIRS), { side: T.DoubleSide, roughness: .85 }), pants: pick(pants), shirt: shirtColor.clone() };
    looks.set(owner, l);
  }
  return l;
}

Forge.onFrame(() => {
  for (const o of Forge.objects) {
    const isDummy = o.userData.t === 'dummy';
    if (!isDummy && o.userData.t !== 'part') continue;
    let chest = o;
    while (chest.userData.torso) chest = chest.userData.torso;
    const owner = isDummy ? o : chest;
    const meshes = isDummy ? o.children : [o];
    for (const m of meshes) {
      if (!m.geometry || done.has(m)) continue;
      done.add(m);
      const source = isDummy ? o.children[0] : chest;
      const look = lookFor(owner, source.material.color);
      const box = m.geometry.userData.box ?? [m.geometry.parameters?.width, m.geometry.parameters?.height];
      if (box[0] === .085) { m.material.color.copy(look.shirt); m.material.map = null; m.material.needsUpdate = true; } // sleeves
      const isLeft = isDummy ? m.position.x < 0 : !!m.userData.head;
      decorate(m, look, isLeft);
    }
  }
});
