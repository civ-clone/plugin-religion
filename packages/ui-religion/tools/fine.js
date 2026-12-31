// `shading.js`'s painter, for a pack whose tiles are larger than Civilization II's: what's drawn in that game's pixels is
//  drawn here with each cut into `CUT` each way, so its edges are smooth, and then brought down to the size wanted.
const { Art, R, rgb, hash } = require('./shading'),
  write = require('./writeSprite');

const CUT = 8;

// How large a unit is on a tile of 128 by 64, whose own stand about 50 high, and what's above the tile in its sprite.
const UNIT = 1.4,
  TILE = 2,
  ABOVE = 40;

// What Civilization III's units have in their owner's colour, which is painted over these reds, from the lightest shade of
//  it to the darkest: its tileset's `colouring` says so.
const OWNER = Array.from({ length: 16 }, (_, i) => [255, 0, i * 4]);

// The ramps the units' things of their owner's are drawn with: the prophet's mantle, and the others' books.
const OWNED = ['blue', 'red'];

class FineArt extends Art {
  constructor(w, h) {
    super(w * CUT, h * CUT);
    this.unit = h > w / 2;
  }

  // One of the finer pixels.
  dot(x, y, c) {
    return super.px(x, y, c);
  }

  // One of the smaller tile's.
  px(x, y, c) {
    for (let j = 0; j < CUT; j++)
      for (let i = 0; i < CUT; i++)
        this.dot(Math.floor(x) * CUT + i, Math.floor(y) * CUT + j, c);
    return this;
  }

  // The colour `t` of the way along a ramp, between its two nearest, its grain as large as one of the pixels it ends as.
  tone(name, t, x, y, grain = 0.12) {
    if (this.unit && OWNED.includes(name))
      return Object.assign([255, 0, 0], {
        owner: Math.max(0, Math.min(1, 1 - t)),
      });

    const ramp = R[name],
      size = CUT / (this.unit ? UNIT : TILE),
      at =
        Math.max(
          0,
          Math.min(
            0.999,
            t +
              (hash(Math.floor(x / size), Math.floor(y / size), 3) - 0.5) *
                grain
          )
        ) *
        (ramp.length - 1),
      low = Math.floor(at);

    return ramp[low].map(
      (value, i) => value + (ramp[low + 1][i] - value) * (at - low)
    );
  }

  poly(points, name, shade = (u) => 0.8 - u * 0.6, grain) {
    for (let y = 0; y < this.h; y++) {
      const cy = (y + 0.5) / CUT,
        crossings = points
          .flatMap(([x1, y1], i) => {
            const [x2, y2] = points[(i + 1) % points.length];
            return (y1 <= cy && y2 > cy) || (y2 <= cy && y1 > cy)
              ? [x1 + ((cy - y1) / (y2 - y1)) * (x2 - x1)]
              : [];
          })
          .sort((a, b) => a - b);
      for (let i = 0; i + 1 < crossings.length; i += 2) {
        const [left, right] = [crossings[i], crossings[i + 1]];
        for (let x = Math.round(left * CUT); x < Math.round(right * CUT); x++) {
          const u = ((x + 0.5) / CUT - left) / Math.max(1, right - left);
          this.dot(
            x,
            y,
            this.tone(
              name,
              shade(u, Math.floor(cy), Math.floor(x / CUT)),
              x,
              y,
              grain
            )
          );
        }
      }
    }
    return this;
  }

  ell(
    cx,
    cy,
    rx,
    ry,
    name,
    shade = (u, v) => 0.62 - u * 0.35 - v * 0.3,
    grain
  ) {
    for (let y = Math.floor((cy - ry) * CUT); y <= (cy + ry) * CUT; y++)
      for (let x = Math.floor((cx - rx) * CUT); x <= (cx + rx) * CUT; x++) {
        const u = ((x + 0.5) / CUT - cx) / rx,
          v = ((y + 0.5) / CUT - cy) / ry;
        if (u * u + v * v <= 1)
          this.dot(x, y, this.tone(name, shade(u, v), x, y, grain));
      }
    return this;
  }

  // As wide as one of the smaller tile's pixels, and round.
  line(x1, y1, x2, y2, c) {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1) * CUT,
      colours = (Array.isArray(c) ? c : [c]).map((each) =>
        typeof each === 'string' ? rgb(each) : each
      ),
      r = CUT / 2;
    for (let n = 0; n <= steps; n++) {
      const x = (x1 + ((x2 - x1) * n) / steps + 0.5) * CUT,
        y = (y1 + ((y2 - y1) * n) / steps + 0.5) * CUT,
        colour = colours[Math.floor((n / (steps + 1)) * colours.length)];
      for (let j = -r; j < r; j++)
        for (let i = -r; i < r; i++)
          if (Math.hypot(i + 0.5, j + 0.5) <= r) this.dot(x + i, y + j, colour);
    }
    return this;
  }

  // The ground's shadow is left out: how dark one is would have to be see-through here, which no sprite of ours is.
  shadow() {
    return this;
  }

  save(file) {
    const scale = this.unit ? UNIT : TILE,
      width = 128,
      height = this.unit ? 64 + ABOVE : 64,
      // The middle of the tile, here and there.
      from = [this.w / 2, this.h - this.w / 4],
      to = [width / 2, height - 32],
      palette = { '.': null },
      letters = new Map(),
      samples = 6;
    let next = 0x100;
    const rows = Array.from({ length: height }, (_, y) =>
      Array.from({ length: width }, (__, x) => {
        const sum = [0, 0, 0];
        let found = 0,
          owned = 0,
          shade = 0;
        for (let j = 0; j < samples; j++)
          for (let i = 0; i < samples; i++) {
            const at = [x + (i + 0.5) / samples, y + (j + 0.5) / samples].map(
                (value, k) =>
                  Math.floor(((value - to[k]) / scale) * CUT + from[k])
              ),
              cell = (this.g[at[1]] ?? [])[at[0]];
            if (cell) {
              found++;
              if (cell.owner === undefined)
                cell.forEach((value, k) => (sum[k] += value));
              else {
                owned++;
                shade += cell.owner;
              }
            }
          }
        if (found * 2 < samples * samples) return '.';
        const colour =
            owned * 2 >= found
              ? OWNER[Math.round((shade / owned) * (OWNER.length - 1))]
              : sum.map((value) => Math.round(value / (found - owned))),
          key = colour.join();
        if (!letters.has(key)) {
          const letter = String.fromCharCode(next++);
          letters.set(key, letter);
          palette[letter] = colour;
        }
        return letters.get(key);
      }).join('')
    );
    write(file, palette, rows, width, height);
  }
}

module.exports = FineArt;
