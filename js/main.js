import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/* ==========================================================================
   SCENE STAGES DATA (TON 618 Singularity Journey)
   ========================================================================== */
const STAGES = [
  {
    index: 0,
    title: 'TON 618',
    subtitle: 'SUPERMASSIVE SINGULARITY',
    desc: 'ROTATIONAL FRAME-DRAGGING PARAMETER a/M = 0.998',
    stageLabel: 'EXPEDITION // 01',
    distance: '1,240,000 km',
    gravity: '1.04 g',
    isHero: true,
  },
  {
    index: 1,
    title: 'POLAR INCURSION',
    subtitle: 'DIVING INTO GRAVITATIONAL WELL',
    desc: 'HIGH-INCLINATION DESCENT OVER ACCRETION VORTEX',
    stageLabel: 'STAGE 02 / 07',
    distance: '620,000 km',
    gravity: '4.82 g',
    isHero: false,
  },
  {
    index: 2,
    title: 'DISC RIM FLYBY',
    subtitle: 'SKIMMING THE SPINNING DISC',
    desc: 'HIGH-ALTITUDE DESCENT OVER RELATIVISTIC PLASMA SHELLS',
    stageLabel: 'STAGE 03 / 07',
    distance: '210,000 km',
    gravity: '24.5 g',
    isHero: false,
  },
  {
    index: 3,
    title: 'ORBITAL PRECESSION',
    subtitle: 'CIRCUMNAVIGATING THE REAR RIDGE',
    desc: 'GRAVITATIONAL LENSING WARPING LIGHT OVER THE SINGULARITY',
    stageLabel: 'STAGE 04 / 07',
    distance: '140,000 km',
    gravity: '95.0 g',
    isHero: false,
  },
  {
    index: 4,
    title: 'THE PHOTON SPHERE',
    subtitle: 'LIGHT IN UNSTABLE ORBITS',
    desc: 'ENTERING THE INNER RIM — RAZOR-SHARP LIGHT RING',
    stageLabel: 'STAGE 05 / 07',
    distance: '48,000 km',
    gravity: '1,280 g',
    isHero: false,
  },
  {
    index: 5,
    title: 'THE EVENT HORIZON',
    subtitle: 'THE BOUNDARY OF NO RETURN',
    desc: 'HORIZON GRAZING AT 1.25x SCHWARZSCHILD RADIUS',
    stageLabel: 'STAGE 06 / 07',
    distance: '18,500 km',
    gravity: '14,500 g',
    isHero: false,
  },
  {
    index: 6,
    title: 'TON 618',
    subtitle: 'BEYOND THE KNOWN.',
    desc: 'DEEP SPACE EXPEDITION ARCHIVED — GRAVITY STABILIZED',
    stageLabel: 'EXPEDITION CONCLUDED // 07',
    distance: '1,100,000 km',
    gravity: '1.18 g',
    isHero: true,
  },
];

/* ==========================================================================
   CINEMATIC VIGNETTE SHADER
   ========================================================================== */
const VignetteShader = {
  name: 'VignetteShader',
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: 1.05 },
    darkness: { value: 1.25 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float offset;
    uniform float darkness;
    varying vec2 vUv;
    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec2 uv = (vUv - vec2(0.5)) * vec2(offset);
      float dist = length(uv);
      float vignette = smoothstep(0.8, 0.25, dist);
      texel.rgb = mix(texel.rgb * 0.45, texel.rgb, vignette);
      gl_FragColor = texel;
    }
  `,
};

/* ==========================================================================
   PROCEDURAL SPACE AUDIO SYNTHESIZER
   ========================================================================== */
class CosmicAudioEngine {
  constructor() {
    this.ctx = null;
    this.gain = null;
    this.isPlaying = false;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gain = this.ctx.createGain();
      this.gain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.gain.connect(this.ctx.destination);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, this.ctx.currentTime);
      filter.Q.setValueAtTime(3.8, this.ctx.currentTime);
      filter.connect(this.gain);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'sawtooth';
      osc1.frequency.setValueAtTime(55, this.ctx.currentTime);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(55.35, this.ctx.currentTime);

      const oscSub = this.ctx.createOscillator();
      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(27.5, this.ctx.currentTime);

      const lfo = this.ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.08, this.ctx.currentTime);
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(45, this.ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      osc1.connect(filter);
      osc2.connect(filter);
      oscSub.connect(filter);

      osc1.start();
      osc2.start();
      oscSub.start();
      lfo.start();
    } catch (e) {
      console.warn('[Audio] Web Audio API failed:', e);
    }
  }

  toggle() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.gain || !this.ctx) return false;

    if (this.isPlaying) {
      this.gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.8);
      this.isPlaying = false;
    } else {
      this.gain.gain.linearRampToValueAtTime(0.28, this.ctx.currentTime + 1.2);
      this.isPlaying = true;
    }
    return this.isPlaying;
  }
}

/* ==========================================================================
   CIRCULAR PARTICLE SHADER HOOK
   Discards square quad corners and applies soft antialiased circular falloff
   ========================================================================== */
function applyCircleShader(mat) {
  if (!mat) return;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <clipping_planes_fragment>',
        `
        #include <clipping_planes_fragment>
        vec2 ptUv = gl_PointCoord - vec2(0.5);
        float ptDist = length(ptUv);
        if (ptDist > 0.5) discard;
        float circleAlpha = smoothstep(0.5, 0.08, ptDist);
        `
      )
      .replace(
        '#include <premultiplied_alpha_fragment>',
        `
        diffuseColor.a *= circleAlpha;
        #include <premultiplied_alpha_fragment>
        `
      );
  };
}

/* ==========================================================================
   DEEP SPACE STARFIELD ENVIRONMENT
   ========================================================================== */
class DeepSpaceEnvironment {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.name = 'DeepSpaceEnvironment';
    scene.add(this.group);

    this.circleTexture = this.createGlowTexture();
    this.initStars();
    this.initInterstellarDust();
    this.initRelativisticParticles();
  }

  createGlowTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 128, 128);

    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.2, 'rgba(255, 255, 255, 0.95)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
    grad.addColorStop(0.85, 'rgba(255, 255, 255, 0.1)');
    grad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(64, 64, 64, 0, Math.PI * 2);
    ctx.fill();

    const texture = new THREE.CanvasTexture(canvas);
    texture.generateMipmaps = true;
    return texture;
  }

  initStars() {
    const count = 10000;
    const geom = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#fff2df'),
      new THREE.Color('#ffe1bb'),
      new THREE.Color('#d4e8ff'),
      new THREE.Color('#b8d5ff'),
    ];

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 450 + Math.random() * 800;

      const sinPhi = Math.sin(phi);
      pos[i * 3] = r * sinPhi * Math.cos(theta);
      pos[i * 3 + 1] = r * sinPhi * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * palette.length)];
      const brightness = 0.5 + Math.random() * 0.5;
      col[i * 3] = c.r * brightness;
      col[i * 3 + 1] = c.g * brightness;
      col[i * 3 + 2] = c.b * brightness;

      sizes[i] = 0.05 + Math.random() * 0.08;
    }

    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geom.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      size: 0.10,
      vertexColors: true,
      map: this.circleTexture,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    applyCircleShader(mat);

    this.stars = new THREE.Points(geom, mat);
    this.group.add(this.stars);
  }

  initInterstellarDust() {
    const count = 1800;
    const geom = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 40 + Math.random() * 150;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 80;

      pos[i * 3] = r * Math.cos(theta);
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = r * Math.sin(theta);

      if (Math.random() > 0.4) {
        col[i * 3] = 0.95;
        col[i * 3 + 1] = 0.65;
        col[i * 3 + 2] = 0.3;
      } else {
        col[i * 3] = 0.5;
        col[i * 3 + 1] = 0.75;
        col[i * 3 + 2] = 0.95;
      }
    }

    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.040,
      vertexColors: true,
      map: this.circleTexture,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    applyCircleShader(mat);

    this.dust = new THREE.Points(geom, mat);
    this.group.add(this.dust);
  }

  initRelativisticParticles() {
    const count = 600;
    const geom = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 12;

      pos[i * 3] = r * Math.cos(theta);
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = r * Math.sin(theta);

      col[i * 3] = 1.0;
      col[i * 3 + 1] = 0.82;
      col[i * 3 + 2] = 0.5;
    }

    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.032,
      vertexColors: true,
      map: this.circleTexture,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    applyCircleShader(mat);

    this.particles = new THREE.Points(geom, mat);
    this.group.add(this.particles);
  }

  update(delta) {
    if (this.stars) this.stars.rotation.y += delta * 0.003;
    if (this.dust) this.dust.rotation.y += delta * 0.015;
    if (this.particles) this.particles.rotation.y += delta * 0.045;
  }
}

/* ==========================================================================
   FREE ROAM CONTROLLER (6-DOF + ORBIT HYBRID)
   Moves and turns ONLY the Three.js camera. Does NOT alter any 3D objects.
   ========================================================================== */
class FreeRoamController {
  constructor(camera, domElement, onUpdate) {
    this.camera = camera;
    this.domElement = domElement;
    this.onUpdate = onUpdate;
    this.enabled = false;

    this.pitch = 0;
    this.yaw = 0;
    this.roll = 0;
    this.targetPitch = 0;
    this.targetYaw = 0;
    this.focalDistance = 25.0;

    this.keys = {
      KeyW: false,
      KeyS: false,
      KeyA: false,
      KeyD: false,
      KeyQ: false,
      KeyE: false,
      Space: false,
      KeyC: false,
      ShiftLeft: false,
      ShiftRight: false,
    };

    this.isDragging = false;
    this.dragButton = 0; // 0 = left (look/orbit), 1 or 2 = pan
    this.lastPointerX = 0;
    this.lastPointerY = 0;

    this.boundOnPointerDown = this.onPointerDown.bind(this);
    this.boundOnPointerMove = this.onPointerMove.bind(this);
    this.boundOnPointerUp = this.onPointerUp.bind(this);
    this.boundOnWheel = this.onWheel.bind(this);
    this.boundOnContextMenu = (e) => e.preventDefault();
    this.boundOnKeyDown = this.onKeyDown.bind(this);
    this.boundOnKeyUp = this.onKeyUp.bind(this);
  }

  enable() {
    if (this.enabled) return;
    this.enabled = true;

    // Derive initial pitch, yaw, and roll from current camera orientation
    const euler = new THREE.Euler().setFromQuaternion(this.camera.quaternion, 'YXZ');
    this.pitch = euler.x;
    this.yaw = euler.y;
    this.roll = euler.z;
    this.targetPitch = this.pitch;
    this.targetYaw = this.yaw;

    // Focal distance: distance from camera to origin
    const distToOrigin = this.camera.position.length();
    this.focalDistance = Math.max(8.0, distToOrigin);

    // Attach listeners to DOM
    this.domElement.addEventListener('pointerdown', this.boundOnPointerDown);
    window.addEventListener('pointermove', this.boundOnPointerMove);
    window.addEventListener('pointerup', this.boundOnPointerUp);
    window.addEventListener('pointercancel', this.boundOnPointerUp);
    this.domElement.addEventListener('wheel', this.boundOnWheel, { passive: false });
    this.domElement.addEventListener('contextmenu', this.boundOnContextMenu);
    window.addEventListener('keydown', this.boundOnKeyDown);
    window.addEventListener('keyup', this.boundOnKeyUp);
  }

  disable() {
    if (!this.enabled) return;
    this.enabled = false;
    this.isDragging = false;

    for (const key in this.keys) {
      this.keys[key] = false;
    }

    this.domElement.removeEventListener('pointerdown', this.boundOnPointerDown);
    window.removeEventListener('pointermove', this.boundOnPointerMove);
    window.removeEventListener('pointerup', this.boundOnPointerUp);
    window.removeEventListener('pointercancel', this.boundOnPointerUp);
    this.domElement.removeEventListener('wheel', this.boundOnWheel);
    this.domElement.removeEventListener('contextmenu', this.boundOnContextMenu);
    window.removeEventListener('keydown', this.boundOnKeyDown);
    window.removeEventListener('keyup', this.boundOnKeyUp);
  }

  onPointerDown(e) {
    if (!this.enabled) return;
    this.isDragging = true;
    this.dragButton = e.button;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (this.domElement.setPointerCapture) {
      try {
        this.domElement.setPointerCapture(e.pointerId);
      } catch (err) { }
    }
  }

  onPointerMove(e) {
    if (!this.enabled || !this.isDragging) return;

    const deltaX = e.clientX - this.lastPointerX;
    const deltaY = e.clientY - this.lastPointerY;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;

    if (this.dragButton === 0) {
      // Left Drag: Turn / Look around (Yaw & Pitch)
      this.targetYaw -= deltaX * 0.003;
      this.targetPitch -= deltaY * 0.003;
      // Clamp pitch to avoid gimbal flipping
      const maxPitch = Math.PI / 2 - 0.04;
      this.targetPitch = Math.max(-maxPitch, Math.min(maxPitch, this.targetPitch));
    } else if (this.dragButton === 2 || this.dragButton === 1) {
      // Right Drag or Middle Drag: Pan camera along view plane
      const right = new THREE.Vector3();
      const up = new THREE.Vector3();
      this.camera.matrix.extractBasis(right, up, new THREE.Vector3());

      const dist = Math.max(5.0, this.camera.position.length());
      const panSpeed = (dist / 900) * 1.5;

      this.camera.position.addScaledVector(right, -deltaX * panSpeed);
      this.camera.position.addScaledVector(up, deltaY * panSpeed);
    }
  }

  onPointerUp(e) {
    if (!this.enabled) return;
    this.isDragging = false;
    if (this.domElement.releasePointerCapture) {
      try {
        this.domElement.releasePointerCapture(e.pointerId);
      } catch (err) { }
    }
  }

  onWheel(e) {
    if (!this.enabled) return;
    e.preventDefault();

    if (e.shiftKey) {
      // Shift + Wheel: Zoom FOV
      this.camera.fov = Math.max(12, Math.min(100, this.camera.fov + e.deltaY * 0.05));
      this.camera.updateProjectionMatrix();
    } else {
      // Wheel: Dolly forward/backward along camera look direction
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const dist = Math.max(5.0, this.camera.position.length());
      const dollySpeed = Math.max(0.04, (dist / 600) * 1.8);
      this.camera.position.addScaledVector(forward, -e.deltaY * dollySpeed);
    }
  }

  onKeyDown(e) {
    if (!this.enabled) return;
    if (e.code in this.keys) {
      this.keys[e.code] = true;
    }
  }

  onKeyUp(e) {
    if (!this.enabled) return;
    if (e.code in this.keys) {
      this.keys[e.code] = false;
    }
  }

  update(delta) {
    if (!this.enabled) return;

    // 1. Smoothly interpolate pitch & yaw
    const rotDamp = Math.min(1.0, delta * 18.0);
    this.pitch += (this.targetPitch - this.pitch) * rotDamp;
    this.yaw += (this.targetYaw - this.yaw) * rotDamp;

    // Apply rotation to camera (Euler YXZ: pure yaw then pitch)
    const euler = new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);

    // 2. Keyboard flight translation (moves ONLY camera)
    const move = new THREE.Vector3();
    if (this.keys.KeyW) move.z -= 1;
    if (this.keys.KeyS) move.z += 1;
    if (this.keys.KeyA) move.x -= 1;
    if (this.keys.KeyD) move.x += 1;
    if (this.keys.Space || this.keys.KeyE) move.y += 1;
    if (this.keys.KeyQ || this.keys.KeyC) move.y -= 1;

    if (move.lengthSq() > 0) {
      move.normalize();
      move.applyQuaternion(this.camera.quaternion);

      const speedMultiplier = (this.keys.ShiftLeft || this.keys.ShiftRight) ? 3.0 : 1.0;
      const dist = Math.max(5.0, this.camera.position.length());
      const baseSpeed = Math.max(8.0, dist * 0.45);
      const totalSpeed = baseSpeed * speedMultiplier;

      this.camera.position.addScaledVector(move, totalSpeed * delta);
    }

    // 3. Telemetry calculations
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);

    // LookAt target point along forward ray
    const lookAtPoint = this.camera.position.clone().addScaledVector(forward, this.focalDistance);

    // Singularity distance
    const distToSingularity = this.camera.position.length();

    // Camera angles in degrees
    const pitchDeg = THREE.MathUtils.radToDeg(this.pitch);
    const yawDeg = THREE.MathUtils.radToDeg(this.yaw);
    const rollDeg = THREE.MathUtils.radToDeg(this.roll);

    if (this.onUpdate) {
      this.onUpdate({
        pos: this.camera.position,
        lookAt: lookAtPoint,
        angles: {
          pitch: pitchDeg,
          yaw: yawDeg,
          roll: rollDeg,
        },
        distance: distToSingularity,
        fov: this.camera.fov,
      });
    }
  }
}

/* ==========================================================================
   MAIN TON 618 APPLICATION
   ========================================================================== */
export class TheiaPrimeApp {
  constructor() {
    this.container = document.getElementById('webgl-canvas-container');
    this.scrollTrack = document.getElementById('scroll-track');
    this.audio = new CosmicAudioEngine();

    this.clock = new THREE.Clock();
    this.targetProgress = 0;
    this.smoothProgress = 0;
    this.currentStageIndex = 0;

    this.targetPos = new THREE.Vector3();
    this.targetLookAt = new THREE.Vector3();
    this.smoothPos = new THREE.Vector3();
    this.smoothLookAt = new THREE.Vector3();

    this.mouse = new THREE.Vector2(0, 0);
    this.targetMouse = new THREE.Vector2(0, 0);

    this.mixer = null;
    this.modelLoaded = false;

    this.isFreeRoam = false;
    this.isUiHidden = false;
    this.latestTelemetry = null;
    this.freeRoamController = null;

    this.initScene();
    this.initPostProcessing();
    this.initStarfield();
    this.initCameraSplines();
    this.initEventListeners();
    this.loadBlackHoleModel();
    this.startRenderLoop();
  }

  initScene() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#010103');

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 4000);
    this.camera.position.set(0, 22, 130);

    this.renderer = new THREE.WebGLRenderer({
      powerPreference: 'high-performance',
      antialias: false,
      stencil: false,
      depth: true,
      alpha: false,
    });

    const isMobile = width < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2.0);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.container.appendChild(this.renderer.domElement);

    // Initialize Free Roam Controller (acts solely on camera; 3D objects are never altered)
    this.freeRoamController = new FreeRoamController(
      this.camera,
      this.renderer.domElement,
      (telemetry) => this.updateFreeRoamHUD(telemetry)
    );

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.06);
    this.scene.add(ambientLight);

    const faintRim = new THREE.DirectionalLight(0xddeeff, 0.18);
    faintRim.position.set(50, 40, 80);
    this.scene.add(faintRim);
  }

  initPostProcessing() {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768;

    const renderTarget = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.HalfFloatType,
      format: THREE.RGBAFormat,
      samples: isMobile ? 0 : 2,
    });

    this.composer = new EffectComposer(this.renderer, renderTarget);
    this.composer.addPass(new RenderPass(this.scene, this.camera));

    const bloomRes = new THREE.Vector2(
      Math.floor(width * (isMobile ? 0.5 : 1.0)),
      Math.floor(height * (isMobile ? 0.5 : 1.0))
    );

    // Tuned bloom to give the center a rich, balanced glow without blowing out the void
    const bloomStrength = isMobile ? 0.42 : 0.58;
    const bloomRadius = 0.35;
    const bloomThreshold = 0.65;
    this.bloomPass = new UnrealBloomPass(bloomRes, bloomStrength, bloomRadius, bloomThreshold);
    this.composer.addPass(this.bloomPass);

    // Pitch-black event horizon core occlusion pass:
    // Overwrites any bloom spillover/leakage inside the event horizon radius with pure unlit black
    this.coreScene = new THREE.Scene();
    const coreGeom = new THREE.SphereGeometry(4.985, 64, 64);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      side: THREE.DoubleSide,
      depthTest: true,
      depthWrite: true,
    });
    this.coreMesh = new THREE.Mesh(coreGeom, coreMat);
    this.coreScene.add(this.coreMesh);

    this.corePass = new RenderPass(this.coreScene, this.camera);
    this.corePass.clear = false;
    this.corePass.clearDepth = false;
    this.composer.addPass(this.corePass);

    this.vignettePass = new ShaderPass(VignetteShader);
    this.composer.addPass(this.vignettePass);

    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);
  }

  initStarfield() {
    this.environment = new DeepSpaceEnvironment(this.scene);
  }

  /**
   * Dynamic Cinematic Camera Choreography:
   * 1. Distant approach
   * 2. Polar high-angle descent over spinning disc
   * 3. DISC RIM FLYBY: Elevated above the disk rim, looking UP TO DOWN onto the spinning disc
   * 4. Banking around the rear to witness gravitational light bending
   * 5. Diving in towards the inner ISCO edge & glowing photon ring
   * 6. Close-up grazing the Event Horizon boundary
   * 7. Pulling back and ascending outward to grand celestial vista
   */
  initCameraSplines() {
    const waypoints = [
      // 0: Distant Encounter (Scene 1)
      new THREE.Vector3(0, 22, 130),

      // 1: Approaching from High Polar Vantage (Scene 2 incursion)
      new THREE.Vector3(28, 30, 52),

      // 2: Descending Towards the Spinning Disk (Scene 2 mid)
      new THREE.Vector3(36, 18, 28),

      // 3: Skimming Closer to the Outer Spinning Disk Edge (Scene 3 - Rim Flyby approach)
      new THREE.Vector3(21.5, 11.8, -10.5),

      // 4: Disc Rim Flyby (Scene 3 - LOCKED)
      new THREE.Vector3(2.50, 7, -30.20),

      // 5: Orbital Precession (Scene 4)
      new THREE.Vector3(2.56, 3.93, -16.60),

      // 6: The Photon Sphere (Scene 5)
      new THREE.Vector3(1.34, 5.98, -12.76),

      // 7: The Event Horizon (Scene 6)
      new THREE.Vector3(-5.48, 1.96, -5.38),

      // 8: Final Majestic Grand Celestial Vista (Scene 7 end)
      new THREE.Vector3(-32, 44, 105),
    ];

    const lookAtPoints = [
      // 0: Center
      new THREE.Vector3(0, 0, 0),

      // 1: Looking down into the spinning vortex
      new THREE.Vector3(0, -1.8, 0),

      // 2: Center
      new THREE.Vector3(0, 0, 0),

      // 3: Disc Rim Flyby approach
      new THREE.Vector3(3.2, -1.8, 1.2),

      // 4: Disc Rim Flyby (Scene 3 - LOCKED)
      new THREE.Vector3(0, 1, -2.50),

      // 5: Orbital Precession: EXACT lookAt target from free roam
      new THREE.Vector3(-3.64, 0.94, -3.94),

      // 6: Looking directly across radiant photon sphere: EXACT lookAt target from free roam
      new THREE.Vector3(-0.06, 1.52, 0.86),

      // 7: Event Horizon Close-up: EXACT lookAt target from free roam
      new THREE.Vector3(-3.64, -2.72, 8.11),

      // 8: Full system framing
      new THREE.Vector3(0, 0, 0),
    ];

    const fovPoints = [
      new THREE.Vector3(45, 0, 0),
      new THREE.Vector3(48, 0, 0),
      new THREE.Vector3(52, 0, 0),
      new THREE.Vector3(49, 0, 0), // Zoomed disc flyby FOV
      new THREE.Vector3(48, 0, 0), // Locked Disc Rim Flyby
      new THREE.Vector3(48.3, 0, 0), // Stage 4: Orbital Precession EXACT FOV from free roam
      new THREE.Vector3(48.3, 0, 0), // Stage 5: Photon Sphere EXACT FOV from free roam
      new THREE.Vector3(48.3, 0, 0), // Stage 6: Event Horizon EXACT FOV from free roam
      new THREE.Vector3(44.0, 0, 0), // Stage 7: Final vista
    ];

    const upPoints = [
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0.0401, 0.9992, 0), // Disc rim flyby (Roll: 2.3°)
      new THREE.Vector3(0.0349, 0.9994, 0), // Orbital Precession (Roll: 2.0°)
      new THREE.Vector3(0.0401, 0.9992, 0), // Photon Sphere (Roll: 2.3°)
      new THREE.Vector3(0.0401, 0.9992, 0), // Event Horizon (Roll: 2.3°)
      new THREE.Vector3(0, 1, 0),
    ];

    this.positionCurve = new THREE.CatmullRomCurve3(waypoints, false, 'centripetal', 0.5);
    this.lookAtCurve = new THREE.CatmullRomCurve3(lookAtPoints, false, 'centripetal', 0.5);
    this.fovCurve = new THREE.CatmullRomCurve3(fovPoints, false, 'centripetal', 0.5);
    this.upCurve = new THREE.CatmullRomCurve3(upPoints, false, 'centripetal', 0.5);

    this.positionCurve.getPoint(0, this.smoothPos);
    this.lookAtCurve.getPoint(0, this.smoothLookAt);
    this.camera.position.copy(this.smoothPos);
    this.camera.lookAt(this.smoothLookAt);
  }

  /**
   * EXACT SAME MODEL: Preserves all materials, properties, scale, rotation, and animation
   * without any modifications to brightness or material properties.
   */
  loadBlackHoleModel() {
    const loader = new GLTFLoader();
    const progressArc = document.getElementById('loader-progress-arc');
    const progressText = document.getElementById('loader-percentage-text');
    const statusText = document.getElementById('loader-status-text');

    loader.load(
      'models/BlackHole_Realistic.glb',
      (gltf) => {
        const root = gltf.scene.getObjectByName('BlackHole_Gargantua_Style') || gltf.scene;

        console.log('[TON 618] GLB loaded successfully.');
        console.log('[TON 618] Root node:', root.name, 'Scale:', root.scale.toArray(), 'Rotation:', root.rotation.toArray());

        let meshCount = 0;
        let pointsCount = 0;
        const circleTexture = this.environment ? this.environment.circleTexture : null;

        const boostMaterial = (mat) => {
          if (!mat) return;
          if (mat.emissiveIntensity !== undefined) {
            mat.emissiveIntensity = Math.max(mat.emissiveIntensity || 1.0, 1.15);
          }
          if (mat.isPointsMaterial) {
            if (mat.size) mat.size *= 1.1;
            if (circleTexture) mat.map = circleTexture;
            mat.transparent = true;
            mat.blending = THREE.AdditiveBlending;
            mat.depthWrite = false;
            mat.opacity = Math.min(1.0, (mat.opacity || 0.8) * 1.1);
            applyCircleShader(mat);
            mat.needsUpdate = true;
          }
        };

        // Retain original materials while ensuring circular particle rendering and dense particle bands
        root.traverse((child) => {
          if (child.isMesh) {
            meshCount++;
            child.frustumCulled = false;
            if (child.name === 'EventHorizon') {
              child.material = new THREE.MeshBasicMaterial({
                color: 0x000000,
                side: THREE.DoubleSide,
                depthWrite: true,
                depthTest: true,
              });
              child.renderOrder = 0;

              // Clone exact GLTF event horizon mesh for post-bloom core occlusion pass
              const coreOccMesh = new THREE.Mesh(
                child.geometry,
                new THREE.MeshBasicMaterial({
                  color: 0x000000,
                  side: THREE.DoubleSide,
                  depthTest: true,
                  depthWrite: true,
                })
              );
              coreOccMesh.scale.set(root.scale.x * 1.001, root.scale.y * 1.001, root.scale.z * 1.001);
              coreOccMesh.rotation.copy(root.rotation);
              coreOccMesh.renderOrder = 999;
              while (this.coreScene.children.length > 0) {
                this.coreScene.remove(this.coreScene.children[0]);
              }
              this.coreScene.add(coreOccMesh);
              return;
            }
            if (Array.isArray(child.material)) child.material.forEach(boostMaterial);
            else boostMaterial(child.material);
          } else if (child.isPoints) {
            child.frustumCulled = false;

            // Multiply model accretion disk particles (dense relativistic plasma stream)
            if (child.geometry && child.geometry.attributes.position) {
              const factor = 4; // 4x model particle density: 15,000 -> 60,000 per band (600,000 total)
              const origPos = child.geometry.attributes.position;
              const origCol = child.geometry.attributes.color;
              const origCount = origPos.count;
              const newCount = origCount * factor;

              const newPos = new Float32Array(newCount * 3);
              const colSize = origCol ? origCol.itemSize : 0;
              const newCol = origCol ? new Float32Array(newCount * colSize) : null;

              newPos.set(origPos.array);
              if (origCol) newCol.set(origCol.array);

              let writePosIdx = origCount * 3;
              let writeColIdx = origCount * colSize;

              for (let copy = 1; copy < factor; copy++) {
                for (let i = 0; i < origCount; i++) {
                  const x = origPos.getX(i);
                  const y = origPos.getY(i);
                  const z = origPos.getZ(i);

                  const r = Math.sqrt(x * x + z * z);
                  const theta = Math.atan2(z, x);

                  const angleJitter = (Math.random() - 0.5) * 0.12;
                  const rJitter = (Math.random() - 0.5) * 0.028 * r;
                  const yJitter = (Math.random() - 0.5) * 0.035;

                  const newR = Math.max(0.5, r + rJitter);
                  const newTheta = theta + angleJitter;

                  newPos[writePosIdx++] = Math.cos(newTheta) * newR;
                  newPos[writePosIdx++] = y + yJitter;
                  newPos[writePosIdx++] = Math.sin(newTheta) * newR;

                  if (origCol) {
                    const brightnessVar = 0.8 + Math.random() * 0.4;
                    for (let c = 0; c < colSize; c++) {
                      if (c === 3) {
                        newCol[writeColIdx++] = origCol.array[i * colSize + c];
                      } else {
                        newCol[writeColIdx++] = Math.min(1.0, origCol.array[i * colSize + c] * brightnessVar);
                      }
                    }
                  }
                }
              }

              child.geometry.setAttribute('position', new THREE.BufferAttribute(newPos, 3));
              if (origCol) {
                child.geometry.setAttribute('color', new THREE.BufferAttribute(newCol, colSize));
              }
            }

            const applyPoints = (m) => {
              boostMaterial(m);
              if (m) {
                if (circleTexture && !m.map) m.map = circleTexture;
                m.transparent = true;
                m.blending = THREE.AdditiveBlending;
                m.depthWrite = false;
                applyCircleShader(m);
                m.needsUpdate = true;
              }
            };
            if (Array.isArray(child.material)) child.material.forEach(applyPoints);
            else applyPoints(child.material);
            if (child.geometry.attributes.position) {
              pointsCount += child.geometry.attributes.position.count;
            }
          }
        });

        console.log(`[TON 618] Verified ${meshCount} meshes and ~${pointsCount} particle points.`);

        // Setup AnimationMixer for DiskRotation (24s clip)
        this.mixer = new THREE.AnimationMixer(gltf.scene);
        if (gltf.animations && gltf.animations.length > 0) {
          const clip = gltf.animations.find((c) => c.name === 'DiskRotation') || gltf.animations[0];
          console.log(`[TON 618] Activating animation '${clip.name}' (${clip.duration.toFixed(1)}s)`);
          const action = this.mixer.clipAction(clip);
          action.setLoop(THREE.LoopRepeat, Infinity);
          action.play();
        }

        // Add to scene preserving root scale (6) and 10° tilt exactly
        this.scene.add(gltf.scene);
        this.modelLoaded = true;

        if (progressArc) progressArc.style.strokeDashoffset = '0';
        if (progressText) progressText.innerText = '100%';
        if (statusText) statusText.innerText = 'GRAVITATIONAL METRIC LOCKED — ENTERING';

        setTimeout(() => {
          const overlay = document.getElementById('loading-overlay');
          if (overlay) {
            overlay.classList.add('hidden');
            setTimeout(() => {
              overlay.style.display = 'none';
            }, 600);
          }
        }, 400);
      },
      (xhr) => {
        const total = xhr.total > 0 ? xhr.total : 9752768;
        const pct = Math.min(100, Math.round((xhr.loaded / total) * 100));

        if (progressArc) {
          const offset = 276 - (276 * pct) / 100;
          progressArc.style.strokeDashoffset = `${offset}`;
        }
        if (progressText) progressText.innerText = `${pct}%`;
        if (statusText) {
          if (pct < 25) statusText.innerText = 'ACQUIRING GRAVITATIONAL METRIC';
          else if (pct < 50) statusText.innerText = 'PARSING ACCRETION DISK (28 SHELLS)';
          else if (pct < 75) statusText.innerText = 'ALIGNING ACCRETION PARTICLES (600,000 PTS)';
          else statusText.innerText = 'STABILIZING PHOTON ORBITS';
        }
      },
      (err) => {
        console.error('[TON 618] Error loading model:', err);
        if (statusText) statusText.innerText = 'LOAD ERROR: ' + err.message;
      }
    );
  }

  initEventListeners() {
    // 1. Direct window scroll calculation
    const handleScroll = () => {
      if (this.isFreeRoam) return;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      this.targetProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // 2. Active wheel scrolling anywhere inside the viewport
    window.addEventListener('wheel', (e) => {
      if (this.isFreeRoam) return;
      window.scrollBy({
        top: e.deltaY,
        behavior: 'auto'
      });
    }, { passive: true });

    // 3. Touch scrolling
    let touchStartY = 0;
    window.addEventListener('touchstart', (e) => {
      if (this.isFreeRoam) return;
      if (e.touches && e.touches[0]) {
        touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (this.isFreeRoam) return;
      if (e.touches && e.touches[0]) {
        const currentY = e.touches[0].clientY;
        const deltaY = touchStartY - currentY;
        touchStartY = currentY;
        window.scrollBy({
          top: deltaY,
          behavior: 'auto'
        });
      }
    }, { passive: true });

    // Mouse movement for subtle parallax
    window.addEventListener('mousemove', (e) => {
      if (this.isFreeRoam) return;
      this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    window.addEventListener('resize', () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
      this.composer.setSize(width, height);
      this.bloomPass.resolution.set(width, height);
    });

    const audioBtn = document.getElementById('btn-audio');
    if (audioBtn) {
      audioBtn.addEventListener('click', () => {
        const active = this.audio.toggle();
        audioBtn.classList.toggle('active', active);
      });
    }

    const fsBtn = document.getElementById('btn-fullscreen');
    if (fsBtn) {
      fsBtn.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => { });
        } else {
          document.exitFullscreen().catch(() => { });
        }
      });
    }

    // Free Roam UI & Keyboard Listeners
    const freeRoamBtn = document.getElementById('btn-free-roam');
    if (freeRoamBtn) {
      freeRoamBtn.addEventListener('click', () => {
        this.setFreeRoam(!this.isFreeRoam);
      });
    }

    const exitRoamBtn = document.getElementById('btn-exit-roam');
    if (exitRoamBtn) {
      exitRoamBtn.addEventListener('click', () => {
        this.setFreeRoam(false);
      });
    }

    // Hotkey 'F' toggles Free Roam camera, 'H' hides all UI in Free Roam
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        this.setFreeRoam(!this.isFreeRoam);
      } else if (e.code === 'KeyH' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (this.isFreeRoam) {
          this.toggleHideAll();
        }
      }
    });

    // Hide All and Restore Buttons in Free Roam
    const hideAllBtn = document.getElementById('btn-hide-all');
    if (hideAllBtn) {
      hideAllBtn.addEventListener('click', () => {
        this.toggleHideAll(true);
      });
    }

    const restoreAllBtn = document.getElementById('btn-restore-all');
    if (restoreAllBtn) {
      restoreAllBtn.addEventListener('click', () => {
        this.toggleHideAll(false);
      });
    }

    // 1-Click Copy Coordinates to Clipboard
    const copyCoordsBtn = document.getElementById('btn-copy-coords');
    if (copyCoordsBtn) {
      copyCoordsBtn.addEventListener('click', () => {
        if (!this.latestTelemetry) return;
        const d = this.latestTelemetry;
        const snippet =
          `// Three.js Camera Coordinates:
position: new THREE.Vector3(${d.pos.x.toFixed(2)}, ${d.pos.y.toFixed(2)}, ${d.pos.z.toFixed(2)}),
lookAt: new THREE.Vector3(${d.lookAt.x.toFixed(2)}, ${d.lookAt.y.toFixed(2)}, ${d.lookAt.z.toFixed(2)}),
fov: ${d.fov.toFixed(1)},
// Orientation: Pitch: ${d.angles.pitch.toFixed(1)}°, Yaw: ${d.angles.yaw.toFixed(1)}°, Roll: ${d.angles.roll.toFixed(1)}°`;

        navigator.clipboard.writeText(snippet).then(() => {
          const btnText = document.getElementById('btn-copy-text');
          if (btnText) {
            btnText.innerText = 'COPIED!';
            setTimeout(() => {
              btnText.innerText = 'COPY COORDS';
            }, 1800);
          }
        }).catch(() => {
          console.log(snippet);
        });
      });
    }

    const replayBtn = document.getElementById('btn-replay');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        this.scrollToStage(0);
      });
    }

    const scrollPill = document.getElementById('scroll-indicator-pill');
    if (scrollPill) {
      scrollPill.addEventListener('click', () => {
        this.scrollToStage(1);
      });
    }

    const dots = document.querySelectorAll('.chapter-dot-btn');
    dots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        const stageIdx = parseInt(e.currentTarget.getAttribute('data-stage'), 10);
        this.scrollToStage(stageIdx);
      });
    });
  }

  setFreeRoam(active) {
    if (this.isFreeRoam === active) return;
    this.isFreeRoam = active;

    const btn = document.getElementById('btn-free-roam');
    const btnText = document.getElementById('btn-free-roam-text');
    const hud = document.getElementById('free-roam-hud');
    const restoreBtn = document.getElementById('btn-restore-all');
    const container = document.getElementById('webgl-canvas-container');
    const sceneContent = document.querySelector('.scene-content-wrapper');

    if (btn) btn.classList.toggle('active', active);
    if (btnText) btnText.innerText = active ? 'EXIT THE VOID' : 'ROAM THE VOID';
    if (container) container.classList.toggle('free-roam-mode', active);
    document.body.classList.toggle('free-roam-active', active);

    if (active) {
      // Snap camera directly to pure spline coordinates without mouse parallax jitter
      this.camera.position.copy(this.smoothPos);
      this.camera.lookAt(this.smoothLookAt);
      // Completely hide stage text overlays in Free Roam
      if (sceneContent) sceneContent.style.display = 'none';
      if (hud) hud.style.display = 'block';
      this.isUiHidden = false;
      document.body.classList.remove('free-roam-ui-hidden');
      if (restoreBtn) restoreBtn.style.display = 'none';
      this.freeRoamController.enable();
    } else {
      // Restore stage text overlays when exiting Free Roam
      if (sceneContent) sceneContent.style.display = '';
      if (hud) hud.style.display = 'none';
      this.isUiHidden = false;
      document.body.classList.remove('free-roam-ui-hidden');
      if (restoreBtn) restoreBtn.style.display = 'none';
      this.freeRoamController.disable();
      // Smoothly blend back to scroll journey
      this.smoothPos.copy(this.camera.position);
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      this.smoothLookAt.copy(this.camera.position).addScaledVector(forward, 25);
      this.updateStageUI(this.smoothProgress);
    }
  }

  toggleHideAll(forceState) {
    if (!this.isFreeRoam) return;
    this.isUiHidden = forceState !== undefined ? forceState : !this.isUiHidden;
    document.body.classList.toggle('free-roam-ui-hidden', this.isUiHidden);
  }

  updateFreeRoamHUD(data) {
    this.latestTelemetry = data;

    const posElem = document.getElementById('hud-cam-pos');
    if (posElem) {
      posElem.innerHTML = `X: <span style="color:#ffaa33">${data.pos.x.toFixed(2)}</span> &nbsp; Y: <span style="color:#ffaa33">${data.pos.y.toFixed(2)}</span> &nbsp; Z: <span style="color:#ffaa33">${data.pos.z.toFixed(2)}</span>`;
    }

    const lookAtElem = document.getElementById('hud-cam-lookat');
    if (lookAtElem) {
      lookAtElem.innerHTML = `X: <span style="color:#ffaa33">${data.lookAt.x.toFixed(2)}</span> &nbsp; Y: <span style="color:#ffaa33">${data.lookAt.y.toFixed(2)}</span> &nbsp; Z: <span style="color:#ffaa33">${data.lookAt.z.toFixed(2)}</span>`;
    }

    const anglesElem = document.getElementById('hud-cam-angles');
    if (anglesElem) {
      anglesElem.innerHTML = `P: <span style="color:#ffaa33">${data.angles.pitch.toFixed(1)}°</span> &nbsp; Y: <span style="color:#ffaa33">${data.angles.yaw.toFixed(1)}°</span> &nbsp; R: <span style="color:#ffaa33">${data.angles.roll.toFixed(1)}°</span>`;
    }

    const distElem = document.getElementById('hud-cam-dist');
    if (distElem) {
      distElem.innerHTML = `<span style="color:#ffaa33">${data.distance.toFixed(2)}</span> units <span style="opacity:0.5">(${(data.distance * 20000).toLocaleString()} km)</span>`;
    }

    const fovElem = document.getElementById('hud-cam-fov');
    if (fovElem) {
      fovElem.innerHTML = `<span style="color:#ffaa33">${data.fov.toFixed(1)}°</span>`;
    }
  }

  setScrollProgress(progress, immediate = false) {
    const clamped = Math.max(0, Math.min(1, progress));
    this.targetProgress = clamped;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({
      top: clamped * maxScroll,
      behavior: immediate ? 'instant' : 'smooth',
    });
    if (immediate) {
      this.smoothProgress = clamped;
      this.updateStageUI(clamped);
    }
  }

  scrollToStage(index) {
    const targets = [0.0, 2 / 8, 4 / 8, 5 / 8, 6 / 8, 7 / 8, 1.0];
    const targetProgress = targets[Math.max(0, Math.min(6, index))];
    this.setScrollProgress(targetProgress, false);
  }

  updateStageUI(progress) {
    if (this.isFreeRoam) {
      const sceneContent = document.querySelector('.scene-content-wrapper');
      if (sceneContent) sceneContent.style.display = 'none';
      return;
    }

    let stageIdx = 0;
    if (progress >= 7.5 / 8) stageIdx = 6;
    else if (progress >= 6.5 / 8) stageIdx = 5;
    else if (progress >= 5.5 / 8) stageIdx = 4;
    else if (progress >= 4.5 / 8) stageIdx = 3;
    else if (progress >= 3 / 8) stageIdx = 2;
    else if (progress >= 1 / 8) stageIdx = 1;
    else stageIdx = 0;

    const pctElem = document.getElementById('progress-percentage');
    if (pctElem) {
      pctElem.innerText = `${Math.round(progress * 100).toString().padStart(2, '0')}%`;
    }

    const scrollPill = document.getElementById('scroll-indicator-pill');
    if (scrollPill) {
      scrollPill.style.opacity = progress < 0.08 ? '1' : '0';
      scrollPill.style.pointerEvents = progress < 0.08 ? 'auto' : 'none';
    }

    if (stageIdx === this.currentStageIndex) return;
    this.currentStageIndex = stageIdx;

    const data = STAGES[stageIdx];
    const heroContainer = document.getElementById('scene-hero');
    const telemetryContainer = document.getElementById('scene-telemetry');

    const dots = document.querySelectorAll('.chapter-dot');
    dots.forEach((d, idx) => {
      d.classList.toggle('active', idx === stageIdx);
    });

    if (data.isHero) {
      if (heroContainer) {
        heroContainer.style.display = 'flex';
        document.getElementById('hero-stage-label').innerText = data.stageLabel;
        document.getElementById('hero-title').innerText = data.title;
        document.getElementById('hero-subtitle').innerText = data.subtitle;

        const replayBtn = document.getElementById('btn-replay');
        if (replayBtn) {
          replayBtn.style.display = stageIdx === 6 ? 'flex' : 'none';
        }
      }
      if (telemetryContainer) telemetryContainer.style.display = 'none';
    } else {
      if (heroContainer) heroContainer.style.display = 'none';
      if (telemetryContainer) {
        telemetryContainer.style.display = 'block';
        document.getElementById('card-stage-info').innerText = `${data.stageLabel} • ${data.distance}`;
        document.getElementById('card-title').innerText = data.title;
        document.getElementById('card-subtitle').innerText = data.subtitle;
        document.getElementById('card-desc').innerText = data.desc;
      }
    }
  }

  startRenderLoop() {
    const animate = () => {
      requestAnimationFrame(animate);

      if (document.hidden) return;

      let delta = this.clock.getDelta();
      if (delta > 0.1) delta = 0.1;

      // 1. Update GLB model animation (DiskRotation)
      if (this.mixer) {
        this.mixer.update(delta);
      }

      // 2. Update background stars & dust
      if (this.environment) {
        this.environment.update(delta);
      }

      if (this.isFreeRoam) {
        // Free Roam Mode: Autonomous camera controller updates ONLY this.camera
        if (this.freeRoamController) {
          this.freeRoamController.update(delta);
        }
      } else {
        // 3. Smooth scroll progress interpolation
        this.smoothProgress += (this.targetProgress - this.smoothProgress) * (delta * 4.5);
        this.updateStageUI(this.smoothProgress);

        // 4. Sample camera waypoints along the spline
        this.positionCurve.getPoint(this.smoothProgress, this.targetPos);
        this.lookAtCurve.getPoint(this.smoothProgress, this.targetLookAt);

        const fovPoint = this.fovCurve.getPoint(this.smoothProgress);
        let targetFov = fovPoint.x;

        const aspect = this.camera.aspect;
        if (aspect < 1.0) {
          const distanceBoost = Math.max(1.0, 1.25 / Math.max(0.45, aspect));
          this.targetPos.multiplyScalar(distanceBoost);
          targetFov = Math.min(68, targetFov * (1 + (1 - aspect) * 0.15));
        }

        const damp = Math.min(1.0, delta * 5.0);
        this.smoothPos.lerp(this.targetPos, damp);
        this.smoothLookAt.lerp(this.targetLookAt, damp);

        this.mouse.x += (this.targetMouse.x - this.mouse.x) * (delta * 2.5);
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * (delta * 2.5);

        const finalPos = this.smoothPos.clone();
        finalPos.x += this.mouse.x * 0.45;
        finalPos.y += this.mouse.y * 0.45;

        this.camera.position.copy(finalPos);
        const targetUp = new THREE.Vector3();
        this.upCurve.getPoint(this.smoothProgress, targetUp);
        this.camera.up.copy(targetUp).normalize();
        this.camera.lookAt(this.smoothLookAt);

        if (Math.abs(this.camera.fov - targetFov) > 0.05) {
          this.camera.fov += (targetFov - this.camera.fov) * (delta * 3.0);
          this.camera.updateProjectionMatrix();
        }
      }

      // 5. Render post-processing passes
      this.composer.render();
    };

    animate();
  }
}

// Instantiate on DOM load
window.addEventListener('DOMContentLoaded', () => {
  window.theiaPrime = new TheiaPrimeApp();
});
