'use strict';

// No dependencies. The parser and rules also run under Node without a DOM.
const DEFAULTS = Object.freeze({ignoreCase:true, requireNames:true, compareSpecs:true, factor:5});
const COLUMNS = {
  en: ['SKU','Chinese name','English name','Chinese spec','English spec','Unit price'],
  zh: ['SKU','中文名','英文名','中文规格','英文规格','单价']
};
const EXAMPLE = [
  ['TEA-01','白桃茶','Peach tea','500 毫升','0.5 L','12.50'],
  ['SN-02','芝麻饼','Sesame crackers','200 克','250 g','18.90'],
  ['sn-02','芝麻饼','Sesame crackers','200 克','200 g','18.90'],
  ['TO-03','棉柔巾','Cotton wipes','80 件','80','15.00'],
  ['TEA-04','茉莉茶','Jasmine tea','1 升','1000 mL','1599.00'],
  ['SP-05','海盐','Sea salt','250 克','250 ml','0'],
  ['TO-06','收纳袋','Storage bags','10 个','10 pcs','22.00'],
  ['SP-07','胡椒粉','Ground pepper','0.1 千克','100 g','19.80']
];
const MESSAGES = {
  services: ['Help & customization','使用与定制'],
  title: ['Check your bilingual catalog','中英文商品目录核对'],
  subtitle: ['Catch duplicate SKUs, conflicting measurements and unusual prices before you publish.','上架前找出重复货号、中英文规格冲突和异常价格。'],
  local: ['Runs locally · No uploads','本地处理 · 无需上传'],
  catalog: ['Catalog data','商品数据'],
  fiction: ['Fictional sample','虚构样例'],
  example: ['Load sample','载入样例'],
  clear: ['Clear','清空'],
  pick: ['Choose CSV or TSV','选择 CSV 或 TSV'],
  drop: ['Drop a file here or paste a table below','拖入文件，或在下方粘贴表格'],
  template: ['Download template','下载空白模板'],
  run: ['Run checks','开始核对'],
  rules: ['Rule preset','校验规则预设'],
  saveAs: ['Save preset','保存预设'],
  remove: ['Delete','删除'],
  ignoreCase: ['Ignore SKU letter case','SKU 不区分字母大小写'],
  requireNames: ['Require both product names','要求中英文名称齐全'],
  compareSpecs: ['Compare quantities and units','比较规格数值和单位'],
  factor: ['Price range around median','相对中位数的价格倍数'],
  off: ['Off','关闭'],
  range: ['Flag prices below 1/{0} or above {0}× the median of at least 5 valid prices.','有效单价至少 5 条时，标记低于中位数 1/{0} 或高于中位数 {0} 倍的价格。'],
  base: ['Unit prices must still be positive, with up to two decimal places.','仍会检查单价是否为正数且最多两位小数。'],
  report: ['Check results','核对结果'],
  search: ['Search SKU or name','搜索 SKU 或商品名'],
  export: ['Export CSV','导出 CSV'],
  scope: ['Exports only the rows in view.','仅导出筛选后的记录。'],
  progress: ['Showing {0} of {1} rows','当前显示 {0} 行，共 {1} 行'],
  ready: ['Paste or import a table to begin.','请先粘贴表格或导入文件。'],
  stale: ['Run checks to refresh the report.','数据已变更，请重新核对。'],
  none: ['No matching rows.','未找到符合条件的记录。'],
  name: ['Product name','商品名称'],
  specCN: ['Chinese spec','中文规格'],
  specEN: ['English spec','英文规格'],
  unitPrice: ['Unit price','单价'],
  flags: ['Findings','核对结果'],
  serial: ['Row','序号'],
  all: ['All rows','全部记录'],
  review: ['For review','待复核'],
  duplicate: ['Duplicates','重复 SKU'],
  price: ['Price issues','价格问题'],
  spec: ['Spec issues','规格问题'],
  clearRows: ['Passed','通过检查'],
  guide: ['File format, check limits and CSV safety','文件格式、检查范围与导出说明'],
  guideInput: ['Use UTF-8 CSV or TSV with six columns, up to 2 MiB and 2,000 data rows. With the template headers, columns can be reordered. Without headers, keep the order shown above. SKUs are trimmed and normalized for character width. Every row in a duplicate group is marked. Counts can overlap.','请使用 UTF-8 编码的六列 CSV 或 TSV，最多 2 MiB、2,000 条商品。使用模板表头时可调整列顺序，无表头时请保持上方顺序。货号忽略首尾空格、统一全半角。同组重复货号全部标记，各类问题行数可能重叠。'],
  guideSpecs: ['Compares one positive quantity per field in mg, g, kg, mL, L, mm, cm, m, pieces, boxes or packs and their Chinese equivalents. Check bundles and unsupported units manually. This tool does not translate or verify product names.','每个规格字段支持一个正数及单位，可识别毫克、克、千克、毫升、升、毫米、厘米、米、个、件、盒、包及相应英文。组合包装和未支持的单位需人工复核。本工具不翻译或验证商品名称是否正确。'],
  guidePrice: ['Use one currency and a period for decimals. Omit currency signs and thousands separators. Unit prices must be positive with at most two decimal places. Compare similar products in each batch. Outlier flags are suggestions for review, not market valuations.','同批商品请用同一币种和英文小数点，省略货币符号与千位分隔符。单价须为正数且最多两位小数。同类商品分批检查更可靠。偏离中位数仅供排查，不代表市场估价。'],
  guideSafety: ['CSV exports contain original fields and findings. Fields that could start spreadsheet formulas are prefixed with an apostrophe. Import SKU as text to preserve leading zeros. Review a copy before using it. Use only authorized, de-identified data.','CSV 含原字段及核对结果。疑似表格公式的字段会在开头添加英文单引号。导入时将 SKU 设为文本以保留前导零。请使用副本并人工抽查，仅处理获授权且去标识化的数据。'],
  privacy: ['No login or analytics. Only presets you save are stored in this browser.','免登录，无访问统计。仅主动保存的规则预设存入本浏览器。'],
  aliasHint: ['Use a short alias, without customer details. Only the alias and rules are saved on this device.','请用简短代号，不填写客户资料。此设备只保存代号和规则。'],
  alias: ['Preset alias','预设代号'],
  cancel: ['Cancel','取消'],
  confirm: ['Save','保存'],
  defaults: ['Standard checks','标准检查'],
  custom: ['Unsaved settings','未保存的规则'],
  removed: ['Preset deleted. Standard checks restored.','预设已删除，已恢复标准检查。'],
  saved: ['Rules saved in this browser.','规则已保存至本浏览器。'],
  saveError: ['Local storage is unavailable. Checks still work.','本地存储不可用，仍可正常核对。'],
  nameError: ['Enter a unique alias (1–32 characters).','请输入不重复的代号，长度为 1 至 32 个字符。'],
  deleteConfirm: ['Delete this preset from this browser?','确定从本浏览器删除此预设吗？'],
  replace: ['Replace the current table?','确定替换当前表格吗？'],
  loading: ['Reading file…','正在读取文件…'],
  badFile: ['Choose one UTF-8 CSV or TSV file.','请选择单个 UTF-8 编码的 CSV 或 TSV 文件。'],
  tooLarge: ['Split the file into batches of up to 2 MiB.','文件过大，请拆分为每批最多 2 MiB。'],
  tooMany: ['Use up to 2,000 data rows per batch.','每批最多 2,000 条商品记录。'],
  noData: ['No product rows found.','未找到商品记录。'],
  badColumns: ['Record {0} must have six columns. Check delimiters and quotes.','第 {0} 个非空记录应有六列，请检查分隔符和引号。'],
  badHeader: ['Unrecognized or repeated column headings. Use the template.','表头未识别或存在重复列，请按模板填写。'],
  badQuotes: ['Check the placement of double quotes.','请检查双引号是否成对、位置是否正确。'],
  skuMissing: ['Missing SKU','SKU 缺失'],
  skuRepeat: ['Duplicate SKU','重复 SKU'],
  nameMissing: ['Missing name','名称缺失'],
  priceInvalid: ['Invalid price','单价无效'],
  priceOutlier: ['Price outlier','偏离中位数'],
  cnMissing: ['Missing Chinese spec','中文规格缺失'],
  enMissing: ['Missing English spec','英文规格缺失'],
  cnUnit: ['Missing Chinese unit','中文单位缺失'],
  enUnit: ['Missing English unit','英文单位缺失'],
  cnUnknown: ['Review Chinese spec','中文规格待核'],
  enUnknown: ['Review English spec','英文规格待核'],
  specType: ['Incompatible units','单位类型不一致'],
  specQuantity: ['Different quantities','规格数值不一致'],
  ok: ['Passed','通过检查']
};
function translate(lang, key, ...values) {
  const text = MESSAGES[key]?.[lang === 'zh' ? 1 : 0] ?? key;
  return text.replace(/\{(\d+)\}/g, (_, i) => values[i] ?? '');
}
const MAX_BYTES = 2 * 1024 * 1024;
const normalize = s => s.normalize('NFKC').trim().toLowerCase();
const headerNames = [
  ['sku','货号','商品编码'], ['中文名','中文名称','chinesename','namecn','namezh'],
  ['英文名','英文名称','englishname','nameen'], ['中文规格','chinesespec','speccn','speczh'],
  ['英文规格','englishspec','specen'], ['单价','价格','price','unitprice']
];
function parseGrid(input, lang = 'en') {
  const fail = (code, ...values) => { throw new Error(translate(lang,code,...values)); };
  if (input.length > MAX_BYTES || new TextEncoder().encode(input).length > MAX_BYTES) fail('tooLarge');
  if (input.includes('\0')) fail('badFile');
  const text = input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
  // Count separators outside quoted fields in the first nonempty record.
  let sep = ',', inside = false, hasContent = false;
  for (let i=0; i<text.length; i++) {
    const ch = text[i];
    if (ch === '"') inside = !inside;
    if (inside) continue;
    if (ch === '\t') { sep = '\t'; break; }
    if (ch === '\n' && hasContent) break;
    if (ch.trim()) hasContent = true;
  }
  let quoted = false, closed = false, field = '', row = [];
  const rows = [];
  function pushCell() {
    if (row.length === 6) fail('badColumns', rows.length + 1);
    row.push(field);
    field = '';
    closed = false;
  }
  function pushRow() {
    pushCell();
    if (row.some(v => v.trim())) {
      if (row.length !== 6) fail('badColumns', rows.length + 1);
      rows.push(row);
      if (rows.length > 2001) fail('tooMany');
    }
    row = [];
  }
  for (let i=0; i<text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i+1] === '"') { field += '"'; i++; }
      else if (c === '"') { quoted = false; closed = true; }
      else field += c;
    } else if (c === sep) pushCell();
    else if (c === '\n') pushRow();
    else if (closed) fail('badQuotes');
    else if (c === '"' && !field) quoted = true;
    else field += c;
  }
  if (quoted) fail('badQuotes');
  pushRow();
  if (!rows.length) fail('noData');
  const index = rows[0].map(s => {
    const name = normalize(s).replace(/[\s_-]/g,'');
    return headerNames.findIndex(list => list.includes(name));
  });
  if (index.filter(n => n >= 0).length >= 3 || (index.includes(0) && index.includes(5))) {
    if (index.includes(-1) || new Set(index).size !== 6) fail('badHeader');
    rows.shift();
    if (!rows.length) fail('noData');
    return rows.map(values => headerNames.map((_, i) => values[index.indexOf(i)]));
  }
  if (rows.length > 2000) fail('tooMany');
  return rows;
}

const units = new Map();
for (const [type,scale,aliases] of [
  ['mass',1,'毫克 mg'], ['mass',1000,'克 g gram grams'], ['mass',1000000,'公斤 千克 kg kilogram kilograms'],
  ['volume',1,'毫升 ml'], ['volume',1000,'升 l liter liters litre litres'],
  ['length',1,'毫米 mm'], ['length',10,'厘米 cm'], ['length',1000,'米 m'],
  ['count',1,'件 个 pc pcs piece pieces'], ['box',1,'盒 box boxes'], ['pack',1,'包 pack packs']
]) {
  for (const alias of aliases.split(' ')) units.set(alias,[type,scale]);
}
function specOf(raw, prefix) {
  const value = normalize(raw);
  if (!value) return {error:prefix+'Missing'};
  const match = value.match(/^(\d+(?:\.\d+)?)\s*([a-z\u4e00-\u9fff]*)$/u);
  if (match && !match[2]) return {error:prefix+'Unit'};
  const unit = match && units.get(match[2]);
  if (!unit) return {error:prefix+'Unknown'};
  const n = Number(match[1]) * unit[1];
  if (!(n>0 && n<=Number.MAX_SAFE_INTEGER)) return {error:prefix+'Unknown'};
  return {type:unit[0], n};
}
function priceOf(raw) {
  const value = normalize(raw), n = Number(value);
  return /^\d+(?:\.\d{1,2})?$/.test(value) && n>0 && n<=Number.MAX_SAFE_INTEGER/100 ? n : null;
}
function validRules(rules) {
  return !!rules && [0,2,3,5,10].includes(rules.factor)
    && ['ignoreCase','requireNames','compareSpecs'].every(key => typeof rules[key] === 'boolean');
}
function audit(rows, rules = DEFAULTS) {
  const config = {...DEFAULTS,...rules};
  if (!validRules(config)) throw new Error('Invalid rule settings');
  const skuOf = raw => config.ignoreCase ? normalize(raw) : raw.normalize('NFKC').trim();
  const counts = new Map(), prices = [];
  for (const row of rows) {
    const sku = skuOf(row[0]);
    counts.set(sku,(counts.get(sku)||0)+1);
    const p = priceOf(row[5]);
    if (p !== null) prices.push(p);
  }
  prices.sort((a,b) => a-b);
  const len = prices.length;
  const median = len>=5 ? (prices[Math.floor((len-1)/2)] + prices[Math.floor(len/2)])/2 : null;
  return rows.map((row,i) => {
    const sku = skuOf(row[0]), notes = [];
    const duplicate = !!sku && counts.get(sku)>1;
    if (!sku) notes.push('skuMissing');
    else if (duplicate) notes.push('skuRepeat');
    if (config.requireNames && (!row[1].trim() || !row[2].trim())) notes.push('nameMissing');
    const p = priceOf(row[5]), factor = config.factor;
    const price = p===null || (factor>0 && median!==null && (p<median/factor || p>median*factor));
    if (price) notes.push(p===null ? 'priceInvalid' : 'priceOutlier');
    const before = notes.length;
    if (config.compareSpecs) {
      const a = specOf(row[3],'cn'), b = specOf(row[4],'en');
      if (a.error) notes.push(a.error);
      if (b.error) notes.push(b.error);
      if (!a.error && !b.error) {
        if (a.type!==b.type) notes.push('specType');
        else if (Math.abs(a.n-b.n)>1e-10*Math.max(a.n,b.n)) notes.push('specQuantity');
      }
    }
    return {row,index:i+1,notes,duplicate,price,spec:notes.length!==before};
  });
}
function csvField(value) {
  let s = String(value);
  if (/^[\s\p{Cf}\p{Cc}]*[=+@-]/u.test(s.normalize('NFKC')) || /^[\t\r\n]/.test(s)) s = "'"+s;
  return '"'+s.replace(/"/g,'""')+'"';
}
function serialize(rows) {
  return '\uFEFF'+rows.map(row => row.map(csvField).join(',')).join('\r\n')+'\r\n';
}
function toCSV(records, lang = 'en') {
  const t = key => translate(lang,key);
  return serialize([
    [t('serial'),...COLUMNS[lang],t('flags')],
    ...records.map(r => [r.index,...r.row,r.notes.map(t).join(' / ') || t('ok')])
  ]);
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {parseGrid,audit,toCSV,DEFAULTS,translate,COLUMNS,EXAMPLE,MAX_BYTES};
}

if (typeof document !== 'undefined') initialize();

function initialize() {
  const $ = id => document.getElementById(id);
  const storageKey = 'catalog-lint.presets.v1';
  const filters = ['all','review','duplicate','price','spec','clearRows'];
  let lang = /^zh/i.test(navigator.language) ? 'zh' : 'en';
  let results = [], filter = 'all', sample = false, problem = '', readId = 0;
  const t = (key,...values) => translate(lang,key,...values);
  const demoText = () => [COLUMNS[lang],...EXAMPLE].map(row=>row.join('\t')).join('\n');
  function rules() {
    return {
      ignoreCase: $('ignoreCase').checked, requireNames: $('requireNames').checked,
      compareSpecs: $('compareSpecs').checked, factor: Number($('factor').value)
    };
  }
  function applyRules(values) {
    for (const key of ['ignoreCase','requireNames','compareSpecs']) $(key).checked = values[key];
    $('factor').value = values.factor;
    refreshRules();
  }
  function refreshRules() {
    const factor = rules().factor;
    $('rule-hint').textContent = factor ? t('range',factor) : t('base');
    $('remove-preset').disabled = !/^\d+$/.test($('presets').value);
    if (results.length) results = audit(results.map(r=>r.row),rules());
    render();
  }

  // The only persisted values are the alias and the four rule settings.
  let presets = [];
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (Array.isArray(raw)) presets = raw.filter(p => p && typeof p.alias==='string' && validRules(p.rules));
  } catch { $('preset-state').textContent = t('saveError'); }
  function refreshPresets(choice) {
    const list = $('presets');
    list.replaceChildren(new Option(t('defaults'),'default'));
    presets.forEach((p,i) => list.add(new Option(p.alias,String(i))));
    if (choice==='custom') list.add(new Option(t('custom'),'custom'));
    list.value = choice;
    $('remove-preset').disabled = !/^\d+$/.test(choice);
  }
  function persist(next) {
    try {
      localStorage.setItem(storageKey,JSON.stringify(next));
      presets = next;
      return true;
    } catch { return false; }
  }
  $('options').onchange = () => {
    $('preset-state').textContent = '';
    refreshPresets('custom');
    refreshRules();
  };
  $('presets').onchange = e => {
    $('preset-state').textContent = '';
    const choice = e.target.value;
    refreshPresets(choice);
    applyRules(presets[choice]?.rules ?? DEFAULTS);
  };
  $('remove-preset').onclick = () => {
    const i = Number($('presets').value);
    if (!presets[i] || !confirm(t('deleteConfirm'))) return;
    if (!persist(presets.filter((_,n)=>n!==i))) {
      $('preset-state').textContent = t('saveError');
      return;
    }
    refreshPresets('default');
    applyRules(DEFAULTS);
    $('preset-state').textContent = t('removed');
  };
  $('save-preset').onclick = () => {
    $('alias').value = '';
    $('alias-error').textContent = '';
    $('dialog').showModal();
    $('alias').focus();
  };
  $('cancel').onclick = () => $('dialog').close();
  $('alias').onkeydown = event => { if (event.key==='Enter') $('confirm').click(); };
  $('confirm').onclick = () => {
    const alias = $('alias').value.trim();
    if (!alias || alias.length>32 || presets.some(p=>normalize(p.alias)===normalize(alias))) {
      $('alias-error').textContent = t('nameError');
      return;
    }
    if (!persist([...presets,{alias,rules:rules()}])) {
      $('alias-error').textContent = t('saveError');
      return;
    }
    $('dialog').close();
    refreshPresets(String(presets.length-1));
    $('preset-state').textContent = t('saved');
  };

  function matches(record,key) {
    if (key==='all') return true;
    if (key==='review') return record.notes.length>0;
    if (key==='clearRows') return !record.notes.length;
    return record[key];
  }
  function visible() {
    const query = normalize($('search').value);
    return results.filter(r => matches(r,filter) && (!query || r.row.slice(0,3).some(v=>normalize(v).includes(query))));
  }
  function render() {
    $('sample-tag').hidden = !sample;
    $('error').textContent = problem;
    const rows = visible();
    $('status').textContent = results.length ? t('progress',rows.length,results.length) : t($('source').value ? 'stale' : 'ready');
    $('empty').textContent = results.length ? t('none') : $('status').textContent;
    $('empty').hidden = !!rows.length;
    $('export').disabled = !rows.length;
    for (const button of $('filters').children) {
      const key = button.dataset.filter;
      button.setAttribute('aria-pressed',String(filter===key));
      button.lastChild.textContent = results.filter(r=>matches(r,key)).length;
    }
    const fragment = document.createDocumentFragment();
    for (const r of rows) {
      const [sku,cn,en,a,b,p] = r.row, tr = document.createElement('tr');
      for (const val of [r.index,sku,cn,a,b,p]) {
        const td = document.createElement('td');
        td.textContent = String(val).trim() || '—';
        tr.append(td);
      }
      const sub = document.createElement('small');
      sub.textContent = en.trim() || '—';
      tr.children[2].append(sub);
      ['specCN','specEN','unitPrice'].forEach((key,i)=>tr.children[i+3].dataset.label = t(key));
      const td = document.createElement('td');
      for (const code of r.notes.length ? r.notes : ['ok']) {
        const flag = document.createElement('span');
        flag.className = 'badge '+(code==='ok' ? 'ok' : code.startsWith('price') ? 'price' : /^(sku|name)/.test(code) ? 'sku' : 'spec');
        flag.textContent = t(code);
        td.append(flag);
      }
      tr.append(td);
      fragment.append(tr);
    }
    $('rows').replaceChildren(fragment);
  }
  function localize() {
    document.documentElement.lang = lang==='zh' ? 'zh-CN' : 'en';
    document.title = 'Catalog Lint · '+t('title');
    document.querySelectorAll('[data-i]').forEach(el => el.textContent=t(el.dataset.i));
    $('language').textContent = lang==='zh' ? 'English' : '中文';
    $('repo').textContent = lang==='zh' ? '查看源码 ↗' : 'Public source ↗';
    $('columns').textContent = COLUMNS[lang].join('  /  ');
    $('source').placeholder = COLUMNS[lang].join('\t');
    $('search').placeholder = t('search');
    $('search').setAttribute('aria-label',t('search'));
    $('filters').setAttribute('aria-label',t('report'));
    $('filters').replaceChildren(...filters.map(key=>{
      const button = document.createElement('button');
      button.dataset.filter = key;
      button.append(t(key),document.createElement('strong'));
      button.onclick = () => { filter=key; render(); };
      return button;
    }));
    if (sample) $('source').value = demoText();
    refreshPresets($('presets').value || 'default');
    refreshRules();
  }
  function resetView() {
    filter = 'all';
    $('search').value = '';
    results = [];
    problem = '';
  }
  function check() {
    ++readId;
    resetView();
    try {
      results = audit(parseGrid($('source').value,lang),rules());
    } catch (err) { problem = err.message; }
    render();
  }
  function replaceAllowed() {
    return sample || !$('source').value.trim() || confirm(t('replace'));
  }
  function loadDemo() {
    sample = true;
    $('source').value = demoText();
    check();
  }
  $('language').onclick = () => {
    lang = lang==='zh' ? 'en' : 'zh';
    $('preset-state').textContent = '';
    const invalid = !!problem && !results.length;
    problem = '';
    localize();
    if (invalid && $('source').value) check();
  };
  $('source').oninput = () => { ++readId; sample=false; resetView(); render(); };
  $('clear').onclick = () => {
    $('source').value = '';
    $('source').oninput();
    $('source').focus();
  };
  $('demo').onclick = () => { if (replaceAllowed()) loadDemo(); };
  $('run').onclick = check;
  $('search').oninput = render;

  async function importFile(files) {
    const id = ++readId;
    const file = files[0];
    if (files.length!==1 || !/\.(csv|tsv)$/i.test(file.name)) {
      problem=t('badFile'); render(); return;
    }
    if (file.size>MAX_BYTES) { problem=t('tooLarge'); render(); return; }
    if (!replaceAllowed()) return;
    $('status').textContent = t('loading');
    try {
      const text = new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if (id!==readId) return;
      sample = false;
      $('source').value = text;
      check();
    } catch {
      if (id===readId) { problem=t('badFile'); render(); }
    }
  }
  $('pick').onclick = () => $('file').click();
  $('file').onchange = e => {
    const files = Array.from(e.target.files);
    e.target.value = '';
    if (files.length) importFile(files);
  };
  for (const name of ['dragover','drop']) {
    document.addEventListener(name,event=>{
      if (!event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      if (name==='dragover') $('drop').classList.add('over');
      else {
        $('drop').classList.remove('over');
        importFile(Array.from(event.dataTransfer.files));
      }
    });
  }
  document.addEventListener('dragleave',e=>{
    if (!e.relatedTarget) $('drop').classList.remove('over');
  });
  function download(text,filename) {
    const link=document.createElement('a');
    const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
    link.href=url;
    link.download=filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  $('template').onclick = () => download(serialize([COLUMNS[lang]]),'catalog-template.csv');
  $('export').onclick = () => {
    const selected = visible();
    if (selected.length) download(toCSV(selected,lang),'catalog-lint-'+filter+'-'+selected.length+'.csv');
  };

  applyRules(DEFAULTS);
  localize();
  loadDemo();
}
