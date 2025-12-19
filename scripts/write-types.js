const fs = require('fs');
const path = require('path');

const rootPkg = require('../package.json');

const outDir = path.resolve(__dirname, '../types-dist');

if (!fs.existsSync(outDir)) {
  throw new Error('types-dist does not exist. Run build:types first.');
}

if (!fs.readdirSync('src/types').length) {
  throw new Error('src/types is empty — nothing to publish');
}

const typesPkg = {
  name: '@stummer/types',
  version: rootPkg.version,
  private: false,
  type: 'module',

  main: "./types.js",
  types: 'types.d.ts',

  exports: {
    '.': {
      import: "./types.js",
      require: "./types.js",
      types: './types.d.ts',
    },
  },
  files: ['*.d.ts','*.d.js','*.js'],
};

fs.writeFileSync(path.join(outDir, 'package.json'), JSON.stringify(typesPkg, null, 2));

console.log('✔ types-dist/package.json generated');
