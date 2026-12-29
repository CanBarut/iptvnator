import { pathToFileURL } from 'node:url';
const m = await import(pathToFileURL(process.cwd() + '/apps/tv/tizen-package.mjs'));
console.log('hazirlandi:', m.stageTizenPackage(process.cwd()));
