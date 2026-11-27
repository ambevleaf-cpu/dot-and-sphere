import * as THREE from 'three';

/** Zero-Trust Security Vault: concentric crystal dome, hexagonal silver armor rings & encrypted core. */
export function createSecurityShieldVault(mats, position = new THREE.Vector3(-11, -0.8, 3.5)) {
  const group = new THREE.Group();
  group.position.copy(position);

  // Encrypted cobalt crystal core
  const vaultCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mats.cobalt);
  group.add(vaultCore);

  // Translucent glass dome shield
  const shieldShell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 1), mats.frostedGlass);
  group.add(shieldShell);

  const shieldWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.82, 1), mats.wireCobalt);
  group.add(shieldWire);

  // Counter-rotating hexagonal silver armor rings
  const hexRingA = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.075, 6, 6), mats.silver);
  hexRingA.rotation.x = 0.6;
  group.add(hexRingA);

  const hexRingB = new THREE.Mesh(new THREE.TorusGeometry(2.72, 0.055, 6, 6), mats.darkSilver);
  hexRingB.rotation.y = 0.8;
  group.add(hexRingB);

  // Guard nodes
  const guardNodes = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.cobalt);
    node.position.set(Math.cos(a) * 2.35, 0, Math.sin(a) * 2.35);
    hexRingA.add(node);
    guardNodes.push(node);
  }

  return {
    group,
    anchor: position.clone(),
    update(t) {
      vaultCore.rotation.y = t * 0.5;
      vaultCore.rotation.z = t * 0.25;
      shieldShell.rotation.y = -t * 0.15;
      shieldWire.rotation.y = -t * 0.15;

      hexRingA.rotation.z = t * 0.32;
      hexRingA.rotation.x = 0.6 + Math.sin(t * 0.4) * 0.25;
      hexRingB.rotation.z = -t * 0.24;
      hexRingB.rotation.y = 0.8 + Math.cos(t * 0.35) * 0.25;
    },
  };
}
