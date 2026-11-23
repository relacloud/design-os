import { copyFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = resolve(appRoot, '../..');
const source = resolve(repositoryRoot, 'apps/openpage-designos/src/openpage/multipage-site.json');
const destination = resolve(appRoot, 'resources/data/northstar-site.json');

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);
console.log(`Synced canonical OpenPage site data to ${destination}`);
