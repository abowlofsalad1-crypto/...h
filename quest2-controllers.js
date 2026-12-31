// Quest 2 Controllers Visible: draws Quest 2 style controllers where your controllers are.
const T = Forge.THREE;
const white = new T.MeshStandardMaterial({ color: '#e9e9ec', roughness: .5 });
const black = new T.MeshStandardMaterial({ color: '#17171a', roughness: .4 });

function part(parent, geo, mat, x, y, z) {
  const m = new T.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m;
}
function build() {
  const g = new T.Group();
  const handle = part(g, new T.CapsuleGeometry(.019, .075, 6, 16), white, 0, -.02, .035);
  handle.rotation.x = 1.0;
  const face = part(g, new T.CylinderGeometry(.033, .028, .022, 24), white, 0, .012, -.012);
  const ring = part(g, new T.TorusGeometry(.052, .008, 12, 40), white, 0, .022, -.055);
  ring.rotation.x = 1.15;
  const stick = new T.Group(); stick.position.set(0, .024, -.018); g.add(stick);
  part(stick, new T.CylinderGeometry(.004, .004, .014, 8), black, 0, .006, 0);
  part(stick, new T.CylinderGeometry(.01, .01, .005, 20), black, 0, .015, 0);
  const b1 = part(g, new T.CylinderGeometry(.006, .006, .005, 16), black, .016, .025, -.004);
  const b2 = part(g, new T.CylinderGeometry(.006, .006, .005, 16), black, .018, .025, -.022);
  const trigger = part(g, new T.BoxGeometry(.017, .02, .022), black, 0, -.012, -.035);
  return { g, stick, b1, b2, trigger };
}

const models = new Map();
Forge.onFrame(() => {
  for (const c of Forge.controllers()) {
    const { src, grip, dot } = c.userData;
    let m = models.get(c);
    if (!m) { m = build(); grip.add(m.g); models.set(c, m); }
    m.g.visible = !!src && !src.hand;
    dot.visible = false;
    if (!m.g.visible) continue;
    const left = src.handedness === 'left';
    m.b1.position.x = left ? -.016 : .016;
    m.b2.position.x = left ? -.018 : .018;
    const pad = src.gamepad;
    if (!pad) continue;
    m.stick.rotation.set((pad.axes[3] ?? 0) * .35, 0, -(pad.axes[2] ?? 0) * .35);
    m.trigger.rotation.x = -(pad.buttons[0]?.value ?? 0) * .35;
    m.b1.position.y = pad.buttons[4]?.pressed ? .022 : .025;
    m.b2.position.y = pad.buttons[5]?.pressed ? .022 : .025;
  }
});
