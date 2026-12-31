// Copy this file, rename the app, and load it with "Load plugin". It shows up in the X menu.
let timer = 0;

Forge.app('My App', {
  start() {
    // runs once when the app opens
    const me = Forge.camera.getWorldPosition(new Forge.THREE.Vector3());
    Forge.put('cube', new Forge.THREE.Vector3(me.x, 1, me.z - 1), { c: '#9dffb0' });
    Forge.say('My App is running');
    timer = 0;
  },
  update(dt) {
    // runs every frame while the app is open
    timer += dt;
  },
  stop() {
    // clean up anything you added to Forge.scene yourself
  }
});
