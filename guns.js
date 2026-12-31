// Guns plugin for NyaForge: adds a Guns tab. Toy game guns, fire in Play mode.
const T = Forge.THREE;
const guns = { Pistol: [1, 0, .12, '#444a55'], Shotgun: [8, .09, .3, '#7a4a2a'], Blaster: [3, .02, .22, '#22c7d6'] };
let current = null, model = null, hand = null;

function holster() { model?.removeFromParent(); model = current = null; }
function equip(name) {
  holster();
  current = guns[name];
  const [, , len, color] = current;
  model = new T.Group();
  const mat = new T.MeshStandardMaterial({ color, metalness: .7, roughness: .35 });
  const barrel = new T.Mesh(new T.BoxGeometry(.035, .045, len), mat);
  barrel.position.z = -len / 2;
  const grip = new T.Mesh(new T.BoxGeometry(.03, .09, .04), mat);
  grip.position.set(0, -.055, -.02); grip.rotation.x = -.25;
  model.add(barrel, grip);
  const right = Forge.controllers().find(c => c.userData.src?.handedness === 'right');
  if (right) { hand = right; right.add(model); }
  else { hand = null; Forge.camera.add(model); model.position.set(.18, -.16, -.35); }
}

Forge.onTrigger('guns', (origin, dir, controller) => {
  if (!current || !Forge.isTesting() || (controller && controller !== hand)) return false;
  const [pellets, spread] = current;
  for (let i = 0; i < pellets; i++) {
    const d = dir.clone();
    d.x += (Math.random() - .5) * spread; d.y += (Math.random() - .5) * spread; d.z += (Math.random() - .5) * spread;
    d.normalize();
    const end = Forge.fire(origin, d) ?? origin.clone().addScaledVector(d, 15);
    const from = model.localToWorld(new T.Vector3(0, 0, -current[2]));
    const tracer = new T.Line(new T.BufferGeometry().setFromPoints([from, end]), new T.LineBasicMaterial({ color: '#fff27a' }));
    tracer.userData.life = .06;
    Forge.fx.add(tracer);
  }
  return true;
});

Forge.tab('Guns', [...Object.keys(guns).map(n => [n, () => equip(n)]), ['Holster', holster]]);
