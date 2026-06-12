import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const clientDir = fileURLToPath(new URL('.', import.meta.url));
const supervisorHostWwwrootDir = path.resolve(clientDir, '../../MarginTrend.Host/wwwroot');

const wwwrootAssetsDir = path.join(supervisorHostWwwrootDir, 'assets');
if (fs.existsSync(wwwrootAssetsDir)) {
  fs.rmSync(wwwrootAssetsDir, { recursive: true, force: true });
}

const wwwrootIndexHtmlPath = path.join(supervisorHostWwwrootDir, 'index.html');
if (fs.existsSync(wwwrootIndexHtmlPath)) {
  fs.rmSync(wwwrootIndexHtmlPath, { force: true });
}

