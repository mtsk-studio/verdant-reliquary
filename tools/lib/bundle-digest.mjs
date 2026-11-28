// Platform-independent, unambiguous digest of the approved immutable bundle.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
export function tree(d){return fs.readdirSync(d,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0).flatMap(e=>e.isDirectory()?tree(path.join(d,e.name)):[path.join(d,e.name)]);}
export function bundleDigest(root){
 const files=[...tree(path.join(root,'dist')),...['tools/render.mjs','tools/assemble.mjs','tools/verify-film.mjs','tools/production.mjs','tools/production-5s.py','tools/colab-preflight.mjs','tools/lib/bundle-digest.mjs','tools/lib/chrome.mjs','tools/lib/lock.mjs','tools/lib/hdr-packing.mjs','package-lock.json'].map(f=>path.join(root,f))];
 const h=createHash('sha256');
 for(const f of files){const key=path.relative(root,f).split(path.sep).join('/'),data=fs.readFileSync(f);h.update(JSON.stringify([key,data.length])+'\n');h.update(data);}
 return h.digest('hex');
}
