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

// ======================================================
// ALICE — PLAYABLE 3D HEROINE WITH STAFF OF GROUNDING
// ======================================================
export function createAliceModel() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const dressMat = new THREE.MeshStandardMaterial({
    color: 0x2a79b5,
    roughness: 0.58,
  });
  const apronMat = new THREE.MeshStandardMaterial({
    color: 0xfdfaf2,
    roughness: 0.6,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0xe8b954,
    roughness: 0.5,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0x26201c,
    roughness: 0.45,
  });

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.18, 0.58, 0);
  const legGeo = new THREE.CylinderGeometry(0.08, 0.07, 0.52, 8);
  const lSock = new THREE.Mesh(legGeo, apronMat);
  lSock.position.y = -0.24;
  leftLeg.add(lSock);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), shoeMat);
  lShoe.position.set(0, -0.52, 0.04);
  leftLeg.add(lShoe);
  bodyPivot.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.18, 0.58, 0);
  const rSock = new THREE.Mesh(legGeo, apronMat);
  rSock.position.y = -0.24;
  rightLeg.add(rSock);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.28), shoeMat);
  rShoe.position.set(0, -0.52, 0.04);
  rightLeg.add(rShoe);
  bodyPivot.add(rightLeg);

  // Bell-shaped Cerulean Skirt + Crisp White Apron
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.05, 14), dressMat);
  skirt.position.y = 0.96;
  skirt.castShadow = true;
  skirt.receiveShadow = true;
  bodyPivot.add(skirt);

  const apron = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.56, 0.88, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    apronMat
  );
  apron.position.set(0, 0.95, 0.06);
  bodyPivot.add(apron);

  // Upper Bodice
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.54, 10), dressMat);
  torso.position.y = 1.48;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Back apron bow
  const bow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.22, 0.16), apronMat);
  bow.position.set(0, 1.32, -0.34);
  bodyPivot.add(bow);

  // Head & Golden Hair
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.02, 0);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 14), sharedSkin);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes & Rosy Cheeks
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), sharedEye);
    eye.position.set(side * 0.12, 0.03, 0.3);
    headGroup.add(eye);
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xf2a39e })
    );
    cheek.scale.set(1, 0.6, 0.5);
    cheek.position.set(side * 0.19, -0.05, 0.27);
    headGroup.add(cheek);
  }

  // Hair cap + flowing back hair + signature Alice ribbon headband!
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.37, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.rotation.x = -0.18;
  hairCap.position.y = 0.04;
  headGroup.add(hairCap);

  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.22), hairMat);
  hairBack.position.set(0, -0.16, -0.24);
  hairBack.castShadow = true;
  headGroup.add(hairBack);

  const headband = new THREE.Mesh(
    new THREE.TorusGeometry(0.35, 0.045, 8, 18, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x1e2b38, roughness: 0.4 })
  );
  headband.position.set(0, 0.08, 0.02);
  headGroup.add(headband);

  // Left Arm
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.36, 1.62, 0);
  const sleeveL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), dressMat);
  leftArm.add(sleeveL);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.45, 8), sharedSkin);
  armL.position.y = -0.24;
  leftArm.add(armL);
  bodyPivot.add(leftArm);

  // Right Arm holding the Staff of Grounding!
  const rightArm = new THREE.Group();
  rightArm.position.set(0.36, 1.62, 0);
  const sleeveR = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), dressMat);
  rightArm.add(sleeveR);
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.45, 8), sharedSkin);
  armR.position.y = -0.24;
  rightArm.add(armR);

  const staffGroup = new THREE.Group();
  staffGroup.position.set(0.06, -0.44, 0.16);
  staffGroup.rotation.x = Math.PI * 0.18;

  const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 1.75, 8), sharedBrass);
  staffShaft.position.y = 0.25;
  staffShaft.castShadow = true;
  staffGroup.add(staffShaft);

  const staffRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 18), sharedBrass);
  staffRing.position.y = 1.24;
  staffGroup.add(staffRing);

  const prismMat = new THREE.MeshStandardMaterial({
    color: 0xf4c353,
    emissive: 0xd49124,
    emissiveIntensity: 0.75,
    roughness: 0.15,
  });
  const staffPrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), prismMat);
  staffPrism.position.y = 1.24;
  staffGroup.add(staffPrism);

  rightArm.add(staffGroup);
  bodyPivot.add(rightArm);

  // Subtle Grounding Shield Bubble (shown when RAG Recall active!)
  const shieldMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.35, 18, 14),
    new THREE.MeshBasicMaterial({
      color: 0x52c79a,
      transparent: true,
      opacity: 0.22,
      wireframe: false,
    })
  );
  shieldMesh.position.y = 1.25;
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
      staffPrism.rotation.x = t * 1.8;

      if (swingTimer > 0) {
        swingTimer = Math.max(0, swingTimer - dt);
      }

      const running = moveSpeed > 0.35 && grounded;
      if (running) {
        const phase = t * 11.5;
        leftLeg.rotation.x = Math.sin(phase) * 0.65;
        rightLeg.rotation.x = -Math.sin(phase) * 0.65;
        leftArm.rotation.x = -Math.sin(phase) * 0.55;
        rightArm.rotation.x =
          swingTimer > 0 ? -1.45 * (swingTimer / 0.24) : Math.sin(phase) * 0.45 - 0.25;
        bodyPivot.position.y = Math.abs(Math.sin(phase)) * 0.1;
        hairBack.rotation.x = 0.16 + Math.abs(Math.sin(phase)) * 0.12;
      } else if (!grounded) {
        leftLeg.rotation.x = 0.32;
        rightLeg.rotation.x = -0.25;
        leftArm.rotation.x = -0.65;
        rightArm.rotation.x = swingTimer > 0 ? -1.5 : -0.65;
        bodyPivot.position.y = 0;
      } else {
        leftLeg.rotation.x *= 0.85;
        rightLeg.rotation.x *= 0.85;
        leftArm.rotation.x *= 0.85;
        rightArm.rotation.x =
          swingTimer > 0 ? -1.45 * (swingTimer / 0.24) : -0.18 + Math.sin(t * 2.2) * 0.06;
        bodyPivot.position.y = Math.sin(t * 2.5) * 0.03;
        hairBack.rotation.x = 0.06;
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
export function buildAllNPCs(scene, getTerrainHeight) {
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

  // 2. THE MAD HATTER (East Tea Garden)
  {
    const x = 55.2;
    const z = 5.4;
    const y = 1.4;
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const coatMat = new THREE.MeshStandardMaterial({ color: 0xc2542d, roughness: 0.62 });
    const hatMat = new THREE.MeshStandardMaterial({ color: 0x286961, roughness: 0.58 });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 1.15, 10), coatMat);
    body.position.y = 0.8;
    body.castShadow = true;
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), sharedSkin);
    head.position.y = 1.68;
    head.castShadow = true;
    g.add(head);

    // Oversized Crooked Top Hat!
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 1.98, 0);
    hatGroup.rotation.z = -0.1;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.78, 0.1, 16), hatMat);
    hatGroup.add(brim);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.44, 1.15, 14), hatMat);
    crown.position.y = 0.6;
    crown.castShadow = true;
    hatGroup.add(crown);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.47, 0.22, 14), sharedBrass);
    band.position.y = 0.18;
    hatGroup.add(band);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.05), sharedIvory);
    tag.position.set(0.38, 0.45, 0.42);
    hatGroup.add(tag);
    g.add(hatGroup);

    const beacon = addQuestBeacon(g, 3.8);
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
        hatGroup.rotation.z = -0.1 + Math.sin(t * 3.1) * 0.09;
        g.rotation.y = Math.sin(t * 0.9) * 0.35 - 1.2;
        beacon.rotation.y = t * 2.2;
        beacon.position.y = 3.8 + Math.sin(t * 2.8) * 0.16;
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

  // 5. TWEEDLE-ENCODE & TWEEDLE-DECODE (West Context Canyon Gate)
  {
    const x = -29.8;
    const z = 4.2;
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const twinColors = [0x266ea6, 0xc98829];
    const twins = [];
    for (let i = 0; i < 2; i++) {
      const tg = new THREE.Group();
      tg.position.set(0, 0, i === 0 ? -0.9 : 0.9);
      const belly = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 14, 12),
        new THREE.MeshStandardMaterial({ color: twinColors[i], roughness: 0.55 })
      );
      belly.position.y = 0.72;
      belly.castShadow = true;
      tg.add(belly);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 10), sharedSkin);
      head.position.y = 1.52;
      tg.add(head);

      const cap = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
        new THREE.MeshStandardMaterial({ color: twinColors[i], roughness: 0.5 })
      );
      cap.position.y = 1.62;
      tg.add(cap);

      const prop = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.09), sharedBrass);
      prop.position.y = 2.02;
      tg.add(prop);

      g.add(tg);
      twins.push({ tg, prop });
    }

    const beacon = addQuestBeacon(g, 3.0);
    scene.add(g);

    npcs.push({
      id: 'tweedles',
      name: 'Tweedle-Encode & Tweedle-Decode',
      label: 'Speak with Tweedle-Encode & Decode',
      x,
      y,
      z,
      radius: 4.4,
      mesh: g,
      beacon,
      update(t) {
        twins[0].tg.position.y = Math.abs(Math.sin(t * 3.0)) * 0.14;
        twins[1].tg.position.y = Math.abs(Math.sin(t * 3.0 + Math.PI / 2)) * 0.14;
        twins[0].prop.rotation.y = t * 7;
        twins[1].prop.rotation.y = -t * 7;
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

    const gownMat = new THREE.MeshStandardMaterial({
      color: 0xa82321,
      roughness: 0.42,
      metalness: 0.12,
    });
    const gown = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.75, 16), gownMat);
    gown.position.y = 1.38;
    gown.castShadow = true;
    g.add(gown);

    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.15, 12), gownMat);
    bodice.position.y = 2.85;
    bodice.castShadow = true;
    g.add(bodice);

    const ruff = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 8, 18), sharedIvory);
    ruff.rotation.x = Math.PI / 2;
    ruff.position.y = 3.4;
    g.add(ruff);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 16, 14), sharedSkin);
    head.position.y = 3.92;
    head.castShadow = true;
    g.add(head);

    // Floating Royal Crown of Attention-Head Jewels
    const crownGroup = new THREE.Group();
    crownGroup.position.y = 4.65;
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.09, 8, 18), sharedBrass);
    crownBand.rotation.x = Math.PI / 2;
    crownGroup.add(crownBand);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 6), sharedBrass);
      spike.position.set(Math.cos(a) * 0.46, 0.22, Math.sin(a) * 0.46);
      crownGroup.add(spike);
    }
    g.add(crownGroup);

    // Giant Pruning Scepter
    const scepter = new THREE.Group();
    scepter.position.set(1.05, 2.7, 0.45);
    const sShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 3.2, 8), sharedBrass);
    scepter.add(sShaft);
    const sHeart = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 0),
      new THREE.MeshStandardMaterial({
        color: 0xe33c32,
        emissive: 0x991814,
        emissiveIntensity: 0.75,
      })
    );
    sHeart.position.y = 1.75;
    scepter.add(sHeart);
    g.add(scepter);

    // Phase 2 Hallucination Shield bubble (hidden until Phase 2!)
    const shieldBubble = new THREE.Mesh(
      new THREE.SphereGeometry(2.55, 20, 14),
      new THREE.MeshBasicMaterial({
        color: 0xe34b3c,
        transparent: true,
        opacity: 0.24,
        wireframe: true,
      })
    );
    shieldBubble.position.y = 2.4;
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
      beacon,
      crownGroup,
      scepter,
      shieldBubble,
      gownMat,
      update(t) {
        crownGroup.rotation.y = t * 1.1;
        crownGroup.position.y = 4.65 + Math.sin(t * 2.4) * 0.1;
        scepter.rotation.z = Math.sin(t * 2.0) * 0.12;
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
