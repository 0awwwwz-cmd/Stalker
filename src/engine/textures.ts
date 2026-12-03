import * as THREE from 'three';
import type { SignBoardSpec } from '../data/worldLayout';

export interface ProceduralTextures {
  concrete: THREE.CanvasTexture;
  brick: THREE.CanvasTexture;
  terrain: THREE.CanvasTexture;
  terrainSpring: THREE.CanvasTexture;
  terrainAutumn: THREE.CanvasTexture;
  terrainWinter: THREE.CanvasTexture;
  rustMetal: THREE.CanvasTexture;
  woodCrate: THREE.CanvasTexture;
  bunkerFloor: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  paintingClue: THREE.CanvasTexture;
  paintingDataUrl: string;
  signTextures: THREE.CanvasTexture[];
  dispose: () => void;
}

function makeCanvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, size: number) => void,
  repeatX = 1,
  repeatY = 1,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy = 4): ProceduralTextures {
  // 1. Weathered Soviet concrete
  const concrete = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#6d7068';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2400; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const v = 80 + Math.floor(Math.random() * 55);
        ctx.fillStyle = `rgb(${v},${v + 2},${v - 3})`;
        ctx.fillRect(x, y, 2 + Math.random() * 3, 2 + Math.random() * 3);
      }
      // Subtle moisture cracks/grime
      ctx.strokeStyle = 'rgba(35,38,32,0.35)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, s - 2, s - 2);
      for (let c = 0; c < 5; c++) {
        ctx.beginPath();
        let cx = Math.random() * s;
        let cy = Math.random() * s;
        ctx.moveTo(cx, cy);
        for (let k = 0; k < 4; k++) {
          cx += (Math.random() - 0.5) * 40;
          cy += Math.random() * 35;
          ctx.lineTo(cx, cy);
        }
        ctx.stroke();
      }
    },
    2,
    2,
    maxAnisotropy
  );

  // 2. Abandoned Village Brick
  const brick = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#4e463e';
      ctx.fillRect(0, 0, s, s);
      const rows = 8;
      const cols = 4;
      const bh = s / rows;
      const bw = s / cols;
      for (let r = 0; r < rows; r++) {
        const offset = r % 2 === 0 ? 0 : bw * 0.5;
        for (let c = -1; c <= cols; c++) {
          const x = c * bw + offset;
          const y = r * bh;
          const shade = Math.random();
          const rr = 115 + Math.floor(shade * 36);
          const gg = 72 + Math.floor(shade * 26);
          const bb = 56 + Math.floor(shade * 22);
          ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
          ctx.fillRect(x + 2, y + 2, bw - 4, bh - 4);
        }
      }
      // Moss & weathering patches
      for (let i = 0; i < 60; i++) {
        ctx.fillStyle = 'rgba(52, 64, 42, 0.22)';
        ctx.beginPath();
        ctx.arc(Math.random() * s, Math.random() * s, 6 + Math.random() * 14, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    2,
    2,
    maxAnisotropy
  );

  // 3. Zone Soil & Dry Grass (Summer)
  const terrain = makeCanvasTexture(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#3f4530';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 6000; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = Math.random();
        if (r < 0.45) ctx.fillStyle = '#4f5538';
        else if (r < 0.78) ctx.fillStyle = '#383829';
        else ctx.fillStyle = '#5c533c';
        ctx.fillRect(x, y, 3 + Math.random() * 5, 2 + Math.random() * 4);
      }
    },
    64,
    64,
    maxAnisotropy
  );

  // 3b. Spring Fresh Grass & Moss
  const terrainSpring = makeCanvasTexture(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#3d5232';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 6200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = Math.random();
        if (r < 0.45) ctx.fillStyle = '#4f6d3b';
        else if (r < 0.78) ctx.fillStyle = '#334529';
        else if (r < 0.96) ctx.fillStyle = '#5e7a42';
        else ctx.fillStyle = '#9ca870';
        ctx.fillRect(x, y, 3 + Math.random() * 5, 2 + Math.random() * 4);
      }
    },
    64,
    64,
    maxAnisotropy
  );

  // 3c. Autumn Fallen Leaves & Ochre Soil
  const terrainAutumn = makeCanvasTexture(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#4a3d2b';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 6500; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = Math.random();
        if (r < 0.35) ctx.fillStyle = '#6c4d2d';
        else if (r < 0.65) ctx.fillStyle = '#8b5a2b';
        else if (r < 0.85) ctx.fillStyle = '#3e3528';
        else ctx.fillStyle = '#9b4a26';
        ctx.fillRect(x, y, 3 + Math.random() * 5, 2 + Math.random() * 4);
      }
    },
    64,
    64,
    maxAnisotropy
  );

  // 3d. Winter Packed Snow & Frost Patches
  const terrainWinter = makeCanvasTexture(
    512,
    (ctx, s) => {
      ctx.fillStyle = '#cfd9e3';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 6000; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = Math.random();
        if (r < 0.5) ctx.fillStyle = '#e4ecf3';
        else if (r < 0.82) ctx.fillStyle = '#b9c8d6';
        else if (r < 0.96) ctx.fillStyle = '#f2f7fb';
        else ctx.fillStyle = '#8d969e';
        ctx.fillRect(x, y, 3 + Math.random() * 6, 3 + Math.random() * 5);
      }
    },
    64,
    64,
    maxAnisotropy
  );

  // 4. Rusted Industrial Steel
  const rustMetal = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#3f4244';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle = `rgba(${105 + Math.random() * 45}, ${48 + Math.random() * 25}, 24, ${0.15 + Math.random() * 0.25})`;
        ctx.beginPath();
        ctx.arc(Math.random() * s, Math.random() * s, 4 + Math.random() * 18, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(20,20,22,0.5)';
      ctx.lineWidth = 3;
      ctx.strokeRect(4, 4, s - 8, s - 8);
    },
    1,
    1,
    maxAnisotropy
  );

  // 5. Military Wooden Crate
  const woodCrate = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#545d3f';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#2d3321';
      ctx.lineWidth = 6;
      for (let y = 0; y < s; y += 64) {
        ctx.strokeRect(0, y, s, 64);
      }
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, s - 10, s - 10);
      ctx.beginPath();
      ctx.moveTo(10, 10);
      ctx.lineTo(s - 10, s - 10);
      ctx.stroke();
    },
    1,
    1,
    maxAnisotropy
  );

  // 6. Bunker Grime Floor
  const bunkerFloor = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#363834';
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = '#242622';
      ctx.lineWidth = 2;
      for (let i = 0; i <= s; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, s);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(s, i);
        ctx.stroke();
      }
      for (let i = 0; i < 600; i++) {
        ctx.fillStyle = 'rgba(18, 20, 18, 0.28)';
        ctx.fillRect(Math.random() * s, Math.random() * s, 4, 4);
      }
    },
    4,
    4,
    maxAnisotropy
  );

  // 7. Cracked Asphalt Road
  const asphalt = makeCanvasTexture(
    256,
    (ctx, s) => {
      ctx.fillStyle = '#2c2e2d';
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1800; i++) {
        const g = 35 + Math.floor(Math.random() * 32);
        ctx.fillStyle = `rgb(${g},${g},${g})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
      ctx.fillStyle = 'rgba(180, 165, 110, 0.35)';
      ctx.fillRect(s / 2 - 4, 16, 8, 80);
      ctx.fillRect(s / 2 - 4, 144, 8, 80);
    },
    1,
    18,
    maxAnisotropy
  );

  // 8. Secret Stash Painting in Sidorovich's Bunker (depicts the hidden stash at the northern roadside Ural truck)
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 512;
  pCanvas.height = 384;
  const pCtx = pCanvas.getContext('2d')!;

  // Moody sunset oil sky
  const skyGrad = pCtx.createLinearGradient(0, 0, 0, 210);
  skyGrad.addColorStop(0, '#1f2326');
  skyGrad.addColorStop(0.55, '#4b4538');
  skyGrad.addColorStop(1, '#8c5e3a');
  pCtx.fillStyle = skyGrad;
  pCtx.fillRect(0, 0, 512, 215);

  // Distant Zone hills & ruined silhouette
  pCtx.fillStyle = '#262b22';
  pCtx.beginPath();
  pCtx.moveTo(0, 215);
  pCtx.lineTo(95, 168);
  pCtx.lineTo(190, 192);
  pCtx.lineTo(310, 155);
  pCtx.lineTo(420, 185);
  pCtx.lineTo(512, 165);
  pCtx.lineTo(512, 215);
  pCtx.closePath();
  pCtx.fill();

  // Foreground dry grass & earth
  const groundGrad = pCtx.createLinearGradient(0, 210, 0, 384);
  groundGrad.addColorStop(0, '#3e422c');
  groundGrad.addColorStop(1, '#23261a');
  pCtx.fillStyle = groundGrad;
  pCtx.fillRect(0, 210, 512, 174);

  // Asphalt road curving on the right side (North tract)
  pCtx.fillStyle = '#2d302f';
  pCtx.beginPath();
  pCtx.moveTo(360, 212);
  pCtx.lineTo(405, 212);
  pCtx.lineTo(500, 384);
  pCtx.lineTo(375, 384);
  pCtx.closePath();
  pCtx.fill();
  // Faded road dashes
  pCtx.strokeStyle = '#9e8f58';
  pCtx.lineWidth = 3;
  pCtx.setLineDash([14, 14]);
  pCtx.beginPath();
  pCtx.moveTo(385, 220);
  pCtx.lineTo(440, 375);
  pCtx.stroke();
  pCtx.setLineDash([]);

  // Gnarled dead pine tree on the left
  pCtx.strokeStyle = '#2c2219';
  pCtx.lineWidth = 14;
  pCtx.beginPath();
  pCtx.moveTo(108, 330);
  pCtx.quadraticCurveTo(96, 230, 118, 120);
  pCtx.stroke();
  pCtx.lineWidth = 7;
  pCtx.beginPath();
  pCtx.moveTo(106, 200);
  pCtx.lineTo(52, 172);
  pCtx.moveTo(111, 165);
  pCtx.lineTo(162, 142);
  pCtx.moveTo(114, 138);
  pCtx.lineTo(78, 108);
  pCtx.stroke();

  // Mossy boulder at base of the crooked pine
  pCtx.fillStyle = '#4e524a';
  pCtx.beginPath();
  pCtx.ellipse(142, 326, 36, 22, -0.1, 0, Math.PI * 2);
  pCtx.fill();
  pCtx.fillStyle = '#3c4a2e';
  pCtx.beginPath();
  pCtx.ellipse(135, 316, 20, 8, -0.2, 0, Math.PI * 2);
  pCtx.fill();

  // Rusted Soviet Ural Truck parked off-road on the left side
  pCtx.save();
  pCtx.translate(230, 245);
  // Shadow
  pCtx.fillStyle = 'rgba(0,0,0,0.45)';
  pCtx.fillRect(-10, 62, 155, 16);
  // Cargo bed
  pCtx.fillStyle = '#4f5a44';
  pCtx.fillRect(0, 18, 92, 42);
  // Rust streaks
  pCtx.fillStyle = '#7c4324';
  pCtx.fillRect(8, 25, 26, 28);
  pCtx.fillRect(58, 30, 22, 22);
  // Cab
  pCtx.fillStyle = '#535e47';
  pCtx.fillRect(94, 8, 46, 52);
  pCtx.fillStyle = '#253136';
  pCtx.fillRect(108, 15, 24, 18);
  // Wheels
  pCtx.fillStyle = '#181a1a';
  [22, 66, 122].forEach((wx) => {
    pCtx.beginPath();
    pCtx.arc(wx, 62, 13, 0, Math.PI * 2);
    pCtx.fill();
  });
  pCtx.restore();

  // Hidden olive stash box tucked between the boulder & truck rear bumper + hand-drawn chalk X
  pCtx.fillStyle = '#3e5430';
  pCtx.fillRect(175, 308, 28, 18);
  pCtx.strokeStyle = '#1d2616';
  pCtx.lineWidth = 2;
  pCtx.strokeRect(175, 308, 28, 18);

  // Red/amber chalk X + arrow pointing to the secret box
  pCtx.strokeStyle = '#ef4444';
  pCtx.lineWidth = 4;
  pCtx.beginPath();
  pCtx.moveTo(176, 276);
  pCtx.lineTo(202, 302);
  pCtx.moveTo(202, 276);
  pCtx.lineTo(176, 302);
  pCtx.stroke();

  pCtx.strokeStyle = '#facc15';
  pCtx.lineWidth = 2.5;
  pCtx.beginPath();
  pCtx.arc(189, 316, 22, 0, Math.PI * 2);
  pCtx.stroke();

  // Oil-canvas grain + corner note
  pCtx.fillStyle = 'rgba(245, 232, 198, 0.78)';
  pCtx.font = 'bold 14px monospace';
  pCtx.fillText('Северный тракт · за деревней, слева у Урала', 20, 366);

  const paintingDataUrl = pCanvas.toDataURL('image/png');
  const paintingClue = new THREE.CanvasTexture(pCanvas);
  paintingClue.colorSpace = THREE.SRGBColorSpace;
  paintingClue.anisotropy = maxAnisotropy;
  paintingClue.needsUpdate = true;

  const signTextures: THREE.CanvasTexture[] = [];

  return {
    concrete,
    brick,
    terrain,
    terrainSpring,
    terrainAutumn,
    terrainWinter,
    rustMetal,
    woodCrate,
    bunkerFloor,
    asphalt,
    paintingClue,
    paintingDataUrl,
    signTextures,
    dispose: () => {
      concrete.dispose();
      brick.dispose();
      terrain.dispose();
      terrainSpring.dispose();
      terrainAutumn.dispose();
      terrainWinter.dispose();
      rustMetal.dispose();
      woodCrate.dispose();
      bunkerFloor.dispose();
      asphalt.dispose();
      paintingClue.dispose();
      signTextures.forEach((t) => t.dispose());
    },
  };
}

export function createRoadSignBoardTexture(
  spec: SignBoardSpec,
  maxAnisotropy = 4
): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Weathered dark painted steel/wood plank background
  ctx.fillStyle = '#242924';
  ctx.fillRect(0, 0, w, h);

  // Subtle wood/grime grain
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, Math.random() * h, w, 3 + Math.random() * 6);
  }
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = 'rgba(115, 58, 28, 0.14)';
    ctx.beginPath();
    ctx.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer frame & weathered border
  ctx.strokeStyle = '#60685c';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Faction/route color stripe on the arrow edge
  const arrowSym =
    spec.arrow === 'left'
      ? '←'
      : spec.arrow === 'right'
      ? '→'
      : spec.arrow === 'down'
      ? '↓'
      : '↑';

  const drawArrowBlock = (bx: number, by: number, bw: number, bh: number) => {
    ctx.fillStyle = '#151815';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = spec.accent;
    ctx.lineWidth = 5;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = spec.accent;
    ctx.font = 'bold 96px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(arrowSym, bx + bw / 2, by + bh / 2 + 4);
  };

  if (spec.arrow === 'right') {
    drawArrowBlock(w - 164, 34, 130, h - 68);
  } else {
    drawArrowBlock(34, 34, 130, h - 68);
  }

  // Crisp stenciled destination text
  const textX = spec.arrow === 'right' ? (w - 180) / 2 + 18 : 182 + (w - 205) / 2;
  const maxTextW = w - 235;
  ctx.fillStyle = '#f3ead6';
  let fontSize = 52;
  ctx.font = `bold ${fontSize}px sans-serif`;
  while (ctx.measureText(spec.text).width > maxTextW && fontSize > 30) {
    fontSize -= 2;
    ctx.font = `bold ${fontSize}px sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  ctx.fillText(spec.text, textX + 3, h / 2 + 5);
  ctx.fillStyle = '#f5eedc';
  ctx.fillText(spec.text, textX, h / 2 + 2);

  // Corner bolt heads
  const bolts = [
    [28, 28],
    [w - 28, 28],
    [28, h - 28],
    [w - 28, h - 28],
  ];
  ctx.fillStyle = '#8b9188';
  bolts.forEach(([bx, by]) => {
    ctx.beginPath();
    ctx.arc(bx, by, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
}
