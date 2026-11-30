/* Build: seal prompts into an encrypted vault, bundle all scripts into one closure, strip comments and indentation. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
let ts = null; try { ts = require('typescript'); } catch (e) { try { ts = require('/opt/node22/lib/node_modules/typescript'); } catch (e2) { ts = null; } }
const ROOT = __dirname, OUT = path.join(ROOT, 'dist');
/* Prompt pack: a private set in prompts/private/prompts.js is sealed into the bundle. Without it (or with --open), the readable default set is used. */
const PRIVATE = path.join(ROOT, 'prompts', 'private', 'prompts.js');
const OPEN = process.argv.includes('--open') || !fs.existsSync(PRIVATE);
const P = require(OPEN ? './prompts/default.js' : PRIVATE);
console.log(OPEN ? 'prompt pack: OPEN default (readable in the bundle)' : 'prompt pack: PRIVATE (sealed)');

const rnd32 = () => crypto.randomBytes(4).readUInt32LE(0) >>> 0;
const keys = Object.keys(P);
const ids = {}; const order = keys.slice().sort(() => Math.random() - .5);
order.forEach((k, i) => { ids[k] = i; });

/* Master key in three parts, each hidden differently in the output. */
const k1 = rnd32(), k2 = rnd32(), k3 = rnd32();
const salt = crypto.randomBytes(9).toString('base64').replace(/[^A-Za-z0-9]/g, 'x');
const hashStr = s => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
const k2mask = (hashStr(salt) ^ k2) >>> 0;   // k2 = hashStr(salt) ^ k2mask
const master = (k1 ^ k2 ^ Math.imul(k3, 2654435761)) >>> 0;

function stream(seed, n) {
  let x = seed >>> 0 || 1, y = 362436069, z = 521288629, w = 88675123; const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const t = (x ^ (x << 11)) >>> 0; x = y; y = z; z = w; w = (w ^ (w >>> 19) ^ (t ^ (t >>> 8))) >>> 0; out[i] = w & 255; }
  return out;
}
const blobs = order.map((k, i) => {
  const nonce = rnd32();
  const bytes = Buffer.from(P[k], 'utf8');
  const pad = crypto.randomBytes(Math.floor(Math.random() * 64));   // hide true lengths
  const plain = Buffer.concat([Buffer.from([pad.length]), pad, bytes]);
  const ks = stream((master ^ Math.imul(i + 1, 2246822519) ^ nonce) >>> 0, plain.length);
  const enc = Buffer.from(plain.map((b, j) => b ^ ks[j] ^ ((j * 31 + i) & 255)));
  return nonce.toString(36) + '.' + enc.toString('base64');
});

/* The vault: decodes one fragment at a time, on demand, never caches plaintext. */
const vault = OPEN ? `const F=(()=>{const P=${JSON.stringify(P)};return (k,v)=>String(P[k]).replace(/\\{(\\w+)\\}/g,(a,n)=>v&&v[n]!=null?String(v[n]):a)})();
` : `
const ${'_v'}=(()=>{const B=${JSON.stringify(blobs.join('|'))}.split('|'),Z=${JSON.stringify(salt)};
const h=s=>{let x=2166136261>>>0;for(let i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)>>>0}return x>>>0};
const m=()=>((${k1}^(h(Z)^${k2mask})^Math.imul(${k3},2654435761))>>>0);
const st=(s,n)=>{let x=s>>>0||1,y=362436069,z=521288629,w=88675123;const o=new Uint8Array(n);for(let i=0;i<n;i++){const t=(x^(x<<11))>>>0;x=y;y=z;z=w;w=(w^(w>>>19)^(t^(t>>>8)))>>>0;o[i]=w&255}return o};
const d=i=>{const [n,b]=B[i].split('.'),r=atob(b),k=st((m()^Math.imul(i+1,2246822519)^parseInt(n,36))>>>0,r.length),u=new Uint8Array(r.length);for(let j=0;j<r.length;j++)u[j]=r.charCodeAt(j)^k[j]^((j*31+i)&255);return new TextDecoder().decode(u.subarray(1+u[0]))};
return(i,v)=>d(i).replace(/\\{(\\w+)\\}/g,(a,k)=>v&&v[k]!=null?String(v[k]):a)})();
`;

/* Bundle the app scripts into one closure, replacing prompt keys with numbers. */
let src = ['harness/adapter.js', 'harness/rules.js', 'harness/memory.js', 'harness/prefs.js', 'harness/core.js', 'harness/tasks.js', 'app/views.js', 'app/app.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');
if (!OPEN) src = src.replace(/\bF\('([A-Za-z0-9]+)'/g, (m, k) => { if (!(k in ids)) throw new Error('Unknown prompt key ' + k); return '_v(' + ids[k]; });
if (!OPEN) src = src.replace(/F\(\[([^\]]+)\]\[/g, (m, list) => '_v([' + list.split(',').map(x => { const k = x.trim().replace(/'/g, ''); if (!(k in ids)) throw new Error('Unknown ' + k); return ids[k]; }).join(',') + '][');
if (!OPEN && /\bF\(/.test(src)) throw new Error('Unreplaced prompt lookup left in source');
src = src.replace(/'use strict';/g, '');
let code = `(()=>{'use strict';${vault}\n${src}\n})();`;

/* Strip comments, then indentation. */
if (ts && !OPEN) code = ts.transpileModule(code, { compilerOptions: { removeComments: true, target: ts.ScriptTarget.ES2020 } }).outputText;
if (!OPEN) code = code.split('\n').map(l => l.trim()).filter(Boolean).join('\n');

/* Self-check: no prompt wording may survive in plain text. */
if (!OPEN) for (const k of keys) {
  const probe = P[k].replace(/\{\w+\}/g, '').split(/[\n"]/).map(s => s.trim()).filter(s => s.length > 24);
  for (const p of probe) if (code.includes(p.slice(0, 24))) throw new Error('Plain prompt text leaked: ' + k + ': ' + p.slice(0, 40));
}
fs.mkdirSync(OUT, { recursive: true });
const name = 'h' + crypto.randomBytes(3).toString('hex') + '.js';
fs.readdirSync(OUT).filter(f => /^h[0-9a-f]{6}\.js$/.test(f)).forEach(f => fs.unlinkSync(path.join(OUT, f)));
fs.writeFileSync(path.join(OUT, name), code);
let html = fs.readFileSync(path.join(ROOT, 'app', 'index.html'), 'utf8').replace(/<script src="[^"]+"><\/script>\n?/g, '').replace('</body>', `<script src="${name}"></script>\n</body>`);
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.copyFileSync(path.join(ROOT, 'app', 'styles.css'), path.join(OUT, 'styles.css'));
console.log('built', name, (code.length / 1024).toFixed(1) + ' KB,', keys.length, OPEN ? 'open prompts' : 'sealed prompts');
