const fs=require('fs'),assert=require('node:assert/strict');
const models=Function(fs.readFileSync('kits.js','utf8')+'return kits')();
assert.deepEqual(models.map(m=>m.id),[0,1,2,3,4]);
for(const {id,geometry,parts,pivots} of models){
 const actions=new Set(parts.map(p=>p[4]));
 assert(actions.has(id===4?'door':'hood'));
 assert.equal([...actions].filter(n=>n.startsWith('prop')).length,[0,1,1,2,4][id]);
 assert.equal([...actions].filter(n=>n.startsWith('gear')).length,3);
 let span=0;
 for(const [i,c,p,q,a] of parts){
  assert(geometry[i] && p.every(Number.isFinite));
  assert(Math.abs(Math.hypot(...q)-1)<1e-4);
  if(a&&a!=='hood')assert(pivots[a]);
  if(c==='skin')for(let j=0;j<geometry[i][0].length;j+=3)span=Math.max(span,Math.abs(geometry[i][0][j])*2);
 }
 assert(Math.abs(span-[12.5,9.92,11.28,15.85,31.62][id])<.01);
 for(const [v,f] of geometry)assert(v.every(Number.isFinite)&&f.every(n=>n>=0&&n<v.length/3));
 console.log(id,span,parts.length,'parts OK');
}
let html=fs.readFileSync('Window-Playing-III.html','utf8');
for(const file of ['kits.js','viewer.js','three.min.js'])assert(html.includes(fs.readFileSync(file,'utf8')));
