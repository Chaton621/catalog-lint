'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {parseGrid, audit, toCSV, DEFAULTS, translate, COLUMNS, EXAMPLE, MAX_BYTES} = require('../app.js');

test('Fictional file matches the in-page example, counts and translations', () => {
  const rows = parseGrid(readFileSync(join(__dirname,'../examples/catalog.csv'),'utf8'));
  assert.deepEqual(rows, EXAMPLE);
  const results = audit(rows);
  assert.equal(results.length,8);
  assert.equal(results.filter(r=>r.notes.length).length,5);
  assert.equal(results.filter(r=>r.duplicate).length,2);
  assert.equal(results.filter(r=>r.price).length,2);
  assert.equal(results.filter(r=>r.spec).length,3);
  for (const record of results) for (const code of record.notes) {
    assert.notEqual(translate('zh',code),translate('en',code));
  }
});

test('BOM, reordered headers, CSV quoting, embedded line breaks and tabs', () => {
  const csv = '\uFEFF单价,中文规格,SKU,中文名,英文名,英文规格\r\n1.50,20克,T,茶,"Tea, ""a""\r\nb",20g\r\n';
  assert.deepEqual(parseGrid(csv),[['T','茶','Tea, "a"\nb','20克','20g','1.50']]);
  assert.deepEqual(parseGrid('t,a,"b\tc",1g,1g,1'),[['t','a','b\tc','1g','1g','1']]);
  assert.deepEqual(parseGrid('\n'+[COLUMNS.en,...EXAMPLE].map(r=>r.join('\t')).join('\n')),EXAMPLE);
});

test('Reject incomplete tables and unsafe sizes before auditing', () => {
  assert.throws(()=>parseGrid('a,b','zh'),/六列/);
  assert.throws(()=>parseGrid('a,b,"c,d,e,f'),/quotes/);
  assert.throws(()=>parseGrid('a,b,"c"x,d,e,f'),/quotes/);
  assert.throws(()=>parseGrid('sku,中文名,中文名,中文规格,英文规格,单价'),/heading/);
  assert.throws(()=>parseGrid(COLUMNS.en.join(',')),/No product/);
  assert.throws(()=>parseGrid('a,b,c,d,e,f\n'.repeat(2001)),/2,000/);
  assert.equal(parseGrid('a,b,c,d,e,f\n'.repeat(2000)).length,2000);
  assert.throws(()=>parseGrid('茶'.repeat(Math.ceil(MAX_BYTES/3))),/MiB/);
});

test('SKU normalization and rules are independent', () => {
  const rows=parseGrid(' Ａｂｃ ,a,b,1 L,1000 ml,4\nABC,x,y,1g,1kg,5\n,,z,20,20g,3');
  assert.deepEqual(audit(rows).map(r=>r.notes),[
    ['skuRepeat'],['skuRepeat','specQuantity'],['skuMissing','nameMissing','cnUnit']
  ]);
  const relaxed = {ignoreCase:false,requireNames:false,compareSpecs:false};
  assert.deepEqual(audit(rows,relaxed).map(r=>r.notes),[[],[],['skuMissing']]);
  assert.equal(DEFAULTS.ignoreCase,true);
  assert.throws(()=>audit(rows,{factor:-1}));
});

test('Compare compatible units and flag ambiguous packaging or missing units', () => {
  const specs = [
    ['1000mg','1g'],['1米','100 cm'],['10件','10 pcs'],['0.2公斤','200 g'],
    ['1包','1box'],['10克','10mL'],['3','3pcs'],['10x2','20 pcs'],['','']
  ];
  const flags = audit(specs.map(([a,b],i)=>[String(i),'中','en',a,b,'1'])).map(r=>r.notes);
  assert.deepEqual(flags,[[],[],[],[],['specType'],['specType'],['cnUnit'],['cnUnknown'],['cnMissing','enMissing']]);
});

test('Price checks use valid positive prices only and respect the median boundaries', () => {
  const check = (amounts,factor=5) => audit(amounts.map((p,i)=>[String(i),'中','en','1g','1g',String(p)]),{factor}).map(r=>r.price);
  assert.deepEqual(check([0,-1,'1.234','1e2','','.1','10.00']),[true,true,true,true,true,true,false]);
  assert.deepEqual(check([1,1,1,999]),[false,false,false,false]);
  assert.deepEqual(check([1,2,10,10,10,50,51]),[true,false,false,false,false,false,true]);
  assert.deepEqual(check([1,5,5,5,30,0],0),[false,false,false,false,false,true]);
});

test('CSV export neutralizes leading formulas and quotes every field', () => {
  const row=['\u200b＝2+2','  @X','+cmd','-1','\ttab','="a","b"'];
  const records=audit([row]);
  const csv=toCSV(records,'zh');
  assert.ok(csv.startsWith('\uFEFF"序号"'));
  for (const value of row) assert.ok(csv.includes("\"'"+value.replace(/"/g,'""')+'"'));
  assert.match(csv,/单价无效/);
  assert.match(toCSV(records,'en'),/Invalid price/);
  assert.deepEqual(row,records[0].row);
});
