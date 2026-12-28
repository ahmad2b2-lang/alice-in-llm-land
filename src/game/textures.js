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
  };
}
