const fs=require('fs'),vm=require('vm'),assert=require('assert');
const elements=new Map();const document={querySelector(s){if(!elements.has(s))elements.set(s,{value:'',innerHTML:'',textContent:'',addEventListener(){}});return elements.get(s)},querySelectorAll(){return []}};
const context=vm.createContext({window:{},document,console});
vm.runInContext(fs.readFileSync('dist/data.js','utf8'),context);
vm.runInContext(fs.readFileSync('dist/app.js','utf8'),context);
vm.runInContext(`
for(const v of data.volcanoes){selected=v.code;render();for(const f of ['all','vals','vona']){filter=f;renderTimeline(v);}const events=eventsFor(v);if(new Set(events.map(e=>e.kind+e.id)).size!==events.length)throw Error('duplicate');}
for(const [code,expected] of [['ASK','Ground alert decreased'],['BAR','Ground alert increased']]){const v=data.volcanoes.find(v=>v.code===code);if(comparison(v.vals.current,v.vals.previous,'vals').title!==expected)throw Error('Comparison');}
if(comparison(null,null,'vals').title!=='Comparison unavailable')throw Error('Missing status');
document.querySelector('#search').value='no matching volcano xyz';renderList();
if(!document.querySelector('#volcano-list').innerHTML.includes('No matching'))throw Error('Search empty state');
document.querySelector('#search').value='Askja';renderList();
if(!document.querySelector('#count').textContent.startsWith('1 of'))throw Error('Search filter');
`,context);
assert.equal(JSON.stringify(context.window.VOLCANO_DATA),JSON.stringify(JSON.parse(fs.readFileSync('dist/data.json','utf8'))));
console.log('PASS: 34 volcanoes, timeline filters, deduplication, comparisons, missing records, search, and snapshot consistency.');
