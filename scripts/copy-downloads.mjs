// Copies installer files into dist/downloads so they are served from the same
// origin as the manual (GitHub Pages). Same-origin links let the browser honor
// the `download` attribute, which avoids the ".bat.txt" rename problem.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'dist', 'downloads');

const files = [
  ['scripts/instalar-windows.bat', 'instalar-windows.bat'],
  ['scripts/desinstalar-windows.bat', 'desinstalar-windows.bat'],
  ['scripts/instalar-mac.command', 'instalar-mac.command'],
  ['manifest.xml', 'manifest.xml'],
];

if (!fs.existsSync(path.join(root, 'dist'))) {
  console.error('dist/ not found. Run "vite build" first.');
  process.exit(1);
}

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const manifestPath = path.join(root, 'manifest.xml');
const expectedXmlVersion = `${pkg.version}.0`;
const manifestXml = fs.readFileSync(manifestPath, 'utf8');
const updatedXml = manifestXml.replace(
  /<Version>[^<]+<\/Version>/,
  `<Version>${expectedXmlVersion}</Version>`
);
if (updatedXml !== manifestXml) {
  fs.writeFileSync(manifestPath, updatedXml);
  console.log(`Synced manifest.xml <Version> to ${expectedXmlVersion}`);
}

fs.mkdirSync(outDir, { recursive: true });
for (const [src, dest] of files) {
  fs.copyFileSync(path.join(root, src), path.join(outDir, dest));
  console.log(`Copied ${src} -> dist/downloads/${dest}`);
}

fs.writeFileSync(
  path.join(root, 'dist', 'version.json'),
  JSON.stringify({ version: pkg.version })
);
console.log(`Wrote dist/version.json (${pkg.version})`);
