/* Broken Oaths — Bottins V1, sans dependance */
(function(){
'use strict';
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
const cmp=(a,b)=>a.localeCompare(b,'fr',{sensitivity:'base',numeric:true});
const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const button=(text)=>{const e=node('button','',text);e.type='button';return e;};
const bands=['A - B - C','D - E - F','G - H - I','J - K - L','M - N - O','P - Q - R - S','T - U - V','W - X - Y - Z'];
const band=s=>bands.find(x=>x.split(' - ').includes(norm(s).charAt(0).toUpperCase()))||'Autres';
const configs=[['Avatars','Célébrité, personnage, réservation…'],['Localisations','Royaume, région, ville, personnage…'],['Multicomptes','Joueur, personnage…'],['Métiers','Métier, personnage…'],['Factions','Faction, personnage…']];
function init(root){
 if(root.dataset.boBottinsReady)return;
 const source=root.querySelector('.bo-bottins-source'),host=root.querySelector('.bo-fiche-registers');if(!source||!host)return;
 const data=Array.from(source.querySelectorAll('.bo-bottin-entry')).map(e=>{const d=e.dataset,a=e.querySelector('a');let href='';if(a){try{const u=new URL(a.getAttribute('href'),location.href);if(u.origin===location.origin&&/^https?:$/.test(u.protocol)&&/^\/u\d+\/?$/.test(u.pathname))href=u.href;}catch(err){}}return {name:e.textContent.trim(),href,avatar:(d.avatar||'').trim(),player:(d.player||'').trim(),realm:(d.realm||'').trim(),region:(d.region||'').trim(),city:(d.city||'').trim(),job:(d.job||'').trim(),faction:(d.faction||'').trim(),reserved:d.status==='reserved',until:(d.until||'').trim()};});
 const tabs=node('div','bo-bottins-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Choisir un registre');
 const controls=node('div','bo-bottins-controls'),search=node('input');search.type='search';search.setAttribute('aria-label','Rechercher dans le registre');
 const count=node('span');count.setAttribute('role','status');const expand=button('Tout replier'),reset=button('Réinitialiser');controls.append(search,count,expand,reset);
 const list=node('div'),empty=node('div','bo-bottins-empty','Aucune entrée ne correspond à votre recherche.');empty.hidden=true;
 let active=0,groups=[];const buttons=configs.map((c,i)=>{const b=button(c[0]);b.addEventListener('click',()=>{active=i;search.value='';draw();});tabs.append(b);return b;});
 function row(p){if(active===0)return p.avatar?{group:band(p.avatar),first:p.avatar,second:p.name,p}:null;if(p.reserved)return null;if(active===1)return {group:p.realm||'Non renseigné',first:[p.region,p.city].filter(Boolean).join(' — ')||'Lieu non renseigné',second:p.name,p};if(active===2)return {group:p.player||'Joueur non renseigné',first:p.name,second:'',p};if(active===3)return {group:p.job||'Métier non renseigné',first:p.name,second:'',p};return {group:p.faction||'Faction non renseignée',first:p.name,second:'',p};}
 function person(p){const e=node(p.href&&!p.reserved?'a':'span','',p.name);if(p.href&&!p.reserved)e.href=p.href;return e;}
 function sync(){const all=groups.length>0&&groups.every(g=>g.open);expand.textContent=all?'Tout replier':'Tout déplier';expand.disabled=!groups.length;}
 function draw(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));search.placeholder=configs[active][1];const all=data.map(row).filter(Boolean);const q=norm(search.value).split(/\s+/).filter(Boolean);const rows=all.filter(r=>q.every(t=>norm([r.group,r.first,r.second,r.p.reserved?'réservé '+r.p.player+' '+r.p.until:''].join(' ')).includes(t))).sort((a,b)=>cmp(a.group,b.group)||cmp(a.first,b.first)||cmp(a.second,b.second));const map=new Map();rows.forEach(r=>{const k=norm(r.group);if(!map.has(k))map.set(k,{title:r.group,rows:[]});map.get(k).rows.push(r);});list.replaceChildren();groups=[];
 map.forEach(g=>{const details=node('details','bo-fiche-accordion');details.open=true;const summary=node('summary'),heading=node('span','bo-fiche-accordion-heading');heading.append(node('span','bo-fiche-accordion-symbol','❈'),node('span','',g.title+' ('+g.rows.length+')'));const toggle=node('span','bo-fiche-accordion-toggle');toggle.setAttribute('aria-hidden','true');toggle.append(node('span','bo-fiche-toggle-plus','+'),node('span','bo-fiche-toggle-minus','−'));summary.append(heading,toggle);const content=node('div','bo-fiche-accordion-content'),items=node('div','bo-fiche-bottin');g.rows.forEach(r=>{const line=node('div');line.append(document.createTextNode('❈ '));if(active<2){line.append(node('strong','',r.first));if(r.second)line.append(document.createTextNode(' — '),person(r.p));}else line.append(person(r.p));if(r.p.reserved){line.append(node('span','bo-bottins-reserved','Réservé'));if(r.p.player)line.append(document.createTextNode(' — '+r.p.player));if(r.p.until)line.append(document.createTextNode(' · jusqu’au '+r.p.until));}items.append(line);});content.append(items);details.append(summary,content);details.addEventListener('toggle',sync);groups.push(details);list.append(details);});count.textContent=rows.length+' entrée'+(rows.length===1?'':'s')+' sur '+all.length;empty.hidden=rows.length!==0;sync();}
 search.addEventListener('input',draw);reset.addEventListener('click',()=>{search.value='';draw();search.focus();});expand.addEventListener('click',()=>{const open=!groups.every(g=>g.open);groups.forEach(g=>g.open=open);sync();});
 host.append(tabs,controls,list,empty);draw();source.hidden=true;root.dataset.boBottinsReady='yes';
}
function start(){document.querySelectorAll('.bo-bottins').forEach(init);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
