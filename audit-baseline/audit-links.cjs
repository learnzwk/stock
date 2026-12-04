const fs=require('fs'); const path=require('path');
const c=require('./planning/curriculum.json'), t=require('./data/catalog/terms.json'), p=require('./data/catalog/practice.json'), con=require('./planning/concepts.json');
const routes=new Set(['/','/learn/','/mindmap/','/projects/','/labs/','/cases/','/glossary/','/study/','/tools/','/search/','/about/']);
for(let s=1;s<=6;s++){routes.add(`/stage/s${s}/`);routes.add(`/mindmap/stage/s${s}/`)}
for(const col of c.colleges){routes.add(`/college/${col.id}/`);routes.add(`/mindmap/college/${col.id}/`);routes.add(`/projects/${col.id}-project/`)}
routes.add('/projects/six-stage-capstone/');
for(const ch of c.chapters){routes.add(`/learn/s${ch.stage}/${ch.slug}/`);routes.add(`/mindmap/chapter/${ch.code}/`);routes.add(`/cases/${ch.code}/`);routes.add(`/labs/${ch.code}/`);for(const sec of ch.sections)routes.add(`/learn/s${ch.stage}/${ch.slug}/${sec.slug}/`)}
for(const lab of p.labs)routes.add(`/labs/${lab.chapterCode}/`);for(const ca of p.cases)routes.add(`/cases/${ca.chapterCode}/${ca.sequence}/`);
for(const term of t)routes.add(`/glossary/term/${term.i}/`);for(const co of con.concepts)routes.add(`/glossary/concept/${co.id}/`);
const gm=require('./data/catalog/glossary-meta.json');for(const cat of gm.cats)routes.add(`/glossary/${cat}/`);
const bad=[]; const files=[];
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){if(!/node_modules|\.next|\.git|\.open-next|\.wrangler/.test(f))walk(f)}else if(/\.(tsx?|mdx|json|mjs)$/.test(e.name))files.push(f)}}
walk('.');
for(const f of files){const s=fs.readFileSync(f,'utf8'); for(const m of s.matchAll(/(?:href\s*=\s*|["'])(\/[A-Za-z0-9_\-./:]+)(?=["'])/g)){let u=m[1].replace(/\/$/,'')||'/';u+=(u==='/'?'':'/'); if(!routes.has(u)&&!u.startsWith('/stock'))bad.push({f:path.relative('.',f),url:u})}}
console.log('files',files.length,'bad',bad.length);console.log(bad.slice(0,60));
