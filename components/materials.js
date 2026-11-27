import * as THREE from 'three';

/** Shared Pearl / Silver + Cobalt Blue architectural materials for dot and sphere. */
export function createMaterials() {
  return {
    silver: new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.86,
      roughness: 0.18,
    }),
    darkSilver: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.24,
    }),
    pearl: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.15,
      roughness: 0.25,
    }),
    cobalt: new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      emissive: 0x1e40af,
      emissiveIntensity: 0.6,
      metalness: 0.45,
      roughness: 0.18,
    }),
    cobaltGlow: new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.85,
    }),
    glassSphere: new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      metalness: 0.05,
      roughness: 0.06,
      transmission: 0.82,
      thickness: 1.4,
      ior: 1.45,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: 0xf0f9ff,
      metalness: 0.08,
      roughness: 0.22,
      transmission: 0.65,
      thickness: 0.6,
      ior: 1.4,
      transparent: true,
      opacity: 0.85,
    }),
    wireCobalt: new THREE.MeshBasicMaterial({
      color: 0x3b82f6,
      wireframe: true,
      transparent: true,
      opacity: 0.2,
    }),
  };
}
