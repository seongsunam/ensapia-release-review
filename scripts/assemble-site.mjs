// Collects the files Vercel serves statically: the release review screen at / and the built onboarding app at /onboarding.
import { cp, rm, mkdir } from 'node:fs/promises';

const out = new URL('../site/', import.meta.url);
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(new URL('../public/', import.meta.url), out, { recursive: true });
await cp(new URL('../onboarding/apps/web/dist/', import.meta.url), new URL('onboarding/', out), { recursive: true });
console.log('site/ ready');
