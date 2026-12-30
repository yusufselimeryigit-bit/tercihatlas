#!/usr/bin/env node
/**
 * Builds the clean offline web bundle inside `www/` for Capacitor iOS
 * without modifying or polluting the GitHub Pages root files.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const WWW = path.join(ROOT, 'www');

const FILES = [
  'index.html',
  'privacy.html',
  'support.html',
  'manifest.json',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'favicon.png',
];

const DIRS = ['css', 'js', 'data'];

fs.rmSync(WWW, { recursive: true, force: true });
fs.mkdirSync(WWW, { recursive: true });

for (const file of FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(WWW, file));
  }
}

for (const dir of DIRS) {
  const src = path.join(ROOT, dir);
  if (fs.existsSync(src)) {
    fs.cpSync(src, path.join(WWW, dir), {
      recursive: true,
      filter: (p) => !path.basename(p).startsWith('.'),
    });
  }
}

// Sanity check critical files
const mustExist = [
  'index.html',
  'css/styles.css',
  'js/app.js',
  'data/yokatlas-ea3.json',
  'data/yokatlas-index.json',
  'data/yokatlas-tyt.json',
  'data/yokatlas-netler-2026.json',
  'data/yokatlas-netler-2023-2025.json',
];
for (const rel of mustExist) {
  if (!fs.existsSync(path.join(WWW, rel))) {
    throw new Error(`Missing required iOS web bundle asset: ${rel}`);
  }
}

console.log(`Built Capacitor iOS www/ bundle cleanly (${FILES.length} root files + ${DIRS.length} folders).`);
