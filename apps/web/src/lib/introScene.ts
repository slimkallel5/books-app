import * as THREE from 'three';
import { gsap } from 'gsap';
import childNormalUrl from '../assets/intro/child-normal.webp';
import childSleepingUrl from '../assets/intro/child-sleeping.webp';
import childHappyUrl from '../assets/intro/child-happy.webp';
import handWritingUrl from '../assets/intro/hand-writing.webp';
import handRestUrl from '../assets/intro/hand-rest.webp';

interface IntroOptions {
  locale: string;
  onEnd?: () => void;
}

export interface IntroScene {
  /** Stop the animation but keep the last rendered frame on screen. */
  end: () => void;
  /** Release the renderer, textures and listeners. */
  dispose: () => void;
}

interface Phase {
  F: number;
  G: number;
  c: number;
  op: number;
  L: number;
  sv: number;
  hp: number;
  wr: number;
  W: number;
  time: number;
  dist: number;
}

interface PaperSeed {
  k: number;
  s: THREE.Vector3;
  m: THREE.Vector3;
  r0: THREE.Euler;
  w: THREE.Vector3;
  ph: number;
  d: number;
  del: number;
}

const WRITING_TEXT: Record<string, string[]> = {
  en: ['Every book', 'is a new', 'adventure.'],
  fr: ['Chaque livre', 'est une nouvelle', 'aventure.'],
  ar: ['كل كتاب', 'هو مغامرة', 'جديدة.'],
};

/**
 * The 3D load animation from the Maktaba template: loose pages swirl into a
 * book, the room lights up and the child falls asleep before waking up happy.
 * Runs once on the home page; the caller owns the overlay and the skip button.
 */
export function runIntro(canvas: HTMLCanvasElement, { locale, onEnd }: IntroOptions): IntroScene {
  const mobile = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.25 : 1.5));
  renderer.shadowMap.enabled = !mobile;

  const hero = document.getElementById('hero');
  const heroBg = hero ? getComputedStyle(hero).backgroundColor : '';
  const tokenBg = getComputedStyle(document.documentElement).getPropertyValue('--bg2').trim();
  const background = new THREE.Color(
    heroBg && heroBg !== 'rgba(0, 0, 0, 0)' ? heroBg : tokenBg || '#efe4cb',
  );

  const scene = new THREE.Scene();
  scene.background = background;
  scene.fog = new THREE.Fog(background, 16, 44);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 80);
  const phase: Phase = { F: 0, G: 0, c: 0, op: 0, L: 0, sv: 0, hp: 0, wr: 0, W: 0, time: 0, dist: 9 };

  const resize = () => {
    const aspect = window.innerWidth / window.innerHeight;
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    phase.dist = Math.max(8, 3.3 / (0.4142 * aspect));
  };
  resize();
  window.addEventListener('resize', resize);

  scene.add(new THREE.HemisphereLight(0xfff4de, 0xc9a26b, 0.7));
  const sun = new THREE.DirectionalLight(0xffefd0, 1.1);
  sun.position.set(-3, 8, 8);
  sun.castShadow = !mobile;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -4, near: 1, far: 30 });
  scene.add(sun);

  const glow = new THREE.PointLight(0xffd98a, 0, 10);
  glow.position.set(0, 2.2, 1.4);
  scene.add(glow);

  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const smooth = (x: number) => x * x * (3 - 2 * x);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

  const mk = (geometry: THREE.BufferGeometry, color: number) => {
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color, roughness: 0.75 }),
    );
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };

  // room
  const wall = mk(new THREE.PlaneGeometry(44, 18), 0xeadcbc);
  wall.position.set(0, 5, -2.4);
  const floor = mk(new THREE.PlaneGeometry(44, 16), 0xc9a26b);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = 4;
  scene.add(wall, floor);

  const desk = mk(new THREE.BoxGeometry(4.4, 0.16, 2.4), 0xb98a52);
  desk.position.set(0, 0.9, 1.1);
  scene.add(desk);
  for (const x of [-2, 2]) {
    for (const z of [0.2, 2]) {
      const leg = mk(new THREE.BoxGeometry(0.14, 0.9, 0.14), 0x9a6f3f);
      leg.position.set(x, 0.45, z);
      scene.add(leg);
    }
  }

  const chair = mk(new THREE.BoxGeometry(1.5, 1.8, 0.14), 0xd9c7a3);
  chair.position.set(0, 1.7, -0.95);
  scene.add(chair);

  const spineColors = [0xc2542d, 0x2f6f8f, 0x5b8c5a, 0xc99a3b, 0x7a4e8a];
  const shelf = mk(new THREE.BoxGeometry(3.2, 0.08, 0.5), 0xc9a26b);
  shelf.position.set(-4.6, 3.6, -2.1);
  scene.add(shelf);
  for (let i = 0; i < 9; i++) {
    const height = rnd(0.5, 0.9);
    const book = mk(new THREE.BoxGeometry(0.26, height, 0.4), spineColors[i % 5]);
    book.position.set(-5.9 + i * 0.3, 3.64 + height / 2, -2.1);
    scene.add(book);
  }

  // child (rendered cut-out poses)
  const textureLoader = new THREE.TextureLoader();
  const mkPose = (src: string, width: number, height: number, opacity: number) =>
    new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        map: textureLoader.load(src),
        transparent: true,
        opacity,
        depthWrite: false,
      }),
    );

  const childWidth = (3 * 400) / 713;
  const kidNormal = mkPose(childNormalUrl, childWidth, 3, 1);
  const kidSleeping = mkPose(childSleepingUrl, childWidth, 3, 0);
  const kidHappy = mkPose(childHappyUrl, childWidth, 3, 0);
  const kidPoses = [kidNormal, kidSleeping, kidHappy];
  kidPoses.forEach((kid, i) => {
    kid.position.set(0, 2.4, -0.3);
    kid.renderOrder = i + 1;
    scene.add(kid);
  });

  const armMaterial = new THREE.MeshStandardMaterial({ color: 0x1946c8, roughness: 1 });
  const armGeometry = new THREE.CylinderGeometry(0.08, 0.15, 1, 16);
  const armLeft = new THREE.Mesh(armGeometry, armMaterial);
  const armRight = new THREE.Mesh(armGeometry, armMaterial);
  const handWriting = mkPose(handWritingUrl, 0.624, 0.841, 1);
  const handRest = mkPose(handRestUrl, 0.695, 0.32, 1);
  handWriting.renderOrder = 7;
  handRest.renderOrder = 6;
  handWriting.material.depthTest = false;
  handRest.material.depthTest = false;
  scene.add(armLeft, armRight, handWriting, handRest);

  // paper + book
  const paperCanvas = document.createElement('canvas');
  paperCanvas.width = 128;
  paperCanvas.height = 180;
  const paperContext = paperCanvas.getContext('2d')!;
  paperContext.fillStyle = '#fbf6e8';
  paperContext.fillRect(0, 0, 128, 180);
  for (let i = 0; i < 2600; i++) {
    paperContext.fillStyle = `rgba(120,90,50,${Math.random() * 0.07})`;
    paperContext.fillRect(
      Math.random() * 128,
      Math.random() * 180,
      1 + Math.random() * 2,
      0.6,
    );
  }
  const paperGradient = paperContext.createLinearGradient(0, 0, 128, 0);
  paperGradient.addColorStop(0, 'rgba(0,0,0,.12)');
  paperGradient.addColorStop(0.12, 'rgba(0,0,0,0)');
  paperContext.fillStyle = paperGradient;
  paperContext.fillRect(0, 0, 128, 180);
  paperContext.fillStyle = '#bdb299';
  for (let y = 24; y < 160; y += 9) {
    paperContext.fillRect(14, y, 100 - (y % 3) * 14, 2);
  }
  const paperTexture = new THREE.CanvasTexture(paperCanvas);
  const paperMaterial = new THREE.MeshStandardMaterial({
    map: paperTexture,
    bumpMap: paperTexture,
    bumpScale: 0.6,
    side: THREE.DoubleSide,
    roughness: 0.95,
  });

  const isArabic = locale === 'ar';
  const words = WRITING_TEXT[locale] ?? WRITING_TEXT.en;
  const lineCount = 3;
  const handwritingFont = isArabic ? '700 70px "Aref Ruqaa", serif' : '600 80px Caveat, cursive';

  const writingCanvas = document.createElement('canvas');
  writingCanvas.width = 512;
  writingCanvas.height = 720;
  const writingContext = writingCanvas.getContext('2d')!;
  const fontCanvas = document.createElement('canvas');
  fontCanvas.width = 512;
  fontCanvas.height = 720;
  const fontContext = fontCanvas.getContext('2d')!;
  const writingTexture = new THREE.CanvasTexture(writingCanvas);
  let lastWrite = -1;
  let lineWidths = [1, 1, 1];

  const prepareText = () => {
    fontContext.clearRect(0, 0, 512, 720);
    fontContext.font = handwritingFont;
    fontContext.fillStyle = '#1d3557';
    fontContext.textAlign = isArabic ? 'right' : 'left';
    fontContext.direction = isArabic ? 'rtl' : 'ltr';
    lineWidths = words.map((line, i) => {
      fontContext.fillText(line, isArabic ? 472 : 40, 170 + i * 150);
      return fontContext.measureText(line).width;
    });
    lastWrite = -1;
  };
  prepareText();
  if (document.fonts) {
    document.fonts.load(handwritingFont).then(prepareText).catch(() => undefined);
  }

  const penPosition = (progress: number): [number, number] => {
    const line = Math.min(lineCount - 1, Math.floor(progress * lineCount));
    const k = clamp(progress * lineCount - line);
    const x = isArabic ? 472 - k * lineWidths[line] : 40 + k * lineWidths[line];
    const y = 170 + line * 150 - 26 + Math.sin(k * 28) * 4;
    return [(x / 512) * 0.92 - 0.46, 0.66 - (y / 720) * 1.32];
  };

  const coverCanvas = document.createElement('canvas');
  coverCanvas.width = 256;
  coverCanvas.height = 360;
  const coverContext = coverCanvas.getContext('2d')!;
  coverContext.fillStyle = '#a8441f';
  coverContext.fillRect(0, 0, 256, 360);
  for (let i = 0; i < 4000; i++) {
    coverContext.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
    coverContext.fillRect(Math.random() * 256, Math.random() * 360, 2, 2);
  }
  coverContext.strokeStyle = '#d9b45a';
  coverContext.lineWidth = 4;
  coverContext.strokeRect(18, 18, 220, 324);
  coverContext.strokeRect(28, 28, 200, 304);
  coverContext.fillStyle = '#d9b45a';
  coverContext.font = '700 34px Georgia, serif';
  coverContext.textAlign = 'center';
  coverContext.fillText('MAKTABA', 128, 190);

  const book = new THREE.Group();
  const coverMaterial = new THREE.MeshStandardMaterial({
    map: new THREE.CanvasTexture(coverCanvas),
    roughness: 0.5,
  });
  const coverGeometry = new THREE.BoxGeometry(1, 1.4, 0.04);
  const backCover = new THREE.Mesh(coverGeometry, coverMaterial);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.4, 0.32), coverMaterial);
  const frontGroup = new THREE.Group();
  const frontCover = new THREE.Mesh(coverGeometry, coverMaterial);
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.3),
    new THREE.MeshStandardMaterial({ color: 0xf5ecd5 }),
  );
  const innerPage = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.34), paperMaterial);
  const writingPage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 1.32),
    new THREE.MeshBasicMaterial({
      map: writingTexture,
      transparent: true,
      depthWrite: false,
    }),
  );

  backCover.position.z = -0.14;
  spine.position.x = -0.5;
  frontGroup.position.set(-0.5, 0, 0.14);
  frontCover.position.x = 0.5;
  label.position.set(0, 0.25, 0.0205);
  innerPage.position.z = -0.0205;
  innerPage.rotation.y = Math.PI;
  writingPage.position.z = 0.118;
  frontCover.add(innerPage);
  frontGroup.add(frontCover);
  book.add(backCover, spine, frontGroup, writingPage);
  book.traverse((object) => {
    object.castShadow = true;
  });
  book.rotation.x = -1.3;
  book.scale.setScalar(1.15);
  scene.add(book);

  const paperCount = mobile ? 90 : 160;
  const paperDepth = 0.22 / paperCount;
  const papers = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.92, 1.32),
    paperMaterial,
    paperCount,
  );
  papers.frustumCulled = false;
  papers.castShadow = papers.receiveShadow = !mobile;
  scene.add(papers);

  const seeds: PaperSeed[] = [];
  for (let i = 0; i < paperCount; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    seeds.push({
      k: i,
      s: vec(side * rnd(9, 15), rnd(0, 9), rnd(-1, 6)),
      m: vec(rnd(-6, 6), rnd(0.8, 6), rnd(-1, 5)),
      r0: new THREE.Euler(rnd(0, 6), rnd(0, 6), rnd(0, 6)),
      w: vec(rnd(-0.5, 0.5), rnd(-0.5, 0.5), rnd(-0.5, 0.5)),
      ph: rnd(0, 6.28),
      d: rnd(0, 0.6),
      del: rnd(0, 0.5),
    });
    papers.setColorAt(i, new THREE.Color().setHSL(0.11, 0.3, rnd(0.9, 0.98)));
  }

  // light
  const lightGroup = new THREE.Group();
  const beamMaterials: THREE.MeshBasicMaterial[] = [];
  lightGroup.position.set(0, 1.2, 1.1);
  scene.add(lightGroup);
  for (let i = 0; i < 7; i++) {
    const wrap = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({
      color: 0xffe19a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1, 5.5, 24, 1, true), material);
    beam.rotation.x = Math.PI;
    beam.position.y = 2.75;
    const scale = 0.25 + (i % 3) * 0.12;
    beam.scale.set(scale, 1, scale);
    wrap.rotation.set(0, i * 0.9, (i - 3) * 0.17);
    wrap.add(beam);
    lightGroup.add(wrap);
    beamMaterials.push(material);
  }

  const haloCanvas = document.createElement('canvas');
  haloCanvas.width = haloCanvas.height = 128;
  const haloContext = haloCanvas.getContext('2d')!;
  const haloGradient = haloContext.createRadialGradient(64, 64, 0, 64, 64, 64);
  haloGradient.addColorStop(0, 'rgba(255,236,170,1)');
  haloGradient.addColorStop(1, 'rgba(255,200,90,0)');
  haloContext.fillStyle = haloGradient;
  haloContext.fillRect(0, 0, 128, 128);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: new THREE.CanvasTexture(haloCanvas),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      opacity: 0,
    }),
  );
  lightGroup.add(halo);

  const glyphs = ['A', 'ب', 'π', '7', 'Σ', 'é', '?', '+', 'ع', '∞'].map((character, i) => {
    const glyphCanvas = document.createElement('canvas');
    glyphCanvas.width = glyphCanvas.height = 64;
    const glyphContext = glyphCanvas.getContext('2d')!;
    glyphContext.font = 'bold 46px Georgia, serif';
    glyphContext.textAlign = 'center';
    glyphContext.fillStyle = i % 2 ? '#c2542d' : '#b8862b';
    glyphContext.fillText(character, 32, 48);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: new THREE.CanvasTexture(glyphCanvas),
        transparent: true,
        depthWrite: false,
        opacity: 0,
      }),
    );
    sprite.scale.set(0.5, 0.5, 1);
    lightGroup.add(sprite);
    return {
      sprite,
      phase: i / 10,
      x: rnd(-1.3, 1.3),
      z: rnd(-0.4, 0.4),
    };
  });

  // timeline
  let stopped = false;
  const timeline = gsap.timeline({ delay: 0.3 });
  timeline
    .to(phase, { F: 1, duration: 3.6, ease: 'power2.out' }, 0)
    .to(phase, { G: 1, duration: 3, ease: 'none' }, 3)
    .to(phase, { c: 1, duration: 1.1, ease: 'back.out(1.4)' }, 6.2)
    .to(phase, { op: 1, duration: 1.4, ease: 'power2.inOut' }, 7.4)
    .to(phase, { L: 1, duration: 1.4, ease: 'power2.out' }, 8.4)
    .to(phase, { sv: 1, duration: 0.5, ease: 'back.out(2)' }, 8.7)
    .to(phase, { sv: 0, hp: 1, duration: 0.9, ease: 'power2.inOut' }, 10.6)
    .to(phase, { L: 0.35, duration: 1.5 }, 11)
    .add(() => onEnd?.(), 13.6)
    .timeScale(mobile ? 1.1 : 1);

  let mouseX = 0;
  let mouseY = 0;
  let cameraX = 0;
  let cameraY = 0;
  const onPointerMove = (event: PointerEvent) => {
    mouseX = event.clientX / window.innerWidth - 0.5;
    mouseY = event.clientY / window.innerHeight - 0.5;
  };
  window.addEventListener('pointermove', onPointerMove);

  const up = vec(0, 1, 0);
  const scratchA = vec();
  const scratchB = vec();
  const penTip = vec();
  const dummy = new THREE.Object3D();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const shoulderLeft = vec(-0.62, 1.78, -0.2);
  const shoulderRight = vec(0.62, 1.78, -0.2);
  const restLeft = vec(-0.85, 1.04, 0.55);
  const restRight = vec(1.3, 1.02, 0.75);
  const handLeft = vec();
  const handRight = vec();
  const elbowLeft = vec();
  const elbowRight = vec();
  const wristOffset = vec(-0.339, -0.18, 0.05);
  const handLeftOffset = vec(0.064, 0.261, 0);
  const handRightOffset = vec(-0.297, -0.019, 0);

  const limb = (mesh: THREE.Mesh, from: THREE.Vector3, to: THREE.Vector3) => {
    scratchA.copy(to).sub(from);
    const length = scratchA.length() || 0.001;
    mesh.position.copy(from).addScaledVector(scratchA, 0.5);
    mesh.scale.set(1, length, 1);
    mesh.quaternion.setFromUnitVectors(up, scratchA.normalize());
  };

  const loop = () => {
    if (stopped) return;
    const time = (phase.time = gsap.ticker.time);
    const close = phase.c;
    cameraX += (mouseX - cameraX) * 0.06;
    cameraY += (mouseY - cameraY) * 0.06;
    camera.position.set(cameraX * 1.2, 3 + cameraY * 0.8, phase.dist);
    camera.lookAt(0, 2, 0.3);

    book.position.set(0.575 * phase.op, 1.2, 1.1);
    frontGroup.rotation.y = -phase.op * 3.08;
    frontGroup.position.z = 0.14 + (1 - close) * 2.4;
    backCover.position.z = -0.14 - (1 - close) * 2.4;
    frontGroup.visible = backCover.visible = spine.visible = close > 0.01;
    spine.scale.setScalar(Math.max(close, 0.001));
    book.updateMatrixWorld(true);

    for (let i = 0; i < paperCount; i++) {
      const paper = seeds[i];
      const fly = clamp(phase.F * 1.6 - paper.del);
      const eased = 1 - Math.pow(1 - fly, 3);
      scratchA.set(
        mix(paper.s.x, paper.m.x, eased) + Math.sin(time * 0.5 + paper.ph) * 0.6,
        mix(paper.s.y, paper.m.y, eased) + Math.cos(time * 0.4 + paper.ph) * 0.5,
        mix(paper.s.z, paper.m.z, eased) + Math.sin(time * 0.3 + paper.ph * 2) * 0.4,
      );
      euler.set(
        paper.r0.x + paper.w.x * time,
        paper.r0.y + paper.w.y * time,
        paper.r0.z + paper.w.z * time,
      );
      quaternion.setFromEuler(euler);
      let scale = 1;
      const gather = smooth(clamp(phase.G * 1.6 - paper.d));
      if (gather > 0) {
        scratchB
          .set(0, 0, (paper.k - (paperCount - 1) / 2) * paperDepth)
          .applyMatrix4(book.matrixWorld);
        scratchA.lerp(scratchB, gather);
        quaternion.slerp(book.quaternion, gather);
        scale = mix(1, book.scale.x, gather);
      }
      dummy.position.copy(scratchA);
      dummy.quaternion.copy(quaternion);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      papers.setMatrixAt(i, dummy.matrix);
    }
    papers.instanceMatrix.needsUpdate = true;

    const sleeping = phase.sv;
    const happy = phase.hp;
    const bob = Math.sin(time * 1.6) * 0.01;
    kidNormal.material.opacity = Math.max(0, 1 - sleeping - happy);
    kidSleeping.material.opacity = sleeping;
    kidHappy.material.opacity = happy;
    for (const kid of kidPoses) {
      kid.rotation.z = Math.sin(time * 0.7) * 0.02 - phase.wr * 0.03 + cameraX * 0.03;
      kid.rotation.x = phase.wr * 0.16;
      kid.position.set(0, 2.4 - phase.wr * 0.12 + sleeping * 0.05 + bob, -0.3 - sleeping * 0.08);
    }
    armLeft.visible = armRight.visible = handWriting.visible = handRest.visible = phase.wr > 0.02;
    handWriting.material.opacity = handRest.material.opacity = Math.min(1, phase.wr * 4);

    const [penX, penY] = penPosition(phase.W);
    book.localToWorld(penTip.set(penX, penY, 0.12));
    handLeft.copy(restLeft).lerp(scratchA.copy(penTip).add(wristOffset), phase.wr);
    handRight.copy(restRight);
    handWriting.position.copy(handLeft).add(handLeftOffset);
    handRest.position.copy(handRight).add(handRightOffset);
    handWriting.position.z += 0.3;
    handRest.position.z += 0.3;
    handWriting.rotation.z = Math.sin(time * 9) * 0.015 * phase.wr;
    elbowLeft.copy(handLeft);
    elbowLeft.z += 0.3;
    elbowLeft.sub(camera.position).multiplyScalar(0.88).add(camera.position);
    elbowRight.copy(handRight);
    elbowRight.z += 0.3;
    elbowRight.sub(camera.position).multiplyScalar(0.88).add(camera.position);
    limb(armLeft, shoulderLeft, elbowLeft);
    limb(armRight, shoulderRight, elbowRight);

    if (phase.W !== lastWrite) {
      lastWrite = phase.W;
      writingContext.clearRect(0, 0, 512, 720);
      for (let i = 0; i < lineCount; i++) {
        const progress = clamp(phase.W * lineCount - i);
        if (progress > 0) {
          const width = Math.min(512, lineWidths[i] * progress + 10);
          const x = isArabic ? 472 - width + 5 : 34;
          const y = 170 + i * 150 - 100;
          writingContext.drawImage(fontCanvas, x, y, width, 140, x, y, width, 140);
        }
      }
      writingTexture.needsUpdate = true;
    }

    glow.intensity = 2.4 * phase.L;
    beamMaterials.forEach((material, i) => {
      material.opacity = phase.L * (0.2 - i * 0.015) * (0.85 + 0.15 * Math.sin(time * 2 + i));
    });
    halo.material.opacity = phase.L;
    halo.scale.setScalar(2.4 + Math.sin(time * 3) * 0.15);
    for (const glyph of glyphs) {
      const progress = (time * 0.35 + glyph.phase) % 1;
      glyph.sprite.position.set(glyph.x * (0.5 + progress), 0.3 + progress * 4, glyph.z);
      glyph.sprite.material.opacity = Math.sin(Math.PI * progress) * phase.L;
    }

    renderer.render(scene, camera);
  };
  gsap.ticker.add(loop);

  const end = () => {
    if (stopped) return;
    stopped = true;
    timeline.kill();
    gsap.ticker.remove(loop);
  };

  const dispose = () => {
    end();
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const material = mesh.material;
      if (!material) return;
      const materials = Array.isArray(material) ? material : [material];
      for (const item of materials) {
        (item as THREE.MeshBasicMaterial).map?.dispose();
        item.dispose();
      }
    });
    renderer.dispose();
  };

  return { end, dispose };
}
