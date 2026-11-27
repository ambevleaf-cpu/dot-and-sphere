import * as THREE from 'three';

/** Stage 3: Floating 3D Spatial Photo Panels showcasing zero-text SaaS pillars. */
export function createPhotoPanels(mats) {
  const group = new THREE.Group();
  const textureLoader = new THREE.TextureLoader();

  const specs = [
    { url: './images/cloud.jpg', pos: new THREE.Vector3(12.2, 5.4, 7.2), rotY: -0.78 },
    { url: './images/ai.jpg', pos: new THREE.Vector3(0.0, 5.8, 9.8), rotY: 0.0 },
    { url: './images/security.jpg', pos: new THREE.Vector3(-12.6, 5.4, 7.2), rotY: 0.85 },
    { url: './images/analytics.jpg', pos: new THREE.Vector3(-12.2, 5.2, -10.5), rotY: 2.35 },
    { url: './images/mobile.jpg', pos: new THREE.Vector3(12.2, 5.2, -10.5), rotY: -2.35 },
    { url: './images/global.jpg', pos: new THREE.Vector3(0.0, 6.0, -13.5), rotY: Math.PI },
  ];

  const panels = [];
  specs.forEach((spec, idx) => {
    const panelGroup = new THREE.Group();
    panelGroup.position.copy(spec.pos);
    panelGroup.rotation.y = spec.rotY;

    const tex = textureLoader.load(spec.url);
    tex.colorSpace = THREE.SRGBColorSpace;

    const photoMeshFront = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.75),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    photoMeshFront.position.z = 0.055;
    panelGroup.add(photoMeshFront);

    // Mirror photo on reverse face so panels never show a blank dark back during 360° fly-through
    const photoMeshBack = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 2.75),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    photoMeshBack.position.z = -0.055;
    photoMeshBack.rotation.y = Math.PI;
    panelGroup.add(photoMeshBack);

    const frameMesh = new THREE.Mesh(new THREE.BoxGeometry(4.58, 2.93, 0.09), mats.pearl);
    panelGroup.add(frameMesh);

    const accentBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.14), mats.cobalt);
    accentBar.position.set(0, -1.49, 0);
    panelGroup.add(accentBar);

    group.add(panelGroup);
    panels.push({ group: panelGroup, baseY: spec.pos.y, phase: idx * 1.15 });
  });

  return {
    group,
    update(t) {
      panels.forEach((p) => {
        p.group.position.y = p.baseY + Math.sin(t * 0.9 + p.phase) * 0.22;
      });
    },
  };
}
