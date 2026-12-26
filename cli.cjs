#!/usr/bin/env node
'use strict';
// Local batch interface. Keep the same parser, rules and CSV protections as the UI.
const fs = require('node:fs');
const path = require('node:path');
const { parseGrid, audit, toCSV, DEFAULTS } = require('./app.js');
const help = [
 'Catalog Lint | Node.js 18+',
 'node cli.cjs [options] <catalog.csv|catalog.tsv> [...]',
 '  --out <folder>    Save one report per file. Existing files are never overwritten.',
 '  --only-issues     Export flagged rows only.',
 '  --strict          Set exit status 1 if at least one item needs review.',
 '  --lang <en|zh>    Report language. Defaults to en.',
 '  --factor <n>      Median price multiplier. Use 0 to skip this check or 2, 3, 5, 10.',
 '  --json            Return counts in JSON. No product rows go to stdout.',
 '  --help            Show this help.',
 'Exit codes: 0 completed, 1 strict check failed, 2 input or output error.'
].join('\n');

function parseArgs(argv) {
 const cfg = {files:[],lang:'en',factor:DEFAULTS.factor};
 for(let i=0;i<argv.length;i++) {
   const arg=argv[i];
   if(arg==='--only-issues') cfg.only=true;
   else if(arg==='--strict') cfg.strict=true;
   else if(arg==='--json') cfg.json=true;
   else if(arg==='--help'||arg==='-h') return {help:true};
   else if(['--out','--factor','--lang'].includes(arg)) {
     const value=argv[++i];
     if(!value||value.startsWith('--')) throw Error('Missing value for '+arg);
     if(arg==='--out') cfg.dir=path.resolve(value);
     if(arg==='--factor') {
       if(!['0','2','3','5','10'].includes(value)) throw Error('Unsupported price multiplier.');
       cfg.factor=Number(value);
     }
     if(arg==='--lang'){
       if(!['en','zh'].includes(value)) throw Error('Use en or zh.');
       cfg.lang=value;
     }
   } else if(arg==='--') {cfg.files.push(...argv.slice(i+1));break;}
   else if(arg.startsWith('-')) throw Error('Unknown option. Use --help.');
   else cfg.files.push(arg);
 }
 if(!cfg.files.length) throw Error('No files supplied. Use --help.');
 return cfg;
}
function processOne(file,cfg) {
 if(!/\.(csv|tsv)$/i.test(file)) throw Error('Expected .csv or .tsv');
 const stat=fs.statSync(file);
 if(!stat.isFile()||stat.size>2*1024*1024) throw Error('Expected a file of up to 2 MiB.');
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(fs.readFileSync(file));
 const rows=parseGrid(raw,cfg.lang);
 if(!rows.length||rows.length>2000) throw Error('Expected 1–2000 products.');
 const items=audit(rows,{...DEFAULTS,factor:cfg.factor});
 const flagged=items.filter(i=>i.notes.length);
 const filename=path.basename(file);
 const summary={file:filename,rows:items.length,review:flagged.length,
   duplicates:items.filter(r=>r.duplicate).length,prices:items.filter(r=>r.price).length,
   specs:items.filter(r=>r.spec).length};
 if(cfg.dir) {
   fs.mkdirSync(cfg.dir,{recursive:true});
   const dest=path.join(cfg.dir,filename+'.review.csv');
   fs.writeFileSync(dest,toCSV(cfg.only?flagged:items,cfg.lang),{encoding:'utf8',flag:'wx'});
 }
 return summary;
}

function main(argv) {
 const cfg=parseArgs(argv);
 if(cfg.help){ console.log(help);return 0; }
 const results=cfg.files.map(file=>{
   try{return processOne(file,cfg);}
   catch(e){return {file:path.basename(file),error:e.code==='EEXIST'?'Report exists. Choose another output directory.':(e.code||e.message)};}
 });
 if(cfg.json) console.log(JSON.stringify(results,null,2));
 else for(const s of results) {
   const file=JSON.stringify(s.file);
   if(s.error) console.error(file+'  '+s.error);
   else console.log(file+'  '+s.review+'/'+s.rows+(cfg.lang==='zh'?' 行待复核':' rows to review'));
 }
 if(results.some(r=>r.error))return 2;
 return cfg.strict && results.some(r=>r.review>0)?1:0;
}
if(require.main===module) {
 try {process.exitCode=main(process.argv.slice(2));}
 catch(error){console.error(error.message);process.exitCode=2;}
}
