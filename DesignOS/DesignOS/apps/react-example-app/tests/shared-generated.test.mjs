import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (name) => readFile(new URL(`../../shared-designos/dist/designos/react/src/components/${name}.tsx`, import.meta.url), 'utf8');

test('shared generated components retain props and declared variants', async () => {
  const hero = await read('Hero');
  assert.match(hero, /props\.headline \|\| "Build websites with JSON"/);
  assert.match(hero, /hero-\$\{props\.variant \|\| "gradient"\}/);
  const features = await read('Features');
  assert.match(features, /props\.items\?\.map/);
  assert.match(features, /features-\$\{props\.variant \|\| "grid"\}/);
  const cta = await read('CallToAction');
  assert.match(cta, /cta-\$\{props\.variant \|\| "simple"\}/);
  const footer = await read('Footer');
  assert.match(footer, /footer-\$\{props\.variant \|\| "simple"\}/);
});

test('shared generated navigation and decorative content use safe authored expressions', async () => {
  const navbar = await read('Navbar');
  assert.match(navbar, /props\.links\?\.map/);
  assert.match(navbar, /replace\(\/\\\\s\+\/g, "-"\)/);
  const footer = await read('Footer');
  assert.match(footer, /aria-hidden="true"/);
  assert.match(footer, /props\.links\?\.map/);
});
