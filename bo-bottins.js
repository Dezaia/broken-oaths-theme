/* Broken Oaths — Bottins V3. Renseigner les liens des messages après publication. */
(function () {
'use strict';
const LINKS = { avatars: '', localisations: '', multicomptes: '', metiers: '', factions: '' };
// Facultatif : liens vers les suites, dans l'ordre de publication.
const PARTS = { avatars: [], localisations: [], multicomptes: [], metiers: [], factions: [] };
const LABELS = {avatars:'Avatars',localisations:'Localisations',multicomptes:'Multicomptes',metiers:'Métiers',factions:'Factions'};
const STATUS = {'played':'Joué','pv-free':'PV libre','pv-taken':'PV pris','scenario-free':'Scénario libre','scenario-taken':'Scénario pris','prelink-free':'Pré-lien libre','prelink-taken':'Pré-lien pris','reserved':'Réservé'};
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
const cmp = (a,b) => String(a||'').localeCompare(String(b||''),'fr',{sensitivity:'base',numeric:true});
const node = (tag,cls,text) => {const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const button = text => {const e=node('button','',text);e.type='button';return e;};
const text = s => document.createTextNode(s);
const val = (e,k) => (e.dataset[k]||'').trim();
const bands=['A - B - C','D - E - F','G - H - I','J - K - L','M - N - O','P - Q - R','S - T - U','V - W - X','Y - Z'];
const band = s => bands.find(b=>b.split(' - ').includes(norm(s).charAt(0).toUpperCase()))||'Autres';
function safe(raw, navigation=false){try{if(!raw)return '';const u=new URL(raw,location.href);return u.origin===location.origin && /^https?:$/.test(u.protocol) && (navigation || /^\/(?:u\d+(?:[-/].*)?|t\d+(?:[-/p].*)?|(?:viewtopic|profile)(?:\.forum)?)\/?$/.test(u.pathname))?u.href:'';}catch(e){return '';}}
function linkCopy(a){const href=safe(a.getAttribute('href'));const e=node(href?'a':'span','',a.textContent.trim());if(href)e.href=href;return e;}
function chapter(title){const h=node('h3','bo-fiche-chapter'),l=node('span','bo-fiche-chapter-label');l.append(node('span','bo-fiche-chapter-initial',title.charAt(0)),node('span','bo-fiche-chapter-rest',title.slice(1)));h.append(node('span','bo-fiche-chapter-line'),l);return h;}
function groupRows(rows,key){const map=new Map();rows.forEach(r=>{const title=r[key]||'',k=norm(title);if(!map.has(k))map.set(k,{title,rows:[]});map.get(k).rows.push(r);});return [...map.values()];}
function init(root){
 const type=val(root,'register'),part=val(root,'part')||'1';
 if(!LABELS[type]||root.dataset.boBottinsReady)return;
 const source=root.querySelector('.bo-bottins-source'),host=root.querySelector('.bo-fiche-registers');if(!source||!host)return;
 root.id='bo-'+type+(part==='1'?'':'-'+part);
 const rows=[...source.querySelectorAll('.bo-bottin-entry')].map(e=>{
  const a=e.querySelector('a'),name=a?a.textContent.trim():val(e,'name')||e.textContent.trim();
  const status=val(e,'status')||'played', avatar=val(e,'avatar'), territory=val(e,'territory')||'Territoire non renseigné';
  const group=type==='avatars'?band(avatar):type==='multicomptes'?'':territory;
  const sub=type==='localisations'?val(e,'region'):type==='metiers'?val(e,'category'):type==='factions'?val(e,'faction')||'Sans affiliation':'';
  const first=type==='avatars'?avatar:type==='metiers'?val(e,'job')||'Métier non renseigné':name;
  const detail=type==='localisations'?val(e,'city'):type==='factions'?val(e,'rank'):'';
  const accounts=[...e.querySelectorAll('a')];
  return {e,a,name,status,avatar,group,sub,first,detail,accounts,until:val(e,'until'),by:val(e,'by')};
 }).filter(r=>type==='avatars'?r.avatar:type==='multicomptes'?r.accounts.length:r.name&&r.status!=='reserved');
 rows.sort((a,b)=>cmp(a.group,b.group)||cmp(a.sub,b.sub)||cmp(a.first,b.first)||cmp(a.name,b.name));
 const nav=node('nav','bo-bottins-tabs');nav.setAttribute('aria-label','Navigation des bottins');
 Object.entries(LABELS).forEach(([key,label])=>{const local=document.getElementById('bo-'+key)||document.querySelector('.bo-bottins[data-register="'+key+'"][data-part="1"]');const href=safe(LINKS[key],true)||(local?'#bo-'+key:'');const a=node(href?'a':'span','',label);if(href)a.href=href;else a.title='Lien du message à configurer';if(key===type)a.setAttribute('aria-current','true');nav.append(a);});
 const partnav=node('nav','bo-bottins-parts');partnav.setAttribute('aria-label','Parties du registre');
 const targets=new Map();if(LINKS[type])targets.set(1,LINKS[type]);(PARTS[type]||[]).forEach((url,i)=>{if(url)targets.set(i+2,url);});
 document.querySelectorAll('.bo-bottins[data-register="'+type+'"]').forEach(el=>{const n=Number(val(el,'part')||1);if(!targets.has(n))targets.set(n,'#bo-'+type+(n===1?'':'-'+n));});
 [...targets].sort((a,b)=>a[0]-b[0]).forEach(([n,url])=>{const href=safe(url,true);if(!href)return;const a=node('a','','Partie '+n);a.href=href;if(String(n)===part)a.setAttribute('aria-current','true');partnav.append(a);});
 partnav.hidden=targets.size<2;
 const controls=node('div','bo-bottins-controls'),search=node('input');search.type='search';search.placeholder='Rechercher dans ce message…';search.setAttribute('aria-label','Rechercher dans ce message');
 const select=node('select');select.setAttribute('aria-label','Statut');const opt=(v,t)=>{const o=node('option','',t);o.value=v;return o;};select.append(opt('','Tous les statuts'),opt('available','Tous les disponibles'),opt('occupied','Tous les pris'),...Object.entries(STATUS).map(([v,t])=>opt(v,t)));select.hidden=type==='multicomptes';
 const count=node('span');count.setAttribute('role','status');const reset=button('Réinitialiser'),expand=button('Tout replier');controls.append(search,select,count,expand,reset);
 const outer=node('details','bo-fiche-accordion');outer.open=true;const summary=node('summary'),heading=node('span','bo-fiche-accordion-heading'),toggle=node('span','bo-fiche-accordion-toggle');heading.append(node('span','bo-fiche-accordion-symbol','❈'),node('span','',LABELS[type]+(part==='1'?'':' — Partie '+part)));toggle.setAttribute('aria-hidden','true');toggle.append(node('span','bo-fiche-toggle-plus','+'),node('span','bo-fiche-toggle-minus','−'));summary.append(heading,toggle);
 const content=node('div','bo-fiche-accordion-content'),list=node('div'),empty=node('div','bo-bottins-empty','Aucune entrée ne correspond à votre recherche.');content.append(list,empty);outer.append(summary,content);
 function person(r){return r.a?linkCopy(r.a):node('span','',r.name);}
 function line(r){const el=node('div');el.append(text('❈ '));if(type==='avatars'||type==='metiers'){el.append(node('strong','',r.first));if(r.name)el.append(text(' — '),person(r));}else el.append(person(r));if(r.detail)el.append(text(type==='localisations'?' ('+r.detail+')':' — '+r.detail));if(r.status!=='played')el.append(node('span','bo-bottins-status',STATUS[r.status]||r.status));if(r.by)el.append(text(' — '+r.by));if(r.until)el.append(text(' · jusqu’au '+r.until));return el;}
 function sync(){expand.textContent=outer.open?'Tout replier':'Tout déplier';}
 function draw(){const q=norm(search.value).split(/\s+/).filter(Boolean),s=select.value;
  const filtered=rows.filter(r=>{const match=!s||s===r.status||(s==='available'&&r.status.endsWith('-free'))||(s==='occupied'&&(r.status==='played'||r.status.endsWith('-taken')));return match&&q.every(t=>norm([r.group,r.sub,r.first,r.name,r.detail,r.avatar,r.by,r.until,STATUS[r.status],...r.accounts.map(a=>a.textContent)].join(' ')).includes(t));});
  list.replaceChildren();
  if(type==='multicomptes'){filtered.forEach(r=>{const section=node('div','bo-bottins-player'),head=node('div','bo-bottins-player-head'),main=node('strong'),items=node('div','bo-fiche-bottin');main.append(text('❈ '),linkCopy(r.accounts[0]));head.append(main,node('span','',r.accounts.length+' compte'+(r.accounts.length>1?'s':'')));r.accounts.slice(1).forEach((a,i)=>{if(i)items.append(text(' · '));items.append(linkCopy(a));});section.append(head);if(r.accounts.length>1)section.append(items);list.append(section);});}
  else groupRows(filtered,'group').forEach(g=>{const section=node('div','bo-bottins-flat');section.append(chapter(g.title));groupRows(g.rows,'sub').forEach(sub=>{const block=node('div','bo-bottins-sub'),items=node('div','bo-fiche-bottin');if(sub.title)block.append(node('h4','bo-bottins-subtitle',sub.title));sub.rows.forEach(r=>items.append(line(r)));block.append(items);section.append(block);});list.append(section);});
  count.textContent=filtered.length+' / '+rows.length+(type==='multicomptes'?' groupes':' entrées')+' — ce message';empty.hidden=filtered.length!==0;
 }
 search.addEventListener('input',()=>{outer.open=true;draw();});select.addEventListener('change',()=>{outer.open=true;draw();});reset.addEventListener('click',()=>{search.value='';select.value='';outer.open=true;draw();search.focus();});expand.addEventListener('click',()=>{outer.open=!outer.open;sync();});outer.addEventListener('toggle',sync);
 expand.hidden=type==='multicomptes';
 host.append(nav,partnav,controls);if(type==='multicomptes'){host.append(content);}else host.append(outer);
 draw();source.hidden=true;root.dataset.boBottinsReady='yes';
}
function start(){document.querySelectorAll('.bo-bottins[data-register]').forEach(root=>{const t=val(root,'register'),p=val(root,'part')||'1';if(LABELS[t])root.id='bo-'+t+(p==='1'?'':'-'+p);});document.querySelectorAll('.bo-bottins[data-register]').forEach(init);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
