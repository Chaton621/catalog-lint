'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync}=require('node:child_process');
const call=(...args)=>spawnSync(process.execPath,[path.join(__dirname,'../cli.cjs'),...args],{encoding:'utf8'});
const sample=path.join(__dirname,'../examples/catalog.csv');
test('strict check returns counts without sending rows to stdout',()=>{
 const p=call('--json','--strict',sample);
 assert.equal(p.status,1,p.stderr+p.stdout);
 const [row]=JSON.parse(p.stdout);
 assert.equal(row.rows,8);
 assert.equal(row.review,5);
 assert.equal(row.file,'catalog.csv');
 assert.ok(!p.stdout.includes('SKU'));
});
test('batch reports never replace existing data',t=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),'catalog-lint-'));
 const dest=path.join(folder,'catalog.csv.review.csv');
 t.after(()=>{if(fs.existsSync(dest))fs.unlinkSync(dest);fs.rmdirSync(folder)});
 const p=call('--lang','zh','--out',folder,'--only-issues',sample);
 assert.equal(p.status,0,p.stderr);
 const data=fs.readFileSync(dest,'utf8');
 assert.ok(data.startsWith('\ufeff'));
 assert.equal(data.trim().split(/\r?\n/).length,6);
 assert.equal(call('--out',folder,sample).status,2);
 assert.equal(fs.readFileSync(dest,'utf8'),data);
});
test('an unreadable input does not suppress a good result',()=>{
 const p=call('--json','missing.tsv',sample);
 assert.equal(p.status,2);
 const [first,last]=JSON.parse(p.stdout);
 assert.ok(first.error);
 assert.equal(last.rows,8);
});
test('invalid flags are errors',()=>{
 for(const args of [[],['--lang','de'],['--factor','-1'],['--out'],['--bogus']])assert.equal(call(...args).status,2);
 assert.equal(call('--help').status,0);
});
