import * as THREE from 'three';

const ASSET_VER = 'v3';
const textureLoader = new THREE.TextureLoader();

const sharedBrass = new THREE.MeshStandardMaterial({
  color: 0xe6b954,
  emissive: 0x3b2608,
  emissiveIntensity: 0.25,
  roughness: 0.34,
  metalness: 0.25,
});
const sharedIvory = new THREE.MeshStandardMaterial({ color: 0xfaf5ea, roughness: 0.5 });

// Soft circular contact shadow disc placed under every porcelain figurine
function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(30, 22, 14, 0.44)');
  g.addColorStop(0.55, 'rgba(30, 22, 14, 0.2)');
  g.addColorStop(1, 'rgba(30, 22, 14, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const contactShadowTex = createContactShadowTexture();

function loadSpriteTexture(filename) {
  const tex = textureLoader.load(`./assets/characters/${filename}?${ASSET_VER}`);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  return tex;
}

// Create a crisp, sunlit HD-2.5D Storybook Porcelain Figurine standee in 3D space
function createPorcelainStandee(filename, worldHeight, aspectRatio = 0.6, opts = {}) {
  const tex = loadSpriteTexture(filename);
  const width = worldHeight * aspectRatio;
  const geo = new THREE.PlaneGeometry(width, worldHeight);
  // Shift pivot cleanly to the bottom feet (y = 0) so squash-and-stretch hops anchor to the ground!
  geo.translate(0, worldHeight * 0.5, 0);

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    emissiveMap: tex,
    emissive: new THREE.Color(0xfffaf0),
    emissiveIntensity: 0.44,
    transparent: true,
    alphaTest: opts.softAlpha ? 0.08 : 0.42,
    roughness: 0.72,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // Update exact plane aspect automatically once the image finishes loading
  tex.onUpdate = null;
  const imgCheck = () => {
    if (tex.image && tex.image.width && tex.image.height) {
      const exactW = worldHeight * (tex.image.width / tex.image.height);
      mesh.scale.x = exactW / width;
    }
  };
  const origLoad = tex.source;
  // Poll once on image load event
  if (tex.image && tex.image.complete) {
    imgCheck();
  } else {
    const tmr = setInterval(() => {
      if (tex.image && tex.image.width > 0) {
        imgCheck();
        clearInterval(tmr);
      }
    }, 60);
    setTimeout(() => clearInterval(tmr), 8000);
  }
  void origLoad;

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = !opts.noShadow;
  mesh.receiveShadow = false;

  const shadowDisc = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.05, width * 1.05),
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;

  return { mesh, mat, tex, shadowDisc };
}

// Helper: orient an upright standee toward the active camera horizontally (Y-axis billboard)
function faceCameraHorizontally(standeeMesh, worldPos, cameraPos) {
  if (!cameraPos) return;
  const dx = cameraPos.x - worldPos.x;
  const dz = cameraPos.z - worldPos.z;
  standeeMesh.rotation.y = Math.atan2(dx, dz);
}

// ======================================================
// ALICE — OPTION 1 STORYBOOK PORCELAIN FIGURINE (FRONT & BACK VIEWS!)
// ======================================================
export function createAliceModel() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const worldHeight = 2.65;
  const frontTex = loadSpriteTexture('alice-front.png');
  const backTex = loadSpriteTexture('alice-back.png');

  const frontStandee = createPorcelainStandee('alice-front.png', worldHeight, 306 / 560);
  const backStandee = createPorcelainStandee('alice-back.png', worldHeight, 341 / 560);
  // Reuse loaded textures cleanly
  frontStandee.mat.map = frontTex;
  frontStandee.mat.emissiveMap = frontTex;
  backStandee.mat.map = backTex;
  backStandee.mat.emissiveMap = backTex;

  const spriteHolder = new THREE.Group();
  spriteHolder.add(frontStandee.mesh);
  spriteHolder.add(backStandee.mesh);
  frontStandee.mesh.visible = false; // Starts facing away from camera (North) -> back view
  backStandee.mesh.visible = true;
  bodyPivot.add(spriteHolder);

  root.add(frontStandee.shadowDisc);

  // Gleaming 3D Temperature-Reactive Attention Prism hovering beside Alice's Staff crystal!
  const prismMat = new THREE.MeshStandardMaterial({
    color: 0xf4c353,
    emissive: 0xd49124,
    emissiveIntensity: 0.85,
    roughness: 0.14,
  });
  const staffAura = new THREE.Group();
  staffAura.position.set(0.68, 2.02, 0.18);
  const prismGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), prismMat);
  prismGem.scale.set(0.8, 1.35, 0.8);
  const prismRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 8, 20), sharedBrass);
  staffAura.add(prismGem, prismRing);
  spriteHolder.add(staffAura);

  // Grounding Shield Bubble (shown when RAG Recall active!)
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 18, 14),
    new THREE.MeshBasicMaterial({
      color: 0x52c79a,
      transparent: true,
      opacity: 0.22,
    })
  );
  shieldMesh.position.y = 1.35;
  shieldMesh.visible = false;
  root.add(shieldMesh);

  let swingTimer = 0;

  return {
    mesh: root,
    prismMat,
    shieldMesh,
    triggerSwing() {
      swingTimer = 0.26;
    },
    setTempColor(hex) {
      prismMat.color.setHex(hex);
      prismMat.emissive.setHex(hex);
    },
    animate(t, dt, moveSpeed, grounded, cameraPos = null, aliceFacing = 0) {
      prismGem.rotation.y = t * 3.4;
      prismGem.rotation.x = t * 1.5;
      prismRing.rotation.z = -t * 2.2;

      if (swingTimer > 0) {
        swingTimer = Math.max(0, swingTimer - dt);
      }

      // Face the camera horizontally on Y-axis so the porcelain figurine never looks paper-thin!
      if (cameraPos) {
        const dx = cameraPos.x - root.position.x;
        const dz = cameraPos.z - root.position.z;
        const camAngle = Math.atan2(dx, dz);
        // Cancel root.rotation.y (which engine sets to aliceFacing) so billboard points cleanly at camera
        spriteHolder.rotation.y = camAngle - aliceFacing;

        // Pick FRONT vs BACK porcelain figurine render based on whether Alice faces the camera!
        const len = Math.max(0.001, Math.hypot(dx, dz));
        const toCamX = dx / len;
        const toCamZ = dz / len;
        const fwdX = Math.sin(aliceFacing);
        const fwdZ = Math.cos(aliceFacing);
        const facingCameraDot = fwdX * toCamX + fwdZ * toCamZ;
        const showFront = facingCameraDot > 0.08;

        frontStandee.mesh.visible = showFront;
        backStandee.mesh.visible = !showFront;
        // Place gleaming Temperature prism next to Alice's raised crystal staff tip!
        staffAura.position.set(showFront ? -0.68 : 0.68, 2.04 + Math.sin(t * 3.2) * 0.05, 0.14);
      }

      // Expressive Paper-Mario / Link's-Awakening tactile hop & squash-stretch motion
      const running = moveSpeed > 0.35 && grounded;
      if (running) {
        const phase = t * 12.0;
        const hop = Math.abs(Math.sin(phase));
        bodyPivot.position.y = hop * 0.16;
        bodyPivot.rotation.z = Math.sin(phase) * 0.065;
        bodyPivot.scale.set(1 - hop * 0.04, 1 + hop * 0.05, 1);
      } else if (!grounded) {
        bodyPivot.position.y = 0;
        bodyPivot.rotation.z = 0;
        bodyPivot.scale.set(0.94, 1.08, 1);
      } else {
        const breath = Math.sin(t * 2.6);
        bodyPivot.position.y = 0;
        bodyPivot.rotation.z *= 0.82;
        bodyPivot.scale.set(1 + breath * 0.015, 1 - breath * 0.015, 1);
      }

      // Snappy cast recoil flourish
      if (swingTimer > 0) {
        const p = Math.sin((swingTimer / 0.26) * Math.PI);
        bodyPivot.scale.x *= 1 + p * 0.08;
        bodyPivot.scale.y *= 1 - p * 0.05;
        staffAura.scale.setScalar(1 + p * 0.55);
      } else {
        staffAura.scale.setScalar(1);
      }
    },
  };
}

// ======================================================
// STORYBOOK QUEST BEACON (floating brass diamond above NPCs)
// ======================================================
function addQuestBeacon(group, height = 3.6) {
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xf7cf56,
    emissive: 0xd9961e,
    emissiveIntensity: 0.72,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), beaconMat);
  beacon.position.y = height;
  group.add(beacon);
  return beacon;
}

// ======================================================
// ALL 6 WONDERLAND NPCs — OPTION 1 STORYBOOK PORCELAIN FIGURINES
// ======================================================
export function buildAllNPCs(scene, getTerrainHeight) {
  const npcs = [];

  // 1. THE WHITE RABBIT (Prompt Meadow Hub)
  {
    const x = 6.2;
    const z = -2.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const standee = createPorcelainStandee('rabbit.png', 2.55, 340 / 540);
    g.add(standee.mesh, standee.shadowDisc);

    const beacon = addQuestBeacon(g, 3.25);
    scene.add(g);

    npcs.push({
      id: 'rabbit',
      name: 'The White Rabbit',
      label: 'Speak with The White Rabbit',
      x,
      y,
      z,
      radius: 3.8,
      mesh: g,
      beacon,
      update(t, _dt, cameraPos) {
        faceCameraHorizontally(standee.mesh, g.position, cameraPos);
        const hop = Math.abs(Math.sin(t * 4.2));
        standee.mesh.position.y = hop * 0.14;
        standee.mesh.rotation.z = Math.sin(t * 4.2) * 0.04;
        beacon.rotation.y = t * 2;
        beacon.position.y = 3.25 + Math.sin(t * 3) * 0.15;
      },
    });
  }

  // 2. THE MAD HATTER (East Tea Garden)
  {
    const x = 55.2;
    const z = 5.4;
    const y = 1.4;
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const standee = createPorcelainStandee('hatter.png', 3.05, 274 / 560);
    g.add(standee.mesh, standee.shadowDisc);

    const beacon = addQuestBeacon(g, 3.85);
    scene.add(g);

    npcs.push({
      id: 'hatter',
      name: 'The Mad Hatter',
      label: 'Speak with The Mad Hatter',
      x,
      y,
      z,
      radius: 4.2,
      mesh: g,
      beacon,
      update(t, _dt, cameraPos) {
        faceCameraHorizontally(standee.mesh, g.position, cameraPos);
        const bounce = Math.sin(t * 3.1);
        standee.mesh.scale.y = 1 + bounce * 0.025;
        standee.mesh.rotation.z = Math.sin(t * 1.9) * 0.045;
        beacon.rotation.y = t * 2.2;
        beacon.position.y = 3.85 + Math.sin(t * 2.8) * 0.16;
      },
    });
  }

  // 3. THE CHESHIRE CLASSIFIER (Floating at Embedding Forest Archway!)
  {
    const x = 0;
    const z = 39.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y + 2.1, z);

    const standee = createPorcelainStandee('cheshire.png', 2.85, 398 / 520, {
      softAlpha: true,
      noShadow: true,
    });
    g.add(standee.mesh);

    const beacon = addQuestBeacon(g, 3.35);
    scene.add(g);

    npcs.push({
      id: 'cheshire',
      name: 'The Cheshire Classifier',
      label: 'Speak with The Cheshire Classifier',
      x,
      y,
      z,
      radius: 4.8,
      mesh: g,
      beacon,
      update(t, _dt, cameraPos) {
        faceCameraHorizontally(standee.mesh, g.position, cameraPos);
        g.position.y = y + 2.15 + Math.sin(t * 1.8) * 0.35;
        // Classic ethereal Cheshire fade-in / fade-out!
        standee.mat.opacity = 0.38 + (Math.sin(t * 1.15) * 0.5 + 0.5) * 0.62;
        beacon.rotation.y = t * 2;
      },
    });
  }

  // 4. THE HOOKAH CATERPILLAR (Atop Colossal Mushroom in South Embedding Forest!)
  {
    const x = 0;
    const z = 74;
    const y = getTerrainHeight(x, z) + 2.15 * 2.1 + 2.15 * 2.0 * 0.45;
    const g = new THREE.Group();
    g.position.set(x, y - 0.1, z);

    const standee = createPorcelainStandee('caterpillar.png', 2.85, 385 / 520);
    g.add(standee.mesh, standee.shadowDisc);

    // Rising 3D BPE Token Smoke-Rings floating above his hookah!
    const smokeRings = [];
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xb9f0e8,
      transparent: true,
      opacity: 0.72,
    });
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26 + i * 0.11, 0.042, 8, 16), smokeMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(-0.35, 2.3 + i * 0.7, 0.25);
      g.add(ring);
      smokeRings.push(ring);
    }

    const beacon = addQuestBeacon(g, 3.55);
    scene.add(g);

    npcs.push({
      id: 'caterpillar',
      name: 'The Hookah Caterpillar',
      label: 'Speak with The Hookah Caterpillar',
      x,
      y,
      z,
      radius: 5.5,
      mesh: g,
      beacon,
      update(t, _dt, cameraPos) {
        faceCameraHorizontally(standee.mesh, g.position, cameraPos);
        standee.mesh.scale.y = 1 + Math.sin(t * 1.6) * 0.022;
        smokeRings.forEach((r, idx) => {
          const cycle = (t * 0.65 + idx * 0.33) % 1;
          r.position.y = 2.15 + cycle * 2.3;
          const sc = 0.65 + cycle * 1.25;
          r.scale.set(sc, sc, 1);
        });
        beacon.rotation.y = t * 1.8;
      },
    });
  }

  // 5. TWEEDLE-ENCODE & TWEEDLE-DECODE (West Context Canyon Gate)
  {
    const x = -29.8;
    const z = 4.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const standee = createPorcelainStandee('tweedles.png', 2.55, 430 / 512);
    g.add(standee.mesh, standee.shadowDisc);

    const beacon = addQuestBeacon(g, 3.25);
    scene.add(g);

    npcs.push({
      id: 'tweedles',
      name: 'Tweedle-Encode & Tweedle-Decode',
      label: 'Speak with Tweedle-Encode & Decode',
      x,
      y,
      z,
      radius: 4.5,
      mesh: g,
      beacon,
      update(t, _dt, cameraPos) {
        faceCameraHorizontally(standee.mesh, g.position, cameraPos);
        standee.mesh.position.y = Math.abs(Math.sin(t * 2.8)) * 0.1;
        standee.mesh.rotation.z = Math.sin(t * 2.8) * 0.04;
        beacon.rotation.y = t * 2;
      },
    });
  }

  // 6. HER MAJESTY, THE QUEEN OF WEIGHTS (North Crimson Colosseum — also Boss!)
  {
    const x = 0;
    const z = -76;
    const y = 2.24;
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const standee = createPorcelainStandee('queen.png', 4.85, 340 / 620);
    g.add(standee.mesh, standee.shadowDisc);

    // Phase 2 Hallucination Shield bubble (hidden until Phase 2!)
    const shieldBubble = new THREE.Mesh(
      new THREE.SphereGeometry(2.75, 20, 14),
      new THREE.MeshBasicMaterial({
        color: 0xe34b3c,
        transparent: true,
        opacity: 0.24,
        wireframe: true,
      })
    );
    shieldBubble.position.y = 2.45;
    shieldBubble.visible = false;
    g.add(shieldBubble);

    const beacon = addQuestBeacon(g, 5.75);
    scene.add(g);

    npcs.push({
      id: 'queen',
      name: 'The Queen of Weights',
      label: 'Confront Her Majesty, The Queen of Weights',
      x,
      y,
      z,
      radius: 5.5,
      mesh: g,
      standeeMesh: standee.mesh,
      beacon,
      shieldBubble,
      gownMat: standee.mat,
      update(t, _dt, cameraPos) {
        faceCameraHorizontally(standee.mesh, g.position, cameraPos);
        standee.mesh.scale.y = 1 + Math.sin(t * 2.1) * 0.018;
        beacon.rotation.y = t * 2.2;
        beacon.position.y = 5.75 + Math.sin(t * 2.5) * 0.18;
      },
    });
  }

  return npcs;
}

// ======================================================
// ENEMIES ACROSS BIOMES
// ======================================================
function createEnemyHpBar() {
  const wrap = new THREE.Group();
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.18),
    new THREE.MeshBasicMaterial({ color: 0x241d17, side: THREE.DoubleSide })
  );
  wrap.add(bg);
  const fillGeo = new THREE.PlaneGeometry(1.42, 0.12);
  fillGeo.translate(0.71, 0, 0);
  const fill = new THREE.Mesh(
    fillGeo,
    new THREE.MeshBasicMaterial({ color: 0xd9483b, side: THREE.DoubleSide })
  );
  fill.position.set(-0.71, 0, 0.01);
  wrap.add(fill);
  wrap.visible = false;
  return { wrap, fill };
}

export function spawnEnemy(scene, textures, spec, getTerrainHeight) {
  const { id, type, name, x, z, maxHp, xp, damage, speed, aggroRange } = spec;
  const baseY = Math.max(-0.5, getTerrainHeight(x, z));
  const root = new THREE.Group();
  root.position.set(x, baseY, z);

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const hitFlashMeshes = [];

  if (type === 'noiseSprite') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xe36236,
      emissive: 0x8f2c14,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      flatShading: true,
    });
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 0), mat);
    core.position.y = 1.25;
    core.castShadow = true;
    bodyGroup.add(core);
    hitFlashMeshes.push(core);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 6, 16), sharedBrass);
    ring.position.y = 1.25;
    bodyGroup.add(ring);
    bodyGroup.userData.spinRing = ring;
  } else if (type === 'driftGremlin') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x2c8c80,
      emissive: 0x992638,
      emissiveIntensity: 0.4,
      roughness: 0.3,
      flatShading: true,
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), mat);
    gem.scale.set(0.9, 1.35, 0.9);
    gem.position.y = 1.35;
    gem.castShadow = true;
    bodyGroup.add(gem);
    hitFlashMeshes.push(gem);

    const eyeL = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe46b })
    );
    eyeL.position.set(-0.24, 1.45, 0.56);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.24;
    bodyGroup.add(eyeL, eyeR);
  } else if (type === 'contextPhantom') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x5c7580,
      emissive: 0x2c404a,
      emissiveIntensity: 0.4,
      roughness: 0.5,
      transparent: true,
      opacity: 0.88,
    });
    const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.75, 10), mat);
    cloak.position.y = 1.25;
    cloak.castShadow = true;
    bodyGroup.add(cloak);
    hitFlashMeshes.push(cloak);

    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), sharedIvory);
    mask.position.set(0, 1.9, 0.12);
    bodyGroup.add(mask);
  } else {
    const suits = [textures.cardHeart, textures.cardSpade, textures.cardClub, textures.cardDiamond];
    const suitTex = suits[Math.abs(Math.floor(x + z)) % suits.length];
    const cardMat = new THREE.MeshStandardMaterial({ map: suitTex, roughness: 0.45 });
    const cardBody = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.75, 0.16), cardMat);
    cardBody.position.y = 1.35;
    cardBody.castShadow = true;
    bodyGroup.add(cardBody);
    hitFlashMeshes.push(cardBody);

    const helm = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.55, 6), sharedBrass);
    helm.position.y = 2.48;
    bodyGroup.add(helm);

    const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), sharedBrass);
    spear.position.set(0.72, 1.45, 0.12);
    bodyGroup.add(spear);
  }

  const hpBar = createEnemyHpBar();
  hpBar.wrap.position.y = type === 'cardKnight' ? 3.1 : 2.65;
  root.add(hpBar.wrap);

  scene.add(root);

  return {
    id,
    type,
    name,
    mesh: root,
    bodyGroup,
    hitFlashMeshes,
    hpBar,
    homeX: x,
    homeZ: z,
    x,
    y: baseY,
    z,
    vx: 0,
    vz: 0,
    hp: maxHp,
    maxHp,
    xp,
    damage,
    speed,
    aggroRange,
    alive: true,
    respawnTimer: 0,
    attackCooldown: 0,
    hitFlash: 0,
    patrolPhase: Math.random() * Math.PI * 2,
    radius: type === 'cardKnight' ? 1.0 : 0.85,
  };
}

export function buildInitialEnemies(scene, textures, getTerrainHeight) {
  const specs = [
    { id: 'e-noise-1', type: 'noiseSprite', name: 'Noise Sprite', x: 46, z: -2, maxHp: 45, xp: 35, damage: 10, speed: 4.5, aggroRange: 13 },
    { id: 'e-noise-2', type: 'noiseSprite', name: 'High-Temp Sprite', x: 64, z: -12, maxHp: 55, xp: 40, damage: 11, speed: 4.8, aggroRange: 14 },
    { id: 'e-noise-3', type: 'noiseSprite', name: 'Gibberish Imp', x: 58, z: 16, maxHp: 55, xp: 40, damage: 11, speed: 4.6, aggroRange: 14 },

    { id: 'e-drift-1', type: 'driftGremlin', name: 'Drift Gremlin', x: -14, z: 53, maxHp: 65, xp: 50, damage: 13, speed: 5.0, aggroRange: 15 },
    { id: 'e-drift-2', type: 'driftGremlin', name: 'Cosine Trickster', x: 16, z: 59, maxHp: 65, xp: 50, damage: 13, speed: 5.0, aggroRange: 15 },
    { id: 'e-drift-3', type: 'driftGremlin', name: 'Outlier Fiend', x: -5, z: 79, maxHp: 75, xp: 55, damage: 14, speed: 5.2, aggroRange: 15 },

    { id: 'e-ctx-1', type: 'contextPhantom', name: 'Context Phantom', x: -50, z: -13, maxHp: 75, xp: 60, damage: 14, speed: 4.6, aggroRange: 16 },
    { id: 'e-ctx-2', type: 'contextPhantom', name: 'Truncated Wraith', x: -70, z: 5, maxHp: 85, xp: 65, damage: 15, speed: 4.8, aggroRange: 16 },
    { id: 'e-ctx-3', type: 'contextPhantom', name: 'Mirage Phantom', x: -50, z: 16, maxHp: 75, xp: 60, damage: 14, speed: 4.6, aggroRange: 16 },

    { id: 'e-card-1', type: 'cardKnight', name: 'Card Knight of Hearts', x: -4.5, z: -38, maxHp: 90, xp: 75, damage: 16, speed: 5.0, aggroRange: 13 },
    { id: 'e-card-2', type: 'cardKnight', name: 'Card Knight of Spades', x: 4.5, z: -42, maxHp: 90, xp: 75, damage: 16, speed: 5.0, aggroRange: 13 },
  ];

  return specs.map((s) => spawnEnemy(scene, textures, s, getTerrainHeight));
}
