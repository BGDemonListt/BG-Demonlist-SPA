import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();
const BG_PATH = path.join(ROOT, 'src', 'locales', 'bg', 'translation.json');
const EN_PATH = path.join(ROOT, 'src', 'locales', 'en', 'translation.json');

function flatten(obj, prefix = '') {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flatten(value, fullKey));
    } else {
      result[fullKey] = value;
    }
  }
  return result;
}

function walkSourceFiles(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(fullPath, files);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

test('BG and EN translation files have identical keys and interpolation variables', () => {
  const bgFlat = flatten(JSON.parse(fs.readFileSync(BG_PATH, 'utf8')));
  const enFlat = flatten(JSON.parse(fs.readFileSync(EN_PATH, 'utf8')));

  const bgKeys = Object.keys(bgFlat).sort();
  const enKeys = Object.keys(enFlat).sort();

  assert.deepEqual(bgKeys, enKeys);

  for (const key of bgKeys) {
    const bgVars = [...String(bgFlat[key]).matchAll(/\{\{(\w+)\}\}/g)]
      .map((m) => m[1])
      .sort();
    const enVars = [...String(enFlat[key]).matchAll(/\{\{(\w+)\}\}/g)]
      .map((m) => m[1])
      .sort();
    assert.deepEqual(
      bgVars,
      enVars,
      `Interpolation placeholder mismatch for key "${key}"`,
    );
  }
});

test('all static t(...) translation keys in src exist in both BG and EN locales', () => {
  const bgKeys = new Set(Object.keys(flatten(JSON.parse(fs.readFileSync(BG_PATH, 'utf8')))));
  const enKeys = new Set(Object.keys(flatten(JSON.parse(fs.readFileSync(EN_PATH, 'utf8')))));

  const missing = [];
  for (const file of walkSourceFiles(path.join(ROOT, 'src'))) {
    const content = fs.readFileSync(file, 'utf8');
    const prefixMatch = content.match(/useTranslation\([^)]*keyPrefix:\s*['"]([a-zA-Z0-9_.-]+)['"]/);
    const prefix = prefixMatch ? `${prefixMatch[1]}.` : '';

    for (const match of content.matchAll(/\bt\(\s*['"]([a-zA-Z0-9_.-]+)['"]/g)) {
      const key = `${prefix}${match[1]}`;
      if (!bgKeys.has(key) || !enKeys.has(key)) {
        missing.push(`${path.relative(ROOT, file)} -> ${key}`);
      }
    }
  }

  assert.deepEqual(missing, []);
});
