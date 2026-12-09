
(function(){
'use strict';

function setupFlip(card){
  var portrait=card.querySelector('.bo-pvcat-portrait');
  var info=card.querySelector('.bo-pvcat-card-info');
  if(!portrait||!info){return;}

  var name=info.querySelector('.bo-pvcat-name');
  var statusLabel=info.querySelector('.bo-pvcat-status');
  var detail=info.querySelector('.bo-pvcat-detail');
  var role=info.querySelector('.bo-pvcat-role');
  var place=info.querySelector('.bo-pvcat-place');

  if(!name||!statusLabel||!detail||!role||!place){return;}
  var inner=detail.querySelector('.bo-pvcat-detail-inner');
  if(!inner){return;}

  function make(tag,cls){
    var el=document.createElement(tag);
    el.className=cls;
    return el;
  }

  var flip=make('div','bo-pvcat-flip');
  var front=make('div','bo-pvcat-front');
  var back=make('div','bo-pvcat-back');
  var content=make('div','bo-pvcat-back-content');
  var open=make('button','bo-pvcat-open');
  var close=make('button','bo-pvcat-close');

  open.type=close.type='button';
  open.setAttribute('aria-label','Découvrir '+card.dataset.name);
  close.setAttribute('aria-label','Retour au portrait de '+card.dataset.name);
  close.textContent=card.dataset.name;

  front.appendChild(portrait);
  front.appendChild(info);
  front.appendChild(open);

  content.appendChild(close);
  content.appendChild(statusLabel.cloneNode(true));
  content.appendChild(role);
  content.appendChild(place);
  content.appendChild(inner);
  back.appendChild(content);

  detail.remove();
  flip.appendChild(front);
  flip.appendChild(back);
  card.appendChild(flip);
  card.classList.add('bo-pvcat-flippable');

  function turn(value,focus){
    card.classList.toggle('bo-pvcat-flipped',value);
    front.inert=value;
    back.inert=!value;
    front.setAttribute('aria-hidden',String(value));
    back.setAttribute('aria-hidden',String(!value));
    if(value){content.scrollTop=0;}
    if(focus){(value?close:open).focus({preventScroll:true});}
  }

  turn(false,false);

  open.addEventListener('click',function(){
    turn(true,true);
  });

  close.addEventListener('click',function(){
    turn(false,true);
  });

  var start=null;

  back.addEventListener('pointerdown',function(e){
    start={x:e.clientX,y:e.clientY,scroll:content.scrollTop};
  });

  back.addEventListener('click',function(e){
    if(e.target.closest('a,button')||window.getSelection().toString()||(start&&(Math.abs(e.clientX-start.x)>8||Math.abs(e.clientY-start.y)>8||Math.abs(content.scrollTop-start.scroll)>4))){
      return;
    }
    turn(false,true);
  });

  card.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&card.classList.contains('bo-pvcat-flipped')){
      e.preventDefault();
      turn(false,true);
    }
  });
}

function init(){
  document.querySelectorAll('.bo-pvcat').forEach(function(root){
    if(root.dataset.pvcatReady==='1'){return;}
    root.dataset.pvcatReady='1';

    var grid=root.querySelector('.bo-pvcat-grid');
    if(!grid){return;}

    var cards=Array.from(grid.querySelectorAll('.bo-pvcat-card'));

    function clean(t){
      return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
    }

    function optValues(key){
      return Array.from(new Set(cards.map(function(c){
        return c.dataset[key]||'';
      }).filter(Boolean))).sort(function(a,b){
        return a.localeCompare(b,'fr');
      });
    }

    var bar=document.createElement('div');
    bar.className='bo-pvcat-filters';

    var searchField=document.createElement('input');
    searchField.type='search';
    searchField.placeholder='Nom, rôle, surnom, avatar suggéré…';
    searchField.setAttribute('aria-label','Rechercher un personnage');

    function field(label,control){
      var wrap=document.createElement('label');
      wrap.className='bo-pvcat-field';
      var cap=document.createElement('span');
      cap.textContent=label;
      wrap.appendChild(cap);
      wrap.appendChild(control);
      bar.appendChild(wrap);
      return control;
    }

    function select(label,values,allText){
      var s=document.createElement('select');
      s.appendChild(new Option(allText,''));
      values.forEach(function(v){
        s.appendChild(new Option(v,v));
      });
      return field(label,s);
    }

    field('Recherche libre',searchField);

    var status=select('Disponibilité',['Libre','Réservé','Pris'],'Tous les statuts');
    var realm=select('Royaume / territoire',optValues('realm'),'Tous les territoires');
    var race=select('Peuple',optValues('race'),'Tous les peuples');
    var age=select('Tranche d’âge',['0–19 ans','20–39 ans','40–59 ans','60 ans et +'],'Tous les âges');
    var role=select('Fonction',optValues('role'),'Toutes les fonctions');
    var sort=select('Classement',['Ordre du catalogue','Nom A → Z','Nom Z → A','Âge croissant','Âge décroissant','Royaume A → Z'],'Ordre du catalogue');

    var bottom=document.createElement('div');
    bottom.className='bo-pvcat-filter-bottom';

    var count=document.createElement('span');
    count.className='bo-pvcat-count';
    count.setAttribute('aria-live','polite');

    var reset=document.createElement('button');
    reset.type='button';
    reset.className='bo-pvcat-reset';
    reset.textContent='Réinitialiser';

    bottom.appendChild(count);
    bottom.appendChild(reset);
    bar.appendChild(bottom);
    grid.parentNode.insertBefore(bar,grid);

    var originals=new Map(cards.map(function(c,i){
      return [c,i];
    }));

    cards.forEach(function(card){
      var avatar=(card.dataset.avatar||'').trim();
      if(/^https?:\/\//i.test(avatar)){
        var img=document.createElement('img');
        img.src=avatar;
        img.alt='';
        img.loading='lazy';

        var portrait=card.querySelector('.bo-pvcat-portrait');
        if(portrait){
          portrait.textContent='';
          portrait.appendChild(img);
        }
      }

      var link=(card.dataset.link||'').trim();
      if(/^https?:\/\//i.test(link)){
        var a=document.createElement('a');
        a.href=link;
        a.textContent='Voir la fiche complète';
        a.rel='noopener noreferrer';

        var linkBox=card.querySelector('.bo-pvcat-profile-link');
        if(linkBox){linkBox.appendChild(a);}
      }

      setupFlip(card);
    });

    function matchAge(v,a){
      if(!v){return true;}
      if(v==='0–19 ans'){return a<20;}
      if(v==='20–39 ans'){return a>=20&&a<=39;}
      if(v==='40–59 ans'){return a>=40&&a<=59;}
      return a>=60;
    }

    var resizePending=false;

    function fitGrid(){
      resizePending=false;

      var visible=Array.from(grid.querySelectorAll('.bo-pvcat-card:not([hidden])'));

      if(!visible.length){
        grid.style.maxHeight='';
        return;
      }

      var top=grid.getBoundingClientRect().top+grid.clientTop;
      var scroll=grid.scrollTop;
      var rows=[];

      visible.forEach(function(c){
        var r=c.getBoundingClientRect();
        var y=r.top-top+scroll;

        var row=rows.find(function(a){
          return Math.abs(a.y-y)<2;
        });

        if(!row){
          rows.push({y:y,bottom:y+r.height});
        }else{
          row.bottom=Math.max(row.bottom,y+r.height);
        }
      });

      var limit=rows.length>2?Math.ceil(rows[1].bottom+Math.min(parseFloat(getComputedStyle(grid).paddingBottom),parseFloat(getComputedStyle(grid).rowGap)/2)+2*grid.clientTop)+'px':'';

      if(grid.style.maxHeight!==limit){
        grid.style.maxHeight=limit;
      }
    }

    function scheduleFit(){
      if(!resizePending){
        resizePending=true;
        requestAnimationFrame(fitGrid);
      }
    }

    if(typeof ResizeObserver!=='undefined'){
      var observer=new ResizeObserver(scheduleFit);
      observer.observe(grid);
      cards.forEach(function(c){
        observer.observe(c);
      });
    }

    window.addEventListener('resize',scheduleFit);

    if(document.fonts&&document.fonts.ready){
      document.fonts.ready.then(scheduleFit);
    }

    function update(){
      var q=clean(searchField.value);
      var shown=[];

      cards.forEach(function(c){
        var s=c.dataset;

        var matches=(!status.value||s.status===status.value)&&(!realm.value||s.realm===realm.value)&&(!race.value||s.race===race.value)&&(!role.value||s.role===role.value)&&matchAge(age.value,Number(s.age))&&(!q||clean([s.name,s.face,s.realm,s.role,s.race,c.textContent].join(' ')).includes(q));

        c.hidden=!matches;
        if(matches){shown.push(c);}
      });

      var sorter=sort.value;

      var cmp=function(a,b){
        if(sorter==='Nom A → Z'){
          return a.dataset.name.localeCompare(b.dataset.name,'fr');
        }
        if(sorter==='Nom Z → A'){
          return b.dataset.name.localeCompare(a.dataset.name,'fr');
        }
        if(sorter==='Âge croissant'){
          return Number(a.dataset.age)-Number(b.dataset.age);
        }
        if(sorter==='Âge décroissant'){
          return Number(b.dataset.age)-Number(a.dataset.age);
        }
        if(sorter==='Royaume A → Z'){
          return a.dataset.realm.localeCompare(b.dataset.realm,'fr');
        }
        return originals.get(a)-originals.get(b);
      };

      cards.slice().sort(cmp).forEach(function(c){
        grid.appendChild(c);
      });

      var free=shown.filter(function(c){
        return c.dataset.status==='Libre';
      }).length;

      count.textContent=shown.length+' personnage'+(shown.length>1?'s':'')+' affiché'+(shown.length>1?'s':'')+' · '+free+' libre'+(free>1?'s':'');

      grid.classList.toggle('bo-pvcat-empty',shown.length===0);
      grid.scrollTop=0;
      scheduleFit();
    }

    [searchField,status,realm,race,age,role,sort].forEach(function(el){
      el.addEventListener(el===searchField?'input':'change',update);
    });

    reset.addEventListener('click',function(){
      searchField.value='';
      [status,realm,race,age,role,sort].forEach(function(s){
        s.value='';
      });
      update();
    });

    update();
  });
}

if(document.readyState==='loading'){
  document.addEventListener('DOMContentLoaded',init);
}else{
  init();
}
})();
