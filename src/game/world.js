import * as THREE from 'three';
import { LORE_TOKENS } from './data.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Deterministic terrain heightfield for all 5 interconnected biomes
export function getTerrainHeight(x, z) {
  const distOrigin = Math.hypot(x, z);

  // Gentle organic meadow rolling hills
  let h =
    Math.sin(x * 0.055) * Math.cos(z * 0.055) * 0.55 +
    Math.sin(x * 0.12 + z * 0.08) * 0.22;

  // Flatten central Prompt Meadow spawn hub
  const hubFlat = 1 - smoothstep(10, 22, distOrigin);
  h *= 1 - hubFlat * 0.85;

  // East: Raised Tea Garden Terrace around (58, 2)
  const dTea = Math.hypot(x - 58, z - 2);
  const teaPlateau = 1 - smoothstep(18, 28, dTea);
  h = THREE.MathUtils.lerp(h, 1.2, teaPlateau);

  // West: Context Canyon & Turquoise Marsh around (-58, 2)
  const dCanyon = Math.hypot(x + 58, z - 2);
  const canyonDip = 1 - smoothstep(16, 29, dCanyon);
  h = THREE.MathUtils.lerp(h, -1.45, canyonDip);

  // Three raised sandstone islets inside Context Canyon for Q-K-V Obelisks
  const islets = [
    [-50, -17, 7.5],
    [-73, 1, 8.0],
    [-52, 19, 7.5],
  ];
  for (const [ix, iz, ir] of islets) {
    const di = Math.hypot(x - ix, z - iz);
    const lift = 1 - smoothstep(ir * 0.65, ir + 4, di);
    h = THREE.MathUtils.lerp(h, 1.35, lift);
  }

  // North: Crimson Court elevated Colosseum at (0, -68)
  const dCourt = Math.hypot(x, z + 68);
  const courtPlateau = 1 - smoothstep(19, 27, dCourt);
  h = THREE.MathUtils.lerp(h, 2.0, courtPlateau);

  // Smooth ramp up to the Northern Crimson Court along x in [-7, 7], z in [-52, -32]
  if (Math.abs(x) < 9 && z < -28 && z > -54) {
    const rampX = 1 - smoothstep(4.5, 9, Math.abs(x));
    const rampZ = smoothstep(-32, -49, z);
    const targetRamp = rampZ * 2.0;
    h = THREE.MathUtils.lerp(h, targetRamp, rampX * 0.9);
  }

  // South: Embedding Forest gentle undulating hills
  const dForest = Math.hypot(x, z - 60);
  if (dForest < 34) {
    const forestWeight = 1 - smoothstep(20, 34, dForest);
    const groveWave = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.45 + 0.55;
    h = THREE.MathUtils.lerp(h, groveWave, forestWeight * 0.6);
  }

  // Soft outer rim cliffs beyond radius 88
  if (distOrigin > 86) {
    const edgeDrop = smoothstep(86, 108, distOrigin);
    h -= edgeDrop * 7.5;
  }

  return h;
}

function getBiomeVertexColor(x, z) {
  const c = new THREE.Color(0x69a363); // Sunlit meadow emerald

  // Cobblestone / sunlit ivory paths along cardinal axes
  const onNS = Math.abs(x) < 3.6 && z > -52 && z < 56;
  const onEW = Math.abs(z) < 3.6 && x > -40 && x < 42;
  const onRing = Math.abs(Math.hypot(x, z) - 10) < 2.2;
  if (onNS || onEW || onRing) {
    c.lerp(new THREE.Color(0xe0cfa9), 0.72);
  }

  // East Tea Garden: warm sage & gilded moss
  const wTea = 1 - smoothstep(22, 42, Math.hypot(x - 58, z - 2));
  if (wTea > 0) c.lerp(new THREE.Color(0x88b36d), wTea * 0.85);

  // South Embedding Forest: deep botanical verdigris & teal moss
  const wForest = 1 - smoothstep(22, 44, Math.hypot(x, z - 60));
  if (wForest > 0) c.lerp(new THREE.Color(0x3a8576), wForest * 0.88);

  // West Context Canyon: warm ochre sandstone & marsh reeds
  const wCanyon = 1 - smoothstep(20, 42, Math.hypot(x + 58, z - 2));
  if (wCanyon > 0) c.lerp(new THREE.Color(0xcfb482), wCanyon * 0.9);

  // North Crimson Court: rose-tinted limestone & royal moss
  const wCourt = 1 - smoothstep(20, 42, Math.hypot(x, z + 68));
  if (wCourt > 0) c.lerp(new THREE.Color(0xb8766a), wCourt * 0.78);

  return c;
}

export function buildLLMWorld(scene, textures) {
  const colliders = []; // { x, z, r }
  const platforms = []; // { x, z, r, y, type?, ref? }
  const animatedObjects = []; // functions(t, dt)
  const interactables = []; // { id, type, label, x, y, z, radius, mesh, active, ... }

  const addCollider = (x, z, r) => colliders.push({ x, z, r });
  const addPlatform = (x, z, r, y, extra = {}) =>
    platforms.push({ x, z, r, y, ...extra });

  // ==========================
  // 1. SKY DOME & LIGHTING
  // ==========================
  const skyGeo = new THREE.SphereGeometry(260, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({
    map: textures.skyDome,
    side: THREE.BackSide,
    fog: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  const hemiLight = new THREE.HemisphereLight(0xfef7e6, 0x4f7868, 0.95);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4d9, 1.38);
  sunLight.position.set(55, 88, 42);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 230;
  const shadowSpan = 105;
  sunLight.shadow.camera.left = -shadowSpan;
  sunLight.shadow.camera.right = shadowSpan;
  sunLight.shadow.camera.top = shadowSpan;
  sunLight.shadow.camera.bottom = -shadowSpan;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Subtle warm fill light from opposite angle
  const fillLight = new THREE.DirectionalLight(0x9ed9d9, 0.35);
  fillLight.position.set(-60, 40, -50);
  scene.add(fillLight);

  // ==========================
  // 2. HEIGHTFIELD TERRAIN
  // ==========================
  const terrainSize = 220;
  const segments = 128;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segments, segments);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = getTerrainHeight(vx, vz);
    posAttr.setY(i, vy);
    const col = getBiomeVertexColor(vx, vz);
    colors[i * 3] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    map: textures.terrainDetail,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.02,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  scene.add(terrainMesh);

  // Distant Cloud Sea below the floating island rim
  const cloudSeaGeo = new THREE.CircleGeometry(240, 48);
  cloudSeaGeo.rotateX(-Math.PI / 2);
  const cloudSeaMat = new THREE.MeshBasicMaterial({
    color: 0xe7f0ed,
    transparent: true,
    opacity: 0.72,
  });
  const cloudSea = new THREE.Mesh(cloudSeaGeo, cloudSeaMat);
  cloudSea.position.y = -6.5;
  scene.add(cloudSea);

  // Shared materials
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6b954,
    emissive: 0x3b2608,
    emissiveIntensity: 0.28,
    roughness: 0.34,
    metalness: 0.25,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xf6efe0,
    roughness: 0.55,
    metalness: 0.05,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x724e31,
    roughness: 0.85,
  });
  const hedgeMat = new THREE.MeshStandardMaterial({
    color: 0x2e6b46,
    roughness: 0.85,
  });
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0xb9302c,
    roughness: 0.48,
    metalness: 0.12,
  });
  const porcelainMat = new THREE.MeshStandardMaterial({
    color: 0xfbf8f0,
    roughness: 0.24,
    metalness: 0.08,
  });
  const tealPorcelainMat = new THREE.MeshStandardMaterial({
    color: 0x2d7b7c,
    roughness: 0.28,
    metalness: 0.1,
  });

  // Helper: Storybook Tree
  function placeMeadowTree(x, z, scale = 1, tint = 0x458b52) {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 * scale, 0.45 * scale, 3.2 * scale, 7),
      woodMat
    );
    trunk.position.y = 1.6 * scale;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    g.add(trunk);

    const leafMat = new THREE.MeshStandardMaterial({
      color: tint,
      roughness: 0.8,
      flatShading: true,
    });
    const puffs = [
      [0, 3.8, 0, 1.85],
      [0.9, 3.1, 0.5, 1.25],
      [-0.85, 3.2, -0.45, 1.3],
      [0.2, 4.7, -0.2, 1.15],
    ];
    for (const [px, py, pz, pr] of puffs) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(pr * scale, 1), leafMat);
      puff.position.set(px * scale, py * scale, pz * scale);
      puff.castShadow = true;
      puff.receiveShadow = true;
      g.add(puff);
    }

    scene.add(g);
    addCollider(x, z, 0.65 * scale);
  }

  // Helper: Storybook Mushroom (optionally walkable!)
  function placeMushroom(x, z, scale = 1, tex = textures.mushroomRed, walkable = false) {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const stemH = 2.1 * scale;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45 * scale, 0.65 * scale, stemH, 10),
      ivoryMat
    );
    stem.position.y = stemH / 2;
    stem.castShadow = true;
    stem.receiveShadow = true;
    g.add(stem);

    const capR = 2.0 * scale;
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(capR, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })
    );
    cap.position.y = stemH - 0.1 * scale;
    cap.castShadow = true;
    cap.receiveShadow = true;
    g.add(cap);

    // Underside gills
    const gill = new THREE.Mesh(
      new THREE.CylinderGeometry(capR * 0.94, capR * 0.42, 0.18 * scale, 14),
      new THREE.MeshStandardMaterial({ color: 0xe7d6b5, roughness: 0.85 })
    );
    gill.position.y = stemH - 0.15 * scale;
    g.add(gill);

    scene.add(g);
    if (walkable) {
      addPlatform(x, z, capR * 0.92, y + stemH + capR * 0.45);
    } else if (scale > 0.7) {
      addCollider(x, z, 0.65 * scale);
    }
    return g;
  }

  // Helper: Wildflower Cluster
  const flowerColors = [0xf7d054, 0xfff8eb, 0xe87b6d, 0x62a9d6];
  function placeFlowerPatch(cx, cz, count = 6) {
    const g = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + cx;
      const r = 0.6 + (i % 3) * 0.65;
      const fx = cx + Math.cos(a) * r;
      const fz = cz + Math.sin(a) * r;
      const fy = getTerrainHeight(fx, fz);
      const bud = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.22, 0),
        new THREE.MeshStandardMaterial({
          color: flowerColors[(i + Math.abs(Math.floor(cx))) % flowerColors.length],
          roughness: 0.6,
        })
      );
      bud.position.set(fx, fy + 0.25, fz);
      g.add(bud);
    }
    scene.add(g);
  }

  // ========================================================
  // BIOME 1: PROMPT MEADOW (CENTRAL HUB)
  // ========================================================
  // The Rabbit Hole [BOS] Token Well at (0, -6)
  {
    const wx = 0;
    const wz = -6;
    const wy = getTerrainHeight(wx, wz);
    const wellGroup = new THREE.Group();
    wellGroup.position.set(wx, wy, wz);

    // Stone masonry ring
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.55, 10, 24), ivoryMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.45;
    ring.castShadow = true;
    ring.receiveShadow = true;
    wellGroup.add(ring);

    // Swirling luminous portal depth disc
    const portalDisc = new THREE.Mesh(
      new THREE.CircleGeometry(2.85, 24),
      new THREE.MeshBasicMaterial({ color: 0x26658c })
    );
    portalDisc.rotation.x = -Math.PI / 2;
    portalDisc.position.y = 0.12;
    wellGroup.add(portalDisc);

    // Rotating golden spiral rings rising out of the Token Well
    const wellRings = [];
    for (let i = 0; i < 3; i++) {
      const gr = new THREE.Mesh(
        new THREE.TorusGeometry(2.4 - i * 0.45, 0.07, 8, 28),
        brassMat
      );
      gr.rotation.x = Math.PI / 2;
      gr.position.y = 0.7 + i * 0.9;
      wellGroup.add(gr);
      wellRings.push(gr);
    }

    // Two stone bracket pillars flanking the well ("[  ]")
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.2, 0.55), ivoryMat);
      pillar.position.set(side * 3.85, 2.1, 0);
      pillar.castShadow = true;
      wellGroup.add(pillar);
      const topLip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 0.6), brassMat);
      topLip.position.set(side * 3.55, 4.15, 0);
      wellGroup.add(topLip);
    }

    scene.add(wellGroup);
    addCollider(wx, wz, 3.2);

    animatedObjects.push((t) => {
      wellRings.forEach((r, idx) => {
        r.position.y = 0.7 + idx * 0.85 + Math.sin(t * 2 + idx) * 0.22;
        r.rotation.z = t * (0.6 + idx * 0.25) * (idx % 2 === 0 ? 1 : -1);
      });
    });
  }

  // Golden Cardinal Signpost at (5.5, 4)
  {
    const sx = 5.5;
    const sz = 4;
    const sy = getTerrainHeight(sx, sz);
    const post = new THREE.Group();
    post.position.set(sx, sy, sz);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.6, 8), woodMat);
    pole.position.y = 2.3;
    pole.castShadow = true;
    post.add(pole);

    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.35, 0), brassMat);
    finial.position.y = 4.85;
    post.add(finial);

    const dirs = [
      { y: 4.1, rot: 0, color: 0xb9302c }, // North -> Queen
      { y: 3.55, rot: -Math.PI / 2, color: 0xd49635 }, // East -> Tea
      { y: 3.0, rot: Math.PI, color: 0x2d7b7c }, // South -> Forest
      { y: 2.45, rot: Math.PI / 2, color: 0x3b89c4 }, // West -> Canyon
    ];
    for (const d of dirs) {
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.34, 1.85),
        new THREE.MeshStandardMaterial({ color: d.color, roughness: 0.5 })
      );
      board.position.y = d.y;
      board.rotation.y = d.rot;
      board.translateZ(-0.85);
      board.castShadow = true;
      post.add(board);
    }
    scene.add(post);
    addCollider(sx, sz, 0.5);
  }

  // Interactive "DRINK ME" Tea Elixir Shrines (Restores Coherence + Attention)
  function placeElixirShrine(id, x, z, label) {
    const y = getTerrainHeight(x, z);
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const table = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 1.1, 10), ivoryMat);
    table.position.y = 0.55;
    table.castShadow = true;
    g.add(table);

    const cloth = new THREE.Mesh(
      new THREE.CylinderGeometry(1.22, 1.25, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0x2e7cb8, roughness: 0.6 })
    );
    cloth.position.y = 1.12;
    g.add(cloth);

    const bottle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.36, 0.85, 10),
      new THREE.MeshStandardMaterial({
        color: 0x45c49e,
        emissive: 0x1b6650,
        emissiveIntensity: 0.45,
        roughness: 0.15,
      })
    );
    bottle.position.y = 1.68;
    g.add(bottle);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.04, 8, 20),
      brassMat
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 1.7;
    g.add(halo);

    scene.add(g);
    addCollider(x, z, 1.15);

    animatedObjects.push((t) => {
      bottle.position.y = 1.68 + Math.sin(t * 2.4) * 0.1;
      bottle.rotation.y = t * 1.1;
      halo.rotation.z = -t * 1.4;
    });

    interactables.push({
      id,
      type: 'shrine',
      label,
      x,
      y: y + 1.5,
      z,
      radius: 3.2,
      mesh: g,
      active: true,
    });
  }

  placeElixirShrine('shrine-meadow', -9.5, 6.5, 'Drink "Coherence Elixir" (Full Restore)');
  placeElixirShrine('shrine-north', 8.5, -36, 'Drink "Pre-Boss Chamomile" (Full Restore)');

  // Meadow perimeter storybook trees & flowers
  const meadowTrees = [
    [-16, -16, 1.15, 0x4b8f53],
    [16, -15, 1.25, 0x5c9c56],
    [-18, 15, 1.2, 0x3f8254],
    [17, 17, 1.1, 0x5f9d58],
    [-24, -10, 1.35, 0x4a8c59],
    [24, -14, 1.3, 0x5a9a52],
    [23, 15, 1.15, 0x488c52],
    [-22, 22, 1.25, 0x3b7f5a],
  ];
  for (const [tx, tz, ts, tc] of meadowTrees) placeMeadowTree(tx, tz, ts, tc);
  placeFlowerPatch(-7, -12, 7);
  placeFlowerPatch(10, -8, 6);
  placeFlowerPatch(11, 11, 7);
  placeFlowerPatch(-12, 14, 6);

  // ========================================================
  // BIOME 2: EAST — MAD SAMPLER'S TEA GARDEN
  // ========================================================
  {
    const teaY = 1.22;
    // Giant Checkered Porcelain Courtyard Slab
    const plaza = new THREE.Mesh(
      new THREE.CylinderGeometry(20, 21, 0.35, 28),
      new THREE.MeshStandardMaterial({ map: textures.teaChecker, roughness: 0.45 })
    );
    plaza.position.set(58, teaY, 2);
    plaza.receiveShadow = true;
    scene.add(plaza);
    addPlatform(58, 2, 20, teaY + 0.18);

    // Ornate Brass Hedge Archway at Tea Garden entrance (x = 38, z = 1)
    const archGroup = new THREE.Group();
    archGroup.position.set(38, getTerrainHeight(38, 1), 1);
    archGroup.rotation.y = Math.PI / 2;
    for (const side of [-3.6, 3.6]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.2, 1.4), hedgeMat);
      col.position.set(side, 2.6, 0);
      col.castShadow = true;
      archGroup.add(col);
      addCollider(38, 1 + side, 0.95);
    }
    const archTop = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.72, 10, 20, Math.PI), hedgeMat);
    archTop.position.set(0, 5.1, 0);
    archTop.castShadow = true;
    archGroup.add(archTop);
    scene.add(archGroup);

    // Long Wonderland Tea Party Table at (52, 2)
    const tableGroup = new THREE.Group();
    tableGroup.position.set(52, teaY + 0.18, 2);
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.32, 9.5), ivoryMat);
    tableTop.position.y = 1.35;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);
    for (const lx of [-1.3, 1.3]) {
      for (const lz of [-3.8, 3.8]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.35, 8), woodMat);
        leg.position.set(lx, 0.68, lz);
        tableGroup.add(leg);
      }
    }
    // Stacked whimsical teacups along the table
    for (let i = 0; i < 6; i++) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.25, 0.45, 12),
        i % 2 === 0 ? porcelainMat : tealPorcelainMat
      );
      cup.position.set((i % 2 === 0 ? -0.75 : 0.75), 1.72, -3.4 + i * 1.35);
      tableGroup.add(cup);
    }
    scene.add(tableGroup);
    addCollider(52, 2 - 2.4, 1.9);
    addCollider(52, 2 + 2.4, 1.9);

    // Colossal Brass Temperature Tea Kettle at (66, 2)
    const kettleGroup = new THREE.Group();
    kettleGroup.position.set(66, teaY + 0.18, 2);
    const kettleBody = new THREE.Mesh(new THREE.SphereGeometry(3.3, 20, 16), brassMat);
    kettleBody.scale.set(1.05, 0.85, 1.05);
    kettleBody.position.y = 2.6;
    kettleBody.castShadow = true;
    kettleGroup.add(kettleBody);

    const lid = new THREE.Mesh(new THREE.ConeGeometry(1.5, 1.2, 14), tealPorcelainMat);
    lid.position.y = 5.4;
    kettleGroup.add(lid);

    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.65, 3.4, 10), brassMat);
    spout.position.set(-3.1, 3.1, 0);
    spout.rotation.z = Math.PI / 3;
    kettleGroup.add(spout);

    const handle = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.24, 10, 20, Math.PI), brassMat);
    handle.position.set(2.9, 2.8, 0);
    handle.rotation.z = -Math.PI / 2;
    kettleGroup.add(handle);

    // Swirling high-temp steam rings above kettle
    const steamRings = [];
    const steamMat = new THREE.MeshStandardMaterial({
      color: 0xe86b3a,
      emissive: 0xc24124,
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.8,
    });
    for (let i = 0; i < 3; i++) {
      const sr = new THREE.Mesh(new THREE.TorusGeometry(1.1 + i * 0.45, 0.11, 8, 22), steamMat);
      sr.rotation.x = Math.PI / 2;
      sr.position.y = 6.3 + i * 1.1;
      kettleGroup.add(sr);
      steamRings.push(sr);
    }
    scene.add(kettleGroup);
    addCollider(66, 2, 3.4);

    animatedObjects.push((t) => {
      steamRings.forEach((sr, i) => {
        sr.position.y = 6.2 + ((t * 1.4 + i * 1.2) % 3.6);
        const s = 0.85 + (((t * 1.4 + i * 1.2) % 3.6) / 3.6) * 0.7;
        sr.scale.set(s, s, 1);
      });
    });

    interactables.push({
      id: 'tea-kettle',
      type: 'teaKettle',
      label: 'Adjust Temperature Kettle Valve',
      x: 62.2,
      y: teaY + 2.2,
      z: 2,
      radius: 4.5,
      mesh: kettleGroup,
      steamMat,
      active: true,
    });

    // Floating Giant Walkable Porcelain Saucers + 3 Calibration Sugar Cubes!
    const saucerSpecs = [
      { x: 46, z: -11, y: teaY + 1.8, r: 3.1, cubeId: 'cube-topk', cubeLabel: 'Collect Top-K Sugar Cube' },
      { x: 67, z: -11, y: teaY + 2.4, r: 3.0, cubeId: 'cube-topp', cubeLabel: 'Collect Top-P Sugar Cube' },
      { x: 64, z: 16, y: teaY + 2.1, r: 3.2, cubeId: 'cube-minp', cubeLabel: 'Collect Min-P Sugar Cube' },
    ];

    // Step-up giant teacups beside saucers so jumping up is effortless even at Balanced Temp!
    const stepCups = [
      [43.5, -6.5, teaY + 0.95, 1.9],
      [63.5, -7.2, teaY + 1.25, 1.9],
      [60.2, 12.2, teaY + 1.05, 1.9],
    ];
    for (const [cx, cz, cy, cr] of stepCups) {
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(cr, cr * 0.72, cy - teaY + 0.2, 16),
        tealPorcelainMat
      );
      cup.position.set(cx, teaY + (cy - teaY) / 2, cz);
      cup.castShadow = true;
      cup.receiveShadow = true;
      scene.add(cup);
      addPlatform(cx, cz, cr, cy);
    }

    for (const s of saucerSpecs) {
      const saucer = new THREE.Mesh(
        new THREE.CylinderGeometry(s.r, s.r * 0.65, 0.45, 20),
        porcelainMat
      );
      saucer.position.set(s.x, s.y - 0.22, s.z);
      saucer.castShadow = true;
      saucer.receiveShadow = true;
      scene.add(saucer);

      const trim = new THREE.Mesh(new THREE.TorusGeometry(s.r * 0.96, 0.09, 8, 24), brassMat);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(s.x, s.y, s.z);
      scene.add(trim);

      addPlatform(s.x, s.z, s.r, s.y);

      // Golden spinning Calibration Sugar Cube collectible
      const cubeGroup = new THREE.Group();
      cubeGroup.position.set(s.x, s.y + 1.15, s.z);
      const cubeMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.95, 0.95),
        new THREE.MeshStandardMaterial({
          color: 0xfffae8,
          emissive: 0xd99b26,
          emissiveIntensity: 0.55,
          roughness: 0.25,
        })
      );
      cubeMesh.castShadow = true;
      cubeGroup.add(cubeMesh);

      const cubeRing = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.05, 8, 22), brassMat);
      cubeGroup.add(cubeRing);
      scene.add(cubeGroup);

      animatedObjects.push((t) => {
        if (!cubeGroup.visible) return;
        cubeGroup.position.y = s.y + 1.15 + Math.sin(t * 2.8 + s.x) * 0.22;
        cubeMesh.rotation.x = t * 1.2;
        cubeMesh.rotation.y = t * 1.6;
        cubeRing.rotation.y = -t * 1.3;
      });

      interactables.push({
        id: s.cubeId,
        type: 'sugarCube',
        label: s.cubeLabel,
        x: s.x,
        y: s.y + 1.0,
        z: s.z,
        radius: 2.8,
        mesh: cubeGroup,
        active: true,
        autoCollect: true,
      });
    }

    // Surrounding whimsical Tea Garden mushrooms & topiary hedges
    placeMushroom(44, 16, 1.15, textures.mushroomAmber, false);
    placeMushroom(74, 11, 1.3, textures.mushroomRed, false);
    placeMushroom(74, -8, 1.25, textures.mushroomTeal, false);
    placeMeadowTree(49, -21, 1.2, 0x5c9652);
    placeMeadowTree(76, 1, 1.35, 0x4d8a55);
  }

  // ========================================================
  // BIOME 3: SOUTH — THE EMBEDDING FOREST
  // ========================================================
  {
    // Cheshire Archway at (0, 38)
    const ay = getTerrainHeight(0, 38);
    const cheshireArch = new THREE.Group();
    cheshireArch.position.set(0, ay, 38);
    for (const side of [-4.2, 4.2]) {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.85, 6.2, 9),
        new THREE.MeshStandardMaterial({ map: textures.vectorBark, roughness: 0.8 })
      );
      trunk.position.set(side, 3.1, 0);
      trunk.castShadow = true;
      cheshireArch.add(trunk);
      addCollider(side, 38, 0.9);
    }
    const bridgeBough = new THREE.Mesh(
      new THREE.TorusGeometry(4.2, 0.55, 9, 20, Math.PI),
      new THREE.MeshStandardMaterial({ map: textures.vectorBark, roughness: 0.8 })
    );
    bridgeBough.position.set(0, 5.8, 0);
    cheshireArch.add(bridgeBough);
    scene.add(cheshireArch);

    // Towering Vector Trees with glowing cyan-gold Cosine Crystals overhead
    const vectorTreeCoords = [
      [-14, 46, 1.25],
      [15, 45, 1.3],
      [-23, 62, 1.4],
      [23, 64, 1.35],
      [-15, 76, 1.3],
      [16, 78, 1.25],
      [-8, 60, 1.1],
      [11, 56, 1.15],
    ];
    const crystalNodes = [];
    const vectorLeafMat = new THREE.MeshStandardMaterial({
      color: 0x26746b,
      roughness: 0.72,
      flatShading: true,
    });
    const vectorBarkMat = new THREE.MeshStandardMaterial({
      map: textures.vectorBark,
      roughness: 0.82,
    });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x76e3d3,
      emissive: 0x2a9488,
      emissiveIntensity: 0.5,
      roughness: 0.2,
    });

    for (const [vx, vz, vs] of vectorTreeCoords) {
      const vy = getTerrainHeight(vx, vz);
      const vt = new THREE.Group();
      vt.position.set(vx, vy, vz);

      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4 * vs, 0.7 * vs, 5.5 * vs, 8),
        vectorBarkMat
      );
      trunk.position.y = 2.75 * vs;
      trunk.castShadow = true;
      vt.add(trunk);

      const canopy1 = new THREE.Mesh(new THREE.OctahedronGeometry(2.6 * vs, 1), vectorLeafMat);
      canopy1.scale.set(1.15, 0.72, 1.15);
      canopy1.position.y = 5.6 * vs;
      canopy1.castShadow = true;
      vt.add(canopy1);

      const canopy2 = new THREE.Mesh(new THREE.OctahedronGeometry(1.7 * vs, 1), vectorLeafMat);
      canopy2.position.y = 7.4 * vs;
      vt.add(canopy2);

      // Orbiting dimension crystal
      const crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.55 * vs, 0), crystalMat);
      crys.position.set(1.8 * vs, 4.6 * vs, 0);
      vt.add(crys);
      crystalNodes.push(new THREE.Vector3(vx, vy + 7.2 * vs, vz));

      animatedObjects.push((t) => {
        crys.rotation.y = t * 1.4;
        crys.position.y = 4.6 * vs + Math.sin(t * 2 + vx) * 0.35;
      });

      scene.add(vt);
      addCollider(vx, vz, 0.85 * vs);
    }

    // Shimmering Golden Cosine Constellation Threads linking Vector Trees overhead!
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xe6c367,
      transparent: true,
      opacity: 0.55,
    });
    for (let i = 0; i < crystalNodes.length - 1; i++) {
      const pts = [crystalNodes[i], crystalNodes[(i + 1) % crystalNodes.length]];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      scene.add(new THREE.Line(lineGeo, lineMat));
    }

    // Colossal Crimson Caterpillar Mushroom Throne at (0, 74) + stepping mushrooms
    placeMushroom(0, 74, 2.15, textures.mushroomRed, true);
    placeMushroom(5.4, 70.5, 1.05, textures.mushroomAmber, true);
    placeMushroom(-5.6, 68.8, 0.95, textures.mushroomTeal, true);
    placeMushroom(14, 70, 1.2, textures.mushroomTeal, false);
    placeMushroom(-17, 49, 1.1, textures.mushroomRed, false);

    // 3 Corrupted Cosine Anchors to purge!
    const anchorCoords = [
      { id: 'anchor-1', x: -18, z: 54, label: 'Purge Cosine Anchor α (King − Man + Woman)' },
      { id: 'anchor-2', x: 19, z: 58, label: 'Purge Cosine Anchor β (Tea + Logic)' },
      { id: 'anchor-3', x: -7, z: 82, label: 'Purge Cosine Anchor γ (Wonder + Truth)' },
    ];

    for (const a of anchorCoords) {
      const ay2 = getTerrainHeight(a.x, a.z);
      const ag = new THREE.Group();
      ag.position.set(a.x, ay2, a.z);

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 0.9, 8), ivoryMat);
      pedestal.position.y = 0.45;
      pedestal.castShadow = true;
      ag.add(pedestal);

      const crystalMatLocal = new THREE.MeshStandardMaterial({
        color: 0xd9423a,
        emissive: 0xa61f1c,
        emissiveIntensity: 0.75,
        roughness: 0.2,
      });
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1.05, 0), crystalMatLocal);
      gem.scale.set(0.85, 1.65, 0.85);
      gem.position.y = 2.6;
      gem.castShadow = true;
      ag.add(gem);

      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.08, 8, 22), brassMat);
      ring.position.y = 2.6;
      ag.add(ring);

      scene.add(ag);
      addCollider(a.x, a.z, 1.4);

      animatedObjects.push((t) => {
        gem.rotation.y = t * 1.5;
        gem.position.y = 2.6 + Math.sin(t * 2.5 + a.x) * 0.2;
        ring.rotation.x = t * 0.9;
        ring.rotation.y = t * 0.6;
      });

      interactables.push({
        id: a.id,
        type: 'cosineAnchor',
        label: a.label,
        x: a.x,
        y: ay2 + 2.4,
        z: a.z,
        radius: 3.6,
        mesh: ag,
        gemMat: crystalMatLocal,
        active: true,
        purged: false,
      });
    }
  }

  // ========================================================
  // BIOME 4: WEST — CONTEXT CANYON & HALLUCINATION MARSH
  // ========================================================
  {
    // Shallow Luminous Turquoise Context Water Pool
    const waterGeo = new THREE.CircleGeometry(28, 36);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x3b9aa3,
      emissive: 0x164a54,
      emissiveIntensity: 0.25,
      roughness: 0.18,
      metalness: 0.25,
      transparent: true,
      opacity: 0.82,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.set(-58, -0.78, 2);
    scene.add(waterMesh);

    // Tweedle Twin Sandstone Gate Columns at (-33, 2)
    const sandstoneMat = new THREE.MeshStandardMaterial({
      map: textures.sandstone,
      roughness: 0.78,
    });
    for (const gz of [-3.4, 7.2]) {
      const gy = getTerrainHeight(-33, gz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 5.4, 10), sandstoneMat);
      col.position.set(-33, gy + 2.7, gz);
      col.castShadow = true;
      scene.add(col);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), brassMat);
      orb.position.set(-33, gy + 5.7, gz);
      scene.add(orb);
      addCollider(-33, gz, 1.05);
    }

    // Sliding-Window Luminous Bridge Tiles spanning the Canyon!
    const bridgeTiles = [];
    const tilePositions = [
      // Main central bridge Westward
      [-37, 2], [-42.5, 2], [-48, 2], [-53.5, 2], [-59, 2], [-64.5, 2],
      // Branch North-West to Query Obelisk (-50, -17)
      [-51, -3.5], [-50.5, -9],
      // Branch South-West to Value Obelisk (-52, 19)
      [-52, 7.5], [-52, 13],
    ];
    for (const [bx, bz] of tilePositions) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xf0ddb4,
        emissive: 0xc98c24,
        emissiveIntensity: 0.32,
        roughness: 0.35,
        transparent: true,
        opacity: 0.94,
      });
      const tile = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.42, 4.4), mat);
      tile.position.set(bx, 0.35, bz);
      tile.castShadow = true;
      tile.receiveShadow = true;
      scene.add(tile);
      addPlatform(bx, bz, 2.6, 0.56);
      bridgeTiles.push({ mesh: tile, mat, x: bx, z: bz });
    }

    // Animate sliding-window shimmer softly based on time
    animatedObjects.push((t, _dt, playerPos) => {
      for (const bt of bridgeTiles) {
        const d = playerPos ? Math.hypot(playerPos.x - bt.x, playerPos.z - bt.z) : 10;
        const focus = 1 - smoothstep(4, 22, d);
        bt.mat.emissiveIntensity = 0.22 + focus * 0.65;
        bt.mat.opacity = 0.58 + focus * 0.4;
        bt.mesh.position.y = 0.35 + Math.sin(t * 2 + bt.x * 0.3) * 0.06;
      }
    });

    // Central Attention Spire at (-58, 2) receiving beams from the 3 QKV Obelisks
    const spireBase = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.3, 2.2, 10), sandstoneMat);
    spireBase.position.set(-58, 0.2, 2);
    scene.add(spireBase);
    const spirePrism = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.3, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf4c85b,
        emissive: 0xc98718,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    spirePrism.position.set(-58, 4.5, 2);
    scene.add(spirePrism);
    addCollider(-58, 2, 2.0);
    animatedObjects.push((t) => {
      spirePrism.rotation.y = t * 1.1;
      spirePrism.position.y = 4.5 + Math.sin(t * 2.2) * 0.25;
    });

    // 3 Query-Key-Value Obelisks on the Sandstone Islets
    const obelisks = [
      { id: 'obelisk-q', x: -50, z: -17, label: 'Light the QUERY (Q) Obelisk' },
      { id: 'obelisk-k', x: -73, z: 1, label: 'Light the KEY (K) Obelisk' },
      { id: 'obelisk-v', x: -52, z: 19, label: 'Light the VALUE (V) Obelisk' },
    ];
    for (const ob of obelisks) {
      const oy = getTerrainHeight(ob.x, ob.z);
      const og = new THREE.Group();
      og.position.set(ob.x, oy, ob.z);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 5.2, 4), sandstoneMat);
      shaft.position.y = 2.6;
      shaft.castShadow = true;
      og.add(shaft);

      const tipMat = new THREE.MeshStandardMaterial({
        color: 0x5c7c85,
        emissive: 0x1b333b,
        emissiveIntensity: 0.3,
        roughness: 0.25,
      });
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), tipMat);
      tip.position.y = 5.95;
      og.add(tip);

      // Golden beam linking this obelisk to the Central Spire (revealed when lit!)
      const startPt = new THREE.Vector3(ob.x, oy + 5.95, ob.z);
      const endPt = new THREE.Vector3(-58, 4.5, 2);
      const beamLen = startPt.distanceTo(endPt);
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, beamLen, 8),
        new THREE.MeshBasicMaterial({
          color: 0xf7cf65,
          transparent: true,
          opacity: 0.85,
        })
      );
      beam.position.copy(startPt).lerp(endPt, 0.5);
      beam.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        endPt.clone().sub(startPt).normalize()
      );
      beam.visible = false;
      scene.add(beam);

      scene.add(og);
      addCollider(ob.x, ob.z, 1.25);

      animatedObjects.push((t) => {
        tip.rotation.y = t * 1.4;
      });

      interactables.push({
        id: ob.id,
        type: 'qkvObelisk',
        label: ob.label,
        x: ob.x,
        y: oy + 2.5,
        z: ob.z,
        radius: 3.8,
        mesh: og,
        tipMat,
        beam,
        active: true,
        lit: false,
      });
    }

    // Broken Memory Pillars & Sandstone Arches for Canyon atmosphere
    const ruins = [
      [-43, -13, 3.2],
      [-68, -16, 4.1],
      [-76, 14, 3.8],
      [-42, 18, 2.9],
    ];
    for (const [rx, rz, rh] of ruins) {
      const ry = getTerrainHeight(rx, rz);
      const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.85, rh, 8), sandstoneMat);
      pil.position.set(rx, ry + rh / 2, rz);
      pil.rotation.z = (rx % 2 === 0 ? 1 : -1) * 0.08;
      pil.castShadow = true;
      scene.add(pil);
      addCollider(rx, rz, 0.9);
    }
  }

  // ========================================================
  // BIOME 5: NORTH — CRIMSON COURT OF THE QUEEN OF WEIGHTS
  // ========================================================
  {
    const courtY = 2.02;

    // Rose Hedge Causeway leading North (z = -25 to -46)
    for (let z = -26; z >= -44; z -= 6) {
      for (const side of [-5.5, 5.5]) {
        const hy = getTerrainHeight(side, z);
        const bush = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.2, 4.2), hedgeMat);
        bush.position.set(side, hy + 1.1, z);
        bush.castShadow = true;
        scene.add(bush);
        addCollider(side, z, 1.5);

        // Half-painted White & Crimson Roses!
        for (let r = 0; r < 4; r++) {
          const rose = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.28, 0),
            r % 2 === 0 ? crimsonMat : ivoryMat
          );
          rose.position.set(
            side + (side > 0 ? -1.08 : 1.08),
            hy + 1.2 + (r % 2) * 0.5,
            z - 1.2 + r * 0.85
          );
          scene.add(rose);
        }
      }
    }

    // Grand Playing-Card Gateway Arch at (0, -47)
    const gateY = getTerrainHeight(0, -47);
    const gate = new THREE.Group();
    gate.position.set(0, gateY, -47);
    for (const side of [-5.2, 5.2]) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.2, 2.2), ivoryMat);
      tower.position.set(side, 4.1, 0);
      tower.castShadow = true;
      gate.add(tower);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.75, 2.5, 4), crimsonMat);
      cap.rotation.y = Math.PI / 4;
      cap.position.set(side, 9.4, 0);
      gate.add(cap);

      addCollider(side, -47, 1.4);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.4, 1.8), crimsonMat);
    lintel.position.set(0, 7.6, 0);
    gate.add(lintel);
    const crownCrest = new THREE.Mesh(new THREE.OctahedronGeometry(1.1, 0), brassMat);
    crownCrest.position.set(0, 9.2, 0);
    gate.add(crownCrest);
    scene.add(gate);

    // Circular Crimson-and-Ivory Checkerboard Boss Colosseum at (0, -68)
    const arenaFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(19.5, 20.6, 0.45, 36),
      new THREE.MeshStandardMaterial({ map: textures.courtChecker, roughness: 0.42 })
    );
    arenaFloor.position.set(0, courtY, -68);
    arenaFloor.receiveShadow = true;
    scene.add(arenaFloor);
    addPlatform(0, -68, 19.5, courtY + 0.22);

    // Colosseum Perimeter Columns & Giant Card Suit Banners
    const suitTextures = [
      textures.cardHeart,
      textures.cardSpade,
      textures.cardDiamond,
      textures.cardClub,
    ];
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      // Leave wide south entry opening facing Alice
      if (Math.sin(ang) > 0.72) continue;
      const px = Math.cos(ang) * 19.2;
      const pz = -68 + Math.sin(ang) * 19.2;

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 7.5, 10), ivoryMat);
      pillar.position.set(px, courtY + 3.9, pz);
      pillar.castShadow = true;
      scene.add(pillar);

      const banner = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 3.2, 0.14),
        new THREE.MeshStandardMaterial({
          map: suitTextures[i % 4],
          roughness: 0.45,
        })
      );
      banner.position.set(px * 0.94, courtY + 4.4, -68 + Math.sin(ang) * 18.0);
      banner.lookAt(0, courtY + 4.4, -68);
      scene.add(banner);

      addCollider(px, pz, 1.0);
    }

    // Royal Crimson & Brass Throne at North edge of arena (0, -83.5)
    const throne = new THREE.Group();
    throne.position.set(0, courtY + 0.22, -83.5);
    const dais = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.9, 4.4), ivoryMat);
    dais.position.y = 0.45;
    throne.add(dais);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 5.8, 0.7), crimsonMat);
    seatBack.position.set(0, 3.4, -1.2);
    seatBack.castShadow = true;
    throne.add(seatBack);
    const seatGold = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.16, 8, 20), brassMat);
    seatGold.position.set(0, 6.2, -1.2);
    throne.add(seatGold);
    scene.add(throne);
    addCollider(0, -83.5, 2.5);

    // Towering Overhead Brass "Loss Function Astrolabe" hovering over the Court!
    const astrolabe = new THREE.Group();
    astrolabe.position.set(0, courtY + 17, -68);
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.24, 10, 42), brassMat);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(8.2, 0.18, 10, 36), crimsonMat);
    const r3 = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.16, 10, 32), brassMat);
    astrolabe.add(r1, r2, r3);
    scene.add(astrolabe);

    animatedObjects.push((t) => {
      r1.rotation.x = t * 0.28;
      r1.rotation.y = t * 0.18;
      r2.rotation.y = -t * 0.36;
      r2.rotation.z = t * 0.22;
      r3.rotation.x = -t * 0.45;
      r3.rotation.z = -t * 0.26;
    });
  }

  // ========================================================
  // 3. DISTANT FLOATING WONDERLAND SKY ISLANDS & ATMOSPHERE
  // ========================================================
  const skyIslandPositions = [
    { x: 118, y: 24, z: -85, s: 1.2 },
    { x: -125, y: 28, z: -70, s: 1.4 },
    { x: 112, y: 20, z: 92, s: 1.1 },
    { x: -110, y: 22, z: 98, s: 1.25 },
  ];
  for (const isl of skyIslandPositions) {
    const g = new THREE.Group();
    g.position.set(isl.x, isl.y, isl.z);
    const rock = new THREE.Mesh(
      new THREE.ConeGeometry(12 * isl.s, 14 * isl.s, 7),
      new THREE.MeshStandardMaterial({ color: 0xbba487, roughness: 0.9, flatShading: true })
    );
    rock.rotation.x = Math.PI;
    rock.position.y = -7 * isl.s;
    g.add(rock);

    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(12.2 * isl.s, 11.4 * isl.s, 2.2 * isl.s, 8),
      new THREE.MeshStandardMaterial({ color: 0x6ba66b, roughness: 0.85, flatShading: true })
    );
    g.add(cap);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(15 * isl.s, 0.3, 8, 32), brassMat);
    ring.rotation.x = Math.PI / 2.3;
    g.add(ring);

    scene.add(g);
    animatedObjects.push((t) => {
      g.position.y = isl.y + Math.sin(t * 0.6 + isl.x) * 1.4;
      ring.rotation.z = t * 0.22;
    });
  }

  // Drifting Sunlit Embedding Spores (Particles)
  {
    const count = 260;
    const positions = new Float32Array(count * 3);
    const baseY = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 90;
      positions[i * 3] = Math.cos(a) * r;
      baseY[i] = 1.5 + Math.random() * 14;
      positions[i * 3 + 1] = baseY[i];
      positions[i * 3 + 2] = Math.sin(a) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfff3c4,
      size: 0.38,
      transparent: true,
      opacity: 0.78,
    });
    const spores = new THREE.Points(geo, mat);
    scene.add(spores);

    animatedObjects.push((t) => {
      const p = geo.attributes.position;
      for (let i = 0; i < count; i++) {
        p.setY(i, baseY[i] + Math.sin(t * 0.9 + i * 0.7) * 0.9);
      }
      p.needsUpdate = true;
    });
  }

  // Fluttering Illuminated Parchment Pages drifting in the breeze
  {
    const pageMat = new THREE.MeshStandardMaterial({
      map: textures.parchmentPage,
      side: THREE.DoubleSide,
      roughness: 0.65,
    });
    const pages = [];
    for (let i = 0; i < 24; i++) {
      const pg = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.92), pageMat);
      const a = (i / 24) * Math.PI * 2;
      const r = 14 + (i % 5) * 15;
      const bx = Math.cos(a) * r;
      const bz = Math.sin(a) * r;
      const by = Math.max(1, getTerrainHeight(bx, bz)) + 3.2 + (i % 4) * 1.4;
      pg.position.set(bx, by, bz);
      scene.add(pg);
      pages.push({ mesh: pg, bx, by, bz, phase: i * 1.1 });
    }
    animatedObjects.push((t) => {
      for (const p of pages) {
        p.mesh.position.x = p.bx + Math.sin(t * 0.6 + p.phase) * 2.2;
        p.mesh.position.y = p.by + Math.sin(t * 1.2 + p.phase) * 0.85;
        p.mesh.position.z = p.bz + Math.cos(t * 0.55 + p.phase) * 2.2;
        p.mesh.rotation.x = Math.sin(t * 1.5 + p.phase) * 0.6;
        p.mesh.rotation.y = t * 0.8 + p.phase;
      }
    });
  }

  // ========================================================
  // 4. 15 COLLECTIBLE LORE TOKEN SHARDS ACROSS ALL 5 BIOMES
  // ========================================================
  const tokenGemMat = new THREE.MeshStandardMaterial({
    color: 0xf7cf5c,
    emissive: 0xc98a18,
    emissiveIntensity: 0.58,
    roughness: 0.18,
    metalness: 0.45,
  });

  for (const tok of LORE_TOKENS) {
    const baseH = getTerrainHeight(tok.x, tok.z);
    const ty = Math.max(0.2, baseH) + tok.yOffset;
    const tg = new THREE.Group();
    tg.position.set(tok.x, ty, tok.z);

    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), tokenGemMat);
    gem.castShadow = true;
    tg.add(gem);

    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.05, 8, 22), brassMat);
    tg.add(halo);

    scene.add(tg);

    animatedObjects.push((t) => {
      if (!tg.visible) return;
      tg.position.y = ty + Math.sin(t * 2.6 + tok.x) * 0.22;
      gem.rotation.y = t * 2.1;
      halo.rotation.x = t * 1.4;
      halo.rotation.y = -t * 1.1;
    });

    interactables.push({
      id: tok.id,
      type: 'loreToken',
      tokenData: tok,
      label: `Collect Token ${tok.token}`,
      x: tok.x,
      y: ty,
      z: tok.z,
      radius: 2.35,
      mesh: tg,
      active: true,
      autoCollect: true,
    });
  }

  // Compute walkable floor height including elevated saucers, mushrooms, bridges & colosseum
  function getSurfaceHeight(x, z, currentY = 10) {
    let bestY = getTerrainHeight(x, z);
    // Keep shallow water walkable in Context Canyon without sinking
    if (bestY < -0.95 && Math.hypot(x + 58, z - 2) < 28) {
      bestY = -0.95;
    }
    for (const p of platforms) {
      const dx = x - p.x;
      const dz = z - p.z;
      if (dx * dx + dz * dz <= p.r * p.r) {
        if (currentY >= p.y - 0.85 && p.y > bestY) {
          bestY = p.y;
        }
      }
    }
    return bestY;
  }

  return {
    colliders,
    platforms,
    animatedObjects,
    interactables,
    getTerrainHeight,
    getSurfaceHeight,
    skyDome,
  };
}
