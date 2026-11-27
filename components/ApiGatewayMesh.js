import * as THREE from 'three';

/** API Gateway & Microservice Fiber-Optic Streams linking Core Sphere to all SaaS hubs. */
export function createApiGatewayMesh(mats, targetAnchors) {
  const group = new THREE.Group();
  const streams = [];

  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: 0x93c5fd,
    metalness: 0.1,
    roughness: 0.15,
    transmission: 0.72,
    transparent: true,
    opacity: 0.48,
  });

  targetAnchors.forEach((anchor, idx) => {
    const mid = anchor.clone().multiplyScalar(0.5);
    mid.y += idx % 2 === 0 ? 2.6 : -1.8;

    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), mid, anchor]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.045, 10, false), tubeMat);
    group.add(tube);

    // Three pulsing cobalt data packets per conduit
    for (let p = 0; p < 3; p++) {
      const packet = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), mats.cobalt);
      group.add(packet);
      streams.push({
        curve,
        mesh: packet,
        speed: 0.24 + idx * 0.03,
        offset: p / 3 + idx * 0.17,
        reverse: p % 2 === 1,
      });
    }
  });

  return {
    group,
    update(t) {
      streams.forEach((s) => {
        let u = (t * s.speed + s.offset) % 1;
        if (s.reverse) u = 1 - u;
        s.mesh.position.copy(s.curve.getPointAt(u));
      });
    },
  };
}
