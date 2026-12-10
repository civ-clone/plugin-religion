// Faith's token as the 3D map draws it (#1463), in the style of the map's own (`@civ-clone/ui-client/lib/drawnIcons`): a
//  lit candle in a brass dish, white and lavender, as the pixel-art icon is. Drawn in a box one unit across, from its
//  top left, `y` down the page.

import { EDGE, line, solid } from '@civ-clone/ui-client/lib/drawnIcons';

/** Which drawing this is: change it with the drawing, so a picture of the old one isn't used. */
export const FAITH_DRAWING_VERSION = '1';

export const drawFaith = (context: CanvasRenderingContext2D): void => {
  // The dish it stands in.
  solid(
    context,
    () => {
      context.moveTo(0.1, 0.78);
      context.lineTo(0.9, 0.78);
      context.quadraticCurveTo(0.88, 0.92, 0.74, 0.92);
      context.lineTo(0.26, 0.92);
      context.quadraticCurveTo(0.12, 0.92, 0.1, 0.78);
    },
    '#f6cf5a',
    '#a8700e'
  );
  // The candle: white, its shade lavender.
  solid(
    context,
    () => {
      context.moveTo(0.3, 0.5);
      context.quadraticCurveTo(0.5, 0.45, 0.7, 0.5);
      context.lineTo(0.7, 0.8);
      context.lineTo(0.3, 0.8);
    },
    '#fdfbff',
    '#a99bd0'
  );
  // A run of wax down its front.
  line(
    context,
    () => {
      context.moveTo(0.4, 0.5);
      context.lineTo(0.4, 0.66);
    },
    'rgba(150, 134, 196, 0.75)',
    0.06
  );
  // The wick.
  line(
    context,
    () => {
      context.moveTo(0.5, 0.47);
      context.lineTo(0.5, 0.41);
    },
    EDGE,
    0.05
  );
  // Its flame: a drop, pointed at the top.
  solid(
    context,
    () => {
      context.moveTo(0.5, 0.03);
      context.bezierCurveTo(0.64, 0.17, 0.76, 0.28, 0.66, 0.38);
      context.quadraticCurveTo(0.5, 0.46, 0.34, 0.38);
      context.bezierCurveTo(0.24, 0.28, 0.36, 0.17, 0.5, 0.03);
    },
    '#fff6b0',
    '#f07a1a'
  );
  // Its bright heart.
  context.beginPath();
  context.ellipse(0.5, 0.3, 0.06, 0.09, 0, 0, Math.PI * 2);
  context.fillStyle = '#fffdf0';
  context.fill();
};

export default drawFaith;
