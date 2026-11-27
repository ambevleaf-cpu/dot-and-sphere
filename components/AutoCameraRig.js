import * as THREE from 'three';

/** Auto-controlled continuous closed-loop camera choreography (zero manual controls). */
export function createAutoCameraRig(camera) {
  const positionPath = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 3.8, 17.5),      // Stage 1: Wide Origin Dot & AI Photo
      new THREE.Vector3(15.2, 2.6, 12.2),   // East: Cloud Server Cluster & Cloud Photo
      new THREE.Vector3(5.6, 1.5, 6.4),     // Stage 2: Close-up Core Software Sphere
      new THREE.Vector3(-15.8, 2.6, 11.4),  // West: Security Shield Vault & Photo
      new THREE.Vector3(-14.6, 2.4, -13.6), // North-West: Analytics Telemetry Towers
      new THREE.Vector3(0, 5.4, -18.8),     // North: Global Photo & Constellation Overview
      new THREE.Vector3(14.6, 2.4, -13.6),  // North-East: Edge Devices & Mobile Photo
    ],
    true,
    'catmullrom',
    0.5
  );

  const targetPath = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(9.5, 0.2, 3.8),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-9.5, 0.2, 3.5),
      new THREE.Vector3(-8.5, -0.4, -8.5),
      new THREE.Vector3(0, 1.0, -4.0),
      new THREE.Vector3(8.5, 0.2, -8.5),
    ],
    true,
    'catmullrom',
    0.5
  );

  const lookTarget = new THREE.Vector3();

  return {
    update(t) {
      // Smooth 56-second full architectural tour
      const u = (t * 0.0178) % 1;
      camera.position.copy(positionPath.getPointAt(u));
      lookTarget.copy(targetPath.getPointAt(u));
      lookTarget.x += Math.sin(t * 0.28) * 0.35;
      lookTarget.y += Math.cos(t * 0.22) * 0.25;
      camera.lookAt(lookTarget);
    },
  };
}
