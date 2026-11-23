import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(fs.readFileSync(path.join(root, 'designos.project.json'), 'utf8'));
const expected = ['Page','Heading','Text','RichText','Button','Hero','Card','Grid','Flex','Space','Stats','Logos','Template'];
const entries = config.components;
test('every authored component has exactly one v2 source and manifest entry', () => {
  assert.equal(config.schemaVersion, '2');
  assert.deepEqual(entries.map(x => x.exportName).sort(), [...expected].sort());
  assert.equal(entries.filter(x => x.manifest.endsWith('/Page.designos.json')).length, 1);
  for (const entry of entries) {
    assert.ok(fs.existsSync(path.join(root, entry.source)));
    assert.ok(fs.existsSync(path.join(root, entry.manifest)));
    const manifest = JSON.parse(fs.readFileSync(path.join(root, entry.manifest), 'utf8'));
    assert.equal(manifest.type, entry.exportName);
    assert.ok(Array.isArray(manifest.fields));
  }
});
test('editor schemas preserve representative defaults, field types, and child capability', () => {
  const get = n => JSON.parse(fs.readFileSync(path.join(root, `src/components/${n}.designos.json`), 'utf8'));
  assert.equal(get('Page').type, 'Page');
  assert.equal(get('Heading').fields.find(f => f.name === 'level').defaultValue, '2');
  assert.deepEqual(get('Hero').fields.find(f => f.name === 'buttons').defaultValue, [{label:'Get started',href:'#',variant:'primary'}]);
  assert.equal(get('Grid').capabilities.canHaveChildren, true);
  assert.equal(get('Flex').capabilities.canHaveChildren, true);
  assert.equal(get('Template').capabilities.canHaveChildren, true);
  assert.equal(get('RichText').fields[0].type, 'textarea');
});
test('nested, child-slot, rich-text, and dynamic behavior remain represented in sources', () => {
  const source = n => fs.readFileSync(path.join(root, `src/components/${n}.lite.tsx`), 'utf8');
  assert.match(source('Grid'), /<Slot\s*\/>/);
  assert.match(source('Flex'), /<Slot\s*\/>/);
  assert.match(source('Template'), /<Slot\s*\/>/);
  assert.match(source('Hero'), /<For each=\{props\.buttons/);
  assert.match(source('Heading'), /<h1[\s\S]*<h6/);
  assert.match(source('RichText'), /innerHTML=\{props\.richtext\}/);
  assert.match(source('Hero'), /innerHTML=\{props\.description\}/);
  const generated = n => fs.readFileSync(path.join(root, `dist/designos/react/src/components/${n}.tsx`), 'utf8');
  assert.match(generated('RichText'), /dangerouslySetInnerHTML=\{\{\s*__html: props\.richtext\s*\}\}/);
  assert.match(generated('Hero'), /dangerouslySetInnerHTML=\{\{\s*__html: props\.description\s*\}\}/);
});

test('generated React output preserves local-free dynamic behavior', () => {
  const generated = n => fs.readFileSync(path.join(root, `dist/designos/react/src/components/${n}.tsx`), 'utf8');
  const heading = generated('Heading');
  assert.doesNotMatch(heading, /<Tag\b/);
  assert.match(heading, /<h1[\s\S]*props\.text/);
  assert.match(heading, /<h6[\s\S]*props\.text/);
  const space = generated('Space');
  assert.doesNotMatch(space, /\bsingle\b|\bdirs\b/);
  assert.match(space, /props\.directions === "horizontal"/);
  for (const name of ['Hero', 'Logos', 'Stats']) {
    const output = generated(name);
    assert.doesNotMatch(output, /props\.[A-Za-z]+\s*\|\|\s*\n?\s*\[\]\?\.map/);
    assert.match(output, /props\.[A-Za-z]+\?\.map/);
  }
});
