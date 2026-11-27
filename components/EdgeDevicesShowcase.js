import * as THREE from 'three';

/** Multi-Platform SaaS Edge Devices: unbranded spatial display, tablet slab & mobile glass slate. */
export function createEdgeDevicesShowcase(mats, position = new THREE.Vector3(8.5, -1.4, -9.5)) {
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = -0.65;

  // Pedestal ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.04, 16, 64), mats.silver);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.25;
  group.add(ring);

  // Desktop spatial monolith
  const desktop = new THREE.Group();
  const deskFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.55, 0.08), mats.silver);
  const deskScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.42, 1.38), mats.cobaltGlow);
  deskScreen.position.z = 0.045;
  const deskStand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.7, 0.08), mats.darkSilver);
  deskStand.position.y = -0.95;
  desktop.add(deskFrame, deskScreen, deskStand);
  desktop.position.set(0, 0.25, -0.35);
  group.add(desktop);

  // Tablet slab
  const tablet = new THREE.Group();
  const tabFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.5, 0.06), mats.silver);
  const tabScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.02, 1.36), mats.frostedGlass);
  tabScreen.position.z = 0.035;
  tablet.add(tabFrame, tabScreen);
  tablet.position.set(-1.55, -0.15, 0.55);
  tablet.rotation.y = 0.38;
  group.add(tablet);

  // Mobile glass slate
  const mobile = new THREE.Group();
  const mobFrame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.24, 0.05), mats.silver);
  const mobScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 1.14), mats.cobalt);
  mobScreen.position.z = 0.03;
  mobile.add(mobFrame, mobScreen);
  mobile.position.set(1.55, -0.25, 0.65);
  mobile.rotation.y = -0.38;
  group.add(mobile);

  return {
    group,
    anchor: position.clone(),
    update(t) {
      desktop.position.y = 0.25 + Math.sin(t * 1.1) * 0.1;
      tablet.position.y = -0.15 + Math.sin(t * 1.3 + 1.2) * 0.12;
      mobile.position.y = -0.25 + Math.sin(t * 1.5 + 2.4) * 0.14;
    },
  };
}
