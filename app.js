import * as THREE from 'three';
import { createMaterials } from './components/materials.js';
import { createDotNetwork } from './components/DotNetwork.js';
import { createCoreSphere } from './components/CoreSphere.js';
import { createCloudServerCluster } from './components/CloudServerCluster.js';
import { createSecurityShieldVault } from './components/SecurityShieldVault.js';
import { createAnalyticsPulseTowers } from './components/AnalyticsPulseTowers.js';
import { createEdgeDevicesShowcase } from './components/EdgeDevicesShowcase.js';
import { createApiGatewayMesh } from './components/ApiGatewayMesh.js';
import { createPhotoPanels } from './components/PhotoPanels.js';
import { createGlobalConstellation } from './components/GlobalConstellation.js';
import { createAutoCameraRig } from './components/AutoCameraRig.js';

let navigatingToService = false;

function goToServicePage() {
  if (navigatingToService) return;
  navigatingToService = true;
  const curtain = document.getElementById('transition-curtain');
  if (curtain) curtain.classList.add('active');
  setTimeout(() => {
    window.location.assign('/services');
  }, 380);
}

const exploreBtn = document.getElementById('explore-services-btn');
if (exploreBtn) {
  exploreBtn.addEventListener('click', goToServicePage);
}

function showWebGLFallback() {
  const fb = document.getElementById('webgl-fallback');
  if (fb) fb.hidden = false;
}

try {
  // --- Renderer & Studio Scene (Clean Architectural Pearl/Silver + Cobalt Blue) ---
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.setAttribute(
    'aria-label',
    'Interactive 3D cloud, AI, security, analytics, and global SaaS architecture scene'
  );
  document.body.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f6fa);
  scene.fog = new THREE.FogExp2(0xf4f6fa, 0.0145);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 220);

  function syncViewport() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    const aspect = w / h;
    camera.aspect = aspect;
    // Widen FOV cleanly on portrait phones so upper panels remain framed inside the viewport
    camera.fov = aspect < 0.85 ? 58 : 45;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  syncViewport();

  // --- Studio Lighting ---
  scene.add(new THREE.AmbientLight(0xffffff, 1.35));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
  keyLight.position.set(14, 20, 14);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 1.25);
  fillLight.position.set(-16, 10, -12);
  scene.add(fillLight);

  const cobaltRim = new THREE.PointLight(0x2563eb, 9, 50);
  cobaltRim.position.set(0, 4, 0);
  scene.add(cobaltRim);

  // --- Assemble Modular 3D SaaS Components ---
  const mats = createMaterials();

  const dotNetwork = createDotNetwork();
  const coreSphere = createCoreSphere(mats);
  const cloudCluster = createCloudServerCluster(mats);
  const securityVault = createSecurityShieldVault(mats);
  const analyticsTowers = createAnalyticsPulseTowers(mats);
  const edgeDevices = createEdgeDevicesShowcase(mats);
  const apiMesh = createApiGatewayMesh(mats, [
    cloudCluster.anchor,
    securityVault.anchor,
    analyticsTowers.anchor,
    edgeDevices.anchor,
  ]);
  const photoPanels = createPhotoPanels(mats);
  const globalConstellation = createGlobalConstellation(mats);
  const cameraRig = createAutoCameraRig(camera);

  const modules = [
    dotNetwork,
    coreSphere,
    cloudCluster,
    securityVault,
    analyticsTowers,
    edgeDevices,
    apiMesh,
    photoPanels,
    globalConstellation,
  ];

  modules.forEach((mod) => scene.add(mod.group));

  // --- Auto-Controlled Animation Loop ---
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    cameraRig.update(t);
    modules.forEach((mod) => mod.update(t));

    renderer.render(scene, camera);
  }

  animate();
  window.addEventListener('resize', syncViewport);
} catch (err) {
  console.error('[3d-home] WebGL initialization failed:', err);
  showWebGLFallback();
}

// --- Scroll-Down Transition from Home (/) to canonical Services (/services) ---
let wheelAccum = 0;
let wheelResetTimer = null;
let touchStartY = null;

window.addEventListener('scroll', () => {
  if (window.scrollY > 24) {
    goToServicePage();
  }
}, { passive: true });

window.addEventListener('wheel', (e) => {
  if (e.deltaY > 0) {
    wheelAccum += e.deltaY;
    clearTimeout(wheelResetTimer);
    wheelResetTimer = setTimeout(() => { wheelAccum = 0; }, 500);
    if (wheelAccum >= 50) {
      goToServicePage();
    }
  }
}, { passive: true });

window.addEventListener('touchstart', (e) => {
  touchStartY = e.touches[0]?.clientY ?? null;
}, { passive: true });

window.addEventListener('touchmove', (e) => {
  if (touchStartY === null) return;
  const currentY = e.touches[0]?.clientY ?? touchStartY;
  if (touchStartY - currentY >= 45) {
    goToServicePage();
  }
}, { passive: true });

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') {
    goToServicePage();
  }
});
