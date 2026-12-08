import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, 'dist');
const PUBLIC_DIR = path.resolve(__dirname, 'public');

fs.rmSync(DIST_DIR, { recursive: true, force: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

if (fs.existsSync(PUBLIC_DIR)) {
  fs.cpSync(PUBLIC_DIR, DIST_DIR, { recursive: true });
}

fs.copyFileSync(path.resolve(__dirname, 'index.html'), path.resolve(DIST_DIR, 'index.html'));
fs.copyFileSync(path.resolve(__dirname, 'line-art.js'), path.resolve(DIST_DIR, 'line-art.js'));

console.log('Static build output ready in dist/');
