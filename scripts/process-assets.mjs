import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const REF_DIR = path.join(ROOT, 'references');
const OUT_DIR = path.join(ROOT, 'public', 'assets');
const PREVIEW_DIR = path.join(ROOT, '.asset-preview');

await fs.mkdir(OUT_DIR, { recursive: true });
await fs.mkdir(PREVIEW_DIR, { recursive: true });

function findBoundingBox(data, width, height, channels, alphaThresh = 14) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const a = data[(y * width + x) * channels + 3];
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
 * Clean up subtle white matte halo on low-alpha pixels produced by some RGBA generators,
 * without destroying genuine light-colored fabric (like cream socks).
 */
function defringeWhiteMatte(data, width, height) {
  const out = Buffer.from(data);
  for (let i = 0; i < width * height; i++) {
    const idx = i * 4;
    const r = out[idx];
    const g = out[idx + 1];
    const b = out[idx + 2];
    const a = out[idx + 3];
    if (a <= 4) {
      out[idx + 3] = 0;
      continue;
    }
    if (a < 235) {
      const af = a / 255;
      // Un-premultiply gently against white only if pixel is near-white and semi-transparent
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 180 && af < 0.75) {
        const blend = Math.max(0.25, af);
        const nr = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - blend) * 0.55) / (1 - (1 - blend) * 0.55))));
        const ng = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - blend) * 0.55) / (1 - (1 - blend) * 0.55))));
        const nb = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - blend) * 0.55) / (1 - (1 - blend) * 0.55))));
        out[idx] = nr;
        out[idx + 1] = ng;
        out[idx + 2] = nb;
      }
      // Slightly tighten very faint stray alpha dust
      if (a < 22) {
        out[idx + 3] = Math.round(a * 0.35);
      }
    }
  }
  return out;
}

/**
 * Inspect top 8% of a garment sprite to find the two wooden clothespins' X centers
 * and the Y line where the pins grip the garment (where the rope passes behind).
 */
function detectClothespins(data, width, height) {
  // Scan rows from top down for two separate opaque clusters
  const rowStart = Math.floor(height * 0.015);
  const rowEnd = Math.floor(height * 0.06);
  const colCounts = new Int32Array(width);
  for (let y = rowStart; y < rowEnd; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 120) {
        colCounts[x]++;
      }
    }
  }
  // Find contiguous runs
  const runs = [];
  let inRun = false;
  let start = 0;
  for (let x = 0; x < width; x++) {
    const active = colCounts[x] > (rowEnd - rowStart) * 0.3;
    if (active && !inRun) {
      inRun = true;
      start = x;
    } else if (!active && inRun) {
      inRun = false;
      runs.push([start, x - 1, x - start]);
    }
  }
  if (inRun) runs.push([start, width - 1, width - start]);

  // Sort by width descending or take leftmost & rightmost meaningful runs
  const valid = runs.filter((r) => r[2] >= 4);
  let leftX = 0.22;
  let rightX = 0.78;
  if (valid.length >= 2) {
    const first = valid[0];
    const last = valid[valid.length - 1];
    leftX = ((first[0] + first[1]) / 2) / width;
    rightX = ((last[0] + last[1]) / 2) / width;
  }

  // Find peg-grip Y: where the opaque horizontal span widens sharply (garment waistband/shoulder starts)
  let pegGripY = 0.085;
  for (let y = 0; y < Math.floor(height * 0.28); y++) {
    let count = 0;
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 120) count++;
    }
    if (count > width * 0.28) {
      pegGripY = Math.max(0.03, (y - height * 0.012) / height);
      break;
    }
  }

  return {
    leftX: Number(leftX.toFixed(4)),
    rightX: Number(rightX.toFixed(4)),
    gripY: Number(pegGripY.toFixed(4)),
  };
}

async function inspectSheet(filePath) {
  const { data, info } = await sharp(filePath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const corners = [
    [0, 0],
    [info.width - 1, 0],
    [0, info.height - 1],
    [info.width - 1, info.height - 1],
  ].map(([x, y]) => {
    const i = (y * info.width + x) * 4;
    return [data[i], data[i + 1], data[i + 2], data[i + 3]];
  });
  let zeroAlpha = 0;
  let midAlpha = 0;
  let fullAlpha = 0;
  for (let i = 0; i < info.width * info.height; i++) {
    const a = data[i * 4 + 3];
    if (a <= 5) zeroAlpha++;
    else if (a >= 250) fullAlpha++;
    else midAlpha++;
  }
  const total = info.width * info.height;
  console.log(path.basename(filePath), {
    w: info.width,
    h: info.height,
    corners,
    transparentPct: ((zeroAlpha / total) * 100).toFixed(1),
    semiPct: ((midAlpha / total) * 100).toFixed(1),
    opaquePct: ((fullAlpha / total) * 100).toFixed(1),
  });
  return { data, info };
}

async function extractRegion(sheetPath, rect, outName, options = {}) {
  const { pad = 6, maxWidth = 900, quality = 88, postProcess = null } = options;
  const { data, info } = await sharp(sheetPath)
    .extract(rect)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const processed = postProcess ? postProcess(data, info.width, info.height) : data;
  const cleaned = defringeWhiteMatte(processed, info.width, info.height);
  const bbox = findBoundingBox(cleaned, info.width, info.height, 4, 14);

  const left = Math.max(0, bbox.minX - pad);
  const top = Math.max(0, bbox.minY - pad);
  const right = Math.min(info.width - 1, bbox.maxX + pad);
  const bottom = Math.min(info.height - 1, bbox.maxY + pad);
  const cw = right - left + 1;
  const ch = bottom - top + 1;

  let pipe = sharp(cleaned, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left, top, width: cw, height: ch });

  let finalW = cw;
  let finalH = ch;
  if (cw > maxWidth) {
    finalW = maxWidth;
    finalH = Math.round((ch / cw) * maxWidth);
    pipe = pipe.resize(finalW, finalH, { kernel: 'lanczos3' });
  }

  const outPath = path.join(OUT_DIR, outName);
  await pipe.clone().webp({ quality, alphaQuality: 96, effort: 5 }).toFile(outPath);

  const finalRaw = await pipe.clone().raw().toBuffer({ resolveWithObject: true });
  const stat = await fs.stat(outPath);
  console.log(`  -> ${outName}: ${finalW}x${finalH} (${(stat.size / 1024).toFixed(1)} KB)`);

  return { outPath, width: finalW, height: finalH, raw: finalRaw.data, bbox };
}

console.log('=== Inspecting reference sheets ===');
await inspectSheet(path.join(REF_DIR, '03-garment-reference-sheet.png'));
await inspectSheet(path.join(REF_DIR, '04-environment-props-sheet.png'));

console.log('\n=== Processing terrace background plate ===');
const platePath = path.join(REF_DIR, '02-clean-terrace-plate.png');
await sharp(platePath)
  .webp({ quality: 86, effort: 5 })
  .toFile(path.join(OUT_DIR, 'terrace-plate.webp'));
await sharp(platePath)
  .resize(960)
  .webp({ quality: 82, effort: 5 })
  .toFile(path.join(OUT_DIR, 'terrace-plate-mobile.webp'));
const plateStat = await fs.stat(path.join(OUT_DIR, 'terrace-plate.webp'));
const plateMobStat = await fs.stat(path.join(OUT_DIR, 'terrace-plate-mobile.webp'));
console.log(`  -> terrace-plate.webp (${(plateStat.size / 1024).toFixed(1)} KB)`);
console.log(`  -> terrace-plate-mobile.webp (${(plateMobStat.size / 1024).toFixed(1)} KB)`);

console.log('\n=== Extracting 6 garments (3x2 grid on 1536x1024) ===');
const garmentSheet = path.join(REF_DIR, '03-garment-reference-sheet.png');
const garments = [
  { id: 'trunks', name: 'garment-trunks.webp', rect: { left: 0, top: 0, width: 512, height: 500 } },
  { id: 'briefs', name: 'garment-briefs.webp', rect: { left: 512, top: 0, width: 512, height: 500 } },
  { id: 'vest', name: 'garment-vest.webp', rect: { left: 1024, top: 0, width: 512, height: 500 } },
  { id: 'boxers', name: 'garment-boxers.webp', rect: { left: 0, top: 500, width: 512, height: 524 } },
  { id: 'tee', name: 'garment-tee.webp', rect: { left: 512, top: 500, width: 512, height: 524 } },
  { id: 'socks', name: 'garment-socks.webp', rect: { left: 1024, top: 500, width: 512, height: 524 } },
];

const garmentMeta = {};
for (const g of garments) {
  const res = await extractRegion(garmentSheet, g.rect, g.name, { pad: 8, maxWidth: 640 });
  const pins = detectClothespins(res.raw, res.width, res.height);
  garmentMeta[g.id] = { width: res.width, height: res.height, aspect: Number((res.width / res.height).toFixed(4)), pins };
  console.log(`     pins:`, pins);
}

console.log('\n=== Extracting environment props (2x2 grid on 1536x1024) ===');
const propSheet = path.join(REF_DIR, '04-environment-props-sheet.png');

const palmRes = await extractRegion(propSheet, { left: 0, top: 0, width: 700, height: 550 }, 'prop-palm.webp', {
  pad: 6,
  maxWidth: 760,
});

const bougRes = await extractRegion(propSheet, { left: 720, top: 0, width: 816, height: 490 }, 'prop-bougainvillea.webp', {
  pad: 6,
  maxWidth: 860,
});

const basketRes = await extractRegion(propSheet, { left: 80, top: 560, width: 620, height: 464 }, 'prop-basket.webp', {
  pad: 6,
  maxWidth: 680,
});

// Rack: extract full quadrant first, inspect where static ropes live, erase them cleanly!
const rackRes = await extractRegion(propSheet, { left: 720, top: 495, width: 816, height: 529 }, 'prop-rack-clean.webp', {
  pad: 4,
  maxWidth: 1000,
  postProcess: (data, w, h) => {
    const out = Buffer.from(data);
    // Find left post inner edge & right post inner edge per row below the top wooden bar.
    // Top bar ends around y ~ 65 inside this crop (roughly top 12% of rack).
    // Let's detect rows where the rack's full top bar is solid across center.
    let barBottomY = 0;
    const midX = Math.floor(w / 2);
    let sawBar = false;
    for (let y = 0; y < Math.floor(h * 0.25); y++) {
      let opaqueMid = 0;
      for (let x = midX - 40; x < midX + 40; x++) {
        if (out[(y * w + x) * 4 + 3] > 150) opaqueMid++;
      }
      if (opaqueMid > 60) {
        sawBar = true;
        barBottomY = y;
      } else if (sawBar && opaqueMid < 10) {
        break;
      }
    }
    console.log(`     rack top bar bottom detected at y=${barBottomY} (of ${h})`);

    // Erase the thin static ropes strictly between the two metal legs, below the top bar!
    // In this crop, left leg starts around x ~ 0.08*w and right leg is around x ~ 0.91*w.
    // Detect exact inner metal leg edges using RGB darkness (metal legs are dark charcoal, ropes are light tan).
    const ropeEndY = Math.floor(barBottomY + (h - barBottomY) * 0.35);
    for (let y = barBottomY + 2; y < ropeEndY; y++) {
      // Find rightmost dark pixel of left leg in left quarter
      let leftLegInner = Math.floor(w * 0.14);
      for (let x = Math.floor(w * 0.22); x > Math.floor(w * 0.04); x--) {
        const idx = (y * w + x) * 4;
        const lum = 0.3 * out[idx] + 0.59 * out[idx + 1] + 0.11 * out[idx + 2];
        if (out[idx + 3] > 180 && lum < 110) {
          leftLegInner = x;
          break;
        }
      }
      // Find leftmost dark pixel of right leg in right quarter
      let rightLegInner = Math.floor(w * 0.86);
      for (let x = Math.floor(w * 0.78); x < Math.floor(w * 0.96); x++) {
        const idx = (y * w + x) * 4;
        const lum = 0.3 * out[idx] + 0.59 * out[idx + 1] + 0.11 * out[idx + 2];
        if (out[idx + 3] > 180 && lum < 110) {
          rightLegInner = x;
          break;
        }
      }
      // Erase everything strictly inside (leftLegInner + 1 .. rightLegInner - 1)
      for (let x = leftLegInner + 1; x < rightLegInner; x++) {
        out[(y * w + x) * 4 + 3] = 0;
      }
    }
    return out;
  },
});

// Also split clean rack into left-leg, top-bar, and right-leg so we can widen it without stretching leg thickness!
const rw = rackRes.width;
const rh = rackRes.height;
const legSliceW = Math.floor(rw * 0.14);
const topBarH = Math.floor(rh * 0.085);

await sharp(path.join(OUT_DIR, 'prop-rack-clean.webp'))
  .extract({ left: 0, top: 0, width: legSliceW, height: rh })
  .webp({ quality: 92, alphaQuality: 98 })
  .toFile(path.join(OUT_DIR, 'prop-rack-left.webp'));

await sharp(path.join(OUT_DIR, 'prop-rack-clean.webp'))
  .extract({ left: rw - legSliceW, top: 0, width: legSliceW, height: rh })
  .webp({ quality: 92, alphaQuality: 98 })
  .toFile(path.join(OUT_DIR, 'prop-rack-right.webp'));

// Middle stretchable top bar section
await sharp(path.join(OUT_DIR, 'prop-rack-clean.webp'))
  .extract({ left: legSliceW - 2, top: 0, width: rw - legSliceW * 2 + 4, height: topBarH })
  .webp({ quality: 92, alphaQuality: 98 })
  .toFile(path.join(OUT_DIR, 'prop-rack-bar.webp'));

console.log(`  -> Split rack: left=${legSliceW}x${rh}, bar=${rw - legSliceW * 2 + 4}x${topBarH}, right=${legSliceW}x${rh}`);

// Write metadata JSON for inspection
const meta = {
  garments: garmentMeta,
  props: {
    palm: { width: palmRes.width, height: palmRes.height, aspect: Number((palmRes.width / palmRes.height).toFixed(4)) },
    bougainvillea: { width: bougRes.width, height: bougRes.height, aspect: Number((bougRes.width / bougRes.height).toFixed(4)) },
    basket: { width: basketRes.width, height: basketRes.height, aspect: Number((basketRes.width / basketRes.height).toFixed(4)) },
    rack: { width: rackRes.width, height: rackRes.height, aspect: Number((rackRes.width / rackRes.height).toFixed(4)), legSliceFrac: Number((legSliceW / rw).toFixed(4)), topBarFrac: Number((topBarH / rh).toFixed(4)) },
  },
};
await fs.writeFile(path.join(PREVIEW_DIR, 'meta.json'), JSON.stringify(meta, null, 2));

// Build a warm mid-tone verification sheet so we can visually inspect every cutout's alpha edges
const composites = [];
const tileW = 300;
const tileH = 300;
const files = [
  'garment-trunks.webp',
  'garment-briefs.webp',
  'garment-vest.webp',
  'garment-boxers.webp',
  'garment-tee.webp',
  'garment-socks.webp',
  'prop-palm.webp',
  'prop-bougainvillea.webp',
  'prop-basket.webp',
  'prop-rack-clean.webp',
];
for (let i = 0; i < files.length; i++) {
  const col = i % 5;
  const row = Math.floor(i / 5);
  const buf = await sharp(path.join(OUT_DIR, files[i]))
    .resize(tileW - 24, tileH - 24, { fit: 'inside' })
    .toBuffer();
  composites.push({ input: buf, left: col * tileW + 12, top: row * tileH + 12 });
}
await sharp({
  create: { width: tileW * 5, height: tileH * 2, channels: 4, background: { r: 72, g: 82, b: 92, alpha: 1 } },
})
  .composite(composites)
  .png()
  .toFile(path.join(PREVIEW_DIR, 'cutouts-check-dark.png'));

console.log('\nSaved metadata to .asset-preview/meta.json and preview to .asset-preview/cutouts-check-dark.png');
