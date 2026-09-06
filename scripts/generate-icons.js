import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

function crc32(buf) {
  let crc = -1;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
    }
  }
  return (crc ^ -1) >>> 0;
}

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData), 0);
  return Buffer.concat([len, typeAndData, crc]);
}

function generatePng(size, isMaskable = false) {
  const width = size;
  const height = size;

  // Raw RGBA scanlines
  // Each row has 1 filter byte (0) + width * 4 bytes RGBA
  const rowBytes = 1 + width * 4;
  const rawData = Buffer.alloc(rowBytes * height);

  const cx = width / 2;
  const cy = height / 2;
  const r = size * (isMaskable ? 0.48 : 0.44);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowBytes;
    rawData[rowOffset] = 0; // Filter 0 (None)

    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // Background gradient from violet (#7c3aed) to fuchsia (#c026d3)
      const gradT = (x + y) / (width + height);
      let rBg = Math.round(124 + (192 - 124) * gradT);
      let gBg = Math.round(58 + (38 - 58) * gradT);
      let bBg = Math.round(237 + (211 - 237) * gradT);
      let aBg = 255;

      if (!isMaskable) {
        // Rounded squircle container
        const cornerR = size * 0.22;
        const qx = Math.max(0, Math.abs(dx) - (size * 0.46 - cornerR));
        const qy = Math.max(0, Math.abs(dy) - (size * 0.46 - cornerR));
        const cornerDist = Math.sqrt(qx * qx + qy * qy);

        if (cornerDist > cornerR) {
          aBg = 0;
          rBg = 0;
          gBg = 0;
          bBg = 0;
        } else if (cornerDist > cornerR - 1.5) {
          const edgeAlpha = Math.max(0, Math.min(1, (cornerR - cornerDist) / 1.5));
          aBg = Math.round(255 * edgeAlpha);
        }
      }

      if (aBg > 0) {
        // Draw vinyl record grooves and musical note / center
        if (dist < r * 0.85 && dist > r * 0.2) {
          // Vinyl rings
          const ring = Math.sin(dist * 0.6);
          if (ring > 0.6) {
            rBg = Math.min(255, rBg + 25);
            gBg = Math.min(255, gBg + 20);
            bBg = Math.min(255, bBg + 25);
          }
        }

        // Center vinyl core circle
        if (dist < r * 0.25) {
          rBg = 255;
          gBg = 255;
          bBg = 255;
        }

        // Center hole
        if (dist < r * 0.08) {
          rBg = 24;
          gBg = 24;
          bBg = 27;
        }
      }

      rawData[pxOffset] = rBg;
      rawData[pxOffset + 1] = gBg;
      rawData[pxOffset + 2] = bBg;
      rawData[pxOffset + 3] = aBg;
    }
  }

  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bit depth: 8
  ihdr[9] = 6; // Color type: RGBA
  ihdr[10] = 0; // Compression: deflate
  ihdr[11] = 0; // Filter: standard
  ihdr[12] = 0; // Interlace: none

  const ihdrChunk = createChunk('IHDR', ihdr);
  const compressed = zlib.deflateSync(rawData);
  const idatChunk = createChunk('IDAT', compressed);
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([sig, ihdrChunk, idatChunk, iendChunk]);
}

const publicDir = path.resolve(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(path.join(publicDir, 'pwa-192x192.png'), generatePng(192, false));
fs.writeFileSync(path.join(publicDir, 'pwa-512x512.png'), generatePng(512, false));
fs.writeFileSync(path.join(publicDir, 'pwa-maskable-512x512.png'), generatePng(512, true));
fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), generatePng(180, false));

console.log('Successfully generated PWA PNG icons in /public!');
