import * as THREE from 'three';

/** Stage 4: Global Scale Constellation with worldwide orbital delivery arcs. */
export function createGlobalConstellation(mats) {
  const group = new THREE.Group();
  const nodes = [];

  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const dist = 17 + (i % 3) * 2.2;
    const pos = new THREE.Vector3(
      Math.cos(angle) * dist,
      Math.sin(angle * 2) * 2.6,
      Math.sin(angle) * dist
    );
    const s = new THREE.Mesh(
      new THREE.SphereGeometry(0.28 + (i % 3) * 0.1, 24, 24),
      i % 3 === 0 ? mats.cobalt : mats.silver
    );
    s.position.copy(pos);
    group.add(s);
    nodes.push(pos);
  }

  // Sweeping geodesic arcs bridging distant global edge nodes
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.26,
  });

  for (let i = 0; i < 10; i++) {
    const start = nodes[i * 2];
    const end = nodes[(i * 2 + 7) % nodes.length];
    const apex = start.clone().add(end).multiplyScalar(0.5);
    apex.y += 4.2 + (i % 2) * 1.8;

    const arcCurve = new THREE.CatmullRomCurve3([start, apex, end]);
    const arcTube = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 32, 0.025, 8, false), arcMat);
    group.add(arcTube);
  }

  return {
    group,
    update(t) {
      group.rotation.y = -t * 0.032;
    },
  };
}
