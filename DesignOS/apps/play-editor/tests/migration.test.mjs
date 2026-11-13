import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const names = ['Hero', 'Button', 'Section', 'Container', 'Heading', 'Text', 'Image', 'Card', 'Grid', 'FeatureItem', 'Stack', 'Divider'];
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('all owned components are compiler sources with generated React wiring', async () => {
  const project = JSON.parse(await read('../designos.project.json'));
  assert.equal(project.schemaVersion, '2');
  assert.deepEqual(project.components.map((entry) => entry.exportName), names);
  for (const entry of project.components) {
    assert.ok(entry.source.endsWith('.lite.tsx'));
    assert.ok(entry.manifest.endsWith('.designos.json'));
  }
  const wiring = await read('../src/components.ts');
  assert.match(wiring, /\.\.\/dist\/designos\/react\/components/);
  assert.doesNotMatch(wiring, /\.\/components\//);
  const generated = await read('../dist/designos/react/components.ts');
  for (const name of names) assert.match(generated, new RegExp(`"${name}"\\s*:`));
});

test('neutral generated manifests preserve editor defaults and child capabilities', async () => {
  const manifests = JSON.parse(await read('../dist/designos/react/manifests.json'));
  for (const name of names) assert.ok(manifests[name], `missing generated manifest for ${name}`);
  assert.equal(manifests.Hero.fields.find((field) => field.name === 'title').defaultValue, 'Welcome to Design OS');
  assert.equal(manifests.Button.fields.find((field) => field.name === 'text').defaultValue, 'Click Me');
  assert.equal(manifests.Section.fields.find((field) => field.name === 'background').defaultValue, '#ffffff');
  for (const name of ['Section', 'Container', 'Grid', 'Stack']) assert.equal(manifests[name].capabilities.canHaveChildren, true);
});

test('children and original layout/variant behavior remain in compiler sources', async () => {
  for (const name of ['Section', 'Container', 'Grid', 'Stack']) {
    const source = await read(`../src/components/${name}.lite.tsx`);
    assert.match(source, /<Slot\s*\/>/);
  }
  const hero = await read('../src/components/Hero.lite.tsx');
  assert.match(hero, /props\.subtitle &&/);
  const grid = await read('../src/components/Grid.lite.tsx');
  assert.match(grid, /repeat\(3,1fr\)/);
  const sectionManifest = JSON.parse(await read('../src/components/Section.designos.json'));
  assert.equal(sectionManifest.capabilities.canHaveChildren, true);
});

test('runtime-sensitive source contracts have safe fallbacks and non-submitting buttons', async () => {
  const button = await read('../src/components/Button.lite.tsx');
  assert.match(button, /type="button"/);
  assert.match(button, /props\.text \|\| "Click Me"/);
  const hero = await read('../src/components/Hero.lite.tsx');
  assert.match(hero, /props\.title \|\| "Welcome to Design OS"/);
  const section = await read('../src/components/Section.lite.tsx');
  assert.match(section, /props\.background \|\| "#ffffff"/);
  const image = await read('../src/components/Image.lite.tsx');
  assert.match(image, /image-placeholder/);
  const generatedButton = await read('../dist/designos/react/src/components/Button.tsx');
  assert.match(generatedButton, /type="button"/);
  const generatedHero = await read('../dist/designos/react/src/components/Hero.tsx');
  assert.match(generatedHero, /props\.title \|\| "Welcome to Design OS"/);
});
