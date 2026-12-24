import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import ts from 'typescript';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = path.join(root, 'src/data');
const promptDir = path.join(dataDir, 'prompts');

async function loadSeeds(file) {
  const source = await readFile(file, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  const mod = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
  return mod.default;
}

const taxonomySource = await readFile(path.join(dataDir, 'taxonomy.ts'), 'utf8');
const categoryBlock = taxonomySource.split('export const categories: Category[] = [')[1].split('export const categoryMap')[0];
const expectedCategories = [...categoryBlock.matchAll(/^\s{4}id: '([a-z]+)',$/gm)].map((m) => m[1]);
const expectedTones = ['light', 'story', 'debate', 'reflect', 'imagine', 'perspective'];

const files = (await readdir(promptDir)).filter((f) => f.endsWith('.ts')).sort();
const errors = [];
const warnings = [];
const rows = [];
const seen = new Map();

for (const file of files) {
  const category = file.replace(/\.ts$/, '');
  const seeds = await loadSeeds(path.join(promptDir, file));
  if (!expectedCategories.includes(category)) errors.push(`${file}: unknown category`);
  if (seeds.length !== 30) errors.push(`${file}: expected 30 prompts, got ${seeds.length}`);
  const toneCounts = Object.fromEntries(expectedTones.map((t) => [t, 0]));
  seeds.forEach((seed, i) => {
    const [tone, text, followUp] = seed;
    const ref = `${file} #${i + 1}`;
    if (!expectedTones.includes(tone)) errors.push(`${ref}: bad tone "${tone}"`);
    else toneCounts[tone] += 1;
    for (const [label, value] of [['text', text], ['followUp', followUp]]) {
      if (typeof value !== 'string' || value.trim().length < 12) errors.push(`${ref}: short ${label}`);
      if (typeof value === 'string' && !/[?.]["'”]?$/.test(value.trim())) warnings.push(`${ref}: ${label} has no question mark`);
      if (typeof value === 'string' && value.length > 122) warnings.push(`${ref}: ${label} is ${value.length} chars`);
      if (typeof value === 'string' && /[^\x00-\x7F]/.test(value)) errors.push(`${ref}: non-ASCII character in ${label}`);
    }
    const normalized = text.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
    if (seen.has(normalized)) errors.push(`${ref}: duplicate of ${seen.get(normalized)}`);
    seen.set(normalized, ref);
    rows.push({ category, tone, text, followUp });
  });
  for (const tone of expectedTones) {
    if (toneCounts[tone] !== 5) errors.push(`${file}: expected 5 ${tone} prompts, got ${toneCounts[tone]}`);
  }
}

if (files.length !== 12) errors.push(`expected 12 category files, got ${files.length}`);
if (rows.length < 300) errors.push(`expected at least 300 prompts, got ${rows.length}`);

const maxText = Math.max(...rows.map((r) => r.text.length));
const avgText = Math.round(rows.reduce((sum, r) => sum + r.text.length, 0) / rows.length);

console.log(`Prompts: ${rows.length}`);
console.log(`Categories: ${files.length}`);
console.log(`Avg prompt length: ${avgText} chars; longest: ${maxText}`);
if (warnings.length) {
  console.log(`Warnings (${warnings.length}):`);
  warnings.forEach((w) => console.log('  -', w));
}
if (errors.length) {
  console.error(`Errors (${errors.length}):`);
  errors.forEach((e) => console.error('  -', e));
  process.exit(1);
}
console.log('Content check passed.');
