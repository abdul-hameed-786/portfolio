import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export interface HeroPrismWebGLProps {
  /** Target rotation angles in degrees synced from HeroStage3D pointer/keyboard controls */
  targetRotation: { x: number; y: number };
  /** Called if WebGL2 cannot be initialized so parent falls back cleanly to CSS 3D stage */
  onUnavailable: () => void;
  /** Respect OS prefers-reduced-motion by disabling damping glide and subtle breathing */
  reducedMotion: boolean;
}

const _dummy = new THREE.Object3D();

function detectSoftwareGl(): { available: boolean; isSoftwareGl: boolean } {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return { available: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { available: true, isSoftwareGl };
  } catch {
    return { available: false, isSoftwareGl: true };
  }
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.04, size / 2, size / 2, size * 0.5);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
    grad.addColorStop(0.45, 'rgba(7, 9, 15, 0.52)');
    grad.addColorStop(1, 'rgba(7, 9, 15, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createBeamCylinder(
  start: THREE.Vector3,
  end: THREE.Vector3,
  radius: number,
  color: number,
  opacity: number,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 10, 1, true);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(start).addScaledVector(direction, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return mesh;
}

export default function HeroPrismWebGL({
  targetRotation,
  onUnavailable,
  reducedMotion,
}: HeroPrismWebGLProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(targetRotation);
  const reducedMotionRef = useRef(reducedMotion);
  const onUnavailableRef = useRef(onUnavailable);
  const requestRenderRef = useRef<(() => void) | null>(null);

  targetRef.current = targetRotation;
  reducedMotionRef.current = reducedMotion;
  onUnavailableRef.current = onUnavailable;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { available, isSoftwareGl } = detectSoftwareGl();
    if (!available) {
      onUnavailableRef.current();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      onUnavailableRef.current();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b101d, 0.065);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.48, 8.2);
    camera.lookAt(0, 0.05, 0);

    // Balanced warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b101d, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(4.2, 5.4, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -3.2;
      keyLight.shadow.camera.right = 3.2;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -3.2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 1.5);
    rimLight.position.set(-4.5, 2.0, -4.0);
    scene.add(rimLight);

    const cyanFill = new THREE.PointLight(0x38bdf8, 1.35, 10, 1.6);
    cyanFill.position.set(2.4, -0.6, 2.6);
    scene.add(cyanFill);

    // Track disposable resources
    const disposables: Array<{ dispose: () => void }> = [envTarget];

    // Root turntable assembly elevated cleanly above the pedestal plinth
    const assembly = new THREE.Group();
    assembly.position.set(0, 0.26, 0);
    scene.add(assembly);

    // 1. Primary silhouette: Beveled triangular optical glass prism
    const prismShape = new THREE.Shape();
    const r = 1.12;
    prismShape.moveTo(0, r);
    prismShape.lineTo(-r * 0.9, -r * 0.68);
    prismShape.lineTo(r * 0.9, -r * 0.68);
    prismShape.closePath();

    const prismGeo = new THREE.ExtrudeGeometry(prismShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 12,
    });
    prismGeo.center();
    disposables.push(prismGeo);

    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0xcbeeff,
      metalness: 0.05,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.9,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 1,
      ior: 1.54,
      thickness: 1.35,
      attenuationColor: new THREE.Color(0x38bdf8),
      attenuationDistance: 2.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: !isSoftwareGl,
      envMapIntensity: 1.4,
    });
    disposables.push(prismMat);

    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    prismMesh.renderOrder = 2;
    prismMesh.castShadow = !isSoftwareGl;
    assembly.add(prismMesh);

    // Crisp beveled edge lines around prism for optical clarity on every GPU
    const prismEdgesGeo = new THREE.EdgesGeometry(prismGeo, 24);
    const prismEdgesMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
    });
    disposables.push(prismEdgesGeo, prismEdgesMat);
    const prismEdges = new THREE.LineSegments(prismEdgesGeo, prismEdgesMat);
    prismEdges.renderOrder = 3;
    assembly.add(prismEdges);

    // Internal refractive core plane
    const coreGeo = new THREE.OctahedronGeometry(0.28, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.3,
      transparent: true,
      opacity: 0.65,
    });
    disposables.push(coreGeo, coreMat);
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreMesh.position.set(0, -0.05, 0);
    coreMesh.renderOrder = 1;
    assembly.add(coreMesh);

    // 2. Secondary silhouettes: Machined aluminum gimbal rings + instanced ticks
    const outerRingGeo = new THREE.TorusGeometry(1.76, 0.042, 16, 96);
    const outerRingMat = new THREE.MeshPhysicalMaterial({
      color: 0x263248,
      metalness: 0.92,
      roughness: 0.28,
      clearcoat: 0.35,
      envMapIntensity: 1.25,
    });
    disposables.push(outerRingGeo, outerRingMat);
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    assembly.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.48, 0.018, 12, 84);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      metalness: 0.75,
      roughness: 0.36,
      emissive: 0x3730a3,
      emissiveIntensity: 0.38,
    });
    disposables.push(innerRingGeo, innerRingMat);
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(Math.PI * 0.42, 0.28, 0);
    assembly.add(innerRing);

    // 36 instanced radial calibration ticks (single draw call)
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.018, 0.085, 0.025);
    const tickMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.65,
      roughness: 0.3,
      emissive: 0x0c4a6e,
      emissiveIntensity: 0.45,
    });
    disposables.push(tickGeo, tickMat);
    const ticks = new THREE.InstancedMesh(tickGeo, tickMat, tickCount);
    for (let i = 0; i < tickCount; i += 1) {
      const angle = (i / tickCount) * Math.PI * 2;
      const major = i % 9 === 0;
      const radius = 1.66;
      _dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      _dummy.rotation.set(0, 0, angle - Math.PI / 2);
      _dummy.scale.set(major ? 1.8 : 1, major ? 1.45 : 0.75, 1);
      _dummy.updateMatrix();
      ticks.setMatrixAt(i, _dummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    ticks.computeBoundingSphere();
    assembly.add(ticks);

    // Optical bench stepped pedestal base grounded below the prism
    const plinthPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(1.08, 0.0),
      new THREE.Vector2(1.08, 0.07),
      new THREE.Vector2(0.96, 0.14),
      new THREE.Vector2(0.76, 0.16),
      new THREE.Vector2(0.72, 0.24),
      new THREE.Vector2(0.0, 0.24),
    ];
    const plinthGeo = new THREE.LatheGeometry(plinthPoints, 48);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.72,
      roughness: 0.58,
      envMapIntensity: 0.9,
    });
    disposables.push(plinthGeo, plinthMat);
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(0, -1.85, 0);
    plinth.receiveShadow = !isSoftwareGl;
    scene.add(plinth);

    // Machined vertical yoke post connecting pedestal top (-1.61) to gimbal bottom (-1.54)
    const yokeGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.16, 20);
    const yokeMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.28,
    });
    disposables.push(yokeGeo, yokeMat);
    const yoke = new THREE.Mesh(yokeGeo, yokeMat);
    yoke.position.set(0, -1.58, 0);
    scene.add(yoke);

    // Trim ring on the pedestal
    const trimGeo = new THREE.TorusGeometry(0.97, 0.012, 10, 64);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0x0284c7,
      emissiveIntensity: 0.5,
    });
    disposables.push(trimGeo, trimMat);
    const plinthTrim = new THREE.Mesh(trimGeo, trimMat);
    plinthTrim.rotation.x = Math.PI / 2;
    plinthTrim.position.set(0, -1.71, 0);
    scene.add(plinthTrim);

    // Soft radial contact shadow plane directly beneath the plinth
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    });
    disposables.push(shadowTex, shadowGeo, shadowMat);
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.86, 0);
    scene.add(contactShadow);

    // 3. Accent detail: Incident cyan laser + 3 refracted spectral rays
    const incidentStart = new THREE.Vector3(-2.35, -0.02, 0);
    const incidentEnd = new THREE.Vector3(-0.38, -0.02, 0);
    const beamIn = createBeamCylinder(incidentStart, incidentEnd, 0.022, 0x38bdf8, 0.92);
    const beamInHalo = createBeamCylinder(incidentStart, incidentEnd, 0.06, 0x38bdf8, 0.16);

    const beamOutCyan = createBeamCylinder(
      new THREE.Vector3(0.32, -0.01, 0.04),
      new THREE.Vector3(2.35, 0.44, 0.12),
      0.018,
      0x38bdf8,
      0.88,
    );
    const beamOutIndigo = createBeamCylinder(
      new THREE.Vector3(0.34, -0.05, 0),
      new THREE.Vector3(2.35, -0.08, 0),
      0.018,
      0x6366f1,
      0.9,
    );
    const beamOutAmber = createBeamCylinder(
      new THREE.Vector3(0.32, -0.1, -0.04),
      new THREE.Vector3(2.35, -0.6, -0.1),
      0.018,
      0xf59e0b,
      0.9,
    );
    const beams = [beamIn, beamInHalo, beamOutCyan, beamOutIndigo, beamOutAmber];
    beams.forEach((b) => {
      disposables.push(b.geometry, b.material as THREE.Material);
      b.renderOrder = 4;
      assembly.add(b);
    });

    // Small emitter collar mounted on the incoming ray
    const collarGeo = new THREE.CylinderGeometry(0.08, 0.095, 0.16, 16);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.25,
    });
    disposables.push(collarGeo, collarMat);
    const collar = new THREE.Mesh(collarGeo, collarMat);
    collar.rotation.z = Math.PI / 2;
    collar.position.set(-1.76, -0.02, 0);
    assembly.add(collar);

    // Subtle amber accent node on the opposite bottom-right ring edge
    const nodeGeo = new THREE.SphereGeometry(0.055, 16, 16);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.3,
    });
    disposables.push(nodeGeo, nodeMat);
    const accentNode = new THREE.Mesh(nodeGeo, nodeMat);
    accentNode.position.set(Math.cos(-Math.PI / 4) * 1.76, Math.sin(-Math.PI / 4) * 1.76, 0);
    assembly.add(accentNode);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Current smoothed Euler angles in radians
    const currentRot = {
      x: THREE.MathUtils.degToRad(targetRef.current.x),
      y: THREE.MathUtils.degToRad(targetRef.current.y),
    };
    assembly.rotation.set(currentRot.x, currentRot.y, 0);

    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;
        renderDirty = false;

        const targetX = THREE.MathUtils.degToRad(targetRef.current.x);
        const targetY = THREE.MathUtils.degToRad(targetRef.current.y);

        if (reducedMotionRef.current || isSoftwareGl) {
          currentRot.x = targetX;
          currentRot.y = targetY;
        } else {
          currentRot.x = THREE.MathUtils.damp(currentRot.x, targetX, 10, delta);
          currentRot.y = THREE.MathUtils.damp(currentRot.y, targetY, 10, delta);
        }

        assembly.rotation.set(currentRot.x, currentRot.y, 0);
        coreMesh.rotation.y = currentRot.y * 0.65;
        coreMesh.rotation.x = currentRot.x * 0.45;
        renderer.render(scene, camera);

        const settled =
          Math.abs(targetX - currentRot.x) < 0.0015 &&
          Math.abs(targetY - currentRot.y) < 0.0015;

        const done = () => {
          renderBusy = false;
          if (renderDirty || !settled) {
            requestRender();
          }
        };

        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    requestRender();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 1);
      const h = Math.max(Math.floor(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(container);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (disposed) return;
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      onUnavailableRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    return () => {
      disposed = true;
      requestRenderRef.current = null;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost, false);
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [targetRotation.x, targetRotation.y, reducedMotion]);

  return (
    <div
      ref={mountRef}
      data-testid="hero-prism-webgl"
      className="h-full w-full"
      aria-hidden="true"
    />
  );
}
