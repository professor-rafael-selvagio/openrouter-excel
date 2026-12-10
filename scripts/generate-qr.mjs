import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const SITE_URL = 'https://professor-rafael-selvagio.github.io/openrouter-excel/';
const outPath = path.resolve(process.cwd(), 'public', 'manual', 'qr-site.svg');

const svg = await QRCode.toString(SITE_URL, {
  type: 'svg',
  errorCorrectionLevel: 'M',
  margin: 1,
  color: { dark: '#0c0c0e', light: '#ffffff' },
});

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, svg);
console.log(`Generated ${outPath} -> ${SITE_URL}`);
