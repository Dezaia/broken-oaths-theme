
/* Broken Oaths — Bottins V2, sans dépendance */

(function () {
    'use strict';

    const norm = s => String(s || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('fr')
        .trim();

    const cmp = (a, b) => a.localeCompare(b, 'fr', {
        sensitivity: 'base',
        numeric: true
    });

    const node = (tag, cls, text) => {
        const e = document.createElement(tag);
        if (cls) e.className = cls;
        if (text != null) e.textContent = text;
        return e;
    };

    const button = text => {
        const e = node('button', '', text);
        e.type = 'button';
        return e;
    };

    const bands = [
        'A - B - C',
        'D - E - F',
        'G - H - I',
        'J - K - L',
        'M - N - O',
        'P - Q - R - S',
        'T - U - V',
        'W - X - Y - Z'
    ];

    const band = s => bands.find(x =>
        x.split(' - ').includes(norm(s).charAt(0).toUpperCase())
    ) || 'Autres';

    const configs = [
        ['Avatars', 'Célébrité, personnage, réservation…'],
        ['Localisations', 'Royaume, région, ville, personnage…'],
        ['Multicomptes', 'Joueur, personnage…'],
        ['Métiers', 'Lieu de pouvoir, métier, personnage…'],
        ['Factions', 'Lieu de pouvoir, faction, rang, personnage…']
    ];

    function init(root) {

        if (root.dataset.boBottinsReady) return;

        const source = root.querySelector('.bo-bottins-source');
        const host = root.querySelector('.bo-fiche-registers');

        if (!source || !host) return;

        /* RÉCUPÉRATION DES PERSONNAGES */

        const data = Array.from(
            source.querySelectorAll('.bo-bottin-entry')
        ).map(e => {

            const d = e.dataset;
            const a = e.querySelector('a');
            let href = '';

            if (a) {
                try {
                    const u = new URL(
                        a.getAttribute('href'),
                        location.href
                    );

                    if (
                        u.origin === location.origin &&
                        /^https?:$/.test(u.protocol) &&
                        /^\/u\d+\/?$/.test(u.pathname)
                    ) {
                        href = u.href;
                    }
                } catch (err) {}
            }

            return {
                name: e.textContent.trim(),
                href,
                avatar: (d.avatar || '').trim(),
                player: (d.player || '').trim(),

                account: /^[1-9]\d*$/.test(d.account || '')
                    ? Number(d.account)
                    : Infinity,

                realm: (d.realm || '').trim(),
                region: (d.region || '').trim(),
                city: (d.city || '').trim(),

                jobRealm: (d.jobRealm || '').trim(),
                jobCategory: (d.jobCategory || '').trim(),
                job: (d.job || '').trim(),

                factionRealm: (d.factionRealm || '').trim(),
                faction: (d.faction || '').trim(),
                rank: (d.rank || '').trim(),

                reserved: d.status === 'reserved',
                until: (d.until || '').trim()
            };
        });

        /* INTERFACE ET OUTILS */

        const tabs = node('div', 'bo-bottins-tabs');

        tabs.setAttribute('role', 'group');
        tabs.setAttribute('aria-label', 'Choisir un registre');

        const controls = node('div', 'bo-bottins-controls');
        const search = node('input');

        search.type = 'search';
        search.setAttribute('aria-label', 'Rechercher dans le registre');

        const count = node('span');

        count.setAttribute('role', 'status');

        const expand = button('Tout replier');
        const reset = button('Réinitialiser');

        controls.append(search, count, expand, reset);

        const list = node('div');

        const empty = node(
            'div',
            'bo-bottins-empty',
            'Aucune entrée ne correspond à votre recherche.'
        );

        empty.hidden = true;

        let active = 0;
        let groups = [];

        const buttons = configs.map((c, i) => {

            const b = button(c[0]);

            b.addEventListener('click', () => {
                active = i;
                search.value = '';
                draw();
            });

            tabs.append(b);

            return b;
        });

        /* ORGANISATION DES CINQ REGISTRES */

        function row(p) {

            /* AVATARS */

            if (active === 0) {
                return p.avatar ? {
                    group: band(p.avatar),
                    first: p.avatar,
                    second: p.name,
                    p
                } : null;
            }

            if (p.reserved) return null;

            /* LOCALISATIONS */

            if (active === 1) {
                return {
                    group: p.realm || 'Territoire non renseigné',
                    sub: p.region || p.city || 'Lieu non renseigné',
                    first: p.name,
                    second: p.region ? p.city : '',
                    p
                };
            }

            /* MULTICOMPTES */

            if (active === 2) {
                return {
                    group: p.player || 'Joueur non renseigné',
                    first: p.name,
                    second: '',
                    p
                };
            }

            /* MÉTIERS */

            if (active === 3) {
                return {
                    group: p.jobRealm || 'Lieu de pouvoir non renseigné',
                    sub: p.jobCategory,
                    first: p.job || 'Métier non renseigné',
                    second: p.name,
                    p
                };
            }

            /* FACTIONS */

            return {
                group: p.factionRealm || 'Lieu de pouvoir non renseigné',
                sub: p.faction || 'Sans affiliation',
                first: p.name,
                second: p.rank,
                p
            };
        }

        /* LIENS DES PERSONNAGES */

        function person(p) {

            const e = node(
                p.href && !p.reserved ? 'a' : 'span',
                '',
                p.name
            );

            if (p.href && !p.reserved) {
                e.href = p.href;
            }

            return e;
        }

        /* DÉPLOIEMENT DES TIROIRS */

        function sync() {

            const all = groups.length > 0 &&
                groups.every(g => g.open);

            expand.textContent = all
                ? 'Tout replier'
                : 'Tout déplier';

            expand.disabled = !groups.length;
        }

        /* TITRES DÉCORATIFS EXISTANTS */

        function chapter(title) {

            const h = node('h2', 'bo-fiche-chapter');

            const label = node(
                'span',
                'bo-fiche-chapter-label'
            );

            label.append(
                node(
                    'span',
                    'bo-fiche-chapter-initial',
                    title.charAt(0)
                ),
                node(
                    'span',
                    'bo-fiche-chapter-rest',
                    title.slice(1)
                )
            );

            h.append(
                node('span', 'bo-fiche-chapter-line'),
                label
            );

            return h;
        }

        /* AFFICHAGE D'UNE ENTRÉE */

        function line(r) {

            const el = node('div');

            el.append(document.createTextNode('❈ '));

            if (active === 0 || active === 3) {

                el.append(node('strong', '', r.first));

                if (r.second) {
                    el.append(
                        document.createTextNode(' — '),
                        person(r.p)
                    );
                }

            } else {

                el.append(person(r.p));

                if (r.second) {
                    el.append(
                        document.createTextNode(
                            active === 1
                                ? ' (' + r.second + ')'
                                : ' — ' + r.second
                        )
                    );
                }
            }

            /* AVATARS RÉSERVÉS */

            if (r.p.reserved) {

                el.append(
                    node(
                        'span',
                        'bo-bottins-reserved',
                        'Réservé'
                    )
                );

                if (r.p.player) {
                    el.append(
                        document.createTextNode(
                            ' — ' + r.p.player
                        )
                    );
                }

                if (r.p.until) {
                    el.append(
                        document.createTextNode(
                            ' · jusqu’au ' + r.p.until
                        )
                    );
                }
            }

            return el;
        }

        /* GÉNÉRATION ET RECHERCHE */

        function draw() {

            buttons.forEach((b, i) =>
                b.setAttribute(
                    'aria-pressed',
                    String(i === active)
                )
            );

            search.placeholder = configs[active][1];

            const all = data.map(row).filter(Boolean);

            const q = norm(search.value)
                .split(/\s+/)
                .filter(Boolean);

            const rows = all.filter(r =>
                q.every(t =>
                    norm([
                        r.group,
                        r.sub,
                        r.first,
                        r.second,
                        r.p.reserved
                            ? 'réservé ' + r.p.player + ' ' + r.p.until
                            : ''
                    ].join(' ')).includes(t)
                )
            ).sort((a, b) =>

                cmp(a.group, b.group) ||

                (
                    active === 2
                        ? (
                            a.p.account === b.p.account
                                ? 0
                                : a.p.account < b.p.account
                                    ? -1
                                    : 1
                        )
                        : cmp(a.sub || '', b.sub || '')
                ) ||

                cmp(a.first, b.first) ||
                cmp(a.second, b.second)
            );

            const map = new Map();

            rows.forEach(r => {

                const k = norm(r.group);

                if (!map.has(k)) {
                    map.set(k, {
                        title: r.group,
                        rows: []
                    });
                }

                map.get(k).rows.push(r);
            });

            list.replaceChildren();
            groups = [];

            map.forEach(g => {

                /* AVATARS — LISTE COMPACTE */

                if (active === 0) {

                    const section = node(
                        'div',
                        'bo-bottins-flat'
                    );

                    const items = node(
                        'div',
                        'bo-fiche-bottin'
                    );

                    g.rows.forEach(r =>
                        items.append(line(r))
                    );

                    section.append(
                        chapter(g.title),
                        items
                    );

                    list.append(section);

                    return;
                }

                /* MULTICOMPTES — REGROUPEMENT PAR JOUEUR */

                if (active === 2) {

                    const section = node(
                        'div',
                        'bo-bottins-player'
                    );

                    const head = node(
                        'div',
                        'bo-bottins-player-head'
                    );

                    const items = node(
                        'div',
                        'bo-fiche-bottin'
                    );

                    head.append(
                        node(
                            'strong',
                            '',
                            '❈ ' + g.title
                        ),
                        node(
                            'span',
                            '',
                            g.rows.length + ' compte' +
                            (g.rows.length === 1 ? '' : 's')
                        )
                    );

                    g.rows.forEach((r, i) => {

                        if (i) {
                            items.append(
                                document.createTextNode(' · ')
                            );
                        }

                        items.append(person(r.p));
                    });

                    section.append(head, items);
                    list.append(section);

                    return;
                }

                /* LOCALISATIONS, MÉTIERS ET FACTIONS */

                const details = node(
                    'details',
                    'bo-fiche-accordion'
                );

                details.open = true;

                const summary = node('summary');

                const heading = node(
                    'span',
                    'bo-fiche-accordion-heading'
                );

                heading.append(
                    node(
                        'span',
                        'bo-fiche-accordion-symbol',
                        '❈'
                    ),
                    node(
                        'span',
                        '',
                        g.title + ' (' + g.rows.length + ')'
                    )
                );

                const toggle = node(
                    'span',
                    'bo-fiche-accordion-toggle'
                );

                toggle.setAttribute('aria-hidden', 'true');

                toggle.append(
                    node('span', 'bo-fiche-toggle-plus', '+'),
                    node('span', 'bo-fiche-toggle-minus', '−')
                );

                summary.append(heading, toggle);

                const content = node(
                    'div',
                    'bo-fiche-accordion-content'
                );

                const subs = new Map();

                g.rows.forEach(r => {

                    const k = norm(r.sub);

                    if (!subs.has(k)) {
                        subs.set(k, {
                            title: r.sub,
                            rows: []
                        });
                    }

                    subs.get(k).rows.push(r);
                });

                subs.forEach(sub => {

                    const section = node(
                        'div',
                        'bo-bottins-sub'
                    );

                    const items = node(
                        'div',
                        'bo-fiche-bottin'
                    );

                    if (sub.title) {
                        section.append(
                            chapter(sub.title)
                        );
                    }

                    sub.rows.forEach(r =>
                        items.append(line(r))
                    );

                    section.append(items);
                    content.append(section);
                });

                details.append(summary, content);

                details.addEventListener('toggle', sync);

                groups.push(details);
                list.append(details);
            });

            count.textContent =
                rows.length + ' entrée' +
                (rows.length === 1 ? '' : 's') +
                ' sur ' + all.length;

            empty.hidden = rows.length !== 0;

            expand.hidden = active === 0 || active === 2;

            sync();
        }

        /* ÉVÉNEMENTS */

        search.addEventListener('input', draw);

        reset.addEventListener('click', () => {
            search.value = '';
            draw();
            search.focus();
        });

        expand.addEventListener('click', () => {

            const open = !groups.every(g => g.open);

            groups.forEach(g => {
                g.open = open;
            });

            sync();
        });

        /* INITIALISATION */

        host.append(tabs, controls, list, empty);

        draw();

        source.hidden = true;

        root.dataset.boBottinsReady = 'yes';
    }

    function start() {
        document.querySelectorAll('.bo-bottins').forEach(init);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }

})();
