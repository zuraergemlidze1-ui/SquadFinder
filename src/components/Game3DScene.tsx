import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createEsportsArena } from '../three/esportsArena';
import { createEsportsCharacter } from '../three/esportsCharacter';

export interface TouchInputState {
  x: number;
  y: number;
  sprint: boolean;
}

interface Game3DSceneProps {
  completedLevelIds: number[];
  maxUnlockedLevelId: number;
  paused: boolean;
  teleportRequest: { levelId: number; nonce: number } | null;
  touchInputRef: React.MutableRefObject<TouchInputState>;
  onNearPortalChange: (levelId: number | null) => void;
  onEnterPortal: (levelId: number) => void;
}

// Pre-allocated math helpers (zero GC inside render loop)
const _moveDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camDesiredPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _camCurrentLook = new THREE.Vector3(0, 1.8, -6);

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

export function Game3DScene({
  completedLevelIds,
  maxUnlockedLevelId,
  paused,
  teleportRequest,
  touchInputRef,
  onNearPortalChange,
  onEnterPortal,
}: Game3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  // Refs to avoid tearing down WebGL on React state updates
  const completedIdsRef = useRef<number[]>(completedLevelIds);
  const maxUnlockedRef = useRef<number>(maxUnlockedLevelId);
  const pausedRef = useRef<boolean>(paused);
  const nearPortalRef = useRef<number | null>(null);
  const onNearPortalChangeRef = useRef(onNearPortalChange);
  const onEnterPortalRef = useRef(onEnterPortal);
  const teleportQueueRef = useRef<{ levelId: number; nonce: number } | null>(null);
  const lastTeleportNonceRef = useRef<number>(-1);
  const setPortalStatesFnRef = useRef<
    ((ids: number[], maxUnlocked: number) => void) | null
  >(null);

  useEffect(() => {
    completedIdsRef.current = completedLevelIds;
    maxUnlockedRef.current = maxUnlockedLevelId;
    setPortalStatesFnRef.current?.(completedLevelIds, maxUnlockedLevelId);
  }, [completedLevelIds, maxUnlockedLevelId]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    onNearPortalChangeRef.current = onNearPortalChange;
  }, [onNearPortalChange]);

  useEffect(() => {
    onEnterPortalRef.current = onEnterPortal;
  }, [onEnterPortal]);

  useEffect(() => {
    if (teleportRequest && teleportRequest.nonce !== lastTeleportNonceRef.current) {
      lastTeleportNonceRef.current = teleportRequest.nonce;
      teleportQueueRef.current = teleportRequest;
    }
  }, [teleportRequest]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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

    const initialWidth = container.clientWidth || window.innerWidth;
    const initialHeight = container.clientHeight || window.innerHeight;
    renderer.setSize(initialWidth, initialHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050914);
    scene.fog = new THREE.FogExp2(0x050914, 0.0145);

    // Procedural studio environment reflection on every device
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Third-person perspective camera
    const camera = new THREE.PerspectiveCamera(
      56,
      initialWidth / initialHeight,
      0.1,
      200
    );
    camera.position.set(0, 4.4, 8.6);
    _camCurrentLook.set(0, 1.8, -5);
    camera.lookAt(_camCurrentLook);

    // Balanced 3-point Esports lighting rig (warm key, cool hemisphere, purple rim)
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x1e1b4b, 0.95);
    hemiLight.position.set(0, 35, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 1.55);
    keyLight.position.set(16, 28, 18);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 85;
      const d = 32;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.35);
    rimLight.position.set(-18, 14, -22);
    scene.add(rimLight);

    // Build Arena & Original 3D Character
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const arena = createEsportsArena(maxAnisotropy);
    scene.add(arena.group);
    setPortalStatesFnRef.current = arena.setPortalStates;
    arena.setPortalStates(completedIdsRef.current, maxUnlockedRef.current);

    const character = createEsportsCharacter();
    character.root.position.set(0, 0, 2);
    character.root.rotation.y = 0; // facing -Z toward portal arc
    scene.add(character.root);

    // Pre-warm shaders once on real GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Input state
    const keys = new Set<string>();
    let cameraYaw = 0; // 0 = looking straight toward -Z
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

      if (
        !pausedRef.current &&
        (code === 'KeyE' || code === 'Enter') &&
        nearPortalRef.current !== null
      ) {
        onEnterPortalRef.current(nearPortalRef.current);
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.code);
    };

    const handleWindowBlur = () => {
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

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
    };

    const handleContextRestored = () => {
      contextLost = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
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

    function tick() {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Handle instant quick-jump teleport to a chosen portal
      if (teleportQueueRef.current) {
        const req = teleportQueueRef.current;
        teleportQueueRef.current = null;
        const targetPortal = arena.portals.find((p) => p.level.id === req.levelId);
        if (targetPortal) {
          const dirX = Math.sin(targetPortal.facingAngle);
          const dirZ = Math.cos(targetPortal.facingAngle);
          // Place character 6.2 units in front of the portal facing directly into it
          character.root.position.set(
            targetPortal.position.x + dirX * 6.2,
            0,
            targetPortal.position.z + dirZ * 6.2
          );
          const facePortalYaw = Math.atan2(dirX, dirZ);
          character.root.rotation.y = facePortalYaw;
          targetCameraYaw = facePortalYaw;
          cameraYaw = facePortalYaw;
        }
      }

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

        // Blend mobile touch joystick/d-pad input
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

          character.root.position.x += _moveDir.x * speed * delta;
          character.root.position.z += _moveDir.z * speed * delta;

          // Keep player within circular esports arena perimeter
          const distFromCenter = Math.hypot(
            character.root.position.x,
            character.root.position.z
          );
          if (distFromCenter > arena.arenaRadius) {
            const scale = arena.arenaRadius / distFromCenter;
            character.root.position.x *= scale;
            character.root.position.z *= scale;
          }

          // Smoothly rotate character to face travel direction (front is -Z)
          const targetFacing = Math.atan2(-_moveDir.x, -_moveDir.z);
          character.root.rotation.y = shortestAngleLerp(
            character.root.rotation.y,
            targetFacing,
            1 - Math.exp(-12 * delta)
          );
        }
      }

      // Animate character limbs, idle breathing & thrusters
      character.updateAnimation(delta, elapsed, currentMoveSpeed, isSprinting);

      // Portal proximity check
      let closestId: number | null = null;
      let closestDist = 4.9;
      for (let i = 0; i < arena.portals.length; i++) {
        const portal = arena.portals[i];
        const dx = character.root.position.x - portal.position.x;
        const dz = character.root.position.z - portal.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < closestDist) {
          closestDist = dist;
          closestId = portal.level.id;
        }
      }

      if (closestId !== nearPortalRef.current) {
        nearPortalRef.current = closestId;
        onNearPortalChangeRef.current(closestId);
      }

      // Animate portals and ambient particles
      arena.updatePortals(elapsed, nearPortalRef.current);

      // Smooth damped third-person camera following behind character
      cameraYaw = THREE.MathUtils.damp(cameraYaw, targetCameraYaw, 8, delta);
      const camDistance = isSprinting && currentMoveSpeed > 1 ? 9.2 : 8.2;
      const camHeight = 4.25;

      _camDesiredPos.set(
        character.root.position.x + Math.sin(cameraYaw) * camDistance,
        character.root.position.y + camHeight,
        character.root.position.z + Math.cos(cameraYaw) * camDistance
      );

      camera.position.x = THREE.MathUtils.damp(
        camera.position.x,
        _camDesiredPos.x,
        6.5,
        delta
      );
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        _camDesiredPos.y,
        6.5,
        delta
      );
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        _camDesiredPos.z,
        6.5,
        delta
      );

      // Subtle dynamic FOV cue when sprinting
      const targetFov = isSprinting && currentMoveSpeed > 1 ? 61 : 56;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, delta);
        camera.updateProjectionMatrix();
      }

      _camLookTarget.set(
        character.root.position.x - Math.sin(cameraYaw) * 2.4,
        character.root.position.y + 2.0,
        character.root.position.z - Math.cos(cameraYaw) * 2.4
      );
      _camCurrentLook.x = THREE.MathUtils.damp(
        _camCurrentLook.x,
        _camLookTarget.x,
        9,
        delta
      );
      _camCurrentLook.y = THREE.MathUtils.damp(
        _camCurrentLook.y,
        _camLookTarget.y,
        9,
        delta
      );
      _camCurrentLook.z = THREE.MathUtils.damp(
        _camCurrentLook.z,
        _camLookTarget.z,
        9,
        delta
      );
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
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      setPortalStatesFnRef.current = null;
      arena.dispose();
      character.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [touchInputRef]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#050914] p-6 text-center">
        <div className="max-w-sm rounded-2xl border border-white/10 bg-[#0A1124] p-6">
          <p className="text-base font-semibold text-white">3D რეჟიმი მიუწვდომელია</p>
          <p className="mt-2 text-sm text-slate-400">{webglError}</p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />;
}
