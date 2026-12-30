'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const articleImage=p=>p.originalImage;
const articleAlt=p=>p.originalImages?.[0]?.alt||'Artwork accompanying '+p.title;
const series={
 'Poof Dirt Curse':{detail:'A fiction series featuring Pen Man and Mama.'},
 'Fallen Angel ICU':{detail:'The original entry, the series collection, and related posts.'},
 'Excarnation Destination':{detail:'The original entry and the Returns series.'},
 'California Portraitures':{detail:'Three portraits: Alekos Discoupolous, Candy Apple Bo and Woodstock.'}
};
const seriesImages={
 'Poof Dirt Curse':{src:'assets/article-009-01.webp',alt:'Jaye B.’s artwork from The Poof Dirt Curse: Sodium Polyacyrlate II',credit:'Artwork by Jaye B.'},
};
const oldestFirst=(a,b)=>a.date.localeCompare(b.date)||a.i-b.i;
const seriesPath=name=>'#archive?'+new URLSearchParams({view:'topic',series:name,order:'oldest'});
const seriesThemes={
 'Poof Dirt Curse':{className:'poof',label:'FICTION SERIES'},
 'Fallen Angel ICU':{className:'fallen',label:'SERIES & ADDENDA'},
 'Excarnation Destination':{className:'excarnation',label:'ORIGINAL & RETURNS'},
 'California Portraitures':{className:'portraits',label:'THREE PORTRAITS'}
};
function seriesCard(name,info){
 const entries=posts.filter(p=>p.group===name).sort(oldestFirst);
 const seriesArt=seriesImages[name];
 const theme=seriesThemes[name], url=seriesPath(name);
 const strip=name==='Poof Dirt Curse'?'The '+name:name;
 const rows=entries.slice(0,3).map((p,i)=>{
  const rest=p.title.startsWith(strip)?p.title.slice(strip.length).replace(/^[:\s]+/,''):'';
  const title=rest||(p.title===strip?'Opening entry':p.title);
  const cardUrl=url+'&story='+encodeURIComponent(p.i);
  return `<li><a href="${esc(cardUrl)}" aria-label="${esc(p.title+(p.status==='L'?' (members only)':''))}"><span>${esc(title)}</span>${p.status==='L'?'<small>Members only</small>':''}</a></li>`;
 }).join('');
 return `<article class="series-card guardian-series-card shelf-card shelf-${theme.className}">
  <div class="shelf-header">
   <div><p class="shelf-kicker">${theme.label}<span>${entries.length} entries</span></p>
   <h3><a href="${esc(url)}" data-series="${esc(name)}">${esc(name)}</a></h3>
   <p class="shelf-detail">${esc(info.detail)}</p></div>
   ${seriesArt?`<a class="shelf-photo" href="${esc(url)}" data-series="${esc(name)}" aria-label="Browse ${esc(name)}"><img src="${esc(seriesArt.src)}" alt="${esc(seriesArt.alt)}" width="320" height="240" loading="lazy"><span class="shelf-credit">${esc(seriesArt.credit)}</span></a>`:''}
  </div>
  <div class="shelf-index"><p class="shelf-index-label">Start here</p><ol>${rows}</ol></div>
  <a class="shelf-cta" href="${esc(url)}" data-series="${esc(name)}">Browse in reading order <span aria-hidden="true">→</span></a>
 </article>`;
}
const groupOrder=[...Object.keys(series),'Desert, wildlife & travel','Art, books & music','Journals & encounters','Personal essays & compassion','Eulogies & remembrances','Standalone fiction & satire','AI & creative technology','Faith, dreams & spiritual criticism','Politics, media & social commentary'];
let posts=[],state={view:'topic',group:'',order:'newest',availability:'all',q:'',page:1},currentList=[],readerId=null,readerQueue=[],lastTrigger=null;
const pageSize=20;
function dateLabel(s){return new Date(s+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});}
function excerpt(p){const t=p.summary||'';return t.length>155?t.slice(0,152).replace(/\s+\S*$/,'')+'…':t;}
const thumbStyles=['#452f54','#224356','#433921','#1d4750','#4a313a','#44462b'];
function tile(label,note){const n=[...label].reduce((sum,c)=>sum+c.codePointAt(0),0)%thumbStyles.length;return `<span class="archive-tile" style="--tile-color:${thumbStyles[n]}" ${note?'':'aria-hidden="true"'}><span class="tile-mark" aria-hidden="true">❖</span><span class="tile-name" aria-hidden="true">${esc(label)}</span>${note?'<span class="tile-note">No original image available</span>':''}</span>`;}
function thumb(p,cls){const src=articleImage(p);return `<button class="${cls}" data-story="${p.i}" aria-label="Open ${esc(p.title)}" ${src?'':'aria-description="No original image available"'}>${src?`<img loading="lazy" src="${esc(src)}" alt="${esc(articleAlt(p))}">`:tile(p.group,true)}</button>`;}
function card(p){return `<article class="story-card">${thumb(p,'thumb swirl')}<div class="story-info"><span class="story-meta">${dateLabel(p.date)}${p.status==='L'?' · Members only':''}</span><h3><button data-story="${p.i}">${esc(p.title)}</button></h3>${p.status==='P'&&p.summary?`<p>${esc(excerpt(p))}</p>`:''}</div></article>`;}
function selectSeries(name){state.group=name;state.q='';state.page=1;state.order='oldest';state.availability='all';$('#group').value=name;$('#search').value='';$('#order').value='oldest';$('#availability').value='all';render();$('#archive').scrollIntoView({behavior:motionPaused()?'instant':'smooth'});}
function filtered(){let a=posts.filter(p=>(!state.group||p.group===state.group)&&(state.availability==='all'||(state.availability==='public'?p.status==='P':p.status==='L'))&&(!state.q||`${p.title} ${p.group} ${p.summary}`.toLowerCase().includes(state.q.toLowerCase())));a.sort((a,b)=>{return state.order==='oldest'?oldestFirst(a,b):b.date.localeCompare(a.date)||a.i-b.i;});if(state.view==='topic'&&!state.group)a.sort((a,b)=>groupOrder.indexOf(a.group)-groupOrder.indexOf(b.group));return a;}
function saveLocation(){const p=new URLSearchParams({view:state.view,order:state.order});if(state.group)p.set('series',state.group);if(state.q)p.set('q',state.q);if(state.availability!=='all')p.set('availability',state.availability);if(state.page>1)p.set('page',state.page);history.replaceState(null,'',`#archive?${p}`);}
function render(){
 currentList=filtered();const pages=Math.max(1,Math.ceil(currentList.length/pageSize));state.page=Math.min(state.page,pages);const slice=currentList.slice((state.page-1)*pageSize,state.page*pageSize);
 $('#topic-view').classList.toggle('active',state.view==='topic');$('#date-view').classList.toggle('active',state.view==='date');$('#topic-view').setAttribute('aria-pressed',state.view==='topic');$('#date-view').setAttribute('aria-pressed',state.view==='date');
 const intro=$('#series-intro');intro.hidden=!series[state.group];if(!intro.hidden){const s=series[state.group];intro.innerHTML=`<h3>${esc(state.group)}</h3><p>${esc(s.detail)}</p>${state.group==='Poof Dirt Curse'?'<button class="text-link" id="public-poof">Show the four public stories</button>':''}`;}
 $('#results').textContent=`${currentList.length} ${currentList.length===1?'entry':'entries'}${state.group?' in '+state.group:''} · ${state.view==='topic'?'Grouped by topic':'In date order'}`;
 const buckets=[];for(const p of slice){const key=state.view==='topic'?p.group:new Date(p.date+'T12:00:00').toLocaleDateString('en-US',{month:'long',year:'numeric'});if(!buckets.length||buckets[buckets.length-1].key!==key)buckets.push({key,items:[]});buckets[buckets.length-1].items.push(p);}
 $('#catalogue').innerHTML=buckets.length?buckets.map(b=>`<h3 class="${state.view==='topic'?'topic-heading':'date-heading'}">${esc(b.key)}</h3><div class="story-grid">${b.items.map(card).join('')}</div>`).join(''):'<div class="empty"><h3>No stories found.</h3><p>Try another title, topic or availability filter.</p></div>';
 $('#page-label').textContent=`Page ${state.page} of ${pages}`;$('#previous').disabled=state.page<=1;$('#next').disabled=state.page>=pages;
 if($('#public-poof'))$('#public-poof').onclick=()=>{state.availability='public';state.page=1;$('#availability').value='public';render();};
 saveLocation();
}
function openStory(id,trigger){const p=posts.find(p=>p.i===id);if(!p)return;if(trigger){lastTrigger=trigger;readerQueue=series[p.group]?posts.filter(x=>x.group===p.group&&(state.group!==p.group||state.availability==='all'||x.status===(state.availability==='public'?'P':'L'))).sort(oldestFirst).map(x=>x.i):currentList.includes(p)?currentList.map(x=>x.i):posts.filter(x=>x.group===p.group).sort(oldestFirst).map(x=>x.i);}
 readerId=id;const pos=readerQueue.indexOf(id);$('#prev-story').disabled=pos<=0;$('#next-story').disabled=pos<0||pos>=readerQueue.length-1;
 const originals=p.originalImages||[];
 const original=originals.length>1?`<section class="article-gallery" aria-label="Original article images"><h3>More images from this article</h3><div class="article-gallery-grid">${originals.slice(1).map(im=>`<figure><a class="original-image-link" href="${esc(im.src)}" target="_blank" rel="noopener" aria-label="Open full image: ${esc(im.alt)}"><span class="original-image-frame"><img loading="lazy" src="${esc(im.src)}" alt="${esc(im.alt)}"></span></a>${im.alt&&!im.alt.startsWith('Original image accompanying')?`<figcaption>${esc(im.alt)}</figcaption>`:''}</figure>`).join('')}</div><p class="quiet">Select an image to view it at full size.</p></section>`:'';
 const image=articleImage(p)?`<a class="reader-main-image original-image-link" href="${esc(articleImage(p))}" target="_blank" rel="noopener" aria-label="Open full image for ${esc(p.title)}"><img src="${esc(articleImage(p))}" alt="${esc(articleAlt(p))}"></a>`:'';
 $('#reader-content').innerHTML=`<div class="reader-top${image?'':' reader-text-only'}">${image}<div><p class="eyebrow">${esc(p.group)}</p><h2 id="reader-title">${esc(p.title)}</h2><p class="story-meta">${dateLabel(p.date)}${p.status==='L'?' · Members only':''}</p></div></div><div class="reader-body">${p.status==='P'&&p.summary?`<p class="context">About this piece</p><p>${esc(p.summary)}</p>`:''}<a class="primary" href="${esc(p.url)}" target="_blank" rel="noopener">${p.status==='P'?'Read the original on Patreon':'View on Patreon'}</a>${artistLink(p)}${original}</div>`;
 if(!$('#reader').open){$('#reader').showModal();document.body.classList.add('modal-open');}$('#reader').scrollTop=0;
}
function closeReader(){if($('#reader').open)$('#reader').close();document.body.classList.remove('modal-open');lastTrigger?.focus({preventScroll:true});}
function motionPaused(){return document.body.classList.contains('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches;}
document.addEventListener('click',e=>{const s=e.target.closest('[data-series]');if(s&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();history.pushState(null,'',s.getAttribute('href'));selectSeries(s.dataset.series);return;}const b=e.target.closest('[data-story]');if(b)openStory(Number(b.dataset.story),b);});
$('#close-reader').onclick=closeReader;$('#reader').addEventListener('close',()=>{document.body.classList.remove('modal-open');});$('#reader').addEventListener('click',e=>{if(e.target===$('#reader')){const r=$('#reader').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeReader();}});
$('#prev-story').onclick=()=>{const pos=readerQueue.indexOf(readerId);if(pos>0)openStory(readerQueue[pos-1]);};$('#next-story').onclick=()=>{const pos=readerQueue.indexOf(readerId);if(pos<readerQueue.length-1)openStory(readerQueue[pos+1]);};
$('#topic-view').onclick=()=>{state.view='topic';render();};$('#date-view').onclick=()=>{state.view='date';render();};
for(const k of ['group','order','availability'])$('#'+k).addEventListener('change',e=>{state[k]=e.target.value;if(k==='group'&&series[state.group]){$('#order').value=state.order='oldest';}state.page=1;render();});
$('#search').addEventListener('input',e=>{state.q=e.target.value;state.page=1;render();});
$('#clear').onclick=()=>{state={view:state.view,group:'',order:'newest',availability:'all',q:'',page:1};$('#search').value='';$('#group').value='';$('#order').value='newest';$('#availability').value='all';render();};
for(const [button,change] of [['previous',-1],['next',1]])$('#'+button).onclick=()=>{state.page+=change;render();$('#archive').scrollIntoView({behavior:motionPaused()?'instant':'smooth'});};
const motionButton=$('#motion');
if(motionButton){motionButton.onclick=()=>{const paused=document.body.classList.toggle('paused');motionButton.textContent=paused?'Play motion':'Pause motion';motionButton.setAttribute('aria-pressed',paused);try{localStorage.setItem('jb-motion-paused',String(paused));}catch{}};}
try{if(localStorage.getItem('jb-motion-paused')==='true'){if(motionButton)motionButton.click();else document.body.classList.add('paused');}}catch{}
const featuredIds=[4,24,90,149,196];
function artistLink(p){
 return p.i===24 ? '<p><a class="text-link" href="https://paintyogayogi.com/">Explore Queen James’s artwork at Paint Yoga Yogi</a></p>' : '';
}
function guardianFeature(p){
 const label=esc(p.featureLabel);
 return `<article class="guardian-feature-card">
 ${thumb(p,'guardian-feature-art')}
 <div class="guardian-feature-copy"><p class="guardian-feature-label">${label}</p><h3><button data-story="${p.i}">${esc(p.title)}</button></h3>
 <p>${esc(p.summary)}</p>
 <a class="guardian-read" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="Read ${esc(p.title)} on Patreon">Read on Patreon</a>${artistLink(p)}</div>
 </article>`;
}
fetch('catalogue.json?v=15').then(r=>{if(!r.ok)throw Error('Archive failed to load');return r.json();}).then(data=>{
 posts=data;for(const name of groupOrder){const n=posts.filter(p=>p.group===name).length;$('#group').insertAdjacentHTML('beforeend',`<option value="${esc(name)}">${esc(name)} (${n})</option>`);}
 $('#series-grid').innerHTML=Object.entries(series).map(([name,s])=>seriesCard(name,s)).join('');
 $('#guardian-featured-grid').innerHTML=featuredIds.map(i=>posts.find(p=>p.i===i&&p.status==='P')).filter(Boolean).map(guardianFeature).join('');
 function applyLocation(){const part=location.hash.startsWith('#archive?')?location.hash.split('?')[1]:null;if(part){const q=new URLSearchParams(part);state.view=q.get('view')==='date'?'date':'topic';state.group=groupOrder.includes(q.get('series'))?q.get('series'):'';state.order=q.has('order')?(q.get('order')==='oldest'?'oldest':'newest'):(series[state.group]?'oldest':'newest');state.q=q.get('q')||'';state.availability=['all','public','locked'].includes(q.get('availability'))?q.get('availability'):'all';state.page=Math.max(1,Number(q.get('page'))||1);}
 $('#search').value=state.q;$('#group').value=state.group;$('#order').value=state.order;$('#availability').value=state.availability;
 // Do not replace the initial top-of-page location during first rendering.
 const initialHash=location.hash;render();const story=part?new URLSearchParams(part).get('story'):null;if(story!==null&&/^[0-9]+$/.test(story)&&currentList.some(p=>p.i===Number(story))){history.replaceState(null,'',initialHash);openStory(Number(story),document.activeElement||document.body);}else if(!initialHash.startsWith('#archive?'))history.replaceState(null,'',location.pathname+location.search+initialHash);
 }
 applyLocation();window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#archive?'))applyLocation();});
}).catch(()=>{$('#catalogue').innerHTML='<div class="empty">The archive could not load. Please refresh the page.</div>';});
