// Better Physics: smoother solver, friction and bounce, touchable objects, stronger throws and spin.
const C = Forge.CANNON, T = Forge.THREE;
let world = null, hands = [];
const tracked = new Map(), touching = new Set();

function setup(w) {
  world = w; tracked.clear(); touching.clear();
  w.solver.iterations = 25;
  w.allowSleep = true;
  w.defaultContactMaterial.friction = .55;
  w.defaultContactMaterial.restitution = .25;
  w.defaultContactMaterial.contactEquationStiffness = 1e8;
  // 4 touch points per side: fingertips and wrist, or the controller
  hands = Array.from({ length: 8 }, () => {
    const b = new C.Body({ type: C.Body.KINEMATIC, mass: 0, shape: new C.Sphere(.028) });
    b.position.set(0, -50, 0); w.addBody(b); return b;
  });
}

function points(c) {
  const { src, hand, grip } = c.userData;
  if (!src) return [];
  if (!src.hand) return [grip];
  return ['index-finger-tip', 'thumb-tip', 'middle-finger-tip', 'wrist'].map(n => hand.joints[n]);
}

Forge.onUpdate(dt => {
  if (!Forge.world || !dt) return;
  if (Forge.world !== world) setup(Forge.world);

  const all = Forge.controllers().flatMap((c, i) => { const p = points(c); return [0, 1, 2, 3].map(j => p[j]); });
  all.forEach((node, i) => {
    const b = hands[i];
    if (!node) { b.position.set(0, -50, 0); b.velocity.setZero(); return; }
    const p = node.getWorldPosition(new T.Vector3());
    const jump = b.position.y < -40;
    b.velocity.set(jump ? 0 : (p.x - b.position.x) / dt, jump ? 0 : (p.y - b.position.y) / dt, jump ? 0 : (p.z - b.position.z) / dt);
    b.position.set(p.x, p.y, p.z);
    for (const o of Forge.objects) {
      const u = o.userData, key = i + o.uuid;
      if (!u.body) continue;
      const near = p.distanceTo(o.position) < .14;
      if (near && u.body.type === C.Body.DYNAMIC) u.body.wakeUp();
      // touch a button to press it
      if (u.t === 'button') {
        if (near && !touching.has(key)) { touching.add(key); Forge.hit(o, new T.Vector3()); return; }
        if (!near) touching.delete(key);
      }
    }
  });

  // throwing: remember recent motion while held, apply it on release
  const held = Forge.held();
  for (const o of held) {
    const list = tracked.get(o) ?? [];
    list.push({ p: o.getWorldPosition(new T.Vector3()), q: o.getWorldQuaternion(new T.Quaternion()), dt });
    if (list.length > 6) list.shift();
    tracked.set(o, list);
  }
  for (const [o, list] of tracked) {
    if (held.includes(o)) continue;
    tracked.delete(o);
    const b = o.userData.body;
    if (!b || b.type !== C.Body.DYNAMIC || list.length < 2) continue;
    const a = list[0], z = list[list.length - 1];
    const time = list.slice(1).reduce((n, s) => n + s.dt, 0);
    const v = z.p.clone().sub(a.p).multiplyScalar(1.2 / time);
    const d = z.q.clone().multiply(a.q.clone().invert());
    const k = (d.w < 0 ? -2 : 2) / time;
    b.velocity.set(v.x, v.y, v.z);
    b.angularVelocity.set(d.x * k, d.y * k, d.z * k);
  }
});
