import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { USDLoader } from 'three/addons/loaders/USDLoader.js';
import { AlertTriangle } from 'lucide-react';
import { loadShinobiUsdzBuffer } from '../lib/usdzLoader';

// Reusable module-scope math helpers (zero allocations inside render loop)
const _bbox = new THREE.Box3();
const _size = new THREE.Vector3();
const _center = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const mat of materials) {
        const record = mat as unknown as Record<string, unknown>;
        for (const value of Object.values(record)) {
          if (value && typeof value === 'object' && 'isTexture' in value) {
            (value as THREE.Texture).dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}

export function ShinobiBackgroundStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const scrimRef = useRef<HTMLDivElement | null>(null);
  const [loadPct, setLoadPct] = useState(0);
  const [status, setStatus] = useState<'loading' | 'parsing' | 'ready' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const host = containerRef.current;
    const container = mountRef.current;
    if (!host || !container) return;

    let disposed = false;
    let frameId = 0;
    let isTimeoutId = false;
    let renderBusy = false;
    let renderDirty = false;

    const isSoftwareGl = detectSoftwareGl();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = null;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const initialDark = document.documentElement.classList.contains('dark');
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);

    // Centered framing between navbar and footer across the hero split
    camera.position.set(0.35, 1.48, 3.85);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.12, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.055;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.9;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.4;
    // Allow full 360 horizontal spin while locking out top-down and bottom-up views
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = Math.PI * 0.44;
    controls.maxPolarAngle = Math.PI * 0.53;
    controls.update();

    renderer.domElement.style.touchAction = 'none';

    // Studio 3-Point Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xd8f3ff, 0x24163b, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.2);
    keyLight.position.set(2.8, 4.4, 3.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -0.8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.95);
    fillLight.position.set(-3.1, 2.0, 2.4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(initialDark ? 0xff4df0 : 0xc084fc, 1.45);
    rimLight.position.set(0.8, 2.8, -3.1);
    scene.add(rimLight);

    // Centered Stage Pivot raised slightly so full figure sits cleanly between navbar & footer
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0.14, 0);
    scene.add(stageGroup);

    let loadedModelGroup: THREE.Group | null = null;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clearScheduledFrame = () => {
      if (!frameId) return;
      if (isTimeoutId) {
        window.clearTimeout(frameId);
      } else {
        window.cancelAnimationFrame(frameId);
      }
      frameId = 0;
      isTimeoutId = false;
    };

    const afterDraw = (cb: () => void) => {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (disposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
            if (state === gl.UNSIGNALED) {
              isTimeoutId = true;
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              isTimeoutId = true;
              frameId = window.setTimeout(cb, 80);
            }
          };
          isTimeoutId = true;
          frameId = window.setTimeout(poll, 5);
          return;
        }
      } catch {
        // Fallback below
      }
      isTimeoutId = true;
      frameId = window.setTimeout(cb, 80);
    };

    const updateScrimOnScroll = () => {
      if (!scrimRef.current) return;
      const scrollY = window.scrollY || 0;
      const ratio = Math.min(1, Math.max(0, scrollY / 420));
      scrimRef.current.style.opacity = (ratio * 0.58).toFixed(3);
    };
    updateScrimOnScroll();

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      isTimeoutId = false;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;

        const controlsChanged = controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (
            renderDirty ||
            (!document.hidden && (controlsChanged || (!isSoftwareGl && loadedModelGroup !== null)))
          ) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    const syncThemeColors = () => {
      const isDark = document.documentElement.classList.contains('dark');
      rimLight.color.setHex(isDark ? 0xff4df0 : 0xc084fc);
      requestRender();
    };

    const themeObserver = new MutationObserver(syncThemeColors);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(Math.round(entry.contentRect.width), 1);
      const h = Math.max(Math.round(entry.contentRect.height), 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(host);

    const onScroll = () => {
      updateScrimOnScroll();
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onVisibilityChange = () => {
      if (!document.hidden) {
        requestRender();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    requestRender();

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    setStatus('loading');
    setErrorMsg(null);
    setLoadPct(0);

    loadShinobiUsdzBuffer((pct) => {
      if (!disposed) setLoadPct(pct);
    })
      .then((buffer) => {
        if (disposed) return;
        setStatus('parsing');
        setLoadPct(100);

        window.setTimeout(() => {
          if (disposed) return;
          try {
            const loader = new USDLoader();
            loader.parse(
              buffer,
              '',
              (group) => {
                if (disposed) {
                  disposeObject3D(group);
                  return;
                }

                group.updateMatrixWorld(true);
                _bbox.setFromObject(group);
                _bbox.getSize(_size);

                const targetHeight = 2.05;
                const scaleFactor = _size.y > 0.0001 ? targetHeight / _size.y : 1;
                group.scale.multiplyScalar(scaleFactor);
                group.updateMatrixWorld(true);

                _bbox.setFromObject(group);
                _bbox.getCenter(_center);
                group.position.x -= _center.x;
                group.position.z -= _center.z;
                group.position.y -= _bbox.min.y;
                group.updateMatrixWorld(true);

                group.traverse((obj) => {
                  const mesh = obj as THREE.Mesh;
                  if (!mesh.isMesh) return;
                  mesh.castShadow = !isSoftwareGl;
                  mesh.receiveShadow = !isSoftwareGl;

                  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
                  for (const mat of mats) {
                    if (mat instanceof THREE.MeshStandardMaterial) {
                      if (mat.map) {
                        mat.map.colorSpace = THREE.SRGBColorSpace;
                        mat.map.anisotropy = maxAnisotropy;
                        mat.map.needsUpdate = true;
                      }
                      mat.roughness = 0.6;
                      mat.metalness = 0.08;
                      mat.envMapIntensity = 0.9;
                      mat.needsUpdate = true;
                    }
                  }
                });

                loadedModelGroup = group;
                stageGroup.add(group);
                setStatus('ready');
                requestRender();
              },
              (err) => {
                if (disposed) return;
                setStatus('error');
                setErrorMsg(
                  err instanceof Error ? err.message : 'Unable to load textures for 3D model',
                );
              },
            );
          } catch (err) {
            if (disposed) return;
            setStatus('error');
            setErrorMsg(err instanceof Error ? err.message : 'Unable to parse 3D USDZ file');
          }
        }, 25);
      })
      .catch((err) => {
        if (disposed) return;
        setStatus('error');
        setErrorMsg(err instanceof Error ? err.message : 'Failed to fetch 3D model');
      });

    return () => {
      disposed = true;
      clearScheduledFrame();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();

      if (loadedModelGroup) {
        stageGroup.remove(loadedModelGroup);
        disposeObject3D(loadedModelGroup);
      }

      scene.remove(stageGroup);
      disposeObject3D(stageGroup);
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reloadNonce]);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden select-none"
      aria-label="Interactive 3D character scene"
    >
      {/* Semi-transparent alpha WebGL mount so the 3D model blends subtly with the grid background */}
      <div
        ref={mountRef}
        className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing opacity-55 dark:opacity-62"
      />

      {/* Progressive Ambient Scrim for Readability when Scrolled Below Hero */}
      <div
        ref={scrimRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[#F4F5FA] dark:bg-[#0D031B] opacity-0 transition-opacity duration-150"
      />

      {/* Minimal Progress Indicator */}
      {(status === 'loading' || status === 'parsing') && (
        <div className="pointer-events-none absolute top-4 right-6 z-20 flex items-center gap-2.5 rounded-lg border border-sky-300 dark:border-[#00FFFF]/40 bg-white/94 dark:bg-[#1C172B]/94 px-3 py-1.5">
          <div className="h-1.5 w-20 overflow-hidden rounded-xs bg-slate-200 dark:bg-[#0D031B]">
            <div
              className="h-full bg-[#DB2777] dark:bg-[#00FFFF] transition-[width] duration-150"
              style={{ width: `${Math.max(10, loadPct)}%` }}
            />
          </div>
          <span className="font-mono text-[11px] font-medium text-slate-700 dark:text-[#C0C0C0] tabular-nums">
            {loadPct}%
          </span>
        </div>
      )}

      {/* Error Recovery Banner */}
      {status === 'error' && (
        <div className="absolute right-6 bottom-6 z-20 flex items-center gap-3 rounded-lg border border-pink-400/50 dark:border-[#FF00FF]/45 bg-white/95 dark:bg-[#1C172B]/95 px-3.5 py-2">
          <AlertTriangle className="h-4 w-4 text-[#DB2777] dark:text-[#FF00FF]" />
          <span className="text-xs font-medium text-slate-800 dark:text-white">
            {errorMsg ?? 'Load error'}
          </span>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="rounded-md bg-[#DB2777] dark:bg-[#00FFFF] px-2.5 py-1 font-display text-xs font-bold text-white dark:text-[#0D031B]"
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
}
