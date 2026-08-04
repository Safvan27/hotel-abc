const sharp = require("sharp");
const path = require("path");

// Source badge for all favicon / PWA icon sizes — a square, rounded-corner mark with
// transparent padding around it. Swap this file to change the brand icon everywhere.
const sourceIcon = path.join(__dirname, "..", "public", "brand", "logo-icon.png");
const bgColor = "#0d2032"; // matches the source icon's rounded-square fill

const iconsDir = path.join(__dirname, "..", "public", "icons");
const appDir = path.join(__dirname, "..", "src", "app");

async function square(size) {
  return sharp(sourceIcon)
    .resize(size, size, { fit: "cover" })
    .png()
    .toBuffer();
}

// Maskable icons must be full-bleed with no transparency — OS shells crop them into a
// circle/squircle/etc, so the badge is scaled down onto a solid background to stay inside
// the safe zone instead of getting clipped at the edges.
async function maskable(size) {
  const badge = await sharp(sourceIcon)
    .resize(Math.round(size * 0.7), Math.round(size * 0.7), { fit: "contain", background: bgColor })
    .toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: bgColor } })
    .composite([{ input: badge, gravity: "center" }])
    .png()
    .toBuffer();
}

async function run() {
  const sizes = [
    { file: "icon-192.png", size: 192 },
    { file: "icon-512.png", size: 512 },
    { file: "apple-touch-icon.png", size: 180 },
  ];
  for (const s of sizes) {
    await sharp(await square(s.size)).toFile(path.join(iconsDir, s.file));
    console.log("wrote", s.file);
  }
  await sharp(await maskable(512)).toFile(path.join(iconsDir, "maskable-512.png"));
  console.log("wrote maskable-512.png");

  await sharp(await square(32)).toFile(path.join(appDir, "icon.png"));
  console.log("wrote app/icon.png");
  await sharp(await square(180)).toFile(path.join(appDir, "apple-icon.png"));
  console.log("wrote app/apple-icon.png");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
