/**
 * «Семейная мастерская Росс» — 3D-сцена первого экрана.
 * Шоколадный ёлочный шар ручной работы с золотой фурнитурой, парящими
 * конфетами, звёздами, ягодами и золотыми искрами.
 *
 * Сборка: npm run build:hero  (esbuild -> js/hero-scene.js, IIFE, без внешних зависимостей)
 * Контракт: canvas#hero-canvas внутри .hero__stage; скрипт сам находит canvas,
 * следит за размерами родителя и добавляет классы is-ready / is-fallback.
 */
import * as THREE from 'three';

const TAU = Math.PI * 2;
const MAX_DPR = 1.75;

/* ============================================================================
 *  Утилиты
 * ========================================================================== */

/** Детерминированный ГПСЧ (mulberry32) — чтобы сцена всегда выглядела одинаково. */
function seededRandom(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/* ============================================================================
 *  Процедурные текстуры шоколада (canvas 2D, без внешних изображений)
 * ========================================================================== */

/** Рисует мягкие «мраморные» ленты на низком разрешении (потом растягиваются — даёт мягкость). */
function drawSwirlLayer(lw, lh, count, thin, light, seed) {
  const layer = createCanvas(lw, lh);
  const ctx = layer.getContext('2d');
  const rand = seededRandom(seed);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < count; i++) {
    const yc = (0.08 + (0.84 * (i + 0.5)) / count + (rand() - 0.5) * 0.1) * lh;
    const harmonics = [];
    const n = 3;
    for (let h = 0; h < n; h++) {
      const k = 1 + Math.floor(rand() * 5);
      const amp = ((0.015 + rand() * 0.06) * lh) / (1 + h * 0.55);
      harmonics.push([k, amp, rand() * TAU]);
    }
    ctx.beginPath();
    for (let x = 0; x <= lw; x += 2) {
      let y = yc;
      for (let h = 0; h < n; h++) {
        y += harmonics[h][1] * Math.sin((harmonics[h][0] * TAU * x) / lw + harmonics[h][2]);
      }
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const width = thin ? 0.5 + rand() * 1.3 : 2.4 + rand() * 6.5;
    const alpha = light
      ? thin
        ? 0.1 + rand() * 0.12
        : 0.05 + rand() * 0.06
      : thin
        ? 0.14 + rand() * 0.14
        : 0.08 + rand() * 0.08;
    ctx.strokeStyle = light ? `rgba(238,186,126,${alpha})` : `rgba(34,13,6,${alpha})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  return layer;
}

/** Шестилучевая снежинка (тонкая золотая роспись). */
function drawSnowflake(ctx, cx, cy, radius, paint) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = paint;
  ctx.fillStyle = paint;
  ctx.lineWidth = 1.45;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.stroke();
    const twigs = [
      [0.54, 0.34],
      [0.82, 0.24],
    ];
    for (let t = 0; t < twigs.length; t++) {
      const y = -radius * twigs[t][0];
      const len = radius * twigs[t][1];
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(len * 0.82, y - len * 0.57);
      ctx.moveTo(0, y);
      ctx.lineTo(-len * 0.82, y - len * 0.57);
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.4, radius * 0.17), 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** Четырёхлучевая звёздочка-искра. */
function drawSparkle(ctx, cx, cy, radius, paint, lineWidth) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  const inner = radius * 0.24;
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? radius : inner;
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = paint;
  ctx.strokeStyle = paint;
  ctx.lineWidth = lineWidth || 0.8;
  ctx.lineJoin = 'round';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/**
 * Основные карты шара: цвет (equirectangular 1024×512) и bump-карта рельефа.
 * Текстура периодична по горизонтали (бесшовный стык на обороте шара).
 */
function createChocolateMaps(maxAnisotropy) {
  const W = 1024;
  const H = 512;
  const EQ = H / 2; // экватор
  const colorCanvas = createCanvas(W, H);
  const bumpCanvas = createCanvas(W, H);
  const c = colorCanvas.getContext('2d');
  const b = bumpCanvas.getContext('2d');
  const rand = seededRandom(20261225);

  /* --- базовый благородный градиент --- */
  const base = c.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0.0, '#6e3a1f');
  base.addColorStop(0.1, '#623118');
  base.addColorStop(0.34, '#552814');
  base.addColorStop(0.5, '#4e2412');
  base.addColorStop(0.66, '#46200f');
  base.addColorStop(0.9, '#37170b');
  base.addColorStop(1.0, '#2b1107');
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);

  /* --- «мрамор» какао-масла: мягкие светлые и тёмные завихрения --- */
  const softLight = drawSwirlLayer(256, 128, 5, false, true, 101);
  const softDark = drawSwirlLayer(256, 128, 4, false, false, 202);
  const fineLight = drawSwirlLayer(512, 256, 6, true, true, 303);
  const fineDark = drawSwirlLayer(512, 256, 4, true, false, 404);

  const paintLayer = (ctx, layer, alpha, mode) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = mode || 'source-over';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(layer, 0, 0, W, H);
    ctx.restore();
  };

  paintLayer(c, softLight, 0.8);
  paintLayer(c, softDark, 0.9);
  paintLayer(c, fineLight, 0.55);
  paintLayer(c, fineDark, 0.6);

  paintLayer(b, softLight, 0.3, 'lighter');
  paintLayer(b, softDark, 0.32);
  paintLayer(b, fineLight, 0.24, 'lighter');
  paintLayer(b, fineDark, 0.22);

  /* --- микротекстура (лёгкая «крупинка» шоколада) --- */
  for (let i = 0; i < 1700; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 0.35 + rand() * 0.95;
    const light = rand() > 0.45;
    const a = 0.03 + rand() * 0.06;
    c.fillStyle = light ? `rgba(255,214,168,${a})` : `rgba(18,7,3,${a})`;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
    b.fillStyle = light ? `rgba(255,255,255,${a * 1.6})` : `rgba(0,0,0,${a * 1.6})`;
    b.beginPath();
    b.arc(x, y, r, 0, TAU);
    b.fill();
  }

  /* --- золотая и сливочная «крапинка» (кандурин/какао-масло) --- */
  const speckColors = ['#f4cf94', '#ffe3b8', '#e2ad63', '#fff0d0', '#d69b4f'];
  const speckBands = [];
  for (let i = 0; i < 260; i++) {
    let x;
    let y;
    let tries = 0;
    do {
      if (i < 150) {
        // кластеры
        const ci = Math.floor(rand() * 22);
        if (speckBands[ci] === undefined) {
          speckBands[ci] = [rand() * W, 40 + rand() * (H - 80), 12 + rand() * 26];
        }
        const cl = speckBands[ci];
        const ang = rand() * TAU;
        const dist = Math.sqrt(rand()) * cl[2];
        x = cl[0] + Math.cos(ang) * dist;
        y = cl[1] + Math.sin(ang) * dist;
      } else {
        x = rand() * W;
        y = rand() * H;
      }
      tries++;
    } while (Math.abs(y - EQ) < 30 && tries < 8);

    x = ((x % W) + W) % W;
    if (y < 26 || y > H - 26 || Math.abs(y - EQ) < 30) continue;

    const r = rand() < 0.86 ? 0.6 + rand() * 1.3 : 1.7 + rand() * 1.3;
    const col = speckColors[Math.floor(rand() * speckColors.length)];
    const a = 0.32 + rand() * 0.5;

    c.fillStyle = col;
    c.globalAlpha = a;
    for (let k = -1; k <= 1; k++) {
      c.beginPath();
      c.arc(x + k * W, y, r, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;

    b.fillStyle = '#e6e6e6';
    b.globalAlpha = Math.min(1, a + 0.25);
    for (let k = -1; k <= 1; k++) {
      b.beginPath();
      b.arc(x + k * W, y, r + 0.35, 0, TAU);
      b.fill();
    }
    b.globalAlpha = 1;

    // мягкое свечение вокруг особо крупных крупинок
    if (r > 1.7 && rand() > 0.35) {
      for (let k = -1; k <= 1; k++) {
        const gx = x + k * W;
        const gr = c.createRadialGradient(gx, y, 0, gx, y, r * 4.5);
        gr.addColorStop(0, 'rgba(255,214,150,0.28)');
        gr.addColorStop(1, 'rgba(255,214,150,0)');
        c.fillStyle = gr;
        c.beginPath();
        c.arc(gx, y, r * 4.5, 0, TAU);
        c.fill();
      }
    }
  }

  /* --- орнаментальный поясок по экватору: снежинки и звёзды --- */
  const bandHalf = 22;
  const yTop = EQ - bandHalf;
  const yBot = EQ + bandHalf;

  const drawFrieze = (ctx, isBump) => {
    if (!isBump) {
      // чуть более тёмная шоколадная глазурь под росписью — золото читается контрастнее
      const shade = ctx.createLinearGradient(0, yTop, 0, yBot);
      shade.addColorStop(0, 'rgba(30,11,5,0)');
      shade.addColorStop(0.2, 'rgba(28,10,4,0.42)');
      shade.addColorStop(0.8, 'rgba(28,10,4,0.42)');
      shade.addColorStop(1, 'rgba(30,11,5,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, yTop, W, yBot - yTop);
    }

    const grad = ctx.createLinearGradient(0, yTop, 0, yBot);
    if (isBump) {
      grad.addColorStop(0, '#cfcfcf');
      grad.addColorStop(0.5, '#f4f4f4');
      grad.addColorStop(1, '#cfcfcf');
    } else {
      grad.addColorStop(0.0, '#bd8438');
      grad.addColorStop(0.3, '#f4d092');
      grad.addColorStop(0.55, '#ffeac4');
      grad.addColorStop(0.8, '#e0ac5e');
      grad.addColorStop(1.0, '#b57c34');
    }

    ctx.save();
    if (!isBump) {
      ctx.shadowColor = 'rgba(255,196,112,0.5)';
      ctx.shadowBlur = 2.2;
    }
    ctx.strokeStyle = grad;
    ctx.fillStyle = grad;
    ctx.lineCap = 'round';

    // линии-обрамления
    const hline = (y, lw, alpha) => {
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    };
    hline(yTop + 2.6, 2.2, 0.95);
    hline(yBot - 2.6, 2.2, 0.95);
    hline(yTop + 6.4, 0.9, 0.6);
    hline(yBot - 6.4, 0.9, 0.6);

    // ряд бусин
    ctx.globalAlpha = 0.82;
    for (let x = 4; x < W; x += 8) {
      for (let s = 0; s < 2; s++) {
        const y = s === 0 ? yTop + 10.2 : yBot - 10.2;
        ctx.beginPath();
        ctx.arc(x, y, 0.95, 0, TAU);
        ctx.fill();
      }
    }

    // мотивы: снежинка — искра — снежинка — искра…
    const tiles = 16;
    const tw = W / tiles;
    ctx.globalAlpha = 1;
    for (let i = 0; i < tiles; i++) {
      const cx = (i + 0.5) * tw;
      if (i % 2 === 0) {
        drawSnowflake(ctx, cx, EQ, 11.2, grad);
      } else {
        drawSparkle(ctx, cx, EQ, 10.8, grad, 0.9);
        // маленькие точки над и под искрой
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.85;
        for (let s = -1; s <= 1; s += 2) {
          ctx.beginPath();
          ctx.arc(cx, EQ + s * 15, 1.15, 0, TAU);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      // ромбик на стыке плиток
      ctx.save();
      ctx.translate(i * tw, EQ);
      ctx.rotate(Math.PI / 4);
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = grad;
      ctx.fillRect(-1.65, -1.65, 3.3, 3.3);
      ctx.restore();
    }
    ctx.restore();

    // деликатная ручная роспись: редкие звёздочки и точки вне пояска
    const r2 = seededRandom(555);
    ctx.save();
    if (!isBump) {
      ctx.shadowColor = 'rgba(255,200,120,0.45)';
      ctx.shadowBlur = 2.5;
    }
    for (let i = 0; i < 34; i++) {
      const x = r2() * W;
      const y = 34 + r2() * (H - 68);
      if (Math.abs(y - EQ) < 36) continue;
      const a = 0.3 + r2() * 0.38;
      const kind = r2();
      ctx.globalAlpha = a;
      ctx.fillStyle = grad;
      ctx.strokeStyle = grad;
      for (let k = -1; k <= 1; k++) {
        const px = x + k * W;
        if (kind < 0.55) {
          drawSparkle(ctx, px, y, 3 + r2() * 3.4, grad, 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(px, y, 0.8 + r2() * 1.1, 0, TAU);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  };

  drawFrieze(c, false);
  drawFrieze(b, true);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  return { map, bumpMap };
}

/** Текстура трюфеля: шоколадная основа, какао-посыпка и тонкая глазурь-нить. */
function createTruffleMaps(palette, seed, maxAnisotropy) {
  const W = 256;
  const H = 128;
  const colorCanvas = createCanvas(W, H);
  const bumpCanvas = createCanvas(W, H);
  const c = colorCanvas.getContext('2d');
  const b = bumpCanvas.getContext('2d');
  const rand = seededRandom(seed);

  const base = c.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, palette.top);
  base.addColorStop(0.5, palette.mid);
  base.addColorStop(1, palette.bottom);
  c.fillStyle = base;
  c.fillRect(0, 0, W, H);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);

  // мягкие пятна какао-пудры / блеска
  for (let i = 0; i < 16; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 10 + rand() * 26;
    const a = 0.18 + rand() * 0.22;
    for (let k = -1; k <= 1; k++) {
      const g = c.createRadialGradient(x + k * W, y, 0, x + k * W, y, r);
      g.addColorStop(0, palette.patch);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.save();
      c.globalAlpha = a;
      c.fillStyle = g;
      c.beginPath();
      c.arc(x + k * W, y, r, 0, TAU);
      c.fill();
      c.restore();
    }
  }

  // посыпка
  for (let i = 0; i < 430; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 0.35 + rand() * 0.95;
    const col = palette.dust[Math.floor(rand() * palette.dust.length)];
    const a = 0.28 + rand() * 0.55;
    c.fillStyle = col;
    c.globalAlpha = a;
    b.fillStyle = '#d6d6d6';
    b.globalAlpha = Math.min(1, a + 0.1);
    for (let k = -1; k <= 1; k++) {
      c.beginPath();
      c.arc(x + k * W, y, r, 0, TAU);
      c.fill();
      b.beginPath();
      b.arc(x + k * W, y, r + 0.3, 0, TAU);
      b.fill();
    }
  }
  c.globalAlpha = 1;
  b.globalAlpha = 1;

  // тонкие нити глазури (ручная работа)
  const r2 = seededRandom(seed + 17);
  const strands = 3;
  for (let s = 0; s < strands; s++) {
    const yc = (0.22 + s * 0.28 + (r2() - 0.5) * 0.06) * H;
    const k1 = 2 + Math.floor(r2() * 3);
    const ph = r2() * TAU;
    const amp = 2 + r2() * 3;
    for (let pass = 0; pass < 2; pass++) {
      const ctx = pass === 0 ? c : b;
      ctx.save();
      ctx.beginPath();
      for (let x = 0; x <= W; x += 3) {
        const y = yc + Math.sin((k1 * TAU * x) / W + ph) * amp + Math.sin((3 * TAU * x) / W + ph * 2) * amp * 0.3;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = pass === 0 ? 1.1 + r2() * 0.5 : 2.2;
      ctx.strokeStyle = pass === 0 ? palette.drizzle : 'rgba(240,240,240,0.8)';
      ctx.globalAlpha = pass === 0 ? 0.62 : 0.9;
      ctx.stroke();
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = maxAnisotropy;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;
  return { map, bumpMap };
}

/** Круглый спрайт искры для Points. */
function createSparkTexture() {
  const size = 64;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255,255,255,1)');
  g.addColorStop(0.18, 'rgba(255,246,226,0.92)');
  g.addColorStop(0.42, 'rgba(255,214,150,0.36)');
  g.addColorStop(0.75, 'rgba(255,190,110,0.07)');
  g.addColorStop(1.0, 'rgba(255,180,100,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  // лёгкие лучики-крестик
  ctx.globalCompositeOperation = 'lighter';
  const ray = ctx.createLinearGradient(0, size / 2, size, size / 2);
  ray.addColorStop(0, 'rgba(255,230,190,0)');
  ray.addColorStop(0.5, 'rgba(255,240,215,0.5)');
  ray.addColorStop(1, 'rgba(255,230,190,0)');
  ctx.fillStyle = ray;
  ctx.fillRect(4, size / 2 - 0.8, size - 8, 1.6);
  ctx.fillRect(size / 2 - 0.8, 4, 1.6, size - 8);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Мягкое тёплое свечение-ореол за шаром. */
function createHaloTexture() {
  const size = 256;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0.0, 'rgba(255,186,108,0.5)');
  g.addColorStop(0.3, 'rgba(206,112,52,0.22)');
  g.addColorStop(0.62, 'rgba(140,54,26,0.08)');
  g.addColorStop(1.0, 'rgba(90,30,14,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ============================================================================
 *  Студийное HDR-окружение (для отражений золота и глянца шоколада)
 * ========================================================================== */

/**
 * Собираем маленькую «фотостудию» из светящихся панелей и запекаем её в PMREM.
 * Тёплый ключевой софтбокс, золотая вертикальная полоса, контровой свет,
 * клюквенный акцент — именно отражения дают металлу «дорогой» вид.
 */
function createStudioEnvironment(renderer) {
  const env = new THREE.Scene();
  const disposables = [];

  // тёмное тёплое окружение (какао-студия)
  const roomGeo = new THREE.SphereGeometry(40, 24, 16);
  const roomMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.05, 0.028, 0.02),
    side: THREE.BackSide,
    toneMapped: false,
  });
  env.add(new THREE.Mesh(roomGeo, roomMat));
  disposables.push(roomGeo, roomMat);

  const panel = (w, h, rgb, intensity, x, y, z) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const color = new THREE.Color(rgb[0], rgb[1], rgb[2]).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    env.add(mesh);
    disposables.push(geo, mat);
  };

  // ключевой мягкий софтбокс (верх-слева-спереди)
  panel(5.2, 4.2, [1.0, 0.86, 0.7], 5.4, -4.8, 4.6, 6.4);
  // горячее компактное пятно внутри ключа — «влажный» блик на шоколаде
  panel(0.95, 1.35, [1.0, 0.93, 0.84], 11.5, -3.7, 4.5, 5.8);
  // вертикальная золотая полоса справа
  panel(1.5, 9.5, [1.0, 0.7, 0.36], 9, 7.4, 1.2, 2.8);
  // контровой свет сверху-сзади
  panel(7.5, 3.4, [1.0, 0.87, 0.72], 6, 0.8, 7.4, -5.2);
  // большой мягкий заполняющий свет спереди
  panel(13, 10, [1.0, 0.84, 0.7], 0.5, 1.6, 0.4, 10);
  // тёплое «окно» за камерой: мягко подсвечивает грани металла, смотрящие в кадр
  panel(4.2, 3.8, [1.0, 0.8, 0.55], 1.3, 0.4, 1.6, 12);
  // клюквенный акцент слева-снизу
  panel(4.2, 4.8, [1.0, 0.12, 0.1], 2.1, -8.4, -2.2, 1.4);
  // тёплый отражённый свет снизу-справа
  panel(6.5, 2.6, [1.0, 0.6, 0.34], 0.8, 2.6, -6.6, 3.6);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.035, 0.1, 100);
  pmrem.dispose();
  for (let i = 0; i < disposables.length; i++) disposables[i].dispose();
  return target.texture;
}

/* ============================================================================
 *  Проверка WebGL
 * ========================================================================== */

function webglAvailable() {
  try {
    const probe = createCanvas(1, 1);
    const gl = probe.getContext('webgl2');
    if (!gl) return false;
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return true;
  } catch (err) {
    return false;
  }
}

/* ============================================================================
 *  Сцена
 * ========================================================================== */

function fallback(canvas) {
  if (!canvas) return;
  try {
    canvas.classList.remove('is-ready');
    canvas.classList.add('is-fallback');
  } catch (err) {
    /* noop */
  }
}

function init(canvas) {
  if (canvas === undefined || canvas === null) {
    canvas = document.getElementById('hero-canvas');
  }
  if (!canvas) return null;
  if (canvas.__rossHero) return canvas.__rossHero;

  if (!webglAvailable()) {
    fallback(canvas);
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    fallback(canvas);
    return null;
  }

  try {
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    /* ------------------------------ сцена и камера ------------------------- */
    const scene = new THREE.Scene();
    scene.background = null;

    const envTexture = createStudioEnvironment(renderer);
    scene.environment = envTexture;
    scene.environmentIntensity = 0.82;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);

    // корневая группа: композиционное смещение + параллакс
    const root = new THREE.Group();
    root.position.set(0.16, 0.1, 0);
    scene.add(root);

    /* ------------------------------ ореол за шаром ------------------------- */
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: createHaloTexture(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.8,
      })
    );
    halo.position.set(0.02, 0.22, -3.4);
    halo.scale.set(6.8, 6.8, 1);
    scene.add(halo);
    let haloBaseScale = 6.8;

    /* ------------------------------ материалы ------------------------------ */
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe4b064,
      metalness: 1.0,
      roughness: 0.2,
      clearcoat: 0.25,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.12,
    });
    const goldThreadMat = new THREE.MeshPhysicalMaterial({
      color: 0xdba65c,
      metalness: 1.0,
      roughness: 0.32,
      envMapIntensity: 1.0,
    });

    /* ------------------------------ шар ------------------------------------ */
    const ornament = new THREE.Group();
    root.add(ornament);

    const chocoMaps = createChocolateMaps(maxAniso);
    const chocolateMat = new THREE.MeshPhysicalMaterial({
      map: chocoMaps.map,
      bumpMap: chocoMaps.bumpMap,
      bumpScale: 0.035,
      roughness: 0.3,
      metalness: 0.06,
      clearcoat: 0.88,
      clearcoatRoughness: 0.19,
      sheen: 0.16,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color(0xffc58a),
      envMapIntensity: 0.92,
    });
    const spinner = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.5, 96, 96), chocolateMat);
    spinner.add(ball);
    ornament.add(spinner);

    /* ------------------------------ золотой поясок ------------------------- */
    const beltY = 0.186; // совпадает с линиями-обрамлением росписи на текстуре
    const beltRadius = Math.sqrt(1.5 * 1.5 - beltY * beltY) + 0.0055;
    const beltGeo = new THREE.TorusGeometry(beltRadius, 0.0165, 14, 160);
    for (let s = -1; s <= 1; s += 2) {
      const ring = new THREE.Mesh(beltGeo, goldMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = s * beltY;
      ornament.add(ring);
    }

    /* ------------------------------ золотой колпачок ----------------------- */
    const capGroup = new THREE.Group();
    ornament.add(capGroup);

    const capControl = [
      [0.44, 1.435],
      [0.482, 1.452],
      [0.478, 1.478],
      [0.42, 1.5],
      [0.33, 1.535],
      [0.255, 1.585],
      [0.225, 1.635],
      [0.238, 1.675],
      [0.268, 1.705],
      [0.252, 1.75],
      [0.19, 1.785],
      [0.14, 1.82],
      [0.145, 1.855],
      [0.175, 1.878],
      [0.15, 1.905],
      [0.095, 1.93],
      [0.075, 1.955],
      [0.085, 1.985],
      [0.07, 2.01],
      [0.04, 2.03],
      [0.0, 2.035],
    ].map((p) => new THREE.Vector2(p[0], p[1]));
    const capCurve = new THREE.SplineCurve(capControl);
    const capGeo = new THREE.LatheGeometry(capCurve.getPoints(80), 96);
    const cap = new THREE.Mesh(capGeo, goldMat);
    capGroup.add(cap);

    // бусины по нижнему ободку колпачка
    const beadGeo = new THREE.SphereGeometry(0.032, 16, 12);
    const beadCount = 20;
    for (let i = 0; i < beadCount; i++) {
      const a = (i / beadCount) * TAU;
      const bead = new THREE.Mesh(beadGeo, goldMat);
      bead.position.set(Math.cos(a) * 0.493, 1.452, Math.sin(a) * 0.493);
      capGroup.add(bead);
    }

    // шарик-навершие, петля и нить
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), goldMat);
    finial.position.y = 2.065;
    capGroup.add(finial);

    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.026, 16, 56), goldMat);
    loop.position.y = 2.205;
    loop.rotation.y = 0.55;
    loop.rotation.x = 0.08;
    capGroup.add(loop);

    const threadGeo = new THREE.CylinderGeometry(0.016, 0.018, 3.6, 12);
    const thread = new THREE.Mesh(threadGeo, goldThreadMat);
    thread.position.y = 2.3 + 1.8;
    capGroup.add(thread);

    // маленькое колечко-обжимка на нити над петлёй
    const crimp = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), goldMat);
    crimp.scale.set(1, 0.8, 1);
    crimp.position.y = 2.335;
    capGroup.add(crimp);

    /* ------------------------------ парящие объекты ------------------------ */
    const floatersGroup = new THREE.Group();
    root.add(floatersGroup);
    const floaters = [];

    const registerFloater = (obj, def, index, opts) => {
      const r = seededRandom(9000 + index * 137);
      const o = opts || {};
      const spin = o.spin !== undefined ? o.spin : 0.22;
      const userData = {
        baseX: def.x,
        bx: def.x,
        by: def.y,
        bz: def.z,
        ax: o.ax !== undefined ? o.ax : 0.04 + r() * 0.05,
        ay: o.ay !== undefined ? o.ay : 0.07 + r() * 0.07,
        az: o.az !== undefined ? o.az : 0.04 + r() * 0.05,
        sx: o.sx !== undefined ? o.sx : 0.22 + r() * 0.18,
        sy: 0.34 + r() * 0.24,
        sz: o.sz !== undefined ? o.sz : 0.2 + r() * 0.15,
        ph: r() * TAU,
        rx: o.rx !== undefined ? o.rx : (r() - 0.5) * 0.5,
        ry: o.ry !== undefined ? o.ry : r() * TAU,
        rz: o.rz !== undefined ? o.rz : (r() - 0.5) * 0.7,
        vx: (r() - 0.5) * spin,
        vy: (r() - 0.5) * spin * 1.5,
        vz: (r() - 0.5) * spin,
        // для звёзд и колечек: плавное покачивание вместо полного оборота,
        // чтобы они никогда не поворачивались к камере «ребром»
        osc: o.osc || null,
      };
      obj.userData = userData;
      obj.rotation.set(userData.rx, userData.ry, userData.rz);
      floaters.push(obj);
      floatersGroup.add(obj);
    };

    // --- трюфели ---
    const truffleGeo = new THREE.SphereGeometry(1, 36, 28);
    const truffleDefs = [
      {
        key: 'dark',
        // верх-слева от колпачка: не попадает под плашку «ручная работа» в вёрстке
        x: -1.08,
        y: 1.74,
        z: 0.35,
        radius: 0.25,
        palette: {
          top: '#41200f',
          mid: '#32160b',
          bottom: '#220d06',
          patch: 'rgba(120,76,46,0.9)',
          dust: ['#9a6c46', '#bf8f60', '#e0b88c', '#7a4e2e'],
          drizzle: 'rgba(150,102,66,0.8)',
        },
        seed: 11,
      },
      {
        key: 'cream',
        x: 1.98,
        y: -1.05,
        z: 0.85,
        radius: 0.19,
        palette: {
          top: '#f0dfc7',
          mid: '#e5cfb0',
          bottom: '#d0b08a',
          patch: 'rgba(255,255,255,0.95)',
          dust: ['#c79658', '#e3bb84', '#a9773f', '#f6dcb4'],
          drizzle: 'rgba(86,44,24,0.8)',
        },
        seed: 23,
      },
      {
        key: 'milk',
        x: -1.62,
        y: -1.42,
        z: -0.35,
        radius: 0.21,
        palette: {
          top: '#63351b',
          mid: '#4f2813',
          bottom: '#3a1a0c',
          patch: 'rgba(196,148,102,0.85)',
          dust: ['#c79a6b', '#e6bf93', '#f2d6b3', '#9a6a42'],
          drizzle: 'rgba(240,216,182,0.8)',
        },
        seed: 37,
      },
    ];
    truffleDefs.forEach((def, i) => {
      const maps = createTruffleMaps(def.palette, def.seed, maxAniso);
      const mat = new THREE.MeshPhysicalMaterial({
        map: maps.map,
        bumpMap: maps.bumpMap,
        bumpScale: 0.024,
        roughness: 0.48,
        metalness: 0.02,
        clearcoat: 0.28,
        clearcoatRoughness: 0.4,
        sheen: 0.4,
        sheenRoughness: 0.8,
        sheenColor: new THREE.Color(def.key === 'cream' ? 0xffffff : 0xffd3a6),
        envMapIntensity: 0.95,
      });
      const mesh = new THREE.Mesh(truffleGeo, mat);
      // лёгкая «рукотворная» неровность формы
      mesh.scale.set(def.radius * 1.04, def.radius * 0.93, def.radius);
      registerFloater(mesh, def, i, {
        spin: 0.26,
        rx: 0.25 * (i - 1),
        ry: 0.6 + i * 1.1,
        rz: 0.35 * (i - 1),
      });
    });

    // --- золотые звёзды ---
    const makeStarGeometry = (points, outer, inner, depth) => {
      const shape = new THREE.Shape();
      const n = points * 2;
      for (let i = 0; i < n; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const a = (i / n) * TAU + Math.PI / 2;
        const x = Math.cos(a) * rad;
        const y = Math.sin(a) * rad;
        if (i === 0) shape.moveTo(x, y);
        else shape.lineTo(x, y);
      }
      shape.closePath();
      // «пухлая» звезда: тонкая середина + широкие скруглённые фаски,
      // чтобы грани ловили свет с разных сторон и не читались плоской пластиной
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: depth * 0.16,
        bevelEnabled: true,
        bevelThickness: depth * 0.8,
        bevelSize: outer * 0.085,
        bevelSegments: 4,
        curveSegments: 1,
      });
      geo.center();
      return geo;
    };

    const starDefs = [
      { points: 5, outer: 0.27, inner: 0.115, depth: 0.075, x: 1.8, y: 1.6, z: 0.15 },
      { points: 5, outer: 0.2, inner: 0.085, depth: 0.06, x: -2.0, y: -0.3, z: 1.05 },
      { points: 6, outer: 0.215, inner: 0.094, depth: 0.06, x: 2.04, y: 0.52, z: -0.35 },
    ];
    starDefs.forEach((def, i) => {
      const mesh = new THREE.Mesh(makeStarGeometry(def.points, def.outer, def.inner, def.depth), goldMat);
      registerFloater(mesh, def, 10 + i, {
        spin: 0.5,
        ax: 0.03,
        ay: 0.08 + i * 0.02,
        az: 0.05,
        rx: 0.1 * (i - 1),
        ry: 0.14 + i * 0.14,
        rz: 0.16 - i * 0.14,
        osc: { x: 0.18, y: 0.4, z: 0.26 },
      });
      // звёзды в основном «смотрят» в камеру и медленно покачиваются
      mesh.userData.vy = 0.3 + i * 0.08;
      mesh.userData.sx = 0.3 + i * 0.05;
      mesh.userData.sz = 0.26 + i * 0.04;
    });

    // --- клюква ---
    const berryMat = new THREE.MeshPhysicalMaterial({
      color: 0x8c0e20,
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      sheen: 0.28,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(0xff4a4a),
      envMapIntensity: 1.0,
    });
    const berryGeo = new THREE.SphereGeometry(1, 36, 28);
    const calyxGeo = new THREE.ConeGeometry(0.075, 0.075, 5, 1);
    const calyxMat = new THREE.MeshStandardMaterial({ color: 0x3a1a0e, roughness: 0.75, metalness: 0.0 });
    const berryDefs = [
      { x: -1.52, y: 0.3, z: 1.15, radius: 0.15 },
      { x: -1.79, y: 0.01, z: 0.95, radius: 0.128 },
    ];
    berryDefs.forEach((def, i) => {
      const g = new THREE.Group();
      const body = new THREE.Mesh(berryGeo, berryMat);
      body.scale.set(def.radius, def.radius * 0.94, def.radius);
      g.add(body);
      const calyx = new THREE.Mesh(calyxGeo, calyxMat);
      calyx.position.y = def.radius * 0.9;
      calyx.scale.setScalar(def.radius * 1.2);
      g.add(calyx);
      registerFloater(g, def, 20 + i, {
        spin: 0.22,
        ax: 0.03,
        ay: 0.06,
        az: 0.03,
        rx: 0.25 * i - 0.1,
        ry: 0.9 + i * 0.8,
        rz: 0.35 - i * 0.8,
      });
      g.userData.vx = 0.1;
      g.userData.vy = 0.18;
      g.userData.vz = 0.08;
    });

    // --- маленькие золотые колечки ---
    const miniRingGeo = new THREE.TorusGeometry(1, 0.26, 14, 44);
    const ringDefs = [
      { x: 1.5, y: -0.42, z: 1.2, radius: 0.085 },
      { x: -1.02, y: -1.72, z: 0.45, radius: 0.07 },
    ];
    ringDefs.forEach((def, i) => {
      const mesh = new THREE.Mesh(miniRingGeo, goldMat);
      mesh.scale.setScalar(def.radius);
      registerFloater(mesh, def, 30 + i, {
        spin: 0.6,
        ax: 0.04,
        ay: 0.07 + i * 0.02,
        az: 0.05,
        rx: 0.85 - i * 0.25,
        ry: 0.4 + i * 0.6,
        rz: 0.3 + i * 0.35,
        osc: { x: 0.38, y: 0.55, z: 0.3 },
      });
      mesh.userData.vy = 0.42 + i * 0.08;
      mesh.userData.sx = 0.34 + i * 0.05;
      mesh.userData.sz = 0.3 + i * 0.04;
    });

    /* ------------------------------ частицы-искры -------------------------- */
    const P_COUNT = 92;
    const particleGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(P_COUNT * 3);
    const pSize = new Float32Array(P_COUNT);
    const pPhase = new Float32Array(P_COUNT);
    const pSpeed = new Float32Array(P_COUNT);
    const pColor = new Float32Array(P_COUNT * 3);
    const pr = seededRandom(424242);
    const pPalette = [
      [1.0, 0.82, 0.52],
      [1.0, 0.92, 0.78],
      [0.98, 0.68, 0.34],
      [1.0, 0.76, 0.64],
    ];
    for (let i = 0; i < P_COUNT; i++) {
      let x = 0;
      let y = 0;
      let z = 0;
      let tries = 0;
      do {
        x = (pr() * 2 - 1) * 2.65;
        y = (pr() * 2 - 1) * 2.5;
        z = (pr() * 2 - 1) * 1.7;
        tries++;
      } while (x * x + y * y + z * z < 2.25 * 2.25 && tries < 24);
      pPos[i * 3] = x;
      pPos[i * 3 + 1] = y;
      pPos[i * 3 + 2] = z;
      pSize[i] = 4.5 + pr() * 9.5;
      pPhase[i] = pr() * TAU;
      pSpeed[i] = 0.55 + pr() * 0.8;
      const col = pPalette[Math.floor(pr() * pPalette.length)];
      const dim = 0.82 + pr() * 0.18;
      pColor[i * 3] = col[0] * dim;
      pColor[i * 3 + 1] = col[1] * dim;
      pColor[i * 3 + 2] = col[2] * dim;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    particleGeo.setAttribute('aSize', new THREE.BufferAttribute(pSize, 1));
    particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(pPhase, 1));
    particleGeo.setAttribute('aSpeed', new THREE.BufferAttribute(pSpeed, 1));
    particleGeo.setAttribute('aColor', new THREE.BufferAttribute(pColor, 3));

    const particleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0.95 },
        uMap: { value: createSparkTexture() },
      },
      vertexShader: [
        'attribute float aSize;',
        'attribute float aPhase;',
        'attribute float aSpeed;',
        'attribute vec3 aColor;',
        'uniform float uTime;',
        'uniform float uPixelRatio;',
        'varying vec3 vColor;',
        'varying float vAlpha;',
        'void main() {',
        '  vec3 p = position;',
        '  float t = uTime * aSpeed;',
        '  p.x += sin(t * 0.31 + aPhase * 1.7) * 0.17 + sin(t * 0.13 + aPhase) * 0.1;',
        '  p.y += sin(t * 0.42 + aPhase) * 0.21 + cos(t * 0.19 + aPhase * 2.1) * 0.06;',
        '  p.z += cos(t * 0.27 + aPhase * 1.3) * 0.15;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_Position = projectionMatrix * mv;',
        '  float dist = max(1.0, -mv.z);',
        '  gl_PointSize = aSize * uPixelRatio * (8.8 / dist);',
        '  vColor = aColor;',
        '  float tw = 0.6 + 0.4 * sin(uTime * (0.55 + aSpeed * 0.45) + aPhase * 3.7);',
        '  vAlpha = clamp(tw, 0.0, 1.0);',
        '}',
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uMap;',
        'uniform float uOpacity;',
        'varying vec3 vColor;',
        'varying float vAlpha;',
        'void main() {',
        '  vec4 tex = texture2D(uMap, gl_PointCoord);',
        '  float a = tex.a * vAlpha * uOpacity;',
        '  if (a < 0.004) discard;',
        '  gl_FragColor = vec4(vColor, a);',
        '}',
      ].join('\n'),
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particles.frustumCulled = false;
    root.add(particles);

    /* ------------------------------ свет ----------------------------------- */
    const keyLight = new THREE.DirectionalLight(0xfff0dc, 1.8);
    keyLight.position.set(3.2, 4.2, 5.6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffd7b0, 0.4);
    fillLight.position.set(-4.5, -0.4, 4.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffb45e, 2.2);
    rimLight.position.set(-3.6, 3.6, -4.2);
    scene.add(rimLight);

    const cranberryLight = new THREE.PointLight(0xd21f33, 16, 0, 2);
    cranberryLight.position.set(4.2, -1.6, 2.4);
    scene.add(cranberryLight);

    const hemiLight = new THREE.HemisphereLight(0xffe2c4, 0x2a0f08, 0.28);
    scene.add(hemiLight);

    /* ------------------------------ состояние ------------------------------ */
    const BASE_Z = 8.6;
    const STATIC_TIME = 0;
    const BASE_TILT = -0.12;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    let reduce = reduceQuery.matches;
    let inView = true;
    let pageVisible = !document.hidden;
    let running = false;
    let started = false;
    let rafId = 0;
    let lastNow = 0;
    let elapsed = 0;
    let lastW = 0;
    let lastH = 0;
    let lastDpr = 0;

    /* ------------------------------ анимация ------------------------------- */
    function update(t, dt) {
      // плавный параллакс от указателя
      const ease = dt > 0 ? 1 - Math.exp(-dt * 3.2) : 1;
      pointer.x += (pointer.tx - pointer.x) * ease;
      pointer.y += (pointer.ty - pointer.y) * ease;
      root.rotation.y = pointer.x * 0.15;
      root.rotation.x = pointer.y * 0.085;

      // шар: медленное вращение вокруг своей оси
      spinner.rotation.y = 0.35 + t * 0.16;

      // подвес: лёгкое покачивание вокруг точки подвеса
      ornament.rotation.z = BASE_TILT + Math.sin(t * 0.55) * 0.017;
      ornament.rotation.x = Math.sin(t * 0.41 + 1.1) * 0.012;

      // парящие объекты
      for (let i = 0; i < floaters.length; i++) {
        const f = floaters[i];
        const u = f.userData;
        f.position.x = u.bx + Math.sin(t * u.sx + u.ph) * u.ax;
        f.position.y = u.by + Math.sin(t * u.sy + u.ph) * u.ay;
        f.position.z = u.bz + Math.cos(t * u.sz + u.ph * 1.3) * u.az;
        if (u.osc) {
          f.rotation.x = u.rx + Math.sin(t * u.sx * 0.9 + u.ph) * u.osc.x;
          f.rotation.y = u.ry + Math.sin(t * u.vy + u.ph * 1.4) * u.osc.y;
          f.rotation.z = u.rz + Math.sin(t * u.sz + u.ph * 0.7) * u.osc.z;
        } else {
          f.rotation.x = u.rx + t * u.vx;
          f.rotation.y = u.ry + t * u.vy;
          f.rotation.z = u.rz + t * u.vz;
        }
      }

      // искры и ореол
      particleMat.uniforms.uTime.value = t;
      halo.material.opacity = 0.8 + Math.sin(t * 0.4) * 0.06;
      const hs = haloBaseScale * (1 + Math.sin(t * 0.33) * 0.025);
      halo.scale.set(hs, hs, 1);
    }

    function renderFrame() {
      renderer.render(scene, camera);
    }

    function renderStatic() {
      pointer.x = 0;
      pointer.y = 0;
      pointer.tx = 0;
      pointer.ty = 0;
      update(STATIC_TIME, 0);
      renderFrame();
    }

    function frame(now) {
      rafId = 0;
      if (!running) return;
      const dt = clamp((now - lastNow) / 1000, 0, 0.05);
      lastNow = now;
      elapsed += dt;
      update(elapsed, dt);
      renderFrame();
      rafId = window.requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduce || !inView || !pageVisible || !started) return;
      running = true;
      lastNow = performance.now();
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    /** Приводит цикл в соответствие с reduced-motion / видимостью / вьюпортом. */
    function sync() {
      if (!started) return;
      if (reduce) {
        stop();
        renderStatic();
      } else if (inView && pageVisible) {
        start();
      } else {
        stop();
      }
    }

    /* ------------------------------ размеры -------------------------------- */
    function resize() {
      const host = canvas.parentElement || canvas;
      const w = Math.max(1, Math.round(host.clientWidth || canvas.clientWidth || 1));
      const h = Math.max(1, Math.round(host.clientHeight || canvas.clientHeight || 1));
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      if (w === lastW && h === lastH && dpr === lastDpr) return;
      lastW = w;
      lastH = h;
      lastDpr = dpr;

      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);

      const aspect = w / h;
      // вписываем и по высоте, и по ширине: на узких/высоких экранах отодвигаем камеру
      const z = Math.max(BASE_Z, (BASE_Z * 1.05) / Math.max(aspect, 0.35));
      camera.aspect = aspect;
      camera.position.set(0, 0.14, z);
      camera.lookAt(0, 0.06, 0);
      camera.updateProjectionMatrix();

      particleMat.uniforms.uPixelRatio.value = dpr;

      haloBaseScale = 6.8 * (z / BASE_Z);
      const hs = haloBaseScale;
      halo.scale.set(hs, hs, 1);

      // на широких сценах чуть раздвигаем парящие объекты
      const spread = Math.min(1.42, Math.max(1, 1 + (aspect - 1) * 0.55));
      for (let i = 0; i < floaters.length; i++) {
        const u = floaters[i].userData;
        u.bx = u.baseX * spread;
      }

      if (!started) return;
      if (reduce) renderStatic();
      else if (!running) renderFrame();
    }

    /* ------------------------------ события -------------------------------- */
    function onReduceChange() {
      reduce = reduceQuery.matches;
      if (reduce) {
        elapsed = STATIC_TIME;
      } else {
        lastNow = performance.now();
      }
      sync();
    }

    function onPointerMove(event) {
      if (!finePointerQuery.matches) return;
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointer.tx = clamp(nx, -1, 1);
      pointer.ty = clamp(ny, -1, 1);
    }

    function onPointerLeave() {
      pointer.tx = 0;
      pointer.ty = 0;
    }

    function onVisibility() {
      pageVisible = !document.hidden;
      sync();
    }

    function onContextLost(event) {
      event.preventDefault();
      stop();
      started = false;
      fallback(canvas);
    }

    if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', onReduceChange);
    else if (reduceQuery.addListener) reduceQuery.addListener(onReduceChange);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('resize', resize, { passive: true });
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    let resizeObserver = null;
    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(function () {
        resize();
      });
      resizeObserver.observe(canvas.parentElement || canvas);
    }

    let intersectionObserver = null;
    if (typeof window.IntersectionObserver === 'function') {
      intersectionObserver = new window.IntersectionObserver(
        function (entries) {
          for (let i = 0; i < entries.length; i++) {
            inView = entries[i].isIntersecting;
          }
          sync();
        },
        { threshold: 0.01 }
      );
      intersectionObserver.observe(canvas);
    }

    /* ------------------------------ первый кадр ----------------------------- */
    resize();
    if (reduce) {
      renderStatic();
    } else {
      update(0, 0);
      renderFrame();
    }

    started = true;
    canvas.classList.remove('is-fallback');
    canvas.classList.add('is-ready');

    // при reduced-motion статичный кадр уже отрисован — цикл не запускаем
    if (reduce) stop();
    else sync();

    const api = {
      canvas,
      scene,
      camera,
      renderer,
      stop,
      start: sync,
      resize,
      dispose() {
        stop();
        if (resizeObserver) resizeObserver.disconnect();
        if (intersectionObserver) intersectionObserver.disconnect();
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibility);
        document.documentElement.removeEventListener('mouseleave', onPointerLeave);
        window.removeEventListener('blur', onPointerLeave);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        if (reduceQuery.removeEventListener) reduceQuery.removeEventListener('change', onReduceChange);
        renderer.dispose();
      },
    };
    canvas.__rossHero = api;
    return api;
  } catch (err) {
    fallback(canvas);
    return null;
  }
}

/* ============================================================================
 *  Автозапуск
 * ========================================================================== */

function boot() {
  try {
    init();
  } catch (err) {
    fallback(document.getElementById('hero-canvas'));
  }
}

function scheduleBoot() {
  // откладываем тяжёлую инициализацию, чтобы первый кадр страницы отрисовался раньше
  window.setTimeout(boot, 0);
}

try {
  window.RossHeroScene = { init: init, version: '1.0.0' };
} catch (err) {
  /* noop */
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', scheduleBoot, { once: true });
} else {
  scheduleBoot();
}
