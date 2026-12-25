import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createEsportsCharacter } from '../three/esportsCharacter';
import { buildLevelEnvironment } from '../three/levelEnvironments';
import type { LevelNearTarget } from '../three/levelShared';
import type { ResourceAllocation } from '../types/game';
import type { TouchInputState } from './Game3DScene';

export type { LevelNearTarget };

interface LevelArenaSceneProps {
  levelId: number;
  completedItemIds: string[];
  nextUnlocked: boolean;
  level7Allocation: ResourceAllocation;
  level7Confirmed: boolean;
  paused: boolean;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onNearTargetChange: (target: LevelNearTarget) => void;
  onInteractStation: (stationId: string) => void;
  onInteractConsole: () => void;
  onEnterNextPortal: () => void;
}

// Pre-allocated helpers (zero GC inside animation loop)
const _moveDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camDesiredPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3(0, 1.8, -5);

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function LevelArenaScene({
  levelId,
  completedItemIds,
  nextUnlocked,
  level7Allocation,
  level7Confirmed,
  paused,
  touchInputRef,
  onNearTargetChange,
  onInteractStation,
  onInteractConsole,
  onEnterNextPortal,
}: LevelArenaSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const completedRef = useRef(completedItemIds);
  const nextUnlockedRef = useRef(nextUnlocked);
  const allocationRef = useRef(level7Allocation);
  const level7ConfirmedRef = useRef(level7Confirmed);
  const pausedRef = useRef(paused);
  const nearTargetRef = useRef<LevelNearTarget>(null);
  const onNearTargetChangeRef = useRef(onNearTargetChange);
  const onInteractStationRef = useRef(onInteractStation);
  const onInteractConsoleRef = useRef(onInteractConsole);
  const onEnterNextPortalRef = useRef(onEnterNextPortal);
  const setStateFnRef = useRef<
    | ((
        ids: string[],
        unlocked: boolean,
        alloc?: ResourceAllocation,
        confirmed?: boolean
      ) => void)
    | null
  >(null);

  useEffect(() => {
    completedRef.current = completedItemIds;
    nextUnlockedRef.current = nextUnlocked;
    allocationRef.current = level7Allocation;
    level7ConfirmedRef.current = level7Confirmed;
    setStateFnRef.current?.(
      completedItemIds,
      nextUnlocked,
      level7Allocation,
      level7Confirmed
    );
  }, [completedItemIds, nextUnlocked, level7Allocation, level7Confirmed]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onNearTargetChangeRef.current = onNearTargetChange;
  }, [onNearTargetChange]);

  useEffect(() => {
    onInteractStationRef.current = onInteractStation;
  }, [onInteractStation]);

  useEffect(() => {
    onInteractConsoleRef.current = onInteractConsole;
  }, [onInteractConsole]);

  useEffect(() => {
    onEnterNextPortalRef.current = onEnterNextPortal;
  }, [onEnterNextPortal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    nearTargetRef.current = null;
    onNearTargetChangeRef.current(null);

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL ვერ გაიხსნა ამ ბრაუზერში.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const env = buildLevelEnvironment(levelId, maxAnisotropy);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(env.bgHex);
    scene.fog = new THREE.FogExp2(env.bgHex, env.fogDensity);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 220);
    camera.position.set(
      env.spawnPosition.x,
      4.4,
      env.spawnPosition.z + 8.0
    );
    _camCurrentLook.set(0, 1.9, -5);
    camera.lookAt(_camCurrentLook);

    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x1e1b4b, 1.0);
    hemiLight.position.set(0, 35, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.6);
    keyLight.position.set(16, 28, 18);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      const d = 28;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa78bfa, 1.4);
    rimLight.position.set(-18, 12, -20);
    scene.add(rimLight);

    scene.add(env.group);
    setStateFnRef.current = env.setState;
    env.setState(
      completedRef.current,
      nextUnlockedRef.current,
      allocationRef.current,
      level7ConfirmedRef.current
    );

    // Same original 3D player character across all 7 levels
    const player = createEsportsCharacter();
    player.root.position.copy(env.spawnPosition);
    player.root.rotation.y = 0; // facing -Z toward mission stations
    scene.add(player.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const keys = new Set<string>();
    let cameraYaw = 0;
    let targetCameraYaw = 0;
    let isDragging = false;
    let lastPointerX = 0;
    let contextLost = false;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      const code = event.code;
      if (
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Space'
      ) {
        event.preventDefault();
      }

      keys.add(code);

      if (!pausedRef.current && (code === 'KeyE' || code === 'Enter')) {
        const current = nearTargetRef.current;
        if (current?.type === 'station') {
          onInteractStationRef.current(current.id);
        } else if (current?.type === 'console') {
          onInteractConsoleRef.current();
        } else if (current?.type === 'portal' && nextUnlockedRef.current) {
          onEnterNextPortalRef.current();
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => keys.delete(event.code);
    const handleBlur = () => {
      keys.clear();
      isDragging = false;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      isDragging = true;
      lastPointerX = event.clientX;
    };
    const handlePointerMove = (event: PointerEvent) => {
      if (!isDragging || pausedRef.current) return;
      const dx = event.clientX - lastPointerX;
      lastPointerX = event.clientX;
      targetCameraYaw -= dx * 0.0055;
    };
    const handlePointerUp = () => {
      isDragging = false;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const handleContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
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
    }

    function shortestAngleLerp(current: number, target: number, factor: number): number {
      let diff = target - current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      return current + diff * factor;
    }

    function sameTarget(a: LevelNearTarget, b: LevelNearTarget): boolean {
      if (a === b) return true;
      if (!a || !b) return false;
      if (a.type !== b.type) return false;
      if (a.type === 'station' && b.type === 'station') return a.id === b.id;
      return true;
    }

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      let currentMoveSpeed = 0;
      const isSprinting =
        keys.has('ShiftLeft') ||
        keys.has('ShiftRight') ||
        touchInputRef.current.sprint;

      if (!pausedRef.current) {
        let inputZ = 0;
        let inputX = 0;

        if (keys.has('KeyW') || keys.has('ArrowUp')) inputZ += 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) inputZ -= 1;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) inputX -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) inputX += 1;

        inputX += touchInputRef.current.x;
        inputZ += touchInputRef.current.y;

        _forward.set(-Math.sin(cameraYaw), 0, -Math.cos(cameraYaw));
        _right.set(Math.cos(cameraYaw), 0, -Math.sin(cameraYaw));

        _moveDir.set(0, 0, 0);
        _moveDir.addScaledVector(_forward, inputZ);
        _moveDir.addScaledVector(_right, inputX);

        const lenSq = _moveDir.lengthSq();
        if (lenSq > 0.001) {
          if (lenSq > 1) _moveDir.normalize();
          const speed = isSprinting ? 14.0 : 8.5;
          currentMoveSpeed = speed * _moveDir.length();

          player.root.position.x += _moveDir.x * speed * delta;
          player.root.position.z += _moveDir.z * speed * delta;

          const distFromCenter = Math.hypot(
            player.root.position.x,
            player.root.position.z
          );
          if (distFromCenter > env.arenaRadius) {
            const scale = env.arenaRadius / distFromCenter;
            player.root.position.x *= scale;
            player.root.position.z *= scale;
          }

          const targetFacing = Math.atan2(-_moveDir.x, -_moveDir.z);
          player.root.rotation.y = shortestAngleLerp(
            player.root.rotation.y,
            targetFacing,
            1 - Math.exp(-12 * delta)
          );
        }
      }

      player.updateAnimation(delta, elapsed, currentMoveSpeed, isSprinting);

      // Proximity detection: stations, central console (Level 7), or next portal
      let nextTarget: LevelNearTarget = null;
      let bestDist = 4.4;

      for (let i = 0; i < env.stations.length; i++) {
        const st = env.stations[i];
        const dist = Math.hypot(
          player.root.position.x - st.position.x,
          player.root.position.z - st.position.z
        );
        if (dist < bestDist) {
          bestDist = dist;
          nextTarget = { type: 'station', id: st.item.id };
        }
      }

      if (env.consolePosition) {
        const cDist = Math.hypot(
          player.root.position.x - env.consolePosition.x,
          player.root.position.z - env.consolePosition.z
        );
        if (cDist < 4.8 && (!nextTarget || cDist < bestDist)) {
          bestDist = cDist;
          nextTarget = { type: 'console' };
        }
      }

      if (env.portalPosition) {
        const pDist = Math.hypot(
          player.root.position.x - env.portalPosition.x,
          player.root.position.z - env.portalPosition.z
        );
        if (pDist < 5.0 && (!nextTarget || pDist < bestDist)) {
          nextTarget = { type: 'portal' };
        }
      }

      if (!sameTarget(nearTargetRef.current, nextTarget)) {
        nearTargetRef.current = nextTarget;
        onNearTargetChangeRef.current(nextTarget);
      }

      // Billboard station markers and optional console sign toward camera
      for (let i = 0; i < env.stations.length; i++) {
        env.stations[i].markerMesh.lookAt(camera.position);
      }
      if (env.consoleSignMesh) {
        env.consoleSignMesh.lookAt(camera.position);
      }

      env.update(delta, elapsed, nearTargetRef.current);

      // Damped third-person camera
      cameraYaw = THREE.MathUtils.damp(cameraYaw, targetCameraYaw, 8, delta);
      const camDistance = isSprinting && currentMoveSpeed > 1 ? 9.2 : 8.2;
      const camHeight = 4.25;

      _camDesiredPos.set(
        player.root.position.x + Math.sin(cameraYaw) * camDistance,
        player.root.position.y + camHeight,
        player.root.position.z + Math.cos(cameraYaw) * camDistance
      );

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camDesiredPos.x, 6.5, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camDesiredPos.y, 6.5, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camDesiredPos.z, 6.5, delta);

      const targetFov = isSprinting && currentMoveSpeed > 1 ? 61 : 56;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
        camera.updateProjectionMatrix();
      }

      _camLookTarget.set(
        player.root.position.x - Math.sin(cameraYaw) * 2.4,
        player.root.position.y + 2.0,
        player.root.position.z - Math.cos(cameraYaw) * 2.4
      );
      _camCurrentLook.x = THREE.MathUtils.damp(_camCurrentLook.x, _camLookTarget.x, 9, delta);
      _camCurrentLook.y = THREE.MathUtils.damp(_camCurrentLook.y, _camLookTarget.y, 9, delta);
      _camCurrentLook.z = THREE.MathUtils.damp(_camCurrentLook.z, _camLookTarget.z, 9, delta);
      camera.lookAt(_camCurrentLook);

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      setStateFnRef.current = null;
      env.dispose();
      player.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [levelId, touchInputRef]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#050914] p-6 text-center">
        <div className="max-w-sm rounded-2xl border border-white/10 bg-[#0A1124] p-6">
          <p className="text-base font-semibold text-white">3D არენა მიუწვდომელია</p>
          <p className="mt-2 text-sm text-slate-400">{webglError}</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
