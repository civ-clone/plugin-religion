// The packages' own tests run their TypeScript, not the compiled `.js` committed beside it: Node finds a `.js` before a
//  `.ts`, so without this a test proves the source only once `tsc --build` has run (civ-clone/plugin-religion#34).
//  Packages under `node_modules` are left as they're published.
const Module = require('module'),
  fs = require('fs'),
  path = require('path');

const resolve = Module._resolveFilename,
  installed = `${path.sep}node_modules${path.sep}`;

Module._resolveFilename = function (request, ...rest) {
  const found = resolve.call(this, request, ...rest);

  if (
    typeof found !== 'string' ||
    !found.endsWith('.js') ||
    found.includes(installed)
  ) {
    return found;
  }

  const source = `${found.slice(0, -3)}.ts`;

  return fs.existsSync(source) ? source : found;
};
