import * as THREE from 'three';

/** Stage 1: Expanding global dot-matrix cloud and undulating architectural telemetry floor. */
export function createDotNetwork() {
  const group = new THREE.Group();
  const cCobalt = new THREE.Color(0x2563eb);
  const cSilver = new THREE.Color(0x94a3b8);

  // Spherical ambient telemetry dot field
  const dotCount = 1600;
  const dotGeo = new THREE.BufferGeometry();
  const dotPositions = new Float32Array(dotCount * 3);
  const dotColors = new Float32Array(dotCount * 3);

  for (let i = 0; i < dotCount; i++) {
    const radius = 18 + Math.random() * 24;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dotPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    dotPositions[i * 3 + 1] = radius * Math.cos(phi) * 0.52;
    dotPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

    const mix = Math.random() > 0.35 ? cSilver : cCobalt;
    dotColors[i * 3] = mix.r;
    dotColors[i * 3 + 1] = mix.g;
    dotColors[i * 3 + 2] = mix.b;
  }
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
  dotGeo.setAttribute('color', new THREE.BufferAttribute(dotColors, 3));

  const dotField = new THREE.Points(
    dotGeo,
    new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0.78 })
  );
  group.add(dotField);

  // Architectural wave dot-grid floor
  const gridCols = 38;
  const spacing = 1.45;
  const floorCount = gridCols * gridCols;
  const floorGeo = new THREE.BufferGeometry();
  const floorPos = new Float32Array(floorCount * 3);
  const floorColors = new Float32Array(floorCount * 3);
  const baseCoords = [];

  let idx = 0;
  const half = ((gridCols - 1) * spacing) / 2;
  for (let x = 0; x < gridCols; x++) {
    for (let z = 0; z < gridCols; z++) {
      const px = x * spacing - half;
      const pz = z * spacing - half;
      floorPos[idx * 3] = px;
      floorPos[idx * 3 + 1] = -4.9;
      floorPos[idx * 3 + 2] = pz;
      baseCoords.push({ x: px, z: pz });

      const dist = Math.hypot(px, pz);
      const col = dist < 14 ? cCobalt : cSilver;
      floorColors[idx * 3] = col.r;
      floorColors[idx * 3 + 1] = col.g;
      floorColors[idx * 3 + 2] = col.b;
      idx++;
    }
  }
  floorGeo.setAttribute('position', new THREE.BufferAttribute(floorPos, 3));
  floorGeo.setAttribute('color', new THREE.BufferAttribute(floorColors, 3));

  const floorGrid = new THREE.Points(
    floorGeo,
    new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, opacity: 0.45 })
  );
  group.add(floorGrid);

  return {
    group,
    update(t) {
      group.rotation.y = t * 0.02;
      const posAttr = floorGeo.getAttribute('position');
      for (let i = 0; i < floorCount; i++) {
        const { x, z } = baseCoords[i];
        const wave = Math.sin(x * 0.22 + t * 0.9) * Math.cos(z * 0.22 + t * 0.7) * 0.28;
        posAttr.setY(i, -4.9 + wave);
      }
      posAttr.needsUpdate = true;
    },
  };
}
