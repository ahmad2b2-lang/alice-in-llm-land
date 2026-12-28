import * as THREE from 'three';

function makeCanvasTexture(size, drawFn, repeatX = 1, repeatY = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

export function createWorldTextures() {
  // 1. Painterly Meadow Terrain Detail (multiplies nicely over vertex colors!)
  const terrainDetail = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#ecebe2';
      ctx.fillRect(0, 0, s, s);
      // Soft dappled painter blotches
      for (let i = 0; i < 240; i++) {
        const x = (Math.sin(i * 12.9898) * 0.5 + 0.5) * s;
        const y = (Math.cos(i * 78.233) * 0.5 + 0.5) * s;
        const r = 6 + (i % 14);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,244,0.2)' : 'rgba(130,148,125,0.16)';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle grass strokes & pebbles
      for (let i = 0; i < 420; i++) {
        const x = ((i * 73) % s);
        const y = ((i * 137) % s);
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(92,122,82,0.22)' : 'rgba(255,250,230,0.22)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + ((i % 5) - 2), y - 5 - (i % 4));
        ctx.stroke();
      }
    },
    26,
    26
  );

  // 2. Wonderland Checkerboard Marble (Ivory & Verdigris Slate for Tea Garden)
  const teaChecker = makeCanvasTexture(
    256,
    (ctx, s) => {
      const cell = s / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const light = (r + c) % 2 === 0;
          ctx.fillStyle = light ? '#f6efe0' : '#35686b';
          ctx.fillRect(c * cell, r * cell, cell, cell);
          // Delicate brass trim
          ctx.strokeStyle = 'rgba(195, 152, 68, 0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
          // Marble vein
          ctx.strokeStyle = light ? 'rgba(176,158,132,0.28)' : 'rgba(210,235,230,0.16)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(c * cell + 8, r * cell + 10);
          ctx.bezierCurveTo(
            c * cell + cell * 0.4,
            r * cell + cell * 0.6,
            c * cell + cell * 0.6,
            r * cell + cell * 0.3,
            c * cell + cell - 6,
            r * cell + cell - 8
          );
          ctx.stroke();
        }
      }
    },
    4,
    4
  );

  // 3. Royal Crimson Court Checkerboard (Ivory & Vermilion with Gilded Grout)
  const courtChecker = makeCanvasTexture(
    256,
    (ctx, s) => {
      const cell = s / 4;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const light = (r + c) % 2 === 0;
          ctx.fillStyle = light ? '#f7f0e1' : '#a92c2b';
          ctx.fillRect(c * cell, r * cell, cell, cell);
          ctx.strokeStyle = 'rgba(218, 175, 85, 0.55)';
          ctx.lineWidth = 2;
          ctx.strokeRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
        }
      }
    },
    5,
    5
  );

  // 4. Storybook Mushroom Cap (Polka Dots)
  const makeMushroomTex = (baseHex, spotHex) =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = baseHex;
      ctx.fillRect(0, 0, s, s);
      // Warm radial shading
      const grad = ctx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, 'rgba(255,245,220,0.2)');
      grad.addColorStop(1, 'rgba(20,10,5,0.28)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = spotHex;
      const spots = [
        [40, 48, 18], [120, 34, 15], [204, 60, 21],
        [72, 126, 22], [164, 118, 17], [230, 154, 15],
        [34, 198, 16], [118, 206, 20], [192, 218, 14],
      ];
      for (const [x, y, r] of spots) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    });

  const mushroomRed = makeMushroomTex('#c83e32', '#faf1dc');
  const mushroomTeal = makeMushroomTex('#2c7a76', '#f2e4b8');
  const mushroomAmber = makeMushroomTex('#cb842b', '#fff5dc');

  // 5. Ancient Tree Bark with subtle Luminous Vector Veins
  const vectorBark = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#4e3f33';
      ctx.fillRect(0, 0, s, s);
      for (let x = 0; x < s; x += 8) {
        ctx.fillStyle = x % 16 === 0 ? '#3f3127' : '#5e4d3e';
        ctx.fillRect(x, 0, 4, s);
      }
      // Subtle glowing golden-cyan sap lines
      ctx.strokeStyle = 'rgba(130, 220, 200, 0.42)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const bx = 22 + i * 42;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.bezierCurveTo(bx + 10, s * 0.35, bx - 10, s * 0.65, bx, s);
        ctx.stroke();
      }
    },
    2,
    3
  );

  // 6. Etched Canyon Sandstone
  const sandstone = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#d9bc8c';
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 16) {
        ctx.fillStyle = y % 32 === 0 ? 'rgba(168,128,74,0.26)' : 'rgba(255,244,218,0.22)';
        ctx.fillRect(0, y, s, 8);
      }
      ctx.strokeStyle = 'rgba(120,86,44,0.3)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(20, 20, s - 40, s - 40);
    },
    2,
    2
  );

  // 7. Illuminated Parchment Page (Floating pages & scrolls)
  const parchmentPage = makeCanvasTexture(128, (ctx, s) => {
    ctx.fillStyle = '#fbf4e2';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#c49642';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, s - 12, s - 12);
    ctx.fillStyle = '#6c5742';
    for (let y = 24; y < s - 22; y += 12) {
      ctx.fillRect(18, y, s - 36 - ((y * 7) % 18), 3);
    }
    ctx.fillStyle = '#b9362f';
    ctx.beginPath();
    ctx.arc(s - 26, s - 26, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // 8. Playing Card Suits for Gradient Knights
  const makeCardFace = (suitChar, colorHex, symbolLabel) =>
    makeCanvasTexture(256, (ctx, s) => {
      ctx.fillStyle = '#fbf6ea';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#c49642';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, s - 20, s - 20);
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 3;
      ctx.strokeRect(22, 22, s - 44, s - 44);

      ctx.fillStyle = colorHex;
      ctx.font = 'bold 110px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(suitChar, s / 2, s / 2 + 6);

      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(symbolLabel, 50, 56);
      ctx.fillText(symbolLabel, s - 50, s - 52);
    });

  const cardHeart = makeCardFace('♥', '#b72b28', '∇L');
  const cardSpade = makeCardFace('♠', '#24201c', 'W');
  const cardClub = makeCardFace('♣', '#24201c', 'Q');
  const cardDiamond = makeCardFace('♦', '#b72b28', 'K');

  // 9. Storybook Sky Dome Texture (warm sunlit pastel gradient + painted clouds)
  const skyDome = makeCanvasTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0.0, '#4a8db7');
    g.addColorStop(0.32, '#86bed4');
    g.addColorStop(0.54, '#d9ece7');
    g.addColorStop(0.68, '#f8e6cb');
    g.addColorStop(1.0, '#e5d4b7');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Soft painted clouds around horizon band
    ctx.fillStyle = 'rgba(255, 251, 242, 0.42)';
    for (let i = 0; i < 24; i++) {
      const cx = ((i * 89) % s);
      const cy = s * 0.42 + Math.sin(i * 2.1) * 40;
      const rx = 30 + (i % 5) * 14;
      const ry = 10 + (i % 3) * 6;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  skyDome.wrapS = THREE.ClampToEdgeWrapping;
  skyDome.wrapT = THREE.ClampToEdgeWrapping;

  // ========================================================
  // OPTION 1: STORYBOOK PORCELAIN & HAND-PAINTED FIGURINE TEXTURES
  // ========================================================
  function makeRectTexture(w, h, drawFn, repeatX = 1, repeatY = 1, clamp = false) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.needsUpdate = true;
    return tex;
  }

  // Helper to paint glossy hand-painted porcelain storybook eyes (1:1 aspect on 1024x512 equirectangular sphere)
  function paintStorybookEye(ctx, x, y, r, irisTop, irisBottom, lashTilt = 0, winged = false) {
    ctx.save();
    ctx.translate(x, y);
    // Soft eye socket warmth
    const sock = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
    sock.addColorStop(0, 'rgba(175, 118, 96, 0.2)');
    sock.addColorStop(1, 'rgba(175, 118, 96, 0)');
    ctx.fillStyle = sock;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Sclera (warm porcelain white)
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.08, r * (winged ? 0.84 : 1.02), lashTilt, 0, Math.PI * 2);
    ctx.fill();

    // Multi-tone painted iris
    const irisGrad = ctx.createLinearGradient(0, -r * 0.7, 0, r * 0.75);
    irisGrad.addColorStop(0, irisTop);
    irisGrad.addColorStop(1, irisBottom);
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(0, 1, r * 0.74, 0, Math.PI * 2);
    ctx.fill();

    // Deep iris rim
    ctx.strokeStyle = 'rgba(20, 18, 22, 0.55)';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Pupil
    ctx.fillStyle = '#191412';
    ctx.beginPath();
    ctx.arc(0, 1, r * 0.37, 0, Math.PI * 2);
    ctx.fill();

    // Twin porcelain gloss catchlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.26, -r * 0.25, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(r * 0.25, r * 0.22, r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash curve
    ctx.strokeStyle = '#251a15';
    ctx.lineWidth = winged ? 5.2 : 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, winged ? 4 : 2, r * 1.08, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    if (winged) {
      // Subtle regal winged liner flick
      const dir = x < 512 ? -1 : 1;
      ctx.beginPath();
      ctx.moveTo(dir * r * 0.95, -r * 0.22);
      ctx.lineTo(dir * r * 1.38, -r * 0.48);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintPorcelainSkinBase(ctx, w, h, baseHex, shadeHex, blushHex, blushAlpha = 0.42) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, baseHex);
    bg.addColorStop(0.65, baseHex);
    bg.addColorStop(1, shadeHex);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Soft forehead/chin bisque sheen at front (+Z = x:512)
    const glow = ctx.createRadialGradient(512, 232, 16, 512, 256, 170);
    glow.addColorStop(0, 'rgba(255, 252, 245, 0.38)');
    glow.addColorStop(1, 'rgba(255, 252, 245, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(280, 90, 464, 340);

    // Rosy porcelain cheek airbrush
    for (const cx of [414, 610]) {
      const ch = ctx.createRadialGradient(cx, 294, 4, cx, 294, 42);
      ch.addColorStop(0, blushHex.replace('ALPHA', String(blushAlpha)));
      ch.addColorStop(1, blushHex.replace('ALPHA', '0'));
      ctx.fillStyle = ch;
      ctx.beginPath();
      ctx.arc(cx, 294, 42, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 10a. Alice Hand-Painted Porcelain Face
  const faceAlice = makeRectTexture(
    1024,
    512,
    (ctx, w, h) => {
      paintPorcelainSkinBase(ctx, w, h, '#fde5d2', '#f1c7ad', 'rgba(235, 128, 122, ALPHA)', 0.5);
      paintStorybookEye(ctx, 442, 272, 34, '#184a8a', '#64bef0', 0.05);
      paintStorybookEye(ctx, 582, 272, 34, '#184a8a', '#64bef0', -0.05);

      // Gentle golden-brown curved eyebrows cleanly above eyes
      ctx.strokeStyle = '#9c6e35';
      ctx.lineWidth = 4.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(410, 222);
      ctx.quadraticCurveTo(442, 208, 474, 220);
      ctx.moveTo(550, 220);
      ctx.quadraticCurveTo(582, 208, 614, 222);
      ctx.stroke();

      // Delicate button nose hint
      ctx.fillStyle = 'rgba(196, 132, 108, 0.44)';
      ctx.beginPath();
      ctx.ellipse(512, 306, 8, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 252, 246, 0.72)';
      ctx.beginPath();
      ctx.ellipse(510, 300, 5, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sweet parted storybook smile
      ctx.fillStyle = '#de7673';
      ctx.beginPath();
      ctx.ellipse(512, 340, 17, 9, 0, 0, Math.PI);
      ctx.fill();
      ctx.strokeStyle = '#9e4747';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(493, 337);
      ctx.quadraticCurveTo(512, 349, 531, 337);
      ctx.stroke();
    },
    1,
    1,
    true
  );

  // 10b. Mad Hatter Hand-Painted Porcelain Face
  const faceHatter = makeRectTexture(
    1024,
    512,
    (ctx, w, h) => {
      paintPorcelainSkinBase(ctx, w, h, '#f8d8bd', '#e5b38f', 'rgba(224, 114, 92, ALPHA)', 0.5);
      paintStorybookEye(ctx, 446, 266, 30, '#2c5c3b', '#80bd6e', -0.04);
      paintStorybookEye(ctx, 578, 266, 30, '#2c5c3b', '#80bd6e', 0.04);

      // Expressive bushy ginger eyebrows
      ctx.strokeStyle = '#a8471f';
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(412, 224);
      ctx.quadraticCurveTo(446, 206, 478, 222);
      ctx.moveTo(546, 222);
      ctx.quadraticCurveTo(578, 206, 612, 224);
      ctx.stroke();

      // Rosy bulbous storybook nose highlight
      const noseG = ctx.createRadialGradient(512, 298, 2, 512, 300, 19);
      noseG.addColorStop(0, 'rgba(228, 125, 105, 0.58)');
      noseG.addColorStop(1, 'rgba(228, 125, 105, 0)');
      ctx.fillStyle = noseG;
      ctx.beginPath();
      ctx.arc(512, 300, 19, 0, Math.PI * 2);
      ctx.fill();

      // Beaming exuberant storybook grin!
      ctx.fillStyle = '#5e2120';
      ctx.beginPath();
      ctx.moveTo(464, 326);
      ctx.quadraticCurveTo(512, 372, 560, 326);
      ctx.quadraticCurveTo(512, 338, 464, 326);
      ctx.fill();
      ctx.fillStyle = '#fffdf7';
      ctx.beginPath();
      ctx.moveTo(472, 329);
      ctx.quadraticCurveTo(512, 344, 552, 329);
      ctx.quadraticCurveTo(512, 336, 472, 329);
      ctx.fill();
      ctx.strokeStyle = '#8f4733';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(462, 324);
      ctx.quadraticCurveTo(512, 372, 562, 324);
      ctx.stroke();
    },
    1,
    1,
    true
  );

  // 10c. Tweedle-Encode & Tweedle-Decode Porcelain Face
  const faceTweedle = makeRectTexture(
    1024,
    512,
    (ctx, w, h) => {
      paintPorcelainSkinBase(ctx, w, h, '#fde1ca', '#f0bfa0', 'rgba(235, 112, 104, ALPHA)', 0.58);
      paintStorybookEye(ctx, 446, 268, 29, '#3b2416', '#946136', 0);
      paintStorybookEye(ctx, 578, 268, 29, '#3b2416', '#946136', 0);

      // Cute arched brown brows
      ctx.strokeStyle = '#734525';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(420, 226);
      ctx.quadraticCurveTo(446, 214, 472, 226);
      ctx.moveTo(552, 226);
      ctx.quadraticCurveTo(578, 214, 604, 226);
      ctx.stroke();

      // Cute rosy button nose
      ctx.fillStyle = 'rgba(218, 126, 110, 0.5)';
      ctx.beginPath();
      ctx.ellipse(512, 298, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();

      // Jolly open dimpled smile
      ctx.fillStyle = '#8c3130';
      ctx.beginPath();
      ctx.moveTo(474, 326);
      ctx.quadraticCurveTo(512, 366, 550, 326);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e88b86';
      ctx.beginPath();
      ctx.ellipse(512, 344, 17, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    },
    1,
    1,
    true
  );

  // 10d. Queen of Weights Imperial Porcelain Face
  const faceQueen = makeRectTexture(
    1024,
    512,
    (ctx, w, h) => {
      paintPorcelainSkinBase(ctx, w, h, '#fcf2e9', '#ead5c5', 'rgba(212, 116, 126, ALPHA)', 0.36);

      // Subtle rose-taupe regal eyeshadow
      for (const ex of [444, 580]) {
        const es = ctx.createRadialGradient(ex, 262, 6, ex, 262, 38);
        es.addColorStop(0, 'rgba(138, 92, 108, 0.42)');
        es.addColorStop(1, 'rgba(138, 92, 108, 0)');
        ctx.fillStyle = es;
        ctx.beginPath();
        ctx.arc(ex, 262, 38, 0, Math.PI * 2);
        ctx.fill();
      }

      paintStorybookEye(ctx, 444, 272, 29, '#4f2c1b', '#b57b3c', 0.08, true);
      paintStorybookEye(ctx, 580, 272, 29, '#4f2c1b', '#b57b3c', -0.08, true);

      // Sharp arched imperious dark eyebrows clearly visible below forehead hairline!
      ctx.strokeStyle = '#261712';
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(406, 224);
      ctx.quadraticCurveTo(444, 200, 484, 234);
      ctx.moveTo(618, 224);
      ctx.quadraticCurveTo(580, 200, 540, 234);
      ctx.stroke();

      // Delicate nose shadow
      ctx.strokeStyle = 'rgba(150, 105, 96, 0.48)';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(512, 276);
      ctx.lineTo(508, 304);
      ctx.lineTo(516, 306);
      ctx.stroke();

      // Sculpted crimson Cupid's-bow lips (imperious pout)
      ctx.fillStyle = '#b82026';
      ctx.beginPath();
      ctx.moveTo(484, 340);
      ctx.quadraticCurveTo(498, 325, 512, 333);
      ctx.quadraticCurveTo(526, 325, 540, 340);
      ctx.quadraticCurveTo(512, 356, 484, 340);
      ctx.fill();
      ctx.strokeStyle = '#6e1216';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(484, 340);
      ctx.quadraticCurveTo(512, 336, 540, 340);
      ctx.stroke();
    },
    1,
    1,
    true
  );

  // 11a. Alice Cerulean Pleated Satin Dress with Embroidered Hem & Lace Edge
  const aliceDressTex = makeCanvasTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#3a88c4');
    g.addColorStop(0.75, '#2b74ae');
    g.addColorStop(1, '#235e91');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Soft woven vertical pleats
    for (let x = 0; x < s; x += 32) {
      const pg = ctx.createLinearGradient(x, 0, x + 32, 0);
      pg.addColorStop(0, 'rgba(255,255,255,0.12)');
      pg.addColorStop(0.5, 'rgba(16,44,76,0.18)');
      pg.addColorStop(1, 'rgba(255,255,255,0.12)');
      ctx.fillStyle = pg;
      ctx.fillRect(x, 0, 32, s);
    }

    // Ornate embroidered light-blue & cream band near bottom hem
    ctx.fillStyle = 'rgba(186, 224, 248, 0.45)';
    ctx.fillRect(0, s - 92, s, 32);
    ctx.strokeStyle = '#e7f4fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, s - 92);
    ctx.lineTo(s, s - 92);
    ctx.moveTo(0, s - 60);
    ctx.lineTo(s, s - 60);
    ctx.stroke();

    // Embroidered floral filigree dots
    ctx.fillStyle = '#f6fbff';
    for (let x = 16; x < s; x += 32) {
      ctx.beginPath();
      ctx.arc(x, s - 76, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Scalloped ivory lace trim along hem
    ctx.fillStyle = '#faf5e8';
    ctx.fillRect(0, s - 34, s, 34);
    for (let x = 16; x < s; x += 32) {
      ctx.beginPath();
      ctx.arc(x, s - 34, 15, Math.PI, 0);
      ctx.fill();
    }
  });

  // 11b. Alice Embroidered White Lace Apron Texture
  const aliceApronTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#fdf9ef';
    ctx.fillRect(0, 0, s, s);
    // Subtle linen weave
    ctx.strokeStyle = 'rgba(212, 198, 174, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < s; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, s);
      ctx.stroke();
    }
    // Embroidered lace border & scroll dots
    ctx.strokeStyle = '#d8cab0';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, s - 20, s - 28);
    ctx.fillStyle = '#e5d8bf';
    for (let x = 22; x < s - 16; x += 22) {
      ctx.beginPath();
      ctx.arc(x, s - 34, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // 11c. Alice Blue-and-White Striped Stockings
  const aliceSocksTex = makeCanvasTexture(128, (ctx, s) => {
    for (let y = 0; y < s; y += 24) {
      ctx.fillStyle = '#f7f4eb';
      ctx.fillRect(0, y, s, 12);
      ctx.fillStyle = '#4e91c4';
      ctx.fillRect(0, y + 12, s, 12);
    }
  });

  // 11d. Mad Hatter Patched Russet Coat Texture
  const hatterCoatTex = makeCanvasTexture(256, (ctx, s) => {
    ctx.fillStyle = '#8c4b2b';
    ctx.fillRect(0, 0, s, s);
    // Warm brushed tweed & weathered seams
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(220,165,112,0.14)' : 'rgba(54,24,12,0.16)';
      ctx.fillRect((i * 47) % s, (i * 83) % s, 18, 6);
    }
    // Stitched verdigris patch!
    ctx.fillStyle = '#38756a';
    ctx.fillRect(156, 128, 52, 46);
    ctx.strokeStyle = '#ecd8ad';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(156, 128, 52, 46);
    ctx.setLineDash([]);
    // Golden coat edge trim
    ctx.strokeStyle = '#cfa04c';
    ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, s - 8, s - 8);
  });

  // 11e. Mad Hatter Stitched Verdigris Hat Felt Texture
  const hatterHatTex = makeCanvasTexture(256, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#468a7c');
    g.addColorStop(0.55, '#2f6d63');
    g.addColorStop(1, '#23524b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    // Painterly mottling
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130,206,188,0.14)' : 'rgba(20,48,44,0.18)';
      ctx.beginPath();
      ctx.arc((i * 59) % s, (i * 97) % s, 12 + (i % 10), 0, Math.PI * 2);
      ctx.fill();
    }
    // Hand-sewn cross-stitches up the seams
    ctx.strokeStyle = '#201812';
    ctx.lineWidth = 2.6;
    for (const sx of [64, 192]) {
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, s);
      ctx.stroke();
      for (let y = 16; y < s; y += 22) {
        ctx.beginPath();
        ctx.moveTo(sx - 9, y - 5);
        ctx.lineTo(sx + 9, y + 5);
        ctx.moveTo(sx + 9, y - 5);
        ctx.lineTo(sx - 9, y + 5);
        ctx.stroke();
      }
    }
  });

  // 11f. Tweedle Striped Tunic & Breeches Textures
  const tweedleStripeTex = makeCanvasTexture(256, (ctx, s) => {
    const band = 32;
    for (let y = 0; y < s; y += band * 2) {
      ctx.fillStyle = '#3876a8';
      ctx.fillRect(0, y, s, band);
      ctx.fillStyle = '#dca93d';
      ctx.fillRect(0, y + band, s, band);
    }
    ctx.strokeStyle = 'rgba(40, 28, 16, 0.16)';
    ctx.lineWidth = 2;
    for (let y = 0; y < s; y += band) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
    }
  });

  const tweedleBreechesTex = makeCanvasTexture(128, (ctx, s) => {
    for (let x = 0; x < s; x += 24) {
      ctx.fillStyle = '#efe2c7';
      ctx.fillRect(x, 0, 12, s);
      ctx.fillStyle = '#ceb893';
      ctx.fillRect(x + 12, 0, 12, s);
    }
  });

  // 11g. Queen of Weights Crimson & Gold Brocade Gown (with Balancing Weight Scales!)
  const queenBrocadeTex = makeCanvasTexture(512, (ctx, s) => {
    const g = ctx.createLinearGradient(0, 0, 0, s);
    g.addColorStop(0, '#9e2022');
    g.addColorStop(0.7, '#b52826');
    g.addColorStop(1, '#7a1518');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);

    // Golden diamond lattice across the skirt
    ctx.strokeStyle = 'rgba(235, 190, 92, 0.72)';
    ctx.lineWidth = 3;
    const step = 64;
    for (let y = -s; y < s * 2; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y + s);
      ctx.moveTo(s, y);
      ctx.lineTo(0, y + s);
      ctx.stroke();
    }

    // Miniature golden Weight & Balance Scale motifs inside diamonds!
    ctx.fillStyle = '#edd078';
    ctx.strokeStyle = '#edd078';
    ctx.lineWidth = 2.4;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 8; c++) {
        const cx = c * step + ((r % 2) * step) / 2;
        const cy = r * step + 32;
        if (cy > s - 88) continue;
        if ((r + c) % 2 === 0) {
          // Brass weight bell icon
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy + 10);
          ctx.lineTo(cx + 10, cy + 10);
          ctx.lineTo(cx + 6, cy - 5);
          ctx.lineTo(cx - 6, cy - 5);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.arc(cx, cy - 9, 4, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          // Balance scale icon
          ctx.beginPath();
          ctx.moveTo(cx, cy - 10);
          ctx.lineTo(cx, cy + 10);
          ctx.moveTo(cx - 12, cy - 4);
          ctx.lineTo(cx + 12, cy - 4);
          ctx.moveTo(cx - 7, cy + 10);
          ctx.lineTo(cx + 7, cy + 10);
          ctx.stroke();
        }
      }
    }

    // Broad gilded Victorian scroll hem border
    ctx.fillStyle = '#cf9e3c';
    ctx.fillRect(0, s - 68, s, 68);
    ctx.fillStyle = '#8f1b1d';
    ctx.fillRect(0, s - 56, s, 40);
    ctx.strokeStyle = '#f5d680';
    ctx.lineWidth = 4;
    for (let x = 24; x < s; x += 48) {
      ctx.beginPath();
      ctx.arc(x, s - 36, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  return {
    terrainDetail,
    teaChecker,
    courtChecker,
    mushroomRed,
    mushroomTeal,
    mushroomAmber,
    vectorBark,
    sandstone,
    parchmentPage,
    cardHeart,
    cardSpade,
    cardClub,
    cardDiamond,
    skyDome,
    // Option 1 Storybook Porcelain character textures
    faceAlice,
    faceHatter,
    faceTweedle,
    faceQueen,
    aliceDressTex,
    aliceApronTex,
    aliceSocksTex,
    hatterCoatTex,
    hatterHatTex,
    tweedleStripeTex,
    tweedleBreechesTex,
    queenBrocadeTex,
  };
}

