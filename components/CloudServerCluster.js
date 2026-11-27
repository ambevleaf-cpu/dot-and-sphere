import * as THREE from 'three';

/** Multi-region Cloud Server Cluster: radial pearl/silver blades & orbiting container pods. */
export function createCloudServerCluster(mats, position = new THREE.Vector3(11, -1.2, 4)) {
  const group = new THREE.Group();
  group.position.copy(position);

  // Architectural glass & silver plinth
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 0.22, 48), mats.silver);
  baseRing.position.y = -1.35;
  group.add(baseRing);

  const glassDeck = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.1, 48), mats.frostedGlass);
  glassDeck.position.y = -1.18;
  group.add(glassDeck);

  // Radial server blades
  const blades = [];
  const bladeCount = 10;
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2;
    const bladeGroup = new THREE.Group();
    bladeGroup.position.set(Math.cos(angle) * 1.55, 0, Math.sin(angle) * 1.55);
    bladeGroup.rotation.y = -angle;

    const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.1, 0.14), mats.pearl);
    bladeGroup.add(body);

    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.66, 2.14, 0.05), mats.silver);
    spine.position.z = -0.05;
    bladeGroup.add(spine);

    const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.55, 0.16), mats.cobalt);
    ledStrip.position.x = 0.24;
    bladeGroup.add(ledStrip);

    group.add(bladeGroup);
    blades.push({ mesh: bladeGroup, phase: i * 0.6 });
  }

  // Central cooling/compute column & orbiting container pods
  const coreColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.6, 32), mats.glassSphere);
  group.add(coreColumn);

  const pods = [];
  for (let i = 0; i < 6; i++) {
    const pod = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      i % 2 === 0 ? mats.cobalt : mats.silver
    );
    group.add(pod);
    pods.push({ mesh: pod, offset: (i / 6) * Math.PI * 2, yBase: 1.5 + (i % 2) * 0.4 });
  }

  return {
    group,
    anchor: position.clone(),
    update(t) {
      group.rotation.y = t * 0.12;
      blades.forEach((b) => {
        b.mesh.position.y = Math.sin(t * 1.4 + b.phase) * 0.08;
      });
      pods.forEach((p, idx) => {
        const a = t * 0.7 + p.offset;
        const r = 1.05 + (idx % 2) * 0.35;
        p.mesh.position.set(Math.cos(a) * r, p.yBase + Math.sin(t * 1.8 + idx) * 0.15, Math.sin(a) * r);
        p.mesh.rotation.x = t * 0.6;
        p.mesh.rotation.y = t * 0.8;
      });
    },
  };
}
