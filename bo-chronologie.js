/* BROKEN OATHS — CHRONOLOGIE INTERACTIVE, sans dependance. */
(function () {
  'use strict';
  var ROOT = '.bo-chrono';
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('fr').trim(); }
  function values(s) { return String(s || '').split('|').map(function (v) { return v.trim(); }).filter(Boolean); }
  function node(tag, cls, label) { var el = document.createElement(tag); if (cls) el.className = cls; if (label != null) el.textContent = label; return el; }
  function init(root) {
    if (root.dataset.boChronoReady === 'yes') return;
    var list = root.querySelector('.bo-chrono-list');
    if (!list) return;
    var events = Array.prototype.slice.call(list.querySelectorAll('.bo-chrono-event'));
    if (!events.length) return;
    var controls = node('div', 'bo-chrono-controls');
    controls.setAttribute('role', 'search');
    function field(name, title, opts, wide) {
      var box = node('div', 'bo-chrono-field' + (wide ? ' bo-chrono-search' : ''));
      var label = node('label', '', title);
      var id = 'bc-' + name + '-' + Math.random().toString(36).slice(2, 8);
      label.htmlFor = id;
      var input = node(opts ? 'select' : 'input'); input.id = id;
      if (opts) { opts.forEach(function (option) { var o = node('option', '', option.label); o.value = option.value; input.appendChild(o); }); }
      else { input.type = 'search'; input.placeholder = 'Événement, personnage, mot-clé…'; }
      box.appendChild(label); box.appendChild(input); controls.appendChild(box);
      return input;
    }
    function choices(attr, all) {
      var found = new Map();
      events.forEach(function (event) { values(event.getAttribute('data-' + attr)).forEach(function (v) { var key = norm(v); if (key && !found.has(key)) found.set(key, v); }); });
      return [{value: '', label: all}].concat(Array.from(found.values()).sort(function (a,b) { return a.localeCompare(b, 'fr'); }).map(function (v) { return {value: v, label: v}; }));
    }
    var search = field('search', 'Recherche libre', null, true);
    var era = field('era', 'Âge / époque', choices('era', 'Toutes les époques'));
    var race = field('race', 'Race / peuple', choices('race', 'Tous les peuples'));
    var realm = field('realm', 'Royaume', choices('realm', 'Tous les royaumes'));
    var type = field('type', 'Événement', choices('type', 'Tous les types'));
    var view = field('view', 'Classement', [{value:'date',label:'Chronologique'},{value:'era',label:'Par âge de civilisation'}]);
    var actions = node('div', 'bo-chrono-actions');
    var count = node('span', 'bo-chrono-count'); count.setAttribute('aria-live', 'polite');
    var actionButtons = node('div', 'bo-chrono-action-buttons');
    var expand = node('button', 'bo-chrono-expand', 'Tout déplier'); expand.type = 'button'; expand.setAttribute('aria-pressed', 'false');
    var reset = node('button', 'bo-chrono-reset', 'Réinitialiser'); reset.type = 'button';
    actionButtons.appendChild(expand); actionButtons.appendChild(reset);
    actions.appendChild(count); actions.appendChild(actionButtons); controls.appendChild(actions);
    list.parentNode.insertBefore(controls, list);
    var empty = node('div', 'bo-chrono-empty', 'Aucun événement ne correspond à ces filtres.');
    list.parentNode.insertBefore(empty, list.nextSibling);
    var sorted = events.map(function (el, index) { return {el:el,index:index,year:Number(el.getAttribute('data-year')),era:values(el.getAttribute('data-era'))[0] || 'Époque non renseignée'}; });
    sorted.forEach(function (item) { if (!Number.isFinite(item.year)) item.year = 999999999; });
    function matches(el, key, val) { return !val || values(el.getAttribute('data-' + key)).some(function (v) { return norm(v) === norm(val); }); }
    function updateExpandButton() {
      var visible = events.filter(function (el) { return !el.hidden; });
      var allOpen = visible.length > 0 && visible.every(function (el) { return el.open; });
      expand.textContent = allOpen ? 'Tout replier' : 'Tout déplier';
      expand.setAttribute('aria-pressed', String(allOpen));
      expand.disabled = visible.length === 0;
    }
    function draw() {
      Array.prototype.slice.call(list.querySelectorAll('.bo-chrono-era-heading')).forEach(function (heading) { heading.remove(); });
      var ordered = sorted.slice().sort(function (a,b) { return a.year-b.year || a.index-b.index; });
      if (view.value === 'era') {
        var eras = [];
        ordered.forEach(function (entry) { if (eras.indexOf(entry.era) === -1) eras.push(entry.era); });
        ordered.sort(function (a,b) { return eras.indexOf(a.era)-eras.indexOf(b.era) || a.year-b.year || a.index-b.index; });
      }
      var currentEra = null, headings = [], shown = 0;
      ordered.forEach(function (item) {
        var el = item.el, q = norm(search.value);
        var valid = matches(el,'era',era.value) && matches(el,'race',race.value) && matches(el,'realm',realm.value) && matches(el,'type',type.value) && (!q || norm(el.textContent + ' ' + ['era','race','realm','type','keywords'].map(function (key) { return el.getAttribute('data-' + key) || ''; }).join(' ')).includes(q));
        el.hidden = !valid;
        if (valid) shown++;
        if (view.value === 'era' && currentEra !== item.era) {
          currentEra = item.era;
          var heading = node('h3', 'bo-chrono-era-heading', currentEra);
          heading.hidden = true;
          list.appendChild(heading); headings.push({el:heading, era:currentEra});
        }
        list.appendChild(el);
      });
      if (view.value === 'era') {
        headings.forEach(function (entry) {
          var hasVisible = ordered.some(function (item) { return item.era === entry.era && !item.el.hidden; });
          entry.el.hidden = !hasVisible;
        });
        headings.forEach(function (entry) {
          var first = ordered.find(function (item) { return item.era === entry.era; });
          if (first) list.insertBefore(entry.el, first.el);
        });
      }
      count.textContent = shown + ' événement' + (shown > 1 ? 's' : '') + ' affiché' + (shown > 1 ? 's' : '') + ' sur ' + events.length;
      root.classList.toggle('is-empty', shown === 0);
      updateExpandButton();
    }
    expand.addEventListener('click', function () {
      var visible = events.filter(function (el) { return !el.hidden; });
      var shouldOpen = visible.some(function (el) { return !el.open; });
      visible.forEach(function (el) { el.open = shouldOpen; });
      updateExpandButton();
    });
    events.forEach(function (el) { el.addEventListener('toggle', updateExpandButton); });
    [search,era,race,realm,type,view].forEach(function (el) { el.addEventListener(el === search ? 'input' : 'change', draw); });
    reset.addEventListener('click', function () { search.value='';era.value='';race.value='';realm.value='';type.value='';view.value='date';draw(); });
    root.dataset.boChronoReady = 'yes'; root.classList.add('is-ready'); draw();
  }
  function boot() { document.querySelectorAll(ROOT).forEach(init); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

