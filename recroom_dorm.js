// Dorm mod: Rec Room-style (2018) body, dorm room and mirror for NyaForge.
const T = Forge.THREE, scene = Forge.scene, camera = Forge.camera;
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const UP = V(0, 1, 0);

const SKINS = ['#e8b48f', '#f6d3b8', '#c98d64', '#8d5a3b', '#5c3a28'];
const SHIRTS = ['#f26a21', '#2f8fe0', '#3bb273', '#d9434e', '#8b5cd6', '#2b2e36'];
const HAIR = ['#4a2c1a', '#1c1a1c', '#d9a54a', '#a8432a', '#ff7ac0'];
const STYLES = ['short', 'spiky', 'long', 'cap', 'bald'];
let look = { skin: 0, shirt: 0, hair: 0, style: 0 };
try { Object.assign(look, JSON.parse(localStorage.dormLook || '{}')); } catch (e) {}

const mat = (color, o) => new T.MeshStandardMaterial({ color, roughness: .8, ...o });
const skin = mat(SKINS[look.skin]), shirt = mat(SHIRTS[look.shirt]), hairM = mat(HAIR[look.hair], { side: T.DoubleSide });
const dark = mat('#1d1714', { roughness: .3 }), white = mat('#f4f1ea');

function part(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o;
}
const box = (p, w, h, d, m, x, y, z) => part(p, new T.BoxGeometry(w, h, d), m, x, y, z);
const ball = (p, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const o = part(p, new T.SphereGeometry(r, 24, 18), m, x, y, z); o.scale.set(sx, sy, sz); return o;
};

// ---------- body ----------
const avatar = new T.Group(), head = new T.Group(), torso = new T.Group();
avatar.add(head, torso);

// Torso: origin at the neck, hanging down. Faces -z.
const profile = [[0, -.5], [.11, -.495], [.15, -.45], [.135, -.3], [.16, -.14], [.165, -.08], [.12, -.025], [.05, 0], [0, 0]]
  .map(([x, y]) => new T.Vector2(x, y));
part(torso, new T.LatheGeometry(profile, 32), shirt).scale.z = .7;
part(torso, new T.CylinderGeometry(.045, .05, .05, 20), skin, 0, .01, 0);
const collar = part(torso, new T.TorusGeometry(.058, .014, 8, 24), white, 0, -.008, 0);
collar.rotation.x = Math.PI / 2;

// Head
ball(head, .125, skin, 0, 0, 0, 1, 1.08, 1);
for (const s of [-1, 1]) {
  ball(head, .017, dark, s * .045, .015, -.116, 1, 1.45, .5);
  ball(head, .005, white, s * .04, .026, -.126);
  ball(head, .028, skin, s * .122, -.005, 0, .5, 1, .8);
  box(head, .042, .009, .012, hairM, s * .047, .058, -.114).rotation.z = -s * .08;
}
ball(head, .016, skin, 0, -.018, -.125);
const smile = part(head, new T.TorusGeometry(.033, .0055, 8, 20, Math.PI * .7), dark, 0, -.035, -.115);
smile.rotation.z = Math.PI * 1.15;

const hair = new T.Group(); head.add(hair);
function cap(m, r, cut) {
  const o = part(hair, new T.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, cut), m, 0, .008, .006);
  o.rotation.x = .42; o.scale.y = 1.08; return o;
}
function styleHair() {
  hair.clear();
  const s = STYLES[look.style];
  if (s === 'bald') return;
  if (s === 'cap') {
    cap(shirt, .137, 1.4);
    box(hair, .13, .014, .1, shirt, 0, .068, -.155).rotation.x = .12;
    return;
  }
  cap(hairM, .134, 1.55);
  if (s === 'long') part(hair, new T.CylinderGeometry(.13, .15, .2, 24, 1, true, -1.7, 3.4), hairM, 0, -.07, .008);
  if (s === 'spiky') for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = .02 + (i % 4) * .022, p = V(Math.cos(a) * r, .125 - r * .35, Math.sin(a) * r);
    const c = part(hair, new T.ConeGeometry(.026, .075, 8), hairM, p.x, p.y, p.z);
    c.quaternion.setFromUnitVectors(UP, p.normalize());
  }
}
styleHair();

// Floating mitten hands
const hands = [-1, 1].map(side => {
  const g = new T.Group(); avatar.add(g);
  ball(g, .045, skin, 0, 0, .005, .7, .95, 1.2);
  const thumb = part(g, new T.CapsuleGeometry(.014, .032, 6, 10), skin, -side * .032, .022, -.022);
  thumb.rotation.set(-1, 0, side * .5);
  const cuff = part(g, new T.CylinderGeometry(.033, .033, .03, 20), shirt, 0, 0, .065);
  cuff.rotation.x = Math.PI / 2;
  g.userData.side = side; return g;
});

// ---------- dorm ----------
const dorm = new T.Group();
const Z = .25, S = 5.6, H = 2.8; // room centre, size, height
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}
const planks = canvasTex(512, 512, g => {
  for (let i = 0; i < 8; i++) for (let j = -1; j < 3; j++) {
    g.fillStyle = ['#a9713f', '#b57d48', '#9d6737', '#b98552'][(i * 3 + j + 4) % 4];
    g.fillRect(i * 64, j * 256 + (i * 97) % 256, 62, 254);
  }
});
planks.wrapS = planks.wrapT = T.RepeatWrapping; planks.repeat.set(2, 2);
function plane(w, h, m, x, y, z, rx = 0, ry = 0) {
  const o = part(dorm, new T.PlaneGeometry(w, h), m, x, y, z); o.rotation.set(rx, ry, 0); return o;
}
plane(S, S, mat('#ffffff', { map: planks }), 0, .004, Z, -Math.PI / 2);
plane(S, S, mat('#efe6d6'), 0, H, Z, Math.PI / 2);
const wall = mat('#e9d9b8'), trim = mat('#2f6f73'), wood = mat('#7a4a28');
[[0, Z - S / 2, 0], [0, Z + S / 2, Math.PI], [-S / 2, Z, Math.PI / 2], [S / 2, Z, -Math.PI / 2]].forEach(([x, z, ry]) => {
  plane(S, H, wall, x, H / 2, z, 0, ry);
  const t = plane(S, .8, trim, x, .4, z, 0, ry); t.translateZ(.005);
  const r = box(dorm, S, .05, .04, wood, x, .82, z); r.rotation.y = ry; r.translateZ(.02);
});

// Rug
const rug = part(dorm, new T.CircleGeometry(1.1, 48), mat('#c8473f'), 0, .008, 0); rug.rotation.x = -Math.PI / 2;
const ring = part(dorm, new T.RingGeometry(.75, .87, 48), mat('#f2c14e'), 0, .01, 0); ring.rotation.x = -Math.PI / 2;

// Bed
box(dorm, 1.1, .25, 2.1, wood, -2.2, .2, -1.3);
box(dorm, 1, .18, 2, white, -2.2, .41, -1.3);
box(dorm, 1.04, .06, 1.35, mat('#3d6fd9'), -2.2, .52, -.98);
box(dorm, .7, .12, .38, white, -2.2, .56, -2.05);
box(dorm, 1.12, .8, .1, wood, -2.2, .5, -2.45);

// Desk, shelf, lamp, trophy
box(dorm, .7, .06, 1.3, wood, 2.4, .75, -1.2);
for (const z of [-1.78, -.62]) box(dorm, .6, .72, .06, wood, 2.4, .37, z);
box(dorm, .24, .04, 1.3, wood, 2.66, 1.55, -1.2);
['#d9434e', '#3bb273', '#2f8fe0', '#f2c14e', '#8b5cd6', '#f26a21'].forEach((c, i) =>
  box(dorm, .17, .24 + (i % 3) * .03, .06, mat(c), 2.66, 1.7, -1.75 + i * .075));
const gold = mat('#f2c14e', { metalness: .6, roughness: .3 });
part(dorm, new T.CylinderGeometry(.08, .03, .13, 20), gold, 2.66, 1.73, -.75);
box(dorm, .09, .07, .09, gold, 2.66, 1.605, -.75);
part(dorm, new T.ConeGeometry(.13, .16, 24, 1, true), mat('#fff2cc', { emissive: '#ffcc66', side: T.DoubleSide }), 2.4, 1.18, -1.55);
box(dorm, .025, .34, .025, dark, 2.4, .95, -1.55);
const glow = new T.PointLight('#ffd9a0', 2, 5); glow.position.set(2.3, 1.15, -1.5); dorm.add(glow);
const top = new T.PointLight('#fff4e0', 5, 8); top.position.set(0, 2.5, .3); dorm.add(top);

// Bean bags
ball(dorm, .42, mat('#8b5cd6'), 2.05, .24, 1.9, 1, .65, 1);
ball(dorm, .3, mat('#8b5cd6'), 2.3, .42, 2.15, 1, 1, .8);
ball(dorm, .36, mat('#3bb273'), -2.1, .2, 2.25, 1, .6, 1);

// Window, door, poster
const sky = canvasTex(256, 192, g => {
  const gr = g.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#59a8e8'); gr.addColorStop(1, '#d6f0ff');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 192);
  g.fillStyle = '#5a9a58'; g.beginPath(); g.arc(70, 260, 130, 0, 7); g.arc(220, 240, 90, 0, 7); g.fill();
});
box(dorm, .06, 1.02, 1.42, white, -2.79, 1.65, .6);
plane(1.3, .9, new T.MeshBasicMaterial({ map: sky }), -2.755, 1.65, .6, 0, Math.PI / 2);
box(dorm, .03, .9, .04, white, -2.74, 1.65, .6);
box(dorm, 1, 2.1, .06, wood, -.8, 1.05, 3.03);
ball(dorm, .045, gold, -1.15, 1.05, 2.97);
const sign = canvasTex(512, 256, g => {
  g.fillStyle = '#f26a21'; g.fillRect(0, 0, 512, 256); g.fillStyle = '#fff';
  g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.fillText('MY DORM', 256, 120);
  g.font = '40px sans-serif'; g.fillText('be yourself', 256, 190);
});
plane(.9, .45, new T.MeshBasicMaterial({ map: sign }), 1.55, 1.75, Z - S / 2 + .02);

// Mirror
const MZ = Z - S / 2;
box(dorm, 1.54, 2.14, .04, wood, 0, 1.12, MZ + .02);
const mirrorSpot = new T.Group(); mirrorSpot.position.set(0, 1.12, MZ + .045); dorm.add(mirrorSpot);
import('three/addons/objects/Reflector.js').then(({ Reflector }) => {
  const m = new Reflector(new T.PlaneGeometry(1.4, 2), { textureWidth: 1024, textureHeight: 1460, color: 0xbbbbbb, clipBias: .003 });
  const reflect = m.onBeforeRender;
  // Your own head is hidden from your eyes and shown only in the mirror.
  m.onBeforeRender = (...a) => { head.visible = true; reflect.apply(m, a); head.visible = false; };
  mirrorSpot.add(m);
}).catch(e => console.error('Mirror failed to load', e));

// ---------- follow the player ----------
let on = true, yaw = 0;
const eye = V(), q = new T.Quaternion(), fwd = V(), up = V(), neck = V(), clock = new T.Clock();
head.visible = false;
scene.add(dorm, avatar);

// Hide the engine's controller blocks and hand dots while the mittens are on.
function engineHands(show) {
  for (const c of Forge.controllers()) {
    const { dot, hand, src } = c.userData;
    dot.visible = show && !src?.hand;
    for (const k of hand.children) if ('controller' in k) k.visible = show;
  }
}

Forge.onFrame(() => {
  const dt = Math.min(clock.getDelta(), .05);
  if (!on) return;
  engineHands(false);
  camera.getWorldPosition(eye); camera.getWorldQuaternion(q);

  // Keep a headset player inside the walls.
  if (camera.parent && eye.y < H) {
    const x = T.MathUtils.clamp(eye.x, -2.6, 2.6), z = T.MathUtils.clamp(eye.z, Z - 2.6, Z + 2.6);
    const inXR = Forge.controllers().some(c => c.userData.src);
    if (inXR) { camera.parent.position.x += x - eye.x; camera.parent.position.z += z - eye.z; eye.x = x; eye.z = z; }
  }

  head.position.set(0, -.02, .09).applyQuaternion(q).add(eye);
  head.quaternion.copy(q);

  // Torso turns with the head and stays upright, like 2018.
  fwd.set(0, 0, -1).applyQuaternion(q); up.set(0, 1, 0).applyQuaternion(q);
  fwd.addScaledVector(up, -fwd.y).setY(0);
  if (fwd.lengthSq() > 1e-4) {
    const want = Math.atan2(-fwd.x, -fwd.z);
    let d = Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw));
    d -= d * Math.min(1, dt * 7);
    yaw = want - T.MathUtils.clamp(d, -.6, .6);
  }
  neck.copy(head.position); neck.y -= .145;
  torso.position.copy(neck); torso.rotation.y = yaw;

  hands.forEach(g => {
    const side = g.userData.side;
    const c = Forge.controllers().find(c => c.userData.src?.handedness === (side < 0 ? 'left' : 'right'));
    const src = c && ((c.userData.src.hand && c.userData.hand.joints.wrist) || c.userData.grip);
    if (src) { src.getWorldPosition(g.position); src.getWorldQuaternion(g.quaternion); }
    else {
      g.position.set(side * .27, -.34, -.04).applyAxisAngle(UP, yaw).add(neck);
      g.quaternion.setFromAxisAngle(UP, yaw);
    }
  });
});

// ---------- menu ----------
function save() { try { localStorage.dormLook = JSON.stringify(look); } catch (e) {} }
const cycle = (key, list, apply) => () => { look[key] = (look[key] + 1) % list.length; apply(); save(); };
Forge.tab('Dorm', [
  ['Shirt colour', cycle('shirt', SHIRTS, () => shirt.color.set(SHIRTS[look.shirt]))],
  ['Skin tone', cycle('skin', SKINS, () => skin.color.set(SKINS[look.skin]))],
  ['Hair style', cycle('style', STYLES, styleHair)],
  ['Hair colour', cycle('hair', HAIR, () => hairM.color.set(HAIR[look.hair]))],
  ['Dorm on/off', () => { on = !on; dorm.visible = avatar.visible = on; if (!on) engineHands(true); }],
]);
