import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'references', 'after-hours');
const OUT_DIR = path.join(ROOT, 'public', 'assets', 'night');
const PREVIEW_DIR = path.join(ROOT, '.asset-preview');

await fs.mkdir(OUT_DIR, { recursive: true });
await fs.mkdir(PREVIEW_DIR, { recursive: true });

function findBoundingBox(data, width, height, alphaThresh = 16) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * 4 + 3];
      if (a > alphaThresh) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

/**
 * Clean faint white-matte halos and ultra-low alpha dust (and neutralize baked neutral-grey
 * soft floor shadows so our warm dynamic contact shadows take over cleanly on the dark teak floor).
 */
function cleanAlphaAndMatte(data, width, height, { stripLightFloorShadow = false } = {}) {
  const out = Buffer.from(data);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    const r = out[idx];
    const g = out[idx + 1];
    const b = out[idx + 2];
    let a = out[idx + 3];

    if (a <= 6) {
      out[idx + 3] = 0;
      continue;
    }

    if (stripLightFloorShadow) {
      // Soft baked drop shadows near the bottom of prop cutouts are low-saturation, semi-transparent dark grey
      const y = Math.floor(i / width);
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (a < 178 && sat < 18 && (y > height * 0.58 || lum < 90)) {
        a = a > 120 ? Math.round((a - 120) * 0.35) : 0;
        out[idx + 3] = a;
        if (a <= 4) {
          out[idx + 3] = 0;
          continue;
        }
      }
    }

    if (a < 235) {
      const af = a / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 185 && af < 0.72) {
        const blend = Math.max(0.25, af);
        const factor = 1 - (1 - blend) * 0.6;
        out[idx] = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - factor)) / factor)));
        out[idx + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - factor)) / factor)));
        out[idx + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - factor)) / factor)));
      }
      if (a < 20) {
        out[idx + 3] = Math.round(a * 0.25);
      }
    }
  }
  return out;
}

async function inspectSheet(filePath) {
  const { data, info } = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let zero = 0;
  let semi = 0;
  let full = 0;
  for (let i = 0; i < info.width * info.height; i++) {
    const a = data[i * 4 + 3];
    if (a <= 6) zero++;
    else if (a >= 249) full++;
    else semi++;
  }
  const total = info.width * info.height;
  console.log(path.basename(filePath), {
    w: info.width,
    h: info.height,
    transparentPct: ((zero / total) * 100).toFixed(1),
    semiPct: ((semi / total) * 100).toFixed(1),
    opaquePct: ((full / total) * 100).toFixed(1),
  });
}

async function extractRegion(sheetPath, rect, outName, options = {}) {
  const { pad = 6, maxWidth = 820, quality = 88, stripLightFloorShadow = false } = options;
  const { data, info } = await sharp(sheetPath)
    .extract(rect)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const cleaned = cleanAlphaAndMatte(data, info.width, info.height, { stripLightFloorShadow });
  const bbox = findBoundingBox(cleaned, info.width, info.height, 22);

  const left = Math.max(0, bbox.minX - pad);
  const top = Math.max(0, bbox.minY - pad);
  const right = Math.min(info.width - 1, bbox.maxX + pad);
  const bottom = Math.min(info.height - 1, bbox.maxY + pad);
  const cw = right - left + 1;
  const ch = bottom - top + 1;

  let pipe = sharp(cleaned, { raw: { width: info.width, height: info.height, channels: 4 } }).extract({
    left,
    top,
    width: cw,
    height: ch,
  });

  let finalW = cw;
  let finalH = ch;
  if (cw > maxWidth) {
    finalW = maxWidth;
    finalH = Math.round((ch / cw) * maxWidth);
    pipe = pipe.resize(finalW, finalH, { kernel: 'lanczos3' });
  }

  const outPath = path.join(OUT_DIR, outName);
  await pipe.clone().webp({ quality, alphaQuality: 96, effort: 5 }).toFile(outPath);
  const stat = await fs.stat(outPath);
  console.log(`  -> ${outName}: ${finalW}x${finalH} (${(stat.size / 1024).toFixed(1)} KB)`);
  return { outPath, width: finalW, height: finalH, aspect: Number((finalW / finalH).toFixed(4)) };
}

console.log('=== Inspecting After Hours reference sheets ===');
await inspectSheet(path.join(REF_DIR, '03-personal-interest-props-sheet.png'));
await inspectSheet(path.join(REF_DIR, '04-night-environment-sheet.png'));

console.log('\n=== Processing clean night terrace plate ===');
const platePath = path.join(REF_DIR, '02-clean-night-terrace-plate.png');
await sharp(platePath).webp({ quality: 86, effort: 5 }).toFile(path.join(OUT_DIR, 'terrace-plate.webp'));
await sharp(platePath).resize(960).webp({ quality: 82, effort: 5 }).toFile(path.join(OUT_DIR, 'terrace-plate-mobile.webp'));
console.log(
  `  -> terrace-plate.webp (${((await fs.stat(path.join(OUT_DIR, 'terrace-plate.webp'))).size / 1024).toFixed(1)} KB)`,
);
console.log(
  `  -> terrace-plate-mobile.webp (${((await fs.stat(path.join(OUT_DIR, 'terrace-plate-mobile.webp'))).size / 1024).toFixed(1)} KB)`,
);

console.log('\n=== Extracting 6 personal interest props (1536x1024, 3x2) ===');
const propSheet = path.join(REF_DIR, '03-personal-interest-props-sheet.png');
const propsMeta = {};
const propDefs = [
  { id: 'travel', file: 'prop-suitcase.webp', rect: { left: 0, top: 80, width: 495, height: 420 } },
  { id: 'united', file: 'prop-united.webp', rect: { left: 495, top: 10, width: 515, height: 490 } },
  { id: 'food', file: 'prop-food.webp', rect: { left: 1010, top: 60, width: 526, height: 440 } },
  { id: 'photography', file: 'prop-camera.webp', rect: { left: 0, top: 510, width: 475, height: 500 } },
  { id: 'music', file: 'prop-music.webp', rect: { left: 470, top: 510, width: 585, height: 500 } },
  { id: 'projector', file: 'prop-projector.webp', rect: { left: 1060, top: 510, width: 470, height: 500 } },
];
for (const p of propDefs) {
  propsMeta[p.id] = await extractRegion(propSheet, p.rect, p.file, {
    pad: 6,
    maxWidth: 680,
    stripLightFloorShadow: true,
  });
}

console.log('\n=== Extracting night environment props (1277x1231, 2x2) ===');
const envSheet = path.join(REF_DIR, '04-night-environment-sheet.png');
const envMeta = {};

envMeta.screen = await extractRegion(envSheet, { left: 645, top: 50, width: 625, height: 500 }, 'prop-screen-full.webp', {
  pad: 4,
  maxWidth: 800,
});

// Split projector screen into fixed top roller housing (~9%) and unfurling screen cloth
const sw = envMeta.screen.width;
const sh = envMeta.screen.height;
const rollerH = Math.max(18, Math.round(sh * 0.088));
await sharp(path.join(OUT_DIR, 'prop-screen-full.webp'))
  .extract({ left: 0, top: 0, width: sw, height: rollerH })
  .webp({ quality: 92, alphaQuality: 98 })
  .toFile(path.join(OUT_DIR, 'prop-screen-roller.webp'));
await sharp(path.join(OUT_DIR, 'prop-screen-full.webp'))
  .extract({ left: 0, top: rollerH - 2, width: sw, height: sh - rollerH + 2 })
  .webp({ quality: 90, alphaQuality: 96 })
  .toFile(path.join(OUT_DIR, 'prop-screen-cloth.webp'));
envMeta.screenRoller = { width: sw, height: rollerH, frac: Number((rollerH / sh).toFixed(4)) };
envMeta.screenCloth = { width: sw, height: sh - rollerH + 2 };
console.log(`  -> Split screen: roller=${sw}x${rollerH}, cloth=${sw}x${sh - rollerH + 2}`);

envMeta.palm = await extractRegion(envSheet, { left: 20, top: 530, width: 600, height: 695 }, 'prop-palm.webp', {
  pad: 6,
  maxWidth: 720,
});
envMeta.bougainvillea = await extractRegion(
  envSheet,
  { left: 620, top: 530, width: 655, height: 695 },
  'prop-bougainvillea.webp',
  { pad: 6, maxWidth: 800 },
);

await fs.writeFile(path.join(PREVIEW_DIR, 'night-meta.json'), JSON.stringify({ props: propsMeta, env: envMeta }, null, 2));

// Create verification contact sheets on BOTH dark midnight & light warm ivory backgrounds
const files = [
  'prop-suitcase.webp',
  'prop-united.webp',
  'prop-food.webp',
  'prop-camera.webp',
  'prop-music.webp',
  'prop-projector.webp',
  'prop-screen-full.webp',
  'prop-palm.webp',
  'prop-bougainvillea.webp',
];
const tileW = 280;
const tileH = 260;
const composites = [];
for (let i = 0; i < files.length; i++) {
  const col = i % 5;
  const row = Math.floor(i / 5);
  const buf = await sharp(path.join(OUT_DIR, files[i]))
    .resize(tileW - 20, tileH - 20, { fit: 'inside' })
    .toBuffer();
  composites.push({ input: buf, left: col * tileW + 10, top: row * tileH + 10 });
}

await sharp({
  create: { width: tileW * 5, height: tileH * 2, channels: 4, background: { r: 16, g: 24, b: 39, alpha: 1 } },
})
  .composite(composites)
  .png()
  .toFile(path.join(PREVIEW_DIR, 'night-cutouts-dark.png'));

await sharp({
  create: { width: tileW * 5, height: tileH * 2, channels: 4, background: { r: 242, g: 235, b: 221, alpha: 1 } },
})
  .composite(composites)
  .png()
  .toFile(path.join(PREVIEW_DIR, 'night-cutouts-light.png'));

console.log('\nSaved .asset-preview/night-meta.json and dark/light contact sheets.');
