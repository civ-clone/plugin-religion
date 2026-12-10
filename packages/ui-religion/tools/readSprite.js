// Reads a PNG this package's scripts wrote (`writeSprite.js`, `drawPacks.js`: 8-bit RGBA, not interlaced) into rows of
//  pixels, each `[r, g, b, a]`. No dependencies: node's own zlib.
const fs = require('fs');
const zlib = require('zlib');

// The PNG filters, undone a byte at a time from the byte before (`a`), above (`b`) and before that (`c`).
const paeth = (a, b, c) => {
  const p = a + b - c,
    pa = Math.abs(p - a),
    pb = Math.abs(p - b),
    pc = Math.abs(p - c);

  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

const unfilter = [
  (value) => value,
  (value, a) => value + a,
  (value, a, b) => value + b,
  (value, a, b) => value + ((a + b) >> 1),
  (value, a, b, c) => value + paeth(a, b, c),
];

module.exports = (file) => {
  const png = fs.readFileSync(file),
    data = [];
  let width = 0,
    height = 0;

  for (let at = 8; at < png.length; ) {
    const length = png.readUInt32BE(at),
      type = png.toString('ascii', at + 4, at + 8),
      body = png.subarray(at + 8, at + 8 + length);

    if (type === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);

      if (body[8] !== 8 || body[9] !== 6 || body[12] !== 0) {
        throw new Error(`${file} isn't 8-bit RGBA, not interlaced`);
      }
    }

    if (type === 'IDAT') {
      data.push(body);
    }

    at += 12 + length;
  }

  const stride = width * 4,
    raw = zlib.inflateSync(Buffer.concat(data)),
    out = Buffer.alloc(stride * height);

  for (let y = 0; y < height; y++) {
    const filter = unfilter[raw[y * (stride + 1)]];

    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? out[y * stride + x - 4] : 0,
        b = y > 0 ? out[(y - 1) * stride + x] : 0,
        c = x >= 4 && y > 0 ? out[(y - 1) * stride + x - 4] : 0;

      out[y * stride + x] =
        filter(raw[y * (stride + 1) + 1 + x], a, b, c) & 0xff;
    }
  }

  return Array.from({ length: height }, (_, y) =>
    Array.from({ length: width }, (_, x) => [
      ...out.subarray(y * stride + x * 4, y * stride + x * 4 + 4),
    ])
  );
};
