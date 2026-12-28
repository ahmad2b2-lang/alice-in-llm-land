import * as THREE from 'three';

const sharedBrass = new THREE.MeshStandardMaterial({
  color: 0xe6b954,
  emissive: 0x3b2608,
  emissiveIntensity: 0.25,
  roughness: 0.34,
  metalness: 0.25,
});
const sharedSkin = new THREE.MeshStandardMaterial({
  color: 0xfbe1c8,
  roughness: 0.65,
});
const sharedEye = new THREE.MeshBasicMaterial({ color: 0x1d1814 });
const sharedIvory = new THREE.MeshStandardMaterial({ color: 0xfaf5ea, roughness: 0.5 });

// Helper: Sculpted Porcelain Head with front-aligned equirectangular face UV (+Z)
function createPorcelainHead(radius, faceTex, scaleY = 0.96, scaleZ = 0.95) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    map: faceTex || null,
    color: faceTex ? 0xffffff : 0xfbe1c8,
    roughness: 0.36,
    metalness: 0.03,
  });
  // phiStart = -PI/2 aligns canvas center (u=0.5) dead-center on +Z with zero front seam
  const head = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20, -Math.PI / 2), mat);
  head.scale.set(1, scaleY, scaleZ);
  head.castShadow = true;
  g.add(head);

  // Subtle sculpted porcelain ears
  const earMat = new THREE.MeshStandardMaterial({ color: 0xfadcc4, roughness: 0.42 });
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.19, 10, 8), earMat);
    ear.scale.set(0.52, 0.85, 0.65);
    ear.position.set(s * radius * 0.96, -radius * 0.05, -radius * 0.04);
    g.add(ear);
  }
  return g;
}

// Helper: Sculpted Satin 3D Bow (two pinched loops + center knot + two ribbon tails)
function createSculptedBow(colorHex, scale = 1) {
  const bow = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 });
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.SphereGeometry(0.14 * scale, 12, 10), mat);
    loop.scale.set(1.25, 0.72, 0.46);
    loop.position.set(s * 0.15 * scale, 0.03 * scale, 0);
    loop.rotation.z = -s * 0.24;
    bow.add(loop);

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09 * scale, 0.28 * scale, 0.035 * scale), mat);
    tail.position.set(s * 0.09 * scale, -0.15 * scale, -0.02 * scale);
    tail.rotation.z = s * 0.22;
    bow.add(tail);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.075 * scale, 10, 8), mat);
  bow.add(knot);
  return bow;
}

// ======================================================
// ALICE — OPTION 1 STORYBOOK PORCELAIN 3D FIGURINE
// ======================================================
export function createAliceModel(textures = {}) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const dressMat = new THREE.MeshStandardMaterial({
    map: textures.aliceDressTex || null,
    color: textures.aliceDressTex ? 0xffffff : 0x2e7cb8,
    roughness: 0.52,
    side: THREE.DoubleSide,
  });
  const bodiceMat = new THREE.MeshStandardMaterial({
    color: 0x3380bd,
    roughness: 0.5,
  });
  const apronMat = new THREE.MeshStandardMaterial({
    map: textures.aliceApronTex || null,
    color: 0xffffff,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const laceMat = new THREE.MeshStandardMaterial({
    color: 0xfdf9ef,
    roughness: 0.55,
  });
  const socksMat = new THREE.MeshStandardMaterial({
    map: textures.aliceSocksTex || null,
    color: 0xffffff,
    roughness: 0.62,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xecc15e,
    roughness: 0.42,
    metalness: 0.05,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x1e1a18,
    roughness: 0.26,
    metalness: 0.15,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: 0x22385c,
    roughness: 0.42,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xfde2cc,
    roughness: 0.4,
  });

  // Legs — Iconic Blue-and-White Striped Stockings + Glossy Mary Jane Shoes
  function makeAliceLeg(side) {
    const leg = new THREE.Group();
    leg.position.set(side * 0.17, 0.58, 0);

    const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.48, 12), socksMat);
    calf.position.y = -0.22;
    calf.castShadow = true;
    leg.add(calf);

    // Glossy Mary Jane shoe with rounded toe & brass buckle strap
    const shoeBase = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), shoeMat);
    shoeBase.scale.set(0.92, 0.64, 1.38);
    shoeBase.position.set(0, -0.49, 0.05);
    shoeBase.castShadow = true;
    leg.add(shoeBase);

    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.016, 6, 12, Math.PI), shoeMat);
    strap.position.set(0, -0.45, 0.03);
    leg.add(strap);

    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 0.03), sharedBrass);
    buckle.position.set(side * 0.075, -0.45, 0.04);
    leg.add(buckle);

    return leg;
  }

  const leftLeg = makeAliceLeg(-1);
  const rightLeg = makeAliceLeg(1);
  bodyPivot.add(leftLeg, rightLeg);

  // Sculpted LatheGeometry Victorian Bell-Skirt with Pleated Cerulean Satin & Lace Hem
  const skirtPts = [
    new THREE.Vector2(0.7, 0.0),
    new THREE.Vector2(0.66, 0.16),
    new THREE.Vector2(0.56, 0.42),
    new THREE.Vector2(0.42, 0.72),
    new THREE.Vector2(0.27, 0.96),
  ];
  const skirtGeo = new THREE.LatheGeometry(skirtPts, 24);
  const skirt = new THREE.Mesh(skirtGeo, dressMat);
  skirt.position.y = 0.42;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  bodyPivot.add(skirt);

  // Scalloped White Petticoat Frill peeking cleanly under the hem
  const petticoat = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.055, 8, 24), laceMat);
  petticoat.rotation.x = Math.PI / 2;
  petticoat.position.y = 0.43;
  bodyPivot.add(petticoat);

  // Layered Scalloped White Lace Apron curved over front of skirt
  const apronPts = [
    new THREE.Vector2(0.67, 0.14),
    new THREE.Vector2(0.59, 0.38),
    new THREE.Vector2(0.45, 0.68),
    new THREE.Vector2(0.29, 0.94),
  ];
  const apronGeo = new THREE.LatheGeometry(apronPts, 18, -Math.PI * 0.36, Math.PI * 0.72);
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.position.set(0, 0.43, 0.03);
  bodyPivot.add(apron);

  // Fitted Bodice + White Lace Apron Bib + Peter Pan Collar
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.48, 14), bodiceMat);
  torso.position.y = 1.46;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const bib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.14), laceMat);
  bib.position.set(0, 1.48, 0.18);
  bodyPivot.add(bib);

  // Waistband + Large Sculpted 3D Back Apron Bow (iconic view from behind!)
  const waistSash = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.048, 8, 20), laceMat);
  waistSash.rotation.x = Math.PI / 2;
  waistSash.position.y = 1.32;
  bodyPivot.add(waistSash);

  const backBow = createSculptedBow(0xfdf9ef, 1.25);
  backBow.position.set(0, 1.32, -0.34);
  backBow.rotation.y = Math.PI;
  bodyPivot.add(backBow);

  // Delicate Lace Collar & Porcelain Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.18, 12), skinMat);
  neck.position.y = 1.74;
  bodyPivot.add(neck);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 18), laceMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.69;
  bodyPivot.add(collar);

  // Lace Ruffled Shoulder Frills
  for (const s of [-1, 1]) {
    const frill = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 12), laceMat);
    frill.position.set(s * 0.25, 1.65, 0.02);
    frill.rotation.y = Math.PI / 2;
    bodyPivot.add(frill);
  }

  // Sculpted 3.5-Head Storybook Porcelain Head & Layered Golden Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.1, 0);
  bodyPivot.add(headGroup);

  const head = createPorcelainHead(0.41, textures.faceAlice, 0.96, 0.95);
  headGroup.add(head);

  // Sculpted Golden Hair Crown (tilted cleanly back off forehead!) + High Swept Parted Bangs
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.445, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMat
  );
  hairCrown.rotation.x = -0.46;
  hairCrown.position.set(0, 0.06, -0.05);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  // Soft curved side-parted bangs framing upper forehead & temples cleanly above her sapphire eyes
  for (const s of [-1, 1]) {
    const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.088, 0.22, 6, 10), hairMat);
    bang.position.set(s * 0.25, 0.28, 0.23);
    bang.rotation.z = s * 0.85;
    bang.rotation.x = 0.2;
    headGroup.add(bang);

    const sideLock = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.42, 6, 10), hairMat);
    sideLock.position.set(s * 0.39, -0.12, 0.02);
    sideLock.rotation.z = -s * 0.16;
    sideLock.castShadow = true;
    headGroup.add(sideLock);
  }

  // Signature Navy-Blue Satin Headband & Sculpted Top Bow!
  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.43, 0.042, 8, 22, Math.PI),
    ribbonMat
  );
  headband.position.set(0, 0.09, 0.03);
  headband.rotation.x = -0.18;
  headGroup.add(headband);

  const topBow = createSculptedBow(0x22385c, 0.95);
  topBow.position.set(0, 0.52, 0.05);
  headGroup.add(topBow);

  // Articulated Flowing Wavy Golden Back-Hair Locks (sways gently when running!)
  const hairBack = new THREE.Group();
  hairBack.position.set(0, 0.04, -0.24);
  const lockSpecs = [
    [-0.31, -0.34, 0.04, 0.12, 0.5, -0.18],
    [-0.17, -0.38, -0.04, 0.135, 0.58, -0.08],
    [0.0, -0.4, -0.07, 0.145, 0.62, 0.0],
    [0.17, -0.38, -0.04, 0.135, 0.58, 0.08],
    [0.31, -0.34, 0.04, 0.12, 0.5, 0.18],
  ];
  for (const [lx, ly, lz, lr, lh, rz] of lockSpecs) {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(lr, lh, 6, 10), hairMat);
    lock.position.set(lx, ly, lz);
    lock.rotation.z = rz;
    lock.castShadow = true;
    hairBack.add(lock);
    // Soft curled tip bob
    const curl = new THREE.Mesh(new THREE.SphereGeometry(lr * 1.08, 10, 8), hairMat);
    curl.position.set(lx * 1.08, ly - lh * 0.45, lz - 0.03);
    hairBack.add(curl);
  }
  headGroup.add(hairBack);

  // Left Arm (Puffed Cerulean Mutton Sleeve + Lace Cuff + Porcelain Hand)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.34, 1.58, 0);
  const puffL = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), bodiceMat);
  puffL.castShadow = true;
  leftArm.add(puffL);
  const cuffL = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), laceMat);
  cuffL.rotation.x = Math.PI / 2;
  cuffL.position.y = -0.14;
  leftArm.add(cuffL);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.36, 10), skinMat);
  armL.position.y = -0.3;
  leftArm.add(armL);
  const handL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), skinMat);
  handL.position.y = -0.49;
  leftArm.add(handL);
  bodyPivot.add(leftArm);

  // Right Arm holding Ornate Antique Brass Attention-Prism Staff!
  const rightArm = new THREE.Group();
  rightArm.position.set(0.34, 1.58, 0);
  const puffR = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), bodiceMat);
  puffR.castShadow = true;
  rightArm.add(puffR);
  const cuffR = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), laceMat);
  cuffR.rotation.x = Math.PI / 2;
  cuffR.position.y = -0.14;
  rightArm.add(cuffR);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.36, 10), skinMat);
  armR.position.y = -0.3;
  rightArm.add(armR);
  const handR = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), skinMat);
  handR.position.y = -0.49;
  rightArm.add(handR);

  const staffGroup = new THREE.Group();
  staffGroup.position.set(0.14, -0.48, 0.18);
  staffGroup.rotation.x = Math.PI * 0.14;
  staffGroup.rotation.z = -0.18;

  const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 1.85, 10), sharedBrass);
  staffShaft.position.y = 0.28;
  staffShaft.castShadow = true;
  staffGroup.add(staffShaft);

  // Ornate Brass Crowned Cradle at Staff Head
  const staffCollar = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.032, 8, 14), sharedBrass);
  staffCollar.rotation.x = Math.PI / 2;
  staffCollar.position.y = 1.08;
  staffGroup.add(staffCollar);

  const staffRing = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.036, 8, 22), sharedBrass);
  staffRing.position.y = 1.35;
  staffGroup.add(staffRing);

  for (const s of [-1, 1]) {
    const prong = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 6), sharedBrass);
    prong.position.set(s * 0.23, 1.24, 0);
    prong.rotation.z = -s * 0.55;
    staffGroup.add(prong);
  }

  const prismMat = new THREE.MeshStandardMaterial({
    color: 0xf4c353,
    emissive: 0xd49124,
    emissiveIntensity: 0.78,
    roughness: 0.14,
  });
  const staffPrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.19, 0), prismMat);
  staffPrism.scale.set(0.85, 1.35, 0.85);
  staffPrism.position.y = 1.35;
  staffGroup.add(staffPrism);

  const pommelGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), prismMat);
  pommelGem.position.y = -0.68;
  staffGroup.add(pommelGem);

  rightArm.add(staffGroup);
  bodyPivot.add(rightArm);

  // Subtle Grounding Shield Bubble (shown when RAG Recall active!)
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 18, 14),
    new THREE.MeshBasicMaterial({
      color: 0x52c79a,
      transparent: true,
      opacity: 0.22,
      wireframe: false,
    })
  );
  shieldMesh.position.y = 1.3;
  shieldMesh.visible = false;
  root.add(shieldMesh);

  let swingTimer = 0;

  return {
    mesh: root,
    prismMat,
    shieldMesh,
    triggerSwing() {
      swingTimer = 0.24;
    },
    setTempColor(hex) {
      prismMat.color.setHex(hex);
      prismMat.emissive.setHex(hex);
    },
    animate(t, dt, moveSpeed, grounded) {
      staffPrism.rotation.y = t * 3.0;
      staffPrism.rotation.x = t * 1.4;

      if (swingTimer > 0) {
        swingTimer = Math.max(0, swingTimer - dt);
      }

      const running = moveSpeed > 0.35 && grounded;
      if (running) {
        const phase = t * 11.5;
        leftLeg.rotation.x = Math.sin(phase) * 0.62;
        rightLeg.rotation.x = -Math.sin(phase) * 0.62;
        leftArm.rotation.x = -Math.sin(phase) * 0.52;
        rightArm.rotation.x =
          swingTimer > 0 ? -1.45 * (swingTimer / 0.24) : Math.sin(phase) * 0.42 - 0.22;
        bodyPivot.position.y = Math.abs(Math.sin(phase)) * 0.1;
        skirt.rotation.z = Math.sin(phase) * 0.045;
        hairBack.rotation.x = 0.2 + Math.abs(Math.sin(phase)) * 0.16;
        headGroup.rotation.z = Math.sin(phase) * 0.03;
      } else if (!grounded) {
        leftLeg.rotation.x = 0.34;
        rightLeg.rotation.x = -0.26;
        leftArm.rotation.x = -0.68;
        rightArm.rotation.x = swingTimer > 0 ? -1.5 : -0.62;
        bodyPivot.position.y = 0;
        skirt.rotation.z = 0;
        hairBack.rotation.x = 0.38;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.rotation.x *= 0.85;
        rightArm.rotation.x =
          swingTimer > 0 ? -1.45 * (swingTimer / 0.24) : -0.16 + Math.sin(t * 2.2) * 0.05;
        bodyPivot.position.y = Math.sin(t * 2.5) * 0.03;
        skirt.rotation.z *= 0.85;
        hairBack.rotation.x = 0.06 + Math.sin(t * 2.1) * 0.03;
        headGroup.rotation.z = Math.sin(t * 1.4) * 0.025;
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
    emissiveIntensity: 0.7,
    roughness: 0.2,
  });
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), beaconMat);
  beacon.position.y = height;
  group.add(beacon);
  return beacon;
}

// ======================================================
// ALL 6 WONDERLAND NPCs
// ======================================================
export function buildAllNPCs(scene, getTerrainHeight, textures = {}) {
  const npcs = [];

  // 1. THE WHITE RABBIT (Prompt Meadow Hub)
  {
    const x = 6.2;
    const z = -2.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const coatMat = new THREE.MeshStandardMaterial({ color: 0xb7322e, roughness: 0.55 });
    const furMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f1, roughness: 0.72 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 1.05, 10), coatMat);
    body.position.y = 0.75;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), furMat);
    head.position.y = 1.55;
    head.castShadow = true;
    g.add(head);

    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.55, 6, 8), furMat);
      ear.position.set(s * 0.16, 2.25, -0.02);
      ear.rotation.z = -s * 0.14;
      ear.castShadow = true;
      g.add(ear);

      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), sharedEye);
      eye.position.set(s * 0.13, 1.6, 0.34);
      g.add(eye);
    }

    // Floating Giant Brass Pocket Watch orbiting Rabbit!
    const watch = new THREE.Group();
    watch.position.set(0.88, 1.35, 0.35);
    const watchCase = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 16), sharedBrass);
    watchCase.rotation.x = Math.PI / 2;
    watch.add(watchCase);
    const watchFace = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), sharedIvory);
    watchFace.position.z = 0.07;
    watch.add(watchFace);
    g.add(watch);

    const beacon = addQuestBeacon(g, 3.25);
    scene.add(g);

    npcs.push({
      id: 'rabbit',
      name: 'The White Rabbit',
      label: 'Speak with The White Rabbit',
      x,
      y,
      z,
      radius: 3.6,
      mesh: g,
      beacon,
      update(t) {
        g.position.y = y + Math.abs(Math.sin(t * 4.5)) * 0.16;
        watch.position.y = 1.35 + Math.sin(t * 3.2) * 0.15;
        watch.rotation.y = Math.sin(t * 2) * 0.5;
        beacon.rotation.y = t * 2;
        beacon.position.y = 3.25 + Math.sin(t * 3) * 0.15;
      },
    });
  }

  // 2. THE MAD HATTER — OPTION 1 STORYBOOK PORCELAIN FIGURINE (East Tea Garden)
  {
    const x = 55.2;
    const z = 5.4;
    const y = 1.4;
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const coatMat = new THREE.MeshStandardMaterial({
      map: textures.hatterCoatTex || null,
      color: textures.hatterCoatTex ? 0xffffff : 0x8c4b2b,
      roughness: 0.65,
    });
    const vestMat = new THREE.MeshStandardMaterial({ color: 0xba8e45, roughness: 0.62 });
    const trouserMat = new THREE.MeshStandardMaterial({ color: 0x453429, roughness: 0.72 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x5c3620, roughness: 0.45 });
    const hatMat = new THREE.MeshStandardMaterial({
      map: textures.hatterHatTex || null,
      color: textures.hatterHatTex ? 0xffffff : 0x2f6d63,
      roughness: 0.58,
      side: THREE.DoubleSide,
    });
    const gingerHairMat = new THREE.MeshStandardMaterial({ color: 0xc25424, roughness: 0.55 });
    const leatherBandMat = new THREE.MeshStandardMaterial({ color: 0x52311e, roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7d6ba, roughness: 0.42 });

    // Chunky Striped Trousers & Leather Boots
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.54, 10), trouserMat);
      leg.position.set(s * 0.18, 0.38, 0);
      leg.castShadow = true;
      g.add(leg);

      const boot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), bootMat);
      boot.scale.set(0.95, 0.68, 1.45);
      boot.position.set(s * 0.18, 0.1, 0.06);
      boot.castShadow = true;
      g.add(boot);
    }

    // Patched Russet Tailcoat + Ochre Waistcoat Front & Brass Chain
    const coatPts = [
      new THREE.Vector2(0.5, 0.0),
      new THREE.Vector2(0.42, 0.34),
      new THREE.Vector2(0.32, 0.68),
      new THREE.Vector2(0.35, 0.96),
    ];
    const coat = new THREE.Mesh(new THREE.LatheGeometry(coatPts, 18), coatMat);
    coat.position.y = 0.54;
    coat.castShadow = true;
    g.add(coat);

    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.64, 12, 1, false, -0.7, 1.4), vestMat);
    vest.position.set(0, 1.06, 0.08);
    g.add(vest);

    // Sculpted Oversized Verdigris Bow Tie!
    const bowTie = createSculptedBow(0x2b756b, 1.25);
    bowTie.position.set(0, 1.46, 0.32);
    g.add(bowTie);

    // Expressive Arms (Left hand casually resting, Right hand raised tipping hat brim!)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.4, 1.36, 0);
    const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.55, 10), coatMat);
    lSleeve.position.y = -0.24;
    lSleeve.rotation.z = -0.2;
    leftArm.add(lSleeve);
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), skinMat);
    lHand.position.set(-0.08, -0.52, 0.05);
    leftArm.add(lHand);
    g.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.4, 1.36, 0);
    const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.56, 10), coatMat);
    rSleeve.position.set(0.18, 0.16, 0.1);
    rSleeve.rotation.z = 2.35;
    rightArm.add(rSleeve);
    const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), skinMat);
    rHand.position.set(0.32, 0.44, 0.18);
    rightArm.add(rHand);
    g.add(rightArm);

    // Sculpted 3.5-Head Porcelain Head + Wild Curly Ginger Side Tufts!
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.9, 0);
    g.add(headGroup);

    const head = createPorcelainHead(0.42, textures.faceHatter, 0.96, 0.95);
    headGroup.add(head);

    for (const s of [-1, 1]) {
      for (let c = 0; c < 3; c++) {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (c % 2) * 0.03, 10, 8), gingerHairMat);
        curl.scale.set(1.25, 0.85, 0.95);
        curl.position.set(s * (0.43 + c * 0.04), 0.06 - c * 0.12, -0.06 - c * 0.04);
        curl.castShadow = true;
        headGroup.add(curl);
      }
    }

    // Iconic Oversized Stitched Verdigris Top Hat with Brass Temperature Gauge & Spinning Gears!
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.28, 0);
    hatGroup.rotation.z = -0.09;
    headGroup.add(hatGroup);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.82, 0.09, 22), hatMat);
    brim.castShadow = true;
    hatGroup.add(brim);

    const crownPts = [
      new THREE.Vector2(0.45, 0.0),
      new THREE.Vector2(0.47, 0.35),
      new THREE.Vector2(0.56, 0.78),
      new THREE.Vector2(0.66, 1.15),
      new THREE.Vector2(0.62, 1.2),
      new THREE.Vector2(0.0, 1.2),
    ];
    const crown = new THREE.Mesh(new THREE.LatheGeometry(crownPts, 20), hatMat);
    crown.castShadow = true;
    hatGroup.add(crown);

    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.475, 0.24, 20), leatherBandMat);
    band.position.y = 0.18;
    hatGroup.add(band);

    // Brass Temperature Dial Gauge on Hat Band
    const gauge = new THREE.Group();
    gauge.position.set(-0.24, 0.26, 0.47);
    gauge.rotation.y = -0.35;
    const gBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 16), sharedBrass);
    gBezel.rotation.x = Math.PI / 2;
    gauge.add(gBezel);
    const gFace = new THREE.Mesh(new THREE.CircleGeometry(0.135, 16), sharedIvory);
    gFace.position.z = 0.05;
    gauge.add(gFace);
    const gNeedle = new THREE.Mesh(
      new THREE.BoxGeometry(0.025, 0.11, 0.02),
      new THREE.MeshBasicMaterial({ color: 0xb72b28 })
    );
    gNeedle.position.set(0.02, 0.03, 0.06);
    gNeedle.rotation.z = -0.5;
    gauge.add(gNeedle);
    hatGroup.add(gauge);

    // Spinning Tiny Brass Gears on Hat Band
    const gear1 = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 6, 8), sharedBrass);
    gear1.position.set(0.12, 0.2, 0.48);
    const gear2 = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.028, 6, 7), sharedBrass);
    gear2.position.set(0.24, 0.34, 0.46);
    hatGroup.add(gear1, gear2);

    // Playing-Card Tag tucked neatly in hat band
    const cardTag = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.38, 0.035),
      new THREE.MeshStandardMaterial({ map: textures.cardSpade || null, color: 0xffffff, roughness: 0.45 })
    );
    cardTag.position.set(0.42, 0.46, 0.34);
    cardTag.rotation.y = 0.5;
    cardTag.rotation.z = -0.22;
    hatGroup.add(cardTag);

    const beacon = addQuestBeacon(g, 4.15);
    scene.add(g);

    npcs.push({
      id: 'hatter',
      name: 'The Mad Hatter',
      label: 'Speak with The Mad Hatter',
      x,
      y,
      z,
      radius: 4.0,
      mesh: g,
      beacon,
      update(t) {
        hatGroup.rotation.z = -0.09 + Math.sin(t * 2.8) * 0.06;
        gear1.rotation.z = t * 2.4;
        gear2.rotation.z = -t * 3.4;
        rightArm.rotation.x = Math.sin(t * 2.4) * 0.12;
        g.rotation.y = Math.sin(t * 0.85) * 0.3 - 1.25;
        beacon.rotation.y = t * 2.2;
        beacon.position.y = 4.15 + Math.sin(t * 2.8) * 0.16;
      },
    });
  }

  // 3. THE CHESHIRE CLASSIFIER (Floating at Embedding Forest Archway!)
  {
    const x = 0;
    const z = 39.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y + 3.2, z);

    const catMat = new THREE.MeshStandardMaterial({
      color: 0x3b8b84,
      roughness: 0.45,
      transparent: true,
      opacity: 0.92,
    });
    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 14), catMat);
    catHead.scale.set(1.18, 0.92, 0.95);
    g.add(catHead);

    for (const s of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.62, 5), catMat);
      ear.position.set(s * 0.58, 0.78, 0);
      ear.rotation.z = -s * 0.26;
      g.add(ear);
    }

    // Radiant Eyes & Iconic Golden Crescent Grin (stay bright even as head fades!)
    const glowEyeMat = new THREE.MeshBasicMaterial({ color: 0xfbe066 });
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), glowEyeMat);
      eye.position.set(s * 0.34, 0.14, 0.74);
      g.add(eye);
    }
    const grin = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.085, 8, 18, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    grin.rotation.z = Math.PI;
    grin.position.set(0, -0.05, 0.78);
    g.add(grin);

    // Striped curling tail behind
    const tail = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.12, 8, 18, Math.PI * 1.25), catMat);
    tail.position.set(0.8, -0.5, -0.5);
    g.add(tail);

    const beacon = addQuestBeacon(g, 1.9);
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
      update(t) {
        g.position.y = y + 3.15 + Math.sin(t * 1.8) * 0.35;
        // Classic Cheshire fade in and out, leaving grin & glowing eyes!
        catMat.opacity = 0.22 + (Math.sin(t * 1.15) * 0.5 + 0.5) * 0.75;
        tail.rotation.z = Math.sin(t * 2.4) * 0.35;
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
    g.position.set(x, y, z);

    const segMat = new THREE.MeshStandardMaterial({ color: 0x359182, roughness: 0.45 });
    for (let i = 0; i < 4; i++) {
      const seg = new THREE.Mesh(new THREE.SphereGeometry(0.42 - i * 0.03, 12, 10), segMat);
      seg.position.set(0, 0.35 + i * 0.42, -i * 0.12 + 0.25);
      seg.castShadow = true;
      g.add(seg);
    }
    const cHead = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), segMat);
    cHead.position.set(0, 1.88, -0.2);
    g.add(cHead);

    // Rising BPE Token Smoke-Rings!
    const smokeRings = [];
    const smokeMat = new THREE.MeshBasicMaterial({
      color: 0xb9f0e8,
      transparent: true,
      opacity: 0.72,
    });
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28 + i * 0.12, 0.045, 8, 16), smokeMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0.35, 2.3 + i * 0.7, 0.25);
      g.add(ring);
      smokeRings.push(ring);
    }

    const beacon = addQuestBeacon(g, 3.3);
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
      update(t) {
        cHead.rotation.y = Math.sin(t * 1.1) * 0.25;
        smokeRings.forEach((r, idx) => {
          const cycle = (t * 0.7 + idx * 0.33) % 1;
          r.position.y = 2.1 + cycle * 2.4;
          const sc = 0.65 + cycle * 1.3;
          r.scale.set(sc, sc, 1);
        });
        beacon.rotation.y = t * 1.8;
      },
    });
  }

  // 5. TWEEDLE-ENCODE & TWEEDLE-DECODE — OPTION 1 PORCELAIN TWINS (West Context Canyon Gate)
  {
    const x = -29.8;
    const z = 4.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = Math.PI / 2; // Face East (+X) warmly toward Alice arriving from Prompt Meadow

    const tunicMat = new THREE.MeshStandardMaterial({
      map: textures.tweedleStripeTex || null,
      color: 0xffffff,
      roughness: 0.58,
    });
    const breechesMat = new THREE.MeshStandardMaterial({
      map: textures.tweedleBreechesTex || null,
      color: 0xffffff,
      roughness: 0.65,
    });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x7a4222, roughness: 0.55 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0x4f321e, roughness: 0.45 });
    const collarMat = new THREE.MeshStandardMaterial({ color: 0xf7efe0, roughness: 0.58 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde0c8, roughness: 0.42 });

    const capColors = [0x3574a6, 0xd49d35];
    const twins = [];

    for (let i = 0; i < 2; i++) {
      const tg = new THREE.Group();
      tg.position.set(i === 0 ? -0.68 : 0.68, 0, 0);

      // Little boots & striped puffy pantaloons
      for (const s of [-1, 1]) {
        const puffLeg = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), breechesMat);
        puffLeg.scale.set(0.95, 1.15, 0.95);
        puffLeg.position.set(s * 0.2, 0.42, 0);
        puffLeg.castShadow = true;
        tg.add(puffLeg);

        const shoe = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), shoeMat);
        shoe.scale.set(0.95, 0.65, 1.35);
        shoe.position.set(s * 0.2, 0.1, 0.05);
        tg.add(shoe);
      }

      // Plump Striped Knit Tunic
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 14), tunicMat);
      belly.scale.set(1.04, 0.94, 0.96);
      belly.position.y = 0.88;
      belly.castShadow = true;
      tg.add(belly);

      // Sculpted Pleated Victorian Neck Ruff
      for (let p = 0; p < 12; p++) {
        const a = (p / 12) * Math.PI * 2;
        const pleat = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), collarMat);
        pleat.scale.set(1.25, 0.48, 0.85);
        pleat.position.set(Math.cos(a) * 0.34, 1.32, Math.sin(a) * 0.34);
        tg.add(pleat);
      }

      // Plump Arms + Signature Props (Brass Key for Encode, Punch-Card Tablet for Decode!)
      for (const s of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 8), tunicMat);
        arm.position.set(s * 0.52, 0.95, 0.12);
        arm.rotation.z = s * 0.48;
        arm.rotation.x = -0.35;
        tg.add(arm);

        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), skinMat);
        hand.position.set(s * 0.56, 0.84, 0.34);
        tg.add(hand);
      }

      if (i === 0) {
        // Tweedle-Encode holds a Brass Key!
        const keyGroup = new THREE.Group();
        keyGroup.position.set(-0.34, 0.85, 0.52);
        const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 6, 12), sharedBrass);
        keyBow.position.y = 0.14;
        keyGroup.add(keyBow);
        const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.32, 8), sharedBrass);
        keyGroup.add(keyShaft);
        const keyBit = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.03), sharedBrass);
        keyBit.position.set(0.05, -0.11, 0);
        keyGroup.add(keyBit);
        tg.add(keyGroup);
      } else {
        // Tweedle-Decode holds a Punch-Card Value Tablet!
        const card = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.34, 0.045),
          new THREE.MeshStandardMaterial({ color: 0xd9b98b, roughness: 0.65 })
        );
        card.position.set(0.28, 0.86, 0.52);
        card.rotation.z = -0.14;
        tg.add(card);
      }

      // Rosy-Cheeked Porcelain Head + Curly Chestnut Hair Tufts
      const head = createPorcelainHead(0.39, textures.faceTweedle, 0.95, 0.95);
      head.position.y = 1.66;
      tg.add(head);

      for (let c = 0; c < 7; c++) {
        const ang = (c / 6) * Math.PI * 1.4 - Math.PI * 0.7;
        const curl = new THREE.Mesh(new THREE.SphereGeometry(0.125, 10, 8), hairMat);
        curl.position.set(Math.sin(ang) * 0.33, 1.84 + Math.cos(ang * 2) * 0.04, Math.cos(ang) * 0.24 + 0.08);
        tg.add(curl);
      }

      // Striped Beanie Cap + Spinning Twin-Blade Brass Propeller!
      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
        new THREE.MeshStandardMaterial({ color: capColors[i], roughness: 0.48 })
      );
      cap.position.y = 1.78;
      tg.add(cap);

      const propHub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.14, 8), sharedBrass);
      propHub.position.y = 2.16;
      tg.add(propHub);

      const prop = new THREE.Group();
      prop.position.y = 2.23;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.1), sharedBrass);
      prop.add(blade);
      tg.add(prop);

      g.add(tg);
      twins.push({ tg, prop });
    }

    const beacon = addQuestBeacon(g, 3.15);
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
      update(t) {
        twins[0].tg.position.y = Math.abs(Math.sin(t * 3.0)) * 0.12;
        twins[1].tg.position.y = Math.abs(Math.sin(t * 3.0 + Math.PI / 2)) * 0.12;
        twins[0].prop.rotation.y = t * 7.5;
        twins[1].prop.rotation.y = -t * 7.5;
        beacon.rotation.y = t * 2;
      },
    });
  }

  // 6. HER MAJESTY, THE QUEEN OF WEIGHTS — OPTION 1 IMPERIAL PORCELAIN EMPRESS (Boss!)
  {
    const x = 0;
    const z = -76;
    const y = 2.24;
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const gownMat = new THREE.MeshStandardMaterial({
      map: textures.queenBrocadeTex || null,
      color: 0xffffff,
      roughness: 0.44,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x991c1e,
      roughness: 0.48,
      metalness: 0.08,
    });
    const darkHairMat = new THREE.MeshStandardMaterial({ color: 0x3b241c, roughness: 0.42 });
    const ruffMat = new THREE.MeshStandardMaterial({ color: 0xfbf4e6, roughness: 0.55 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfbf0e6, roughness: 0.36 });

    // Sweeping Sculpted Crimson-and-Gold Brocade Hoop Gown (with Weight Scales!)
    const gownPts = [
      new THREE.Vector2(1.52, 0.0),
      new THREE.Vector2(1.48, 0.3),
      new THREE.Vector2(1.36, 0.95),
      new THREE.Vector2(1.12, 1.7),
      new THREE.Vector2(0.78, 2.22),
      new THREE.Vector2(0.48, 2.48),
    ];
    const gown = new THREE.Mesh(new THREE.LatheGeometry(gownPts, 28), gownMat);
    gown.castShadow = true;
    gown.receiveShadow = true;
    g.add(gown);

    // Gilded Overskirt Split Trim Framing Front
    for (const s of [-1, 1]) {
      const trim = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.055, 8, 20, Math.PI * 0.45), sharedBrass);
      trim.position.set(s * 0.35, 1.25, 0.58);
      trim.rotation.y = s * 0.48;
      trim.rotation.z = s * 0.35;
      g.add(trim);
    }

    // Fitted Crimson Corset Bodice + Golden V-Trim
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.45, 0.92, 16), velvetMat);
    bodice.position.y = 2.86;
    bodice.castShadow = true;
    g.add(bodice);

    const waistGold = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.055, 8, 20), sharedBrass);
    waistGold.rotation.x = Math.PI / 2;
    waistGold.position.y = 2.46;
    g.add(waistGold);

    // Dramatic Sculpted 16-Pleat Elizabethan Lace Ruff Collar!
    const ruffGroup = new THREE.Group();
    ruffGroup.position.y = 3.36;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const pleat = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), ruffMat);
      pleat.scale.set(1.35, 0.55, 0.72);
      pleat.position.set(Math.cos(a) * 0.68, Math.sin(a * 8) * 0.03, Math.sin(a) * 0.68);
      pleat.rotation.y = -a;
      pleat.rotation.z = 0.25;
      pleat.castShadow = true;
      ruffGroup.add(pleat);
    }
    g.add(ruffGroup);

    // Sculpted Puffed Royal Shoulders, Sleeves & Porcelain Hands
    for (const s of [-1, 1]) {
      const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), velvetMat);
      shoulder.position.set(s * 0.74, 3.08, 0);
      shoulder.castShadow = true;
      g.add(shoulder);

      const bandGold = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.04, 6, 14), sharedBrass);
      bandGold.position.set(s * 0.74, 3.08, 0);
      bandGold.rotation.y = Math.PI / 2;
      g.add(bandGold);

      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.72, 10), velvetMat);
      sleeve.position.set(s * 0.88, 2.55, 0.22);
      sleeve.rotation.z = -s * 0.28;
      sleeve.rotation.x = -0.35;
      g.add(sleeve);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 6, 12), ruffMat);
      cuff.position.set(s * 0.96, 2.26, 0.36);
      cuff.rotation.x = Math.PI / 2;
      g.add(cuff);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skinMat);
      hand.position.set(s * 0.98, 2.15, 0.44);
      g.add(hand);
    }

    // Imperial Porcelain Head + Coiled Dark-Chestnut Royal Updo & Pearl Earrings!
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 4.02, 0);
    g.add(headGroup);

    const head = createPorcelainHead(0.58, textures.faceQueen, 0.98, 0.94);
    headGroup.add(head);

    // Sculpted Heart-Shaped Hairline (tilted cleanly high off forehead!) & Coiled Side Chignons
    const hairTop = new THREE.Mesh(
      new THREE.SphereGeometry(0.62, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.45),
      darkHairMat
    );
    hairTop.position.set(0, 0.14, -0.08);
    hairTop.rotation.x = -0.48;
    hairTop.castShadow = true;
    headGroup.add(hairTop);

    // Sculpted scalloped royal pompadour crest framing upper forehead
    for (const s of [-1, 1]) {
      const wave = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), darkHairMat);
      wave.scale.set(1.2, 0.72, 0.85);
      wave.position.set(s * 0.28, 0.42, 0.24);
      headGroup.add(wave);
    }

    for (const s of [-1, 1]) {
      const sideRoll = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.13, 10, 16), darkHairMat);
      sideRoll.position.set(s * 0.56, 0.12, -0.05);
      sideRoll.rotation.y = Math.PI / 2;
      sideRoll.castShadow = true;
      headGroup.add(sideRoll);

      const backBun = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), darkHairMat);
      backBun.position.set(s * 0.25, 0.16, -0.45);
      headGroup.add(backBun);

      // Golden Pearl Drop Earrings!
      const earring = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), sharedBrass);
      earring.scale.set(0.85, 1.35, 0.85);
      earring.position.set(s * 0.56, -0.22, 0.02);
      headGroup.add(earring);
    }

    // Floating Royal Crown of Attention-Head Jewels
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0.08, 4.92, 0);
    crownGroup.rotation.z = -0.1;
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.085, 8, 20), sharedBrass);
    crownBand.rotation.x = Math.PI / 2;
    crownGroup.add(crownBand);
    const rubyMat = new THREE.MeshStandardMaterial({
      color: 0xe33c32,
      emissive: 0x991814,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 6), sharedBrass);
      spike.position.set(Math.cos(a) * 0.44, 0.24, Math.sin(a) * 0.44);
      crownGroup.add(spike);
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), rubyMat);
      pearl.position.set(Math.cos(a) * 0.44, 0.46, Math.sin(a) * 0.44);
      crownGroup.add(pearl);
    }
    g.add(crownGroup);

    // Ornate Royal Pruning Scepter held in Right Hand
    const scepter = new THREE.Group();
    scepter.position.set(1.06, 2.65, 0.48);
    const sShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 3.25, 10), sharedBrass);
    scepter.add(sShaft);
    const sOrb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), rubyMat);
    sOrb.position.y = 1.65;
    scepter.add(sOrb);
    const sRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 18), sharedBrass);
    sRing1.position.y = 1.65;
    const sRing2 = sRing1.clone();
    sRing2.rotation.y = Math.PI / 2;
    scepter.add(sRing1, sRing2);
    const sTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), sharedBrass);
    sTop.position.y = 2.08;
    scepter.add(sTop);
    g.add(scepter);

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
    shieldBubble.position.y = 2.55;
    shieldBubble.visible = false;
    g.add(shieldBubble);

    const beacon = addQuestBeacon(g, 6.05);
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
      beacon,
      crownGroup,
      scepter,
      shieldBubble,
      gownMat,
      update(t) {
        crownGroup.rotation.y = t * 1.05;
        crownGroup.position.y = 4.92 + Math.sin(t * 2.4) * 0.1;
        scepter.rotation.z = Math.sin(t * 2.0) * 0.1;
        beacon.rotation.y = t * 2.2;
        beacon.position.y = 6.05 + Math.sin(t * 2.5) * 0.18;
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

  let hitFlashMeshes = [];

  if (type === 'noiseSprite') {
    // High-Temperature Noise Sprite (Tea Garden)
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
    // Out-of-Distribution Drift Gremlin (Embedding Forest)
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

    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe46b }));
    eyeL.position.set(-0.24, 1.45, 0.56);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.24;
    bodyGroup.add(eyeL, eyeR);
  } else if (type === 'contextPhantom') {
    // Context-Rot Phantom (Context Canyon)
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
    // Gradient Card Knight (Crimson Court)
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
    // East Tea Garden — Noise Sprites
    { id: 'e-noise-1', type: 'noiseSprite', name: 'Noise Sprite', x: 46, z: -2, maxHp: 45, xp: 35, damage: 10, speed: 4.5, aggroRange: 13 },
    { id: 'e-noise-2', type: 'noiseSprite', name: 'High-Temp Sprite', x: 64, z: -12, maxHp: 55, xp: 40, damage: 11, speed: 4.8, aggroRange: 14 },
    { id: 'e-noise-3', type: 'noiseSprite', name: 'Gibberish Imp', x: 58, z: 16, maxHp: 55, xp: 40, damage: 11, speed: 4.6, aggroRange: 14 },

    // South Embedding Forest — Drift Gremlins
    { id: 'e-drift-1', type: 'driftGremlin', name: 'Drift Gremlin', x: -14, z: 53, maxHp: 65, xp: 50, damage: 13, speed: 5.0, aggroRange: 15 },
    { id: 'e-drift-2', type: 'driftGremlin', name: 'Cosine Trickster', x: 16, z: 59, maxHp: 65, xp: 50, damage: 13, speed: 5.0, aggroRange: 15 },
    { id: 'e-drift-3', type: 'driftGremlin', name: 'Outlier Fiend', x: -5, z: 79, maxHp: 75, xp: 55, damage: 14, speed: 5.2, aggroRange: 15 },

    // West Context Canyon — Context-Rot Phantoms
    { id: 'e-ctx-1', type: 'contextPhantom', name: 'Context Phantom', x: -50, z: -13, maxHp: 75, xp: 60, damage: 14, speed: 4.6, aggroRange: 16 },
    { id: 'e-ctx-2', type: 'contextPhantom', name: 'Truncated Wraith', x: -70, z: 5, maxHp: 85, xp: 65, damage: 15, speed: 4.8, aggroRange: 16 },
    { id: 'e-ctx-3', type: 'contextPhantom', name: 'Mirage Phantom', x: -50, z: 16, maxHp: 75, xp: 60, damage: 14, speed: 4.6, aggroRange: 16 },

    // North Crimson Court Approach — Gradient Card Knights
    { id: 'e-card-1', type: 'cardKnight', name: 'Card Knight of Hearts', x: -4.5, z: -38, maxHp: 90, xp: 75, damage: 16, speed: 5.0, aggroRange: 13 },
    { id: 'e-card-2', type: 'cardKnight', name: 'Card Knight of Spades', x: 4.5, z: -42, maxHp: 90, xp: 75, damage: 16, speed: 5.0, aggroRange: 13 },
  ];

  return specs.map((s) => spawnEnemy(scene, textures, s, getTerrainHeight));
}
