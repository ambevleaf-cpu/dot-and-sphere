import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const IMAGES_DIR = path.resolve(__dirname, '..', 'images');

function imgPath(name) {
  return path.join(IMAGES_DIR, name);
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function encodeUnderLimit(createPipeline, maxBytes, qualities) {
  for (const quality of qualities) {
    const buf = await createPipeline(quality).toBuffer();
    if (buf.length < maxBytes || quality === qualities[qualities.length - 1]) {
      return buf;
    }
  }
  return createPipeline(qualities[qualities.length - 1]).toBuffer();
}

async function optimizeHeroBg() {
  const pngFile = imgPath('hero-bg.png');
  const webpFile = imgPath('hero-bg.webp');
  const avifFile = imgPath('hero-bg.avif');

  const pngInputBuf = fs.readFileSync(pngFile);
  const pngMeta = await sharp(pngInputBuf).metadata();
  const alreadyDownscaledPng =
    (pngMeta.width || 0) <= 1280 && (pngMeta.height || 0) <= 720 && pngInputBuf.length < 78 * 1024;

  let sourceBuf = pngInputBuf;
  let hasHighResWebp = false;
  if (fs.existsSync(webpFile)) {
    const webpInputBuf = fs.readFileSync(webpFile);
    const webpMeta = await sharp(webpInputBuf).metadata();
    if ((webpMeta.width || 0) >= 1600) {
      hasHighResWebp = true;
      if ((pngMeta.width || 0) <= 1280) {
        sourceBuf = webpInputBuf;
      }
    }
  }

  if (!hasHighResWebp || fs.statSync(webpFile).size >= 80 * 1024) {
    const webpBuf = await encodeUnderLimit(
      (q) =>
        sharp(sourceBuf)
          .resize({ width: 1600, height: 900, fit: 'cover', withoutEnlargement: true })
          .webp({ quality: q, effort: 5 }),
      80 * 1024,
      [78, 70, 62, 54]
    );
    fs.writeFileSync(webpFile, webpBuf);
  }

  if (!fs.existsSync(avifFile) || fs.statSync(avifFile).size >= 60 * 1024) {
    const avifBuf = await encodeUnderLimit(
      (q) =>
        sharp(sourceBuf)
          .resize({ width: 1600, height: 900, fit: 'cover', withoutEnlargement: true })
          .avif({ quality: q, effort: 4 }),
      60 * 1024,
      [52, 46, 40, 34]
    );
    fs.writeFileSync(avifFile, avifBuf);
  }

  if (!alreadyDownscaledPng) {
    const pngConfigs = [
      { quality: 75, colours: 192 },
      { quality: 65, colours: 128 },
      { quality: 55, colours: 96 },
      { quality: 45, colours: 64 },
      { quality: 35, colours: 48 },
    ];
    let pngBuf = null;
    for (const cfg of pngConfigs) {
      pngBuf = await sharp(sourceBuf)
        .resize({ width: 1280, height: 720, fit: 'cover', withoutEnlargement: true })
        .png({
          palette: true,
          colours: cfg.colours,
          quality: cfg.quality,
          compressionLevel: 9,
          effort: 10,
          dither: 0.4,
        })
        .toBuffer();
      if (pngBuf.length < 78 * 1024) break;
    }
    fs.writeFileSync(pngFile, pngBuf);
  }

  console.log(
    `[images] hero-bg: webp=${formatKb(fs.statSync(webpFile).size)}, avif=${formatKb(fs.statSync(avifFile).size)}, png=${formatKb(fs.statSync(pngFile).size)}`
  );
}

async function optimizeLogo() {
  const pngFile = imgPath('logo.png');
  const webpFile = imgPath('logo.webp');
  const avifFile = imgPath('logo.avif');

  const pngInputBuf = fs.readFileSync(pngFile);
  const pngMeta = await sharp(pngInputBuf).metadata();
  const alreadyDownscaledPng =
    (pngMeta.width || 0) <= 768 && (pngMeta.height || 0) <= 512 && pngInputBuf.length < 80 * 1024;

  let sourceBuf = pngInputBuf;
  let hasTargetWebp = false;
  if (fs.existsSync(webpFile)) {
    const webpInputBuf = fs.readFileSync(webpFile);
    const webpMeta = await sharp(webpInputBuf).metadata();
    if ((webpMeta.width || 0) >= 768) {
      hasTargetWebp = true;
      if ((pngMeta.width || 0) <= 768) {
        sourceBuf = webpInputBuf;
      }
    }
  }

  if (!hasTargetWebp || fs.statSync(webpFile).size >= 80 * 1024) {
    const webpBuf = await encodeUnderLimit(
      (q) =>
        sharp(sourceBuf)
          .resize({ width: 768, height: 512, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: q, effort: 5 }),
      80 * 1024,
      [82, 74, 66, 56]
    );
    fs.writeFileSync(webpFile, webpBuf);
  }

  if (!fs.existsSync(avifFile) || fs.statSync(avifFile).size >= 60 * 1024) {
    const avifBuf = await encodeUnderLimit(
      (q) =>
        sharp(sourceBuf)
          .resize({ width: 768, height: 512, fit: 'inside', withoutEnlargement: true })
          .avif({ quality: q, effort: 4 }),
      60 * 1024,
      [55, 48, 40, 32]
    );
    fs.writeFileSync(avifFile, avifBuf);
  }

  if (!alreadyDownscaledPng) {
    const pngBuf = await encodeUnderLimit(
      (q) =>
        sharp(sourceBuf)
          .resize({ width: 768, height: 512, fit: 'inside', withoutEnlargement: true })
          .png({ palette: true, quality: q, compressionLevel: 9, effort: 8 }),
      80 * 1024,
      [75, 65, 55, 45]
    );
    fs.writeFileSync(pngFile, pngBuf);
  }

  console.log(
    `[images] logo: webp=${formatKb(fs.statSync(webpFile).size)}, avif=${formatKb(fs.statSync(avifFile).size)}, png=${formatKb(fs.statSync(pngFile).size)}`
  );
}

async function optimizeLogoIcon() {
  const pngFile = imgPath('logo-icon.png');
  const webpFile = imgPath('logo-icon.webp');

  const pngInputBuf = fs.readFileSync(pngFile);
  const pngMeta = await sharp(pngInputBuf).metadata();
  const alreadyDownscaledPng =
    (pngMeta.width || 0) <= 128 && (pngMeta.height || 0) <= 128 && pngInputBuf.length < 15 * 1024;

  if (!fs.existsSync(webpFile) || fs.statSync(webpFile).size >= 12 * 1024) {
    const webpBuf = await encodeUnderLimit(
      (q) =>
        sharp(pngInputBuf)
          .resize({ width: 128, height: 128, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: q, effort: 5 }),
      12 * 1024,
      [85, 75, 65]
    );
    fs.writeFileSync(webpFile, webpBuf);
  }

  if (!alreadyDownscaledPng) {
    const pngBuf = await encodeUnderLimit(
      (q) =>
        sharp(pngInputBuf)
          .resize({ width: 128, height: 128, fit: 'inside', withoutEnlargement: true })
          .png({ palette: true, quality: q, compressionLevel: 9, effort: 8 }),
      15 * 1024,
      [80, 70, 60]
    );
    fs.writeFileSync(pngFile, pngBuf);
  }

  console.log(
    `[images] logo-icon: webp=${formatKb(fs.statSync(webpFile).size)}, png=${formatKb(fs.statSync(pngFile).size)}`
  );
}

async function optimizeServicePanels() {
  const names = ['ai', 'analytics', 'cloud', 'global', 'mobile', 'security'];
  for (const name of names) {
    const jpgFile = imgPath(`${name}.jpg`);
    const webpFile = imgPath(`${name}.webp`);
    const avifFile = imgPath(`${name}.avif`);
    const jpgBuf = fs.readFileSync(jpgFile);

    const webpBuf = await sharp(jpgBuf)
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 80, effort: 5 })
      .toBuffer();
    fs.writeFileSync(webpFile, webpBuf);

    const avifBuf = await sharp(jpgBuf)
      .resize({ width: 800, withoutEnlargement: true })
      .avif({ quality: 55, effort: 4 })
      .toBuffer();
    fs.writeFileSync(avifFile, avifBuf);

    console.log(
      `[images] ${name}: jpg=${formatKb(jpgBuf.length)} (preserved), webp=${formatKb(webpBuf.length)}, avif=${formatKb(avifBuf.length)}`
    );
  }
}

async function generateOgCover() {
  const bgBuf = fs.readFileSync(
    fs.existsSync(imgPath('hero-bg.webp')) ? imgPath('hero-bg.webp') : imgPath('hero-bg.png')
  );
  const iconInputBuf = fs.readFileSync(imgPath('logo-icon.png'));
  const ogWebpFile = imgPath('og-cover.webp');
  const ogPngFile = imgPath('og-cover.png');

  const iconBuf = await sharp(iconInputBuf)
    .resize({ width: 88, height: 88, fit: 'cover' })
    .png()
    .toBuffer();

  const overlaySvg = Buffer.from(`<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f7f7f7" stop-opacity="0.90"/>
      <stop offset="55%" stop-color="#f7f7f7" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#dedede" stop-opacity="0.58"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#scrim)"/>
  <rect x="64" y="64" width="1072" height="502" rx="28" fill="#ffffff" fill-opacity="0.78" stroke="#262626" stroke-opacity="0.16" stroke-width="2"/>
  <rect x="112" y="122" width="104" height="104" rx="24" fill="#000000"/>
  <rect x="112" y="264" width="290" height="34" rx="17" fill="#262626" fill-opacity="0.08" stroke="#262626" stroke-opacity="0.18"/>
  <text x="132" y="286" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="14" font-weight="700" letter-spacing="1.6" fill="#262626">INDIA HQ • GLOBAL SAAS</text>
  <text x="112" y="366" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="60" font-weight="800" letter-spacing="-1.5" fill="#171717">dot and sphere</text>
  <text x="112" y="422" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif" font-size="28" font-weight="600" fill="#404040">SaaS, Cloud &amp; Custom Software Engineering Studio</text>
  <text x="112" y="492" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="18" font-weight="600" fill="#525252">Multi-Tenant Platforms • Applied AI • Zero-Trust Security • Web &amp; APIs</text>
</svg>`);

  const baseComposite = sharp(bgBuf)
    .resize({ width: 1200, height: 630, fit: 'cover' })
    .composite([
      { input: overlaySvg, top: 0, left: 0 },
      { input: iconBuf, top: 130, left: 120 },
    ]);

  const ogWebpBuf = await encodeUnderLimit(
    (q) => baseComposite.clone().webp({ quality: q, effort: 5 }),
    80 * 1024,
    [82, 72, 62, 52]
  );
  fs.writeFileSync(ogWebpFile, ogWebpBuf);

  const ogPngBuf = await encodeUnderLimit(
    (q) =>
      baseComposite
        .clone()
        .png({ palette: true, quality: q, compressionLevel: 9, effort: 8 }),
    180 * 1024,
    [80, 70, 60, 50]
  );
  fs.writeFileSync(ogPngFile, ogPngBuf);

  console.log(
    `[images] og-cover: webp=${formatKb(ogWebpBuf.length)}, png=${formatKb(ogPngBuf.length)} (1200x630)`
  );
}

async function main() {
  await optimizeHeroBg();
  await optimizeLogo();
  await optimizeLogoIcon();
  await optimizeServicePanels();
  await generateOgCover();
}

main().catch((err) => {
  console.error('[images] Optimization failed:', err);
  process.exit(1);
});
