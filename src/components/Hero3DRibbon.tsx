import { RotateCcw, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';

interface Hero3DRibbonProps {
  className?: string;
}

const _dummy = new THREE.Object3D();
const _up = new THREE.Vector3(0, 1, 0);
const _tangent = new THREE.Vector3();
const _point = new THREE.Vector3();
const _quat = new THREE.Quaternion();

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };

    let rendererName = '';
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      rendererName = String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? '');
    } else {
      rendererName = String(gl.getParameter(gl.RENDERER) ?? '');
    }

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export default function Hero3DRibbon({ className = '' }: Hero3DRibbonProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pulseImpulseRef = useRef<() => void>(() => {});
  const resetViewRef = useRef<() => void>(() => {});
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const handlePulse = useCallback(() => {
    pulseImpulseRef.current();
  }, []);

  const handleResetView = useCallback(() => {
    resetViewRef.current();
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setWebglUnavailable(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = false;
    renderer.domElement.className = 'block w-full h-full outline-none cursor-grab active:cursor-grabbing';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D glass skill-exchange ribbon sculpture');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0.3, 0.1, 7.6);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    // 3-point studio lighting + subtle chromatic glints for glass iridescence
    const hemiLight = new THREE.HemisphereLight('#93c5fd', '#020617', 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#f0f9ff', 2.6);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 3.1);
    rimLight.position.set(-6, 3, -4);
    scene.add(rimLight);

    const cobaltCoreLight = new THREE.PointLight('#2563eb', 4.5, 16);
    cobaltCoreLight.position.set(-1.5, -1.2, 3.2);
    scene.add(cobaltCoreLight);

    const prismAccentLight = new THREE.PointLight('#a855f7', 2.4, 14);
    prismAccentLight.position.set(2.8, 2.2, 2.4);
    scene.add(prismAccentLight);

    const rectLights: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const topStrip = new THREE.RectAreaLight('#7dd3fc', 4.5, 6, 1.4);
      topStrip.position.set(2.5, 4.2, 3.4);
      topStrip.lookAt(0, 0, 0);
      scene.add(topStrip);
      rectLights.push(topStrip);

      const bottomStrip = new THREE.RectAreaLight('#3b82f6', 3.2, 5, 1.2);
      bottomStrip.position.set(-2.5, -4.0, 2.8);
      bottomStrip.lookAt(0, 0, 0);
      scene.add(bottomStrip);
      rectLights.push(bottomStrip);
    }

    // Multi-part 3D chromatic glass ribbon sculpture group
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    const curvePoints: THREE.Vector3[] = [];
    const sampleSteps = 28;
    for (let i = 0; i <= sampleSteps; i++) {
      const t = i / sampleSteps;
      const y = (t - 0.5) * 6.4;
      const x = Math.sin(t * Math.PI * 2.15 + 0.35) * 1.12;
      const z = Math.cos(t * Math.PI * 2.15 + 0.35) * 0.72;
      curvePoints.push(new THREE.Vector3(x, y, z));
    }
    const ribbonCurve = new THREE.CatmullRomCurve3(curvePoints);

    // Part 1: Outer iridescent clearcoat glass S-tube
    const outerTubeGeo = new THREE.TubeGeometry(ribbonCurve, 140, 0.56, 36, false);
    const outerGlassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c7e2ff'),
      metalness: 0.06,
      roughness: 0.06,
      ior: 1.54,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 1.0,
      iridescenceIOR: 1.46,
      iridescenceThicknessRange: [180, 560],
      reflectivity: 1.0,
      thickness: 1.3,
      attenuationColor: new THREE.Color('#1d4ed8'),
      attenuationDistance: 2.1,
      transmission: isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: isSoftwareGl ? 0.58 : 1.0,
    });
    const outerTubeMesh = new THREE.Mesh(outerTubeGeo, outerGlassMat);
    sculptureGroup.add(outerTubeMesh);

    // Part 2: Intertwined glowing cobalt-cyan inner core spline
    const innerPoints: THREE.Vector3[] = [];
    const innerSteps = 56;
    for (let i = 0; i <= innerSteps; i++) {
      const t = i / innerSteps;
      ribbonCurve.getPointAt(t, _point);
      const spiralAngle = t * Math.PI * 8;
      innerPoints.push(
        new THREE.Vector3(
          _point.x + Math.cos(spiralAngle) * 0.19,
          _point.y,
          _point.z + Math.sin(spiralAngle) * 0.19
        )
      );
    }
    const innerCurve = new THREE.CatmullRomCurve3(innerPoints);
    const innerCoreGeo = new THREE.TubeGeometry(innerCurve, 150, 0.14, 16, false);
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#1d4ed8'),
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 1.4,
      roughness: 0.18,
      metalness: 0.78,
    });
    const innerCoreMesh = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    sculptureGroup.add(innerCoreMesh);

    // Part 3: Segmented prismatic crystal collars wrapping along the S-curve
    const collarCount = 18;
    const collarGeo = new THREE.TorusGeometry(0.58, 0.055, 10, 12);
    const collarMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e0f2fe'),
      metalness: 0.35,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      iridescence: 1.0,
      iridescenceIOR: 1.55,
      iridescenceThicknessRange: [220, 620],
    });
    const collarInstanced = new THREE.InstancedMesh(collarGeo, collarMat, collarCount);
    for (let i = 0; i < collarCount; i++) {
      const t = 0.05 + (i / (collarCount - 1)) * 0.9;
      ribbonCurve.getPointAt(t, _point);
      ribbonCurve.getTangentAt(t, _tangent).normalize();
      _quat.setFromUnitVectors(_up, _tangent);
      _dummy.position.copy(_point);
      _dummy.quaternion.copy(_quat);
      _dummy.rotateX(Math.PI / 2);
      const scalePulse = 0.96 + Math.sin(i * 0.85) * 0.08;
      _dummy.scale.set(scalePulse, scalePulse, 1.15);
      _dummy.updateMatrix();
      collarInstanced.setMatrixAt(i, _dummy.matrix);
    }
    collarInstanced.instanceMatrix.needsUpdate = true;
    collarInstanced.frustumCulled = false;
    sculptureGroup.add(collarInstanced);

    // Part 4: Orbiting time-credit crystal nodes
    const nodeCount = 16;
    const nodeGeo = new THREE.OctahedronGeometry(0.085, 0);
    const nodeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#bae6fd'),
      emissive: new THREE.Color('#0284c7'),
      emissiveIntensity: 0.7,
      metalness: 0.3,
      roughness: 0.12,
      iridescence: 1.0,
      clearcoat: 1.0,
    });
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodeInstanced.frustumCulled = false;
    sculptureGroup.add(nodeInstanced);

    const nodeSeeds = Array.from({ length: nodeCount }, (_, idx) => ({
      angle: (idx / nodeCount) * Math.PI * 2,
      radius: 1.45 + (idx % 4) * 0.34,
      yBase: ((idx / (nodeCount - 1)) - 0.5) * 4.8,
      speed: 0.25 + (idx % 5) * 0.07,
      scale: 0.7 + (idx % 3) * 0.3,
    }));

    const updateOrbitNodes = (elapsed: number) => {
      for (let i = 0; i < nodeCount; i++) {
        const seed = nodeSeeds[i];
        const a = seed.angle + elapsed * seed.speed;
        _dummy.position.set(
          Math.cos(a) * seed.radius,
          seed.yBase + Math.sin(elapsed * 0.9 + i) * 0.18,
          Math.sin(a) * (seed.radius * 0.65)
        );
        _dummy.rotation.set(elapsed * 0.6 + i, elapsed * 0.8, 0);
        _dummy.scale.setScalar(seed.scale);
        _dummy.updateMatrix();
        nodeInstanced.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstanced.instanceMatrix.needsUpdate = true;
    };
    updateOrbitNodes(0);

    // Controls: allow smooth orbit drag without hijacking vertical page scroll
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.72;
    controls.target.set(0, 0, 0);
    controls.update();

    let pointerX = 0;
    let pointerY = 0;
    let spinImpulse = 0;
    let spinAngle = 0;
    let lastInteractionTime = performance.now();

    pulseImpulseRef.current = () => {
      spinImpulse = Math.min(spinImpulse + 3.2, 6.5);
      lastInteractionTime = performance.now();
    };

    resetViewRef.current = () => {
      camera.position.set(0.3, 0.1, 7.6);
      controls.target.set(0, 0, 0);
      controls.update();
      spinImpulse = 1.6;
      pointerX = 0;
      pointerY = 0;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handlePointerLeave = () => {
      pointerX = 0;
      pointerY = 0;
    };

    let pointerDownPos = { x: 0, y: 0 };
    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastInteractionTime = performance.now();
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist < 6) {
        pulseImpulseRef.current();
      }
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    let disposed = false;
    let contextLost = false;
    let rafId = 0;
    let timerId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 0;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
    };

    const handleContextRestored = () => {
      contextLost = false;
      lastTime = performance.now();
      scheduleNextTick();
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = Math.max(Math.floor(entry.contentRect.width), 100);
      const nextHeight = Math.max(Math.floor(entry.contentRect.height), 100);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
      if (prefersReducedMotion) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const afterDraw = (callback: () => void) => {
      const gl = renderer.getContext();
      if (gl instanceof WebGL2RenderingContext) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.TIMEOUT_EXPIRED) {
              timerId = window.setTimeout(poll, 16);
              return;
            }
            gl.deleteSync(sync);
            timerId = window.setTimeout(callback, 80);
          };
          timerId = window.setTimeout(poll, 16);
          return;
        }
      }
      timerId = window.setTimeout(callback, 80);
    };

    const tick = () => {
      if (disposed || contextLost) return;

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (!prefersReducedMotion) {
        const idleWeight = now - lastInteractionTime > 1200 ? 0.28 : 0.06;
        spinImpulse = THREE.MathUtils.damp(spinImpulse, 0, 3.2, dt);
        spinAngle += (idleWeight + spinImpulse) * dt;

        sculptureGroup.rotation.y = spinAngle + THREE.MathUtils.damp(
          sculptureGroup.rotation.y - spinAngle,
          pointerX * 0.28,
          4,
          dt
        );
        sculptureGroup.rotation.x = THREE.MathUtils.damp(
          sculptureGroup.rotation.x,
          pointerY * 0.18,
          4,
          dt
        );
        sculptureGroup.position.y = Math.sin(elapsed * 0.85) * 0.14;

        updateOrbitNodes(elapsed);
      }

      controls.update();
      renderer.render(scene, camera);

      if (!prefersReducedMotion) {
        scheduleNextTick();
      }
    };

    function scheduleNextTick() {
      if (disposed || contextLost) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    }

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      scheduleNextTick();
    }

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      outerTubeGeo.dispose();
      outerGlassMat.dispose();
      innerCoreGeo.dispose();
      innerCoreMat.dispose();
      collarGeo.dispose();
      collarMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      envTarget.dispose();
      pmrem.dispose();
      rectLights.forEach((l) => l.dispose());
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        className={`relative w-full h-full min-h-[380px] flex items-center justify-center ${className}`}
      >
        <svg
          viewBox="0 0 360 440"
          className="w-full max-w-[340px] h-auto drop-shadow-[0_0_40px_rgba(56,189,248,0.35)]"
          aria-label="3D iridescent ribbon sculpture illustration"
        >
          <defs>
            <linearGradient id="ribbonFallback" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="45%" stopColor="#1D4ED8" />
              <stop offset="75%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
          </defs>
          <path
            d="M170,20 C260,80 90,150 185,220 C275,285 95,355 180,420"
            fill="none"
            stroke="url(#ribbonFallback)"
            strokeWidth="52"
            strokeLinecap="round"
          />
          <path
            d="M170,20 C260,80 90,150 185,220 C275,285 95,355 180,420"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="12"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full min-h-[380px] lg:min-h-[500px] ${className}`}>
      <div ref={mountRef} className="w-full h-full min-h-[380px] lg:min-h-[500px]" />

      {/* Compact non-blur interactive HUD overlay */}
      <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handlePulse}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#071430]/90 border border-blue-400/30 text-xs font-medium text-sky-200 hover:border-sky-300/60 hover:text-white transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-sky-400" />
          <span>Spin Impulse</span>
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset 3D camera view"
          className="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#071430]/90 border border-blue-400/30 text-xs font-medium text-slate-300 hover:border-sky-300/60 hover:text-white transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
}
