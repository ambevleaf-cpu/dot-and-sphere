import * as THREE from 'three';

/** Real-Time SaaS Analytics & Telemetry Towers: 4x4 kinetic frosted-glass & cobalt prisms. */
export function createAnalyticsPulseTowers(mats, position = new THREE.Vector3(-8.5, -2.2, -9.5)) {
  const group = new THREE.Group();
  group.position.copy(position);

  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.18, 4.2), mats.silver);
  basePlate.position.y = -0.15;
  group.add(basePlate);

  const towers = [];
  const size = 4;
  const step = 0.92;
  const offset = ((size - 1) * step) / 2;

  for (let x = 0; x < size; x++) {
    for (let z = 0; z < size; z++) {
      const px = x * step - offset;
      const pz = z * step - offset;

      const columnGroup = new THREE.Group();
      columnGroup.position.set(px, 0, pz);

      const prism = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.0, 0.46), mats.frostedGlass);
      prism.position.y = 0.5;
      columnGroup.add(prism);

      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(0.48, 0.12, 0.48),
        (x + z) % 2 === 0 ? mats.cobalt : mats.silver
      );
      cap.position.y = 1.06;
      columnGroup.add(cap);

      group.add(columnGroup);
      towers.push({ prism, cap, x, z, phase: x * 0.65 + z * 0.45 });
    }
  }

  return {
    group,
    anchor: position.clone().add(new THREE.Vector3(0, 1.4, 0)),
    update(t) {
      group.rotation.y = Math.sin(t * 0.18) * 0.22;
      towers.forEach((tw) => {
        const h = 0.8 + (Math.sin(t * 1.5 + tw.phase) * 0.5 + 0.5) * 2.1;
        tw.prism.scale.y = h;
        tw.prism.position.y = h * 0.5;
        tw.cap.position.y = h + 0.06;
      });
    },
  };
}
