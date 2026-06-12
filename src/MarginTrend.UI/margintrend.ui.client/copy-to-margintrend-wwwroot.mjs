import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const clientDir = fileURLToPath(new URL('.', import.meta.url));
const publicDir = path.join(clientDir, 'public');
const hostWwwrootDir = path.resolve(clientDir, '../../MarginTrend.Host/wwwroot');

fs.mkdirSync(hostWwwrootDir, { recursive: true });

// Vite outDir dogrudan Host/wwwroot; build sonrasi assets zaten orada
const wwwrootAssets = path.join(hostWwwrootDir, 'assets');
if (fs.existsSync(wwwrootAssets)) {
  console.log('Vite ciktisi zaten wwwroot icinde:', hostWwwrootDir);
} else {
  console.warn('wwwroot/assets bulunamadi; vite build outDir kontrol edin.');
}

// public altindaki statik dosyalari senkronize et (config, fontawesome vb.)
if (fs.existsSync(publicDir)) {
  fs.cpSync(publicDir, hostWwwrootDir, { recursive: true, force: true });
  console.log('public klasoru wwwroot ile senkronize edildi.');
}
