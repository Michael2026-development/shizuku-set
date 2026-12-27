import * as THREE from 'three';
import { GLAZES } from '../data/glazes.js';
import {
  createCeramicTexture,
  createSteelMeshTexture,
  createHeroWordTexture,
  createSteamTexture,
  buildStudioEnvMap,
} from './textures.js';
import { applyFluting } from './geometry.js';
import { createThermalMaterial } from './shaders.js';
import { createStudioCyclorama } from './cyclorama.js';
import { createOrbitTextRing } from './orbitRing.js';

export class ShizukuScene {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.isPreview = Boolean(opts.isPreview);
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.activeGlaze = 'shiro';
    this.targetGlaze = 'shiro';
    this.glazeMix = 1;
    this.prevColor = GLAZES.shiro.color.clone();
    this.currColor = GLAZES.shiro.color.clone();

    this.pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    this.clock = new THREE.Clock();

    this.state = {
      camX: 0,
      camY: 0.42,
      camZ: 6.45,
      lookX: 0,
      lookY: 0.04,
      lookZ: 0,
      groupX: 0,
      groupY: -0.1,
      groupRotY: -0.45,
      groupRotX: 0.06,
      groupScale: 0.96,
      carafeY: 0,
      carafeX: 0,
      carafeZ: 0,
      carafeRotX: 0,
      dripperY: 0,
      dripperX: 0,
      dripperZ: 0,
      dripperRotX: 0,
      filterY: 0,
      filterX: 0,
      filterZ: 0,
      filterRotX: 0,
      filterScale: 1,
      lidY: 0,
      lidX: 0,
      lidZ: 0,
      lidRotX: 0,
      lidRotZ: 0,
      scoopX: 0,
      scoopY: 0,
      scoopZ: 0,
      scoopRotX: 0,
      scoopRotY: 0,
      scoopRotZ: 0,
      lightMix: 0,
      windowStrength: 0.86,
      windowShiftX: 1.25,
      heroTitleAlpha: this.isPreview ? 0 : 1,
      ringOpacity: 0,
      ringLap: 0,
      ringRotY: 0,
      ringY: 0.34,
      thermal: 0,
      wireframe: 0,
      xray: 0,
      pourProgress: 0,
      steamAmount: 0,
      coffeeLevel: 0,
    };

    this.live = { ...this.state };

    this.initRenderer();
    this.initLights();
    this.initMaterials();
    this.initEnvironment();
    this.buildProduct();
    this.buildRitualFX();
    this.bindEvents();
    this.resize();
    this.animate();
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.scene.environment = buildStudioEnvMap(this.renderer);

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    this.camera.position.set(0, 0.42, 6.45);
    this.clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 10);
  }

  initLights() {
    const hemi = new THREE.HemisphereLight('#f0eee4', '#1d211a', 0.62);
    this.scene.add(hemi);

    this.sunLight = new THREE.DirectionalLight('#fff8eb', 2.45);
    this.sunLight.position.set(-5.2, 3.6, 4.8);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(this.isPreview ? 1024 : 2048, this.isPreview ? 1024 : 2048);
    this.sunLight.shadow.camera.near = 0.5;
    this.sunLight.shadow.camera.far = 22.0;
    const d = 5.4;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.sunLight.shadow.radius = 3.5;
    this.scene.add(this.sunLight);

    const rim = new THREE.DirectionalLight('#d5e1be', 1.25);
    rim.position.set(5.4, 3.6, -2.8);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight('#dfe0d6', 0.62);
    fill.position.set(3.2, -0.8, 4.5);
    this.scene.add(fill);
  }

  initEnvironment() {
    const cyclo = createStudioCyclorama(this.sunLight.position);
    this.cyclorama = cyclo.mesh;
    this.cycloUniforms = cyclo.uniforms;
    this.scene.add(this.cyclorama);

    if (!this.isPreview) {
      const { texture, aspect } = createHeroWordTexture('SHIZUKU');
      this.heroTitleAspect = aspect;
      this.heroTitleMat = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        depthTest: true,
      });
      this.heroTitleMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.heroTitleMat);
      this.heroTitleMesh.position.set(0, 0.72, -1.18);
      this.heroTitleMesh.renderOrder = -2;
      this.scene.add(this.heroTitleMesh);

      const ring = createOrbitTextRing();
      this.orbitRing = ring.mesh;
      this.ringUniforms = ring.uniforms;
      this.scene.add(this.orbitRing);
    }
  }

  initMaterials() {
    const { map, bumpMap } = createCeramicTexture();
    const steelMap = createSteelMeshTexture();
    const thermal = createThermalMaterial();

    this.thermalMat = thermal.material;
    this.thermalUniforms = thermal.uniforms;

    this.ceramicMat = new THREE.MeshStandardMaterial({
      color: GLAZES.shiro.color.clone(),
      map,
      bumpMap,
      bumpScale: 0.012,
      roughness: GLAZES.shiro.roughness,
      metalness: GLAZES.shiro.metalness,
      envMapIntensity: 0.78,
      side: THREE.DoubleSide,
      clippingPlanes: [this.clipPlane],
    });

    this.ceramicDarkRimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#2f2a24'),
      roughness: 0.85,
      metalness: 0.02,
      bumpMap,
      bumpScale: 0.018,
      clippingPlanes: [this.clipPlane],
    });

    this.steelMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#dfe2da'),
      map: steelMap,
      roughness: 0.34,
      metalness: 0.56,
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
      clippingPlanes: [this.clipPlane],
    });

    this.steelWireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#b5c77a'),
      wireframe: true,
      transparent: true,
      opacity: 0,
    });

    this.walnutMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#5a3d28'),
      roughness: 0.62,
      metalness: 0.04,
      bumpMap,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
    });

    this.brassMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b9a473'),
      roughness: 0.3,
      metalness: 0.82,
    });

    this.xrayGhostMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#151712'),
      wireframe: true,
      transparent: true,
      opacity: 0,
    });

    this.coffeeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#241208'),
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: 0.95,
    });

    this.groundsMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#3b2314'),
      roughness: 0.95,
      metalness: 0.0,
    });
  }

  buildProduct() {
    this.product = new THREE.Group();
    this.scene.add(this.product);

    const enableShadow = (mesh) => {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // 1. Stoneware Carafe (360 ml)
    this.carafeGroup = new THREE.Group();
    const carafeProfile = [
      new THREE.Vector2(0.0, -0.96),
      new THREE.Vector2(0.62, -0.96),
      new THREE.Vector2(0.68, -0.92),
      new THREE.Vector2(0.76, -0.82),
      new THREE.Vector2(0.84, -0.58),
      new THREE.Vector2(0.87, -0.15),
      new THREE.Vector2(0.86, 0.34),
      new THREE.Vector2(0.82, 0.64),
      new THREE.Vector2(0.78, 0.78),
      new THREE.Vector2(0.72, 0.78),
      new THREE.Vector2(0.73, 0.56),
      new THREE.Vector2(0.76, 0.15),
      new THREE.Vector2(0.74, -0.52),
      new THREE.Vector2(0.58, -0.82),
      new THREE.Vector2(0.0, -0.84),
    ];
    const carafeGeo = applyFluting(new THREE.LatheGeometry(carafeProfile, 96), 32, 0.017, -0.78, 0.58);
    this.carafeMesh = enableShadow(new THREE.Mesh(carafeGeo, this.ceramicMat));
    this.carafeGroup.add(this.carafeMesh);

    const footGeo = new THREE.TorusGeometry(0.63, 0.032, 14, 64);
    footGeo.rotateX(Math.PI / 2);
    const footMesh = enableShadow(new THREE.Mesh(footGeo, this.ceramicDarkRimMat));
    footMesh.position.y = -0.955;
    this.carafeGroup.add(footMesh);

    // Thermal overlay shell on BOTH outer & inner walls of the carafe (zero z-fighting via polygonOffset)
    this.thermalMesh = new THREE.Mesh(carafeGeo.clone(), this.thermalMat);
    this.thermalMesh.renderOrder = 4;
    this.carafeGroup.add(this.thermalMesh);

    this.carafeXray = new THREE.Mesh(carafeGeo.clone(), this.xrayGhostMat);
    this.carafeXray.scale.setScalar(1.006);
    this.carafeGroup.add(this.carafeXray);

    // Glowing hot coffee core surface inside the carafe during Thermal Study
    this.thermalCoreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff2214'),
      transparent: true,
      opacity: 0,
    });
    this.thermalCoreDisc = new THREE.Mesh(new THREE.CircleGeometry(0.71, 48), this.thermalCoreMat);
    this.thermalCoreDisc.rotation.x = -Math.PI / 2;
    this.thermalCoreDisc.position.y = 0.24;
    this.thermalCoreDisc.visible = false;
    this.carafeGroup.add(this.thermalCoreDisc);

    this.coffeeLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.65, 0.55, 48), this.coffeeMat);
    this.coffeeLiquid.position.y = -0.54;
    this.coffeeLiquid.visible = false;
    this.carafeGroup.add(this.coffeeLiquid);
    this.product.add(this.carafeGroup);

    // 2. Ribbed Ceramic Dripper
    this.dripperGroup = new THREE.Group();
    const dripperProfile = [
      new THREE.Vector2(0.18, 0.18),
      new THREE.Vector2(0.24, 0.18),
      new THREE.Vector2(0.42, 0.42),
      new THREE.Vector2(0.68, 0.72),
      new THREE.Vector2(0.84, 0.78),
      new THREE.Vector2(0.85, 0.96),
      new THREE.Vector2(0.84, 1.16),
      new THREE.Vector2(0.78, 1.18),
      new THREE.Vector2(0.74, 1.05),
      new THREE.Vector2(0.56, 0.66),
      new THREE.Vector2(0.22, 0.24),
      new THREE.Vector2(0.18, 0.18),
    ];
    const dripperGeo = applyFluting(new THREE.LatheGeometry(dripperProfile, 96), 32, 0.014, 0.79, 1.15);
    this.dripperMesh = enableShadow(new THREE.Mesh(dripperGeo, this.ceramicMat));
    this.dripperGroup.add(this.dripperMesh);

    for (let i = 0; i < 16; i++) {
      const a0 = (i / 16) * Math.PI * 2;
      const pts = [];
      for (let s = 0; s <= 10; s++) {
        const t = s / 10;
        const angle = a0 + t * 0.55;
        const r = THREE.MathUtils.lerp(0.23, 0.72, t);
        const y = THREE.MathUtils.lerp(0.26, 1.08, t);
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const ribGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.015, 6, false);
      this.dripperGroup.add(new THREE.Mesh(ribGeo, this.ceramicMat));
    }

    this.coffeeBed = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.22, 0.16, 36), this.groundsMat);
    this.coffeeBed.position.y = 0.54;
    this.coffeeBed.visible = false;
    this.dripperGroup.add(this.coffeeBed);
    this.product.add(this.dripperGroup);

    // 3. Etched Steel Micro-Filter
    this.filterGroup = new THREE.Group();
    const filterProfile = [
      new THREE.Vector2(0.06, 0.24),
      new THREE.Vector2(0.16, 0.28),
      new THREE.Vector2(0.44, 0.62),
      new THREE.Vector2(0.68, 0.98),
      new THREE.Vector2(0.75, 1.12),
      new THREE.Vector2(0.79, 1.14),
      new THREE.Vector2(0.76, 1.16),
      new THREE.Vector2(0.69, 1.06),
      new THREE.Vector2(0.41, 0.62),
      new THREE.Vector2(0.14, 0.30),
      new THREE.Vector2(0.04, 0.26),
    ];
    this.filterMesh = enableShadow(new THREE.Mesh(new THREE.LatheGeometry(filterProfile, 64), this.steelMat));
    this.filterGroup.add(this.filterMesh);

    this.filterWireMesh = new THREE.Mesh(new THREE.LatheGeometry(filterProfile, 36), this.steelWireMat);
    this.filterWireMesh.scale.setScalar(1.008);
    this.filterGroup.add(this.filterWireMesh);
    this.product.add(this.filterGroup);

    // 4. Catch-Tray Lid (Ukezara)
    this.lidGroup = new THREE.Group();
    const lidProfile = [
      new THREE.Vector2(0.0, 1.19),
      new THREE.Vector2(0.66, 1.19),
      new THREE.Vector2(0.72, 1.14),
      new THREE.Vector2(0.79, 1.14),
      new THREE.Vector2(0.84, 1.18),
      new THREE.Vector2(0.85, 1.32),
      new THREE.Vector2(0.83, 1.39),
      new THREE.Vector2(0.74, 1.42),
      new THREE.Vector2(0.45, 1.43),
      new THREE.Vector2(0.0, 1.43),
    ];
    const lidGeo = applyFluting(new THREE.LatheGeometry(lidProfile, 96), 32, 0.011, 1.19, 1.37);
    this.lidMesh = enableShadow(new THREE.Mesh(lidGeo, this.ceramicMat));
    this.lidGroup.add(this.lidMesh);

    const loopMesh = enableShadow(new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 12, 32), this.brassMat));
    loopMesh.position.set(0.86, 1.28, 0);
    loopMesh.rotation.y = Math.PI / 2;
    this.lidGroup.add(loopMesh);

    const gasketMesh = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.73, 0.72, 0.08, 64), this.ceramicDarkRimMat));
    gasketMesh.position.y = 1.14;
    this.lidGroup.add(gasketMesh);
    this.product.add(this.lidGroup);

    // 5. Dosing Scoop (Saji)
    this.scoopGroup = new THREE.Group();
    const stemMesh = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.28, 16), this.brassMat));
    stemMesh.position.y = 0.56;
    this.scoopGroup.add(stemMesh);

    const capMesh = enableShadow(new THREE.Mesh(new THREE.SphereGeometry(0.044, 16, 16), this.brassMat));
    capMesh.position.y = 1.22;
    this.scoopGroup.add(capMesh);

    const collarMesh = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.042, 0.12, 20), this.brassMat));
    collarMesh.position.y = -0.04;
    this.scoopGroup.add(collarMesh);

    const scoopCupProfile = [
      new THREE.Vector2(0.0, -0.17),
      new THREE.Vector2(0.09, -0.165),
      new THREE.Vector2(0.165, -0.12),
      new THREE.Vector2(0.205, -0.04),
      new THREE.Vector2(0.21, 0.02),
      new THREE.Vector2(0.18, 0.02),
      new THREE.Vector2(0.165, -0.045),
      new THREE.Vector2(0.12, -0.11),
      new THREE.Vector2(0.0, -0.13),
    ];
    const cupMesh = enableShadow(new THREE.Mesh(new THREE.LatheGeometry(scoopCupProfile, 36), this.walnutMat));
    cupMesh.position.set(0, -0.16, 0.09);
    cupMesh.rotation.x = Math.PI * 0.44;
    this.scoopGroup.add(cupMesh);

    this.scoopBasePos = new THREE.Vector3(0.92, 0.06, 0.04);
    this.scoopGroup.position.copy(this.scoopBasePos);
    this.scoopGroup.rotation.z = 0.06;
    this.product.add(this.scoopGroup);
  }

  buildRitualFX() {
    const pourPts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pourPts.push(new THREE.Vector3(
        THREE.MathUtils.lerp(0.85, 0.02, Math.pow(t, 0.8)),
        THREE.MathUtils.lerp(2.35, 0.62, t),
        Math.sin(t * Math.PI * 2) * 0.03
      ));
    }
    this.pourMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#e8e4d8'),
      roughness: 0.08,
      metalness: 0.15,
      transparent: true,
      opacity: 0,
    });
    this.pourStream = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pourPts), 32, 0.024, 10, false), this.pourMat);
    this.pourStream.visible = false;
    this.product.add(this.pourStream);

    const count = 48;
    const positions = new Float32Array(count * 3);
    this.steamSeeds = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * 0.36;
      const y = 0.7 + Math.random() * 1.4;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(a) * r;
      this.steamSeeds.push({ a, r, speed: 0.25 + Math.random() * 0.35 });
    }
    const steamGeo = new THREE.BufferGeometry();
    steamGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.steamMat = new THREE.PointsMaterial({
      color: new THREE.Color('#f4f1ea'),
      map: createSteamTexture(),
      size: 0.36,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    this.steamPoints = new THREE.Points(steamGeo, this.steamMat);
    this.product.add(this.steamPoints);
  }

  setGlaze(key) {
    if (!GLAZES[key] || key === this.targetGlaze) return;
    this.prevColor.copy(this.currColor);
    this.targetGlaze = key;
    this.activeGlaze = key;
    this.glazeMix = 0;
  }

  bindEvents() {
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize, { passive: true });

    if (!this.isPreview && !this.reducedMotion) {
      this._onPointer = (e) => {
        this.pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
        this.pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener('pointermove', this._onPointer, { passive: true });
    }
  }

  resize() {
    const parent = this.canvas.parentElement;
    const w = this.isPreview && parent ? parent.clientWidth : window.innerWidth;
    const h = this.isPreview && parent ? parent.clientHeight : window.innerHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.portraitOffset = Math.max(0, (1.42 - this.camera.aspect) * 1.85);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  animate() {
    this._raf = requestAnimationFrame(() => this.animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.getElapsedTime();

    const damp = this.reducedMotion ? 0.35 : Math.min(1, dt * 6.5);
    for (const k in this.state) {
      if (k === 'heroTitleAlpha') continue;
      this.live[k] += (this.state[k] - this.live[k]) * damp;
    }

    this.pointer.x += (this.pointer.tx - this.pointer.x) * Math.min(1, dt * 4);
    this.pointer.y += (this.pointer.ty - this.pointer.y) * Math.min(1, dt * 4);

    const gSpec = GLAZES[this.targetGlaze];
    if (this.glazeMix < 1) {
      this.glazeMix = Math.min(1, this.glazeMix + dt * 2.4);
      const ease = 1 - Math.pow(1 - this.glazeMix, 3);
      this.currColor.copy(this.prevColor).lerp(gSpec.color, ease);
      this.ceramicMat.color.copy(this.currColor);
      this.ceramicMat.roughness += (gSpec.roughness - this.ceramicMat.roughness) * ease;
      this.ceramicMat.metalness += (gSpec.metalness - this.ceramicMat.metalness) * ease;
    }

    this.camera.position.set(
      this.live.camX + this.pointer.x * 0.14,
      this.live.camY - this.pointer.y * 0.08,
      this.live.camZ + (this.portraitOffset || 0)
    );
    this.camera.lookAt(this.live.lookX, this.live.lookY, this.live.lookZ);

    const floatY = this.reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.025;
    const idleSpin = this.isPreview ? elapsed * 0.32 : (this.reducedMotion ? 0 : Math.sin(elapsed * 0.35) * 0.06);
    this.product.position.set(this.live.groupX, this.live.groupY + floatY, 0);
    this.product.rotation.set(
      this.live.groupRotX + this.pointer.y * 0.04,
      this.live.groupRotY + idleSpin + this.pointer.x * 0.08,
      0
    );
    this.product.scale.setScalar(this.live.groupScale);

    this.carafeGroup.position.set(this.live.carafeX, this.live.carafeY, this.live.carafeZ);
    this.carafeGroup.rotation.x = this.live.carafeRotX;
    this.dripperGroup.position.set(this.live.dripperX, this.live.dripperY, this.live.dripperZ);
    this.dripperGroup.rotation.x = this.live.dripperRotX;
    this.filterGroup.position.set(this.live.filterX, this.live.filterY, this.live.filterZ);
    this.filterGroup.rotation.x = this.live.filterRotX;
    this.filterGroup.scale.setScalar(this.live.filterScale);
    this.lidGroup.position.set(this.live.lidX, this.live.lidY, this.live.lidZ);
    this.lidGroup.rotation.x = this.live.lidRotX;
    this.lidGroup.rotation.z = this.live.lidRotZ;
    this.scoopGroup.position.set(
      this.scoopBasePos.x + this.live.scoopX,
      this.scoopBasePos.y + this.live.scoopY,
      this.scoopBasePos.z + this.live.scoopZ
    );
    this.scoopGroup.rotation.set(this.live.scoopRotX, this.live.scoopRotY, 0.06 + this.live.scoopRotZ);

    if (this.cyclorama && this.cycloUniforms) {
      this.cycloUniforms.uWinStrength.value = this.live.windowStrength;
      this.cycloUniforms.uLightMix.value = this.live.lightMix;
      this.cycloUniforms.uWinShiftX.value = this.live.windowShiftX;
      this.cyclorama.visible = true;
    }

    if (this.heroTitleMesh && this.heroTitleMat) {
      const targetA = this.state.heroTitleAlpha;
      const aSpeed = targetA < this.live.heroTitleAlpha ? 18 : 8;
      this.live.heroTitleAlpha += (targetA - this.live.heroTitleAlpha) * Math.min(1, dt * aSpeed);
      if (this.live.heroTitleAlpha < 0.02 && targetA === 0) this.live.heroTitleAlpha = 0;

      const alpha = this.live.heroTitleAlpha;
      this.heroTitleMesh.visible = alpha > 0.01;
      if (this.heroTitleMesh.visible) {
        const zPlane = -1.18;
        const dist = Math.max(2, this.camera.position.z - zPlane);
        const vFov = THREE.MathUtils.degToRad(this.camera.fov);
        const visH = 2 * Math.tan(vFov / 2) * dist;
        const visW = visH * this.camera.aspect;
        const margin = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--grid-margin')) || 52;
        const widthFrac = Math.max(0.75, 1 - (margin * 2) / Math.max(320, window.innerWidth));
        const planeW = visW * widthFrac;
        const planeH = planeW / this.heroTitleAspect;
        this.heroTitleMesh.scale.set(planeW, planeH, 1);

        const topPx = window.innerWidth < 768 ? 82 : 108;
        const topNdc = 1 - (topPx / Math.max(400, window.innerHeight)) * 2;
        const lookBias = (this.camera.position.y - this.live.lookY) * (dist / Math.max(1, this.camera.position.z));
        const worldTop = this.camera.position.y - lookBias + (topNdc * visH) * 0.5;
        const liftOff = (1 - alpha) * 0.45;
        this.heroTitleMesh.position.set(0, worldTop - planeH * 0.5 + liftOff, zPlane);
        this.heroTitleMat.opacity = alpha;
      }
    }

    if (this.orbitRing && this.ringUniforms) {
      this.ringUniforms.uOpacity.value = this.live.ringOpacity;
      this.ringUniforms.uLap.value = this.live.ringLap;
      this.orbitRing.position.y = this.live.ringY;
      this.orbitRing.rotation.y = this.live.ringRotY;
      this.orbitRing.visible = this.live.ringOpacity > 0.01;
    }

    this.thermalUniforms.uTime.value = elapsed;
    this.thermalUniforms.uHeat.value = THREE.MathUtils.clamp(this.live.thermal * 1.1, 0, 1);
    this.thermalUniforms.uOpacity.value = this.live.thermal;
    this.thermalMesh.visible = this.live.thermal > 0.01;
    if (this.thermalCoreDisc && this.thermalCoreMat) {
      this.thermalCoreDisc.visible = this.live.thermal > 0.05;
      this.thermalCoreMat.opacity = this.live.thermal * 0.92;
    }

    this.steelWireMat.opacity = this.live.wireframe * 0.92;
    this.filterWireMesh.visible = this.live.wireframe > 0.01;
    this.steelMat.opacity = 1 - this.live.wireframe * 0.45;
    this.steelMat.transparent = this.live.wireframe > 0.02;

    this.clipPlane.constant = THREE.MathUtils.lerp(4.0, 0.02, this.live.xray);
    this.xrayGhostMat.opacity = this.live.xray * 0.16;
    this.carafeXray.visible = this.live.xray > 0.02;

    const pour = this.live.pourProgress;
    this.pourStream.visible = pour > 0.04;
    this.pourMat.opacity = pour * 0.82;
    this.pourStream.rotation.y = elapsed * 1.3;

    this.coffeeBed.visible = this.live.coffeeLevel > 0.04 || pour > 0.04;
    this.coffeeLiquid.visible = this.live.coffeeLevel > 0.05;
    if (this.coffeeLiquid.visible) {
      this.coffeeLiquid.scale.y = Math.max(0.15, this.live.coffeeLevel);
      this.coffeeLiquid.position.y = -0.82 + 0.28 * this.live.coffeeLevel;
    }

    const steam = this.live.steamAmount;
    this.steamMat.opacity = steam * 0.38;
    this.steamPoints.visible = steam > 0.02;
    if (this.steamPoints.visible && !this.reducedMotion) {
      const pos = this.steamPoints.geometry.attributes.position;
      for (let i = 0; i < this.steamSeeds.length; i++) {
        const s = this.steamSeeds[i];
        let y = pos.getY(i) + dt * s.speed;
        if (y > 2.25) y = 0.72;
        const spread = (y - 0.7) * 0.28;
        pos.setXYZ(i, Math.cos(s.a + elapsed * 0.5) * (s.r + spread), y, Math.sin(s.a + elapsed * 0.5) * (s.r + spread));
      }
      pos.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    cancelAnimationFrame(this._raf);
    window.removeEventListener('resize', this._onResize);
    if (this._onPointer) window.removeEventListener('pointermove', this._onPointer);
    this.renderer.dispose();
  }
}
