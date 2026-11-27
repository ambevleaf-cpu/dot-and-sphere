import * as THREE from 'three';

/** Stage 2: Core Software Sphere with inner Origin Dot, gyro rings, and orbiting compute nodes. */
export function createCoreSphere(mats) {
  const group = new THREE.Group();

  const originDot = new THREE.Mesh(new THREE.SphereGeometry(0.65, 48, 48), mats.cobalt);
  group.add(originDot);

  const outerSphere = new THREE.Mesh(new THREE.SphereGeometry(2.35, 64, 64), mats.glassSphere);
  group.add(outerSphere);

  const lattice = new THREE.Mesh(new THREE.IcosahedronGeometry(2.78, 2), mats.wireCobalt);
  group.add(lattice);

  const rings = [];
  const ringConfigs = [
    { r: 3.45, tube: 0.036, rx: 0.5, ry: 0.2, rz: 0.1 },
    { r: 4.15, tube: 0.028, rx: -0.7, ry: 0.4, rz: -0.3 },
    { r: 4.85, tube: 0.022, rx: 0.2, ry: -0.8, rz: 0.5 },
  ];
  ringConfigs.forEach((cfg) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(cfg.r, cfg.tube, 24, 128), mats.silver);
    ring.rotation.set(cfg.rx, cfg.ry, cfg.rz);
    group.add(ring);
    rings.push(ring);
  });

  const orbitingNodes = [];
  for (let i = 0; i < 12; i++) {
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.15 + (i % 3) * 0.045, 24, 24),
      i % 2 === 0 ? mats.cobalt : mats.silver
    );
    group.add(node);
    orbitingNodes.push({
      mesh: node,
      radius: 3.45 + (i % 3) * 0.7,
      speed: 0.26 + (i % 4) * 0.08,
      offset: (i / 12) * Math.PI * 2,
      tilt: ((i % 5) - 2) * 0.34,
    });
  }

  return {
    group,
    update(t) {
      originDot.scale.setScalar(1 + Math.sin(t * 2.2) * 0.09);
      lattice.rotation.y = t * 0.12;
      lattice.rotation.x = t * 0.07;

      rings[0].rotation.z += 0.004;
      rings[1].rotation.x -= 0.003;
      rings[2].rotation.y += 0.0035;

      orbitingNodes.forEach((n) => {
        const a = t * n.speed + n.offset;
        n.mesh.position.set(
          Math.cos(a) * n.radius,
          Math.sin(a) * Math.sin(n.tilt) * n.radius * 0.6,
          Math.sin(a) * n.radius
        );
      });
    },
  };
}
