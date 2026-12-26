// MUJI-inspired precision ruler + vermilion hairline icon for jp-wareki-lens.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function blend(bg, fg, alpha) {
  const r = Math.round(((bg >> 16) & 255) * (1 - alpha) + ((fg >> 16) & 255) * alpha);
  const g = Math.round(((bg >> 8) & 255) * (1 - alpha) + ((fg >> 8) & 255) * alpha);
  const b = Math.round((bg & 255) * (1 - alpha) + (fg & 255) * alpha);
  return (r << 16) | (g << 8) | b;
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const bg = 0xf4f1ea;
  const card = 0xfbfaf6;
  const border = 0xd6d0c4;
  const ink = 0x262420;
  const accent = 0x9e3b2b;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      let col = bg;

      // Inner ruler plate (rounded feel via margin)
      if (nx >= 0.10 && nx <= 0.90 && ny >= 0.24 && ny <= 0.76) {
        col = card;
        if (nx < 0.115 || nx > 0.885 || ny < 0.255 || ny > 0.745) {
          col = border;
        }
      }

      // Baseline rule across center
      if (nx >= 0.14 && nx <= 0.86 && Math.abs(ny - 0.54) < 0.012) {
        col = ink;
      }

      // 7 evenly spaced ruler ticks
      for (let i = -3; i <= 3; i++) {
        const tx = 0.5 + i * 0.10;
        const major = i === 0 || Math.abs(i) === 2;
        const tickTop = major ? 0.34 : 0.42;
        if (Math.abs(nx - tx) < (major ? 0.011 : 0.008) && ny >= tickTop && ny <= 0.54) {
          col = i === 0 ? accent : ink;
        }
      }

      // Vermilion center needle + top diamond index
      if (Math.abs(nx - 0.5) < 0.014 && ny >= 0.22 && ny <= 0.78) {
        col = accent;
      }
      const dyTop = Math.abs(ny - 0.22);
      const dxTop = Math.abs(nx - 0.5);
      if (dxTop + dyTop < 0.065) {
        col = blend(bg, accent, 1);
      }

      // Subtle bottom anchor bar
      if (nx >= 0.26 && nx <= 0.74 && Math.abs(ny - 0.66) < 0.014) {
        col = border;
      }

      data.writeUIntBE(col, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
