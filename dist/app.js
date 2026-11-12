'use strict';
const data=window.VOLCANO_DATA;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date=v=>v?new Date(v).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}):'Not supplied';
const fullDate=v=>v?new Date(v).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})+' UTC':'Not supplied';
const api='https://api.vedur.is/volcanoes';
let selected='REY',filter='all';
const color=r=>r?.alert_level_info?.code_en?.toLowerCase()||r?.aviation_color?.code?.toLowerCase()||'unknown';
const safeColor=r=>['green','yellow','orange','red'].includes(color(r))?color(r):'unknown';
const label=r=>r?.alert_level_info?`Level ${r.alert_level_info.level} · ${r.alert_level_info.code_en}`:r?.aviation_color?.code||'Not supplied';
const description=r=>r?.alert_level_info?.description_en||r?.aviation_color?.description_en||'No status record was supplied in this snapshot.';
function comparison(current,previous,kind){
 if(!current||!previous)return {title:'Comparison unavailable',text:'Both a current and a previous record are needed.'};
 const a=kind==='vals'?previous.alert_level_info?.level:previous.aviation_color?.code;
 const b=kind==='vals'?current.alert_level_info?.level:current.aviation_color?.code;
 if(a==null||b==null)return {title:'Comparison unavailable',text:'One of the status values is missing.'};
 let title=a===b?'Status unchanged':kind==='vals'?(b>a?'Ground alert increased':'Ground alert decreased'):'Aviation colour changed';
 return {title,text:`${label(previous)} → ${label(current)}`,dates:`${date(previous.published_at)} → ${date(current.published_at)}`};
}
function eventsFor(v){
 const result=[];
 for(const kind of ['vals','vona']){
  const t=v[kind]||{};const seen=new Set();
  for(const r of [t.current,t.previous,...(t.history||[])]){
   if(!r||seen.has(r.id))continue;seen.add(r.id);result.push({...r,kind});
  }
 }
 return result.sort((a,b)=>new Date(b.published_at)-new Date(a.published_at));
}
function renderList(){
 const q=document.querySelector('#search').value.trim().toLocaleLowerCase();
 const list=data.volcanoes.filter(v=>(v.name+' '+v.code+' '+(v.alt_name||'')).toLocaleLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name));
 document.querySelector('#count').textContent=`${list.length} of ${data.volcanoes.length} volcanoes · dots show ground alert`;
 document.querySelector('#volcano-list').innerHTML=list.length?list.map(v=>`<button class="volcano-option ${v.code===selected?'selected':''}" data-code="${esc(v.code)}" aria-pressed="${v.code===selected}"><span><strong>${esc(v.name)}</strong><small>${esc(v.zone?.name_en||v.country?.name_en||'Location not supplied')}</small></span><span class="statusdot ${safeColor(v.vals?.current)}" title="${esc(label(v.vals?.current))}"></span></button>`).join(''):'<p class="empty">No matching volcanoes. Try another name.</p>';
}
function card(v,kind){
 const t=v[kind]||{},c=t.current,p=t.previous,isGround=kind==='vals',change=comparison(c,p,kind);
 return `<article class="card"><div class="cardtop"><h3>${isGround?'GROUND ACTIVITY':'AVIATION STATUS'}</h3><span class="badge">${isGround?'VALS':'VONA'}</span></div><div class="status"><span class="statusdot ${safeColor(c)}"></span>${esc(label(c))}</div><p class="meaning">${esc(description(c))}</p><p class="date">Published ${esc(fullDate(c?.published_at))}</p>${c?`<a href="${api}/${kind}/${encodeURIComponent(c.id)}" target="_blank" rel="noopener">Read official notice (JSON) ↗</a>`:''}<div class="change"><strong>${esc(change.title)}</strong><p>${esc(change.text)}</p>${change.dates?`<p>${esc(change.dates)}</p>`:''}</div></article>`;
}
function renderTimeline(v){
 const all=eventsFor(v),events=all.filter(r=>filter==='all'||r.kind===filter);
 document.querySelector('#timeline-note').textContent=`${events.length} unique returned notices shown · Newest first · Publication dates in UTC. This is notice history, not a list of eruptions; archive completeness is not verified.`;
 document.querySelector('#timeline').innerHTML=events.length?events.map(r=>`<article class="event"><time datetime="${esc(r.published_at)}">${esc(date(r.published_at))}</time><div class="eventline"><span class="statusdot ${safeColor(r)}"></span></div><div><h3>${r.kind==='vals'?'Ground alert':'Aviation notice'} · ${esc(label(r))}</h3><p>${esc(description(r))}</p><a href="${api}/${r.kind}/${encodeURIComponent(r.id)}" target="_blank" rel="noopener">Official record #${esc(r.id)} ↗</a></div></article>`).join(''):'<div class="empty">No notices are included for this selection.</div>';
 document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===filter);b.setAttribute('aria-pressed',b.dataset.filter===filter);});
}
function render(){
 const v=data.volcanoes.find(v=>v.code===selected)||data.volcanoes[0];selected=v.code;
 const coords=v.geom_point?.coordinates;
 document.querySelector('#volcano').innerHTML=`<div class="volcano-heading"><div><h2>${esc(v.name)}</h2><p>${esc(v.country?.name_en)} · ${esc(v.zone?.name_en||'Zone not supplied')}${coords?` · ${Number(coords[1]).toFixed(2)}°, ${Number(coords[0]).toFixed(2)}°`:''}</p></div><a class="source-link" href="${api}/volcanoes/${encodeURIComponent(v.code)}" target="_blank" rel="noopener">Source record ↗</a></div><div class="cards">${card(v,'vals')}${card(v,'vona')}</div><div class="explanation"><h3>Two statuses, two different questions.</h3><p>Ground alerts describe activity and potential hazards around the volcano. Aviation colours describe volcanic activity relevant to aircraft. They can differ. A change in colour alone does not explain why activity changed; read the original notice for context.</p></div><div class="sectionhead"><h2>A timeline of official updates</h2><div class="tabs" aria-label="Filter notice history"><button data-filter="all">All updates</button><button data-filter="vals">Ground</button><button data-filter="vona">Aviation</button></div></div><p id="timeline-note" class="timeline-note"></p><div id="timeline" class="timeline"></div><details><summary>How to read this prototype</summary><p>Each volcano has a catalogue record. The cards use its current and previous notices exactly as returned by IMO. The timeline combines current, previous and history records and removes repeated notice IDs within each notice type. Comparisons are calculated from the recorded levels; explanations use the supplied English descriptions.</p><p>Snapshot downloaded ${esc(fullDate(data.source.retrieved_at_utc))}. Nothing refreshes automatically. A missing record means information was not supplied, rather than a normal status. All dates are shown in UTC.</p><p><a href="https://en.vedur.is/earthquakes-and-volcanism/volcanoes/volcano-alert-level-system/" target="_blank" rel="noopener">Learn about the official alert systems ↗</a></p></details>`;
 renderTimeline(v);renderList();
}
document.querySelector('#retrieved').textContent=fullDate(data.source.retrieved_at_utc);
document.querySelector('#search').addEventListener('input',renderList);
document.querySelector('#volcano-list').addEventListener('click',e=>{const b=e.target.closest('[data-code]');if(b){selected=b.dataset.code;filter='all';render();}});
document.querySelector('#volcano').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){filter=b.dataset.filter;renderTimeline(data.volcanoes.find(v=>v.code===selected));}});
render();
