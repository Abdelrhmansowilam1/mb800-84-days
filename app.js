/* MB-800 in 84 days - a single static bundle. No dependencies, no build step. */
(function () {
    'use strict';

    var D = window.MB800 || {};
    var DAYS = D.days || [];
    var LESSONS = D.lessons || {};
    var WEEKS = D.weeks || [];
    var TECH = D.technical || [];
    var TECHDAYS = D.techDays || [];
    var CRAFT = D.craft || [];
    var MOCK = D.mockExam || [];
    var COVERAGE = D.coverage || [];
    var VIDEOS = D.videos || {};
    var M820 = (typeof MB820DATA !== 'undefined') ? (MB820DATA.days || []) : [];
    var LINKS = D.linkMap || {};
    var DEPTH = D.depth || {};
    var WHY800 = (typeof window.WHY800 !== 'undefined') ? window.WHY800 : {};
    if (typeof window.WHY800B !== 'undefined') { for (var _wk in window.WHY800B) { if (Object.prototype.hasOwnProperty.call(window.WHY800B, _wk)) WHY800[_wk] = window.WHY800B[_wk]; } }
    var WHY_TECH = (typeof window.WHY_TECH !== 'undefined') ? window.WHY_TECH : {};
    var WHY_820 = (typeof window.WHY_820 !== 'undefined') ? window.WHY_820 : {};
    if (typeof window.WHY_820_EXT !== 'undefined') { for (var _w8 in window.WHY_820_EXT) { if (Object.prototype.hasOwnProperty.call(window.WHY_820_EXT, _w8)) WHY_820[_w8] = window.WHY_820_EXT[_w8]; } }

    var QUIZ = (typeof window.QUIZ !== 'undefined') ? window.QUIZ : {};
    var EXTRALAB = (typeof window.EXTRALAB !== 'undefined') ? window.EXTRALAB : {};
    var DAYCONTENT = (typeof window.DAYCONTENT !== 'undefined') ? window.DAYCONTENT : {};

    /* Auto-marked questions live in quiz.js keyed d1..d84 / t1..t24 / m1..m42.
       They are merged into the day's own check list once, so every existing
       path (rendering, marking, report, focus tomorrow) sees them as checks. */
    function mergeQuiz() {
        function push(prefix, arr, n) {
            var q = QUIZ[prefix + n];
            if (!q || !arr) return;
            if (!arr.qa) arr.qa = [];
            for (var i = 0; i < q.length; i++) arr.qa.push(q[i]);
        }
        var k, n;
        for (k in LESSONS) {
            if (!Object.prototype.hasOwnProperty.call(LESSONS, k)) continue;
            n = parseInt(k, 10);
            if (!isNaN(n)) push('d', LESSONS[k], n);
        }
        for (var i = 0; i < TECHDAYS.length; i++) push('t', TECHDAYS[i], TECHDAYS[i].n);
        for (var j = 0; j < M820.length; j++) push('m', M820[j], M820[j].n);
    }

    var KEY = 'mb800.v1';
    /* A stable id for this browser. Study time is kept per device so two devices
       add up on the same day while one device syncing twice cannot double count. */
    var DEVICE = (function () {
        try {
            var d = localStorage.getItem('mb800.dev');
            if (!d) {
                d = 'd' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
                localStorage.setItem('mb800.dev', d);
            }
            return d;
        } catch (e) { return 'local'; }
    })();
    var TIME_MAPS = ['byDate', 'byDay', 'byTechDay', 'byM820'];
    var state = { done: [], tdone: [], mdone: [], marks: {}, marksAt: {}, doneLog: [], answers: {}, musts: {}, open: {}, seen: {}, lab: {}, time: null, last: null, mock: null, extOff: false, extExam: 'mb-800', paused: false, mapSeen: false, picks: {}, labDone: {}, examDate: null, examDateAt: null, examAsked: false, nameAt: null, firstSeen: null, lastSeen: null, lastStudyAt: null,
      notes: {}, bm: {}, review: {}, mockLog: [], practice: null, practiceWrong: {}, watched: {} };

    function load() {
        try {
            var raw = localStorage.getItem(KEY);
            if (raw) {
                var parsed = JSON.parse(raw);
                state.done = parsed.done || [];
                state.marks = parsed.marks || {};
                state.answers = parsed.answers || {};
                state.musts = parsed.musts || {};
                state.open = parsed.open || {};
                state.seen = parsed.seen || {};
                state.lab = parsed.lab || {};
                state.tdone = parsed.tdone || [];
                state.mdone = parsed.mdone || [];
                state.time = parsed.time || null;
                state.last = parsed.last || null;
                state.mock = parsed.mock || null;
                state.marksAt = parsed.marksAt || {};
                state.doneLog = parsed.doneLog || [];
                state.paused = !!parsed.paused;
                state.picks = parsed.picks || {};
                state.labDone = parsed.labDone || {};
                state.examDate = parsed.examDate || null;
                state.examDateAt = parsed.examDateAt || null;
                state.examAsked = !!parsed.examAsked;
                state.firstSeen = parsed.firstSeen || null;
                state.lastSeen = parsed.lastSeen || null;
                state.lastStudyAt = parsed.lastStudyAt || null;
                state.notes = parsed.notes || {};
                state.bm = parsed.bm || {};
                state.review = parsed.review || {};
                state.mockLog = parsed.mockLog || [];
                state.practice = parsed.practice || null;
                state.practiceWrong = parsed.practiceWrong || {};
                state.watched = parsed.watched || {};
            }
        } catch (e) { /* storage unavailable: keep working in memory */ }
    }
    var saveTimer = null;
    function flushSave() {
        clearTimeout(saveTimer);
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    }
    function save() {
        /* every change bumps a revision; a sync response that started before this
           change must not be allowed to write over it when it lands late */
        state.rev = (state.rev || 0) + 1;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(flushSave, 200);
    }

    function esc(s) {
        var out = String(s == null ? '' : s)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
        /* numbers get their own left-to-right island, so an Arabic line never flips them */
        if (!/[\u0600-\u06FF]/.test(out)) return out;
        /* every latin/number token becomes its own island: RENT%3, 1D+1M-1D, -1,000.00 all stay intact inside an Arabic line */
        return out.replace(/[+-]?[A-Za-z0-9][A-Za-z0-9%.,:\/\-]*(?:[ ][+-]?[A-Za-z0-9][A-Za-z0-9%.,:\/\-]*)*/g, '\u2066$&\u2069');
    }
    function el(id) { return document.getElementById(id); }
    function clean(page) {
        return String(page || '')
            .replace(/\s*\|\s*Microsoft Learn\s*$/i, '')
            .replace(/\s+-\s+(Business Central|Dynamics 365|Training|Microsoft Dynamics 365.*)$/i, '')
            .trim();
    }
    function dayByN(n) {
        for (var i = 0; i < DAYS.length; i++) if (DAYS[i].n === n) return DAYS[i];
        return null;
    }
    function weekOf(n) {
        for (var i = 0; i < WEEKS.length; i++) if (n >= WEEKS[i].from && n <= WEEKS[i].to) return WEEKS[i];
        return WEEKS[0];
    }
    function isDone(n) { return state.done.indexOf(n) !== -1; }

    /* ---------- rank: one professional ladder, earned by real work, and it cools off ----------
       Points are the same numbers the board uses, so the home page and the board can never
       disagree. The earned rank follows points; the standing you see is the earned rank
       minus what idle days take, never below the first rank. Nothing is ever taken off
       the points, and one finished thing puts the rank back. */
    var RANKS = [
        { p: 0, name: 'Apprentice', why: 'الأساسيات، وأول خطوة في الطريق.' },
        { p: 150, name: 'Trainee', why: 'فهمت السيستم وبتتعامل مع الأساسيات.' },
        { p: 350, name: 'Practitioner', why: 'بتنفّذ مهام وبتتعامل مع سيناريوهات حقيقية.' },
        { p: 650, name: 'Specialist', why: 'فهمك أعمق، وبتعرف تحل مشاكل وتربط أجزاء السيستم.' },
        { p: 1000, name: 'Consultant', why: 'بتفكر في الحل وبتفهم احتياج البيزنس.' },
        { p: 1500, name: 'Senior Consultant', why: 'بتتعامل مع السيناريوهات المعقدة لوحدك.' },
        { p: 2200, name: 'BC Expert', why: 'مرجع في Business Central وفاهم السيستم كله.' }
    ];
    var TITLES = {
        f: { name: 'MB-800 Consultant', when: 'all 84 MB-800 days' },
        t: { name: 'AL Specialist', when: 'the 24 technical days' },
        m: { name: 'MB-820 Developer', when: 'all 49 MB-820 days' },
        all: { name: 'Business Central Authority', when: 'all 157 days' }
    };
    /* Everything this site hands out is a badge from this site. It is not a Microsoft
       credential, and it never says it is. The note travels with every title and with
       the board, because that is where other people see the name. */
    var BADGE_EN = 'Site badge \u00b7 not a Microsoft certification';
    var BADGE_AR = '\u0634\u0627\u0631\u0629 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u0645\u0634 \u0634\u0647\u0627\u062f\u0629 \u0645\u0627\u064a\u0643\u0631\u0648\u0633\u0648\u0641\u062a';
    function badgeNote() {
        return '<span class="badge-note">' + BADGE_EN + '<span class="badge-ar" dir="rtl">' + BADGE_AR + '</span></span>';
    }
    function levelFor(points) {
        var i = RANKS.length - 1;
        while (i > 0 && points < RANKS[i].p) i--;
        return i;
    }
    /* The last day he actually studied: a finished day, a marked question, a lab, a mock,
       or a quarter of an hour on the clock. Opening the site and closing it is not study. */
    function lastStudyMs() {
        var last = Number(state.lastStudyAt) || 0, i, k;
        if (state.doneLog) for (i = 0; i < state.doneLog.length; i++) { if (state.doneLog[i] && state.doneLog[i].at > last) last = state.doneLog[i].at; }
        for (k in state.marksAt) { if (Object.prototype.hasOwnProperty.call(state.marksAt, k) && state.marksAt[k] > last) last = state.marksAt[k]; }
        if (state.mock) for (k in state.mock) { if (Object.prototype.hasOwnProperty.call(state.mock, k) && state.mock[k] && state.mock[k].at > last) last = state.mock[k].at; }
        if (state.time && state.time.byDate) {
            for (k in state.time.byDate) {
                if (!Object.prototype.hasOwnProperty.call(state.time.byDate, k) || (state.time.byDate[k] || 0) < 900) continue;
                var pp = k.split('-');
                if (pp.length !== 3) continue;
                var dm = new Date(parseInt(pp[0], 10), parseInt(pp[1], 10) - 1, parseInt(pp[2], 10)).getTime();
                if (dm > last) last = dm;
            }
        }
        return last;
    }
    function daysSince(ms) {
        var a = new Date(ms), b = new Date();
        a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0);
        return Math.max(0, Math.round((b.getTime() - a.getTime()) / 86400000));
    }
    /* Three quiet days are fine. Four to six cost one rank, a week or more costs two.
       Never below the first rank, and never a change to the points themselves. */
    function decayFor(lastMs) {
        if (!lastMs) return 0;
        var idle = daysSince(lastMs);
        if (idle <= 3) return 0;
        if (idle <= 6) return 1;
        return 2;
    }
    function rankInfo() {
        var st = lbStats();
        var earned = levelFor(st.points);
        var last = lastStudyMs();
        var decay = Math.min(earned, decayFor(last));
        var idx = earned - decay;
        var next = RANKS[idx + 1] || null;
        var from = RANKS[idx].p, to = next ? next.p : from;
        return {
            points: st.points, streak: st.streak, idx: idx, name: RANKS[idx].name, why: RANKS[idx].why,
            earned: earned, earnedName: RANKS[earned].name, decay: decay, idle: last ? daysSince(last) : 0,
            nextName: next ? next.name : '', toNext: next ? Math.max(0, next.p - st.points) : 0,
            pct: next ? Math.max(0, Math.min(100, Math.round((st.points - from) / Math.max(1, to - from) * 100))) : 100
        };
    }
    function titlesEarned() {
        var out = [];
        if (state.done.length >= DAYS.length) out.push(TITLES.f);
        if (state.tdone.length >= TECHDAYS.length) out.push(TITLES.t);
        if (state.mdone.length >= M820.length) out.push(TITLES.m);
        if (out.length === 3) out.push(TITLES.all);
        return out;
    }
    function quizDone(prefix, n) {
        var q = QUIZ[prefix + n];
        if (!q || !q.length) return false;
        for (var i = 0; i < q.length; i++) if (state.marks[prefix + n + '-' + i] === undefined) return false;
        return true;
    }
    /* What is finished shows on the card itself, so a day never has to be opened to know. */
    function marksHtml(prefix, n, done) {
        var h = '';
        if (done) h += '<span class="mk ok">\u2713 Done</span>';
        if (quizDone(prefix, n)) h += '<span class="mk">\u2713 Quiz</span>';
        if (state.labDone[prefix + n]) h += '<span class="mk">\u2713 Lab</span>';
        return h ? '<span class="marks">' + h + '</span>' : '';
    }
    function chipRow(prefix, n, done, dayLabel) {
        var h = '';
        if (done) h += '<span class="mk ok">\u2713 ' + esc(dayLabel) + ' done</span>';
        if (quizDone(prefix, n)) h += '<span class="mk">\u2713 Quiz done</span>';
        if (state.labDone[prefix + n]) h += '<span class="mk">\u2713 Lab done by hand</span>';
        return h ? '<div class="chiprow">' + h + '</div>' : '';
    }
    function trackChip(kind) {
        var done = kind === 'f' ? state.done.length >= DAYS.length : (kind === 't' ? state.tdone.length >= TECHDAYS.length : state.mdone.length >= M820.length);
        if (!done) return '';
        var t = kind === 'f' ? TITLES.f : (kind === 't' ? TITLES.t : TITLES.m);
        return '<div class="chiprow"><span class="mk ok big">\u2713 Track complete \u00b7 <bdi>' + esc(t.name) + '</bdi></span>' + badgeNote() + '</div>';
    }
    function trackLine(label, done, total, href, title) {
        var complete = done >= total;
        var pct = Math.round(done / Math.max(1, total) * 100);
        return '<a class="rankcard' + (complete ? ' complete' : '') + '" href="' + href + '">' +
            '<span class="rc-name">' + esc(label) + '</span>' +
            '<span class="rc-val">' + (complete ? '\u2713 <bdi>' + esc(title) + '</bdi>' : done + ' of ' + total + ' days') + '</span>' +
            (complete ? '<span class="rc-note">' + BADGE_EN + '</span>' : '') +
            '<span class="rc-bar"><span style="width:' + pct + '%"></span></span></a>';
    }
    function standingHtml() {
        var r = rankInfo(), t = titlesEarned(), i;
        var h = '<section class="stand">' +
            '<div class="standtop"><div><p class="kicker">Your standing</p><p class="rankname">' + esc(r.name) + '</p></div>' +
            '<p class="rankpts"><strong>' + r.points + '</strong> points' + (r.streak ? ' \u00b7 ' + r.streak + '-day streak' : '') + '</p></div>' +
            '<div class="bar rankbar"><span style="width:' + r.pct + '%"></span></div>' +
            '<p class="rankwhy" dir="rtl">' + esc(r.why) + '</p>' +
            '<p class="small">' + (r.decay
                ? 'Your points still earn <strong>' + esc(r.earnedName) + '</strong>. One finished thing puts the rank back.'
                : (r.nextName ? r.toNext + ' points to <strong>' + esc(r.nextName) + '</strong>.' : 'Top rank reached.')) + '</p>' +
            (r.decay ? '<p class="cool">' + r.idle + ' days without study, so the rank is cooling (' + r.decay + ' level' + (r.decay === 1 ? '' : 's') + '). Nothing is taken off your points.' +
                '<span class="cool-ar" dir="rtl">اللقب نازل درجة بعد ' + r.idle + ' يوم منقطعين، والنقاط زي ما هي. خلّص حاجة واحدة ويرجع.</span></p>' : '') +
            '<div class="trackrow">' +
            trackLine('MB-800', state.done.length, DAYS.length, '#/plan', TITLES.f.name) +
            trackLine('Technical (AL)', state.tdone.length, TECHDAYS.length, '#/technical', TITLES.t.name) +
            trackLine('MB-820', state.mdone.length, M820.length, '#/mb820', TITLES.m.name) +
            '</div>' +
            '<div class="titlechips">';
        if (t.length) { for (i = 0; i < t.length; i++) h += '<span class="titleitem"><span class="titlechip"><bdi>' + esc(t[i].name) + '</bdi></span>' + badgeNote() + '</span>'; }
        else h += '<span class="small">A whole track earns its title and keeps it, whatever the rank does.</span>';
        return h + '</div></section>';
    }
    function rankLineHtml() {
        var r = rankInfo();
        return '<div class="chiprow"><span class="mk ok"><bdi>' + esc(r.name) + '</bdi></span>' +
            '<span class="mk">' + r.points + ' points</span>' +
            (r.decay ? '<span class="mk">earned: <bdi>' + esc(r.earnedName) + '</bdi></span>' : '') +
            (r.streak ? '<span class="mk">' + r.streak + '-day streak</span>' : '') + badgeNote() + '</div>';
    }
    /* The board works every row's rank out from the row itself, so an old row needs no new field. */
    window.MBRANK = {
        ofRow: function (r) {
            var p = Number(r && r.points) || 0;
            var earned = levelFor(p);
            var idx = Math.max(0, earned - decayFor(Number(r && r.at) || 0));
            return { name: RANKS[idx].name, earned: RANKS[earned].name, cooled: idx < earned };
        },
        ofPoints: function (p) { return RANKS[levelFor(Number(p) || 0)].name; }
    };

    /* ---------- navigation: two exams, four groups ---------- */
    var NAVG = [
        { key: 'mb800', label: 'MB-800', items: [
            ['#/plan', 'The 84 days', 'the functional exam, day by day', '84'],
            ['#/technical', 'Technical (AL)', 'inside MB-800, not an exam of its own', 'AL'],
            ['#/coverage', 'Coverage map', 'every published skill, mapped to a day', 'CV']
        ], match: ['/plan', '/day/', '/technical', '/coverage'] },
        { key: 'mb820', label: 'MB-820', sep: true, items: [
            ['#/mb820', 'The 49 days', 'the developer exam, a separate certification', '49']
        ], match: ['/mb820'] },
        { key: 'mocks', label: 'Mocks', sep: true, items: [
            ['#/mock', 'MB-800 mock exam', '50 questions, 100 minutes', 'M8'],
            ['#/mock820', 'MB-820 mock exam', '50 questions, 100 minutes', 'M2'],
            ['#/external', 'Community questions (unofficial)', 'ExamTopics questions, labelled, in their own section', 'EX']
        ], match: ['/mock', '/mock820', '/external'] },
        { key: 'job', label: 'Job', href: '#/craft', match: ['/craft'] },
        { key: 'study', label: 'Study', sep: true, items: [
            ['#/review', 'Review queue', 'questions coming back on a schedule', 'RV'],
            ['#/practice', 'Practice', 'questions by area, without a whole paper', 'PR'],
            ['#/search', 'Search', 'every lesson and every question', 'SR'],
            ['#/notes', 'Notes', 'what you wrote next to a day', 'NT'],
            ['#/mastery', 'Mastery', 'per area: done, answered, right, due', 'MS'],
            ['#/backup', 'Backup', 'take a copy, restore on any device', 'BK']
        ], match: ['/review', '/practice', '/search', '/notes', '/mastery', '/backup'] },
        { key: 'board', label: 'Board', sep: true, href: '#/leaderboard', match: ['/leaderboard'] },
        { key: 'report', label: 'Report', href: '#/report', match: ['/report'] },
        { key: 'map', label: 'Map', href: '#/map', match: ['/map'] }
    ];
    var navOpen = null;
    function navActive(entry, path) {
        for (var i = 0; i < entry.match.length; i++) {
            var m = entry.match[i];
            if (m.charAt(m.length - 1) === '/') { if (path.indexOf(m) === 0) return true; }
            else if (path === m) return true;
        }
        return false;
    }
    function renderNav(path) {
        var html = '', i, j;
        for (i = 0; i < NAVG.length; i++) {
            var e = NAVG[i];
            if (e.key === 'mocks' && state.extOff) e.items = e.items.filter(function (x) { return x[0] !== '#/external'; });
            var on = navActive(e, path);
            if (e.sep) html += '<span class="navsep" aria-hidden="true"></span>';
            if (e.href) {
                html += '<a href="' + e.href + '"' + (on ? ' class="active"' : '') + '>' + e.label + '</a>';
            } else {
                html += '<button type="button" class="navtab' + (on ? ' active' : '') + (navOpen === e.key ? ' open' : '') + '" data-navgroup="' + e.key + '" aria-expanded="' + (navOpen === e.key ? 'true' : 'false') + '">' + e.label + '<span class="caret">\u25be</span></button>';
            }
        }
        var navEl = el('nav');
        navEl.innerHTML = html;
        /* on a phone the row scrolls sideways: bring the tab you are on into view without moving the page */
        if (navEl.scrollWidth > navEl.clientWidth + 4) {
            var act = navEl.querySelector('a.active, button.active');
            if (act) {
                var left = act.offsetLeft - Math.round((navEl.clientWidth - act.offsetWidth) / 2);
                navEl.scrollLeft = left > 0 ? left : 0;
            } else if (navEl.scrollLeft) navEl.scrollLeft = 0;
        }
        var panel = el('navpanel');
        if (panel) {
            var h = '';
            for (i = 0; i < NAVG.length; i++) {
                if (NAVG[i].key !== navOpen) continue;
                var g = NAVG[i];
                h = '<div class="navpanel-in"><p class="kicker">' + esc(g.label) + '</p>';
                for (j = 0; j < g.items.length; j++) {
                    var badge = g.items[j][3] || '';
                    h += '<a class="navitem" href="' + g.items[j][0] + '">' +
                        (badge ? '<span class="nic">' + esc(badge) + '</span>' : '') +
                        '<span class="ntx"><b>' + esc(g.items[j][1]) + '</b><span>' + esc(g.items[j][2]) + '</span></span>' +
                        '<span class="ngo" aria-hidden="true">\u2192</span></a>';
                }
                h += '</div>';
            }
            panel.innerHTML = h;
            panel.className = 'navpanel' + (navOpen ? ' open' : '');
            /* the menu hangs under the tab that opened it, not under the whole row */
            if (navOpen) {
                /* measure after the row has laid out, so the menu lands exactly under its tab */
                requestAnimationFrame(function () {
                    var tabBtn = navEl.querySelector('.navtab.open');
                    var bar = panel.offsetParent || document.querySelector('.topbar');
                    if (!tabBtn || !bar) return;
                    /* the panel is positioned inside the header container, so measure against that */
                    var br = bar.getBoundingClientRect(), tr = tabBtn.getBoundingClientRect();
                    var w = Math.min(404, window.innerWidth - 24);
                    var left = tr.left - br.left;
                    if (left + w > window.innerWidth - 12) left = window.innerWidth - 12 - w;
                    if (left < 12) left = 12;
                    panel.style.width = w + 'px';
                    panel.style.right = 'auto';
                    panel.style.left = Math.round(left) + 'px';
                    panel.style.top = Math.round(tr.bottom - br.top + 4) + 'px';
                });
            } else {
                panel.style.left = ''; panel.style.right = ''; panel.style.top = ''; panel.style.width = '';
            }
        }
        var fill = el('pbarfill');
        if (fill) {
            var pct = path.indexOf('/mb820') === 0
                ? Math.round(state.mdone.length / Math.max(1, M820.length) * 100)
                : Math.round(state.done.length / Math.max(1, DAYS.length) * 100);
            fill.style.width = pct + '%';
        }
    }

    /* ---------- the snapshot card: after every block, without hunting for a tab ---------- */
    function rowsFor(prefix) {
        var all = checkRows(), out = [];
        for (var i = 0; i < all.length; i++) if (all[i].id.indexOf(prefix + '-') === 0) out.push(all[i]);
        return out;
    }
    function snapshotHtml(prefix, big) {
        var rows = rowsFor(prefix), i, marked = 0, got = 0, partly = 0, missed = 0, wrong = [];
        for (i = 0; i < rows.length; i++) {
            if (!rows[i].mark) continue;
            marked++;
            if (rows[i].mark === 'got') got++;
            else if (rows[i].mark === 'partly') { partly++; wrong.push(rows[i]); }
            else { missed++; wrong.push(rows[i]); }
        }
        var h = '<div class="snap' + (big ? ' snap-big' : '') + '" data-snap="' + prefix + '">' +
            '<p class="kicker">Where you stand right now</p>';
        if (!marked) {
            h += '<p class="snaplead">' + rows.length + ' question' + (rows.length === 1 ? '' : 's') + ' here. Answer one and mark yourself: this card fills in with your numbers, what you got wrong, and what to do tomorrow.</p>';
        } else {
            h += '<div class="snapnums"><span class="sn ok"><b>' + got + '</b> got it</span><span class="sn mid"><b>' + partly + '</b> partly</span><span class="sn bad"><b>' + missed + '</b> missed</span><span class="sn"><b>' + marked + '</b> of ' + rows.length + ' marked</span></div>';
            if (wrong.length) {
                h += '<p class="kicker" style="margin-top:12px">What you got wrong</p><ul class="snapwrong">';
                for (i = 0; i < wrong.length && i < 3; i++) {
                    h += '<li><a href="' + wrong[i].href + '">' + esc(wrong[i].where) + '</a> \u00b7 ' + esc(cut(wrong[i].item.q, 90)) + '</li>';
                }
                h += '</ul>';
            } else {
                h += '<p class="snapok">Nothing wrong on this day. Move on.</p>';
            }
            var f = focusNow();
            if (f) {
                h += '<p class="kicker" style="margin-top:12px">Focus tomorrow</p><p class="snapfocus">' + esc(f.line) + '</p>' +
                    (f.pick ? '<p class="small">Redo first: <a href="' + f.pick.href + '">' + esc(f.pick.where) + '</a> \u00b7 ' + esc(cut(f.pick.item.q, 80)) + '</p>' : '');
            }
        }
        h += '<p class="snapfoot"><a href="#/report">The full report</a> \u00b7 every question, every area, the mock scores and the time.</p></div>';
        return h;
    }
    function focusNow() {
        var rows = checkRows(), byArea = {}, order = [], i, r;
        for (i = 0; i < rows.length; i++) {
            r = rows[i];
            if (!r.mark) continue;
            if (!byArea[r.area]) { byArea[r.area] = { got: 0, partly: 0, missed: 0 }; order.push(r.area); }
            byArea[r.area][r.mark]++;
        }
        var scored = [];
        for (i = 0; i < order.length; i++) {
            var o = byArea[order[i]], m = o.got + o.partly + o.missed;
            scored.push({ area: order[i], pct: Math.round((o.got + o.partly * 0.5) / m * 100), marked: m });
        }
        if (!scored.length) return null;
        scored.sort(function (a, b) { return a.pct - b.pct; });
        var solid = [], j;
        for (j = 0; j < scored.length; j++) if (scored[j].marked >= 2) solid.push(scored[j]);
        var pick = solid.length ? solid[0] : scored[0];
        var wrong = [], k;
        for (k = 0; k < rows.length; k++) if (rows[k].mark && rows[k].mark !== 'got' && rows[k].area === pick.area) wrong.push(rows[k]);
        wrong.sort(function (a, b) { return b.at - a.at; });
        return { area: pick.area, pct: pick.pct, line: pick.area + ' is your weakest area at ' + pick.pct + '% over ' + pick.marked + ' question' + (pick.marked === 1 ? '' : 's') + '.', pick: wrong.length ? wrong[0] : null };
    }

    /* ---------- shared pieces ---------- */
    function linksList(links) {
        var out = '<ul class="links">';
        for (var i = 0; i < links.length; i++) {
            var l = links[i];
            var url = l.url || (LINKS[l.title] && LINKS[l.title].url) || '#';
            var page = l.page || (LINKS[l.title] && LINKS[l.title].page) || '';
            out += '<li><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(l.title) + '</a>';
            if (page && clean(page).toLowerCase() !== String(l.title).toLowerCase()) {
                out += '<span class="src">' + esc(clean(page)) + '</span>';
            }
            out += '</li>';
        }
        return out + '</ul>';
    }

    /* A recommended video for the day: a click-to-play player inside the page, plus the direct link.
       Nothing else on the page changes. */
    function watchPlayer(v, label, rtl) {
        return '<div class="video' + (rtl ? ' ar' : '') + '" data-video="' + esc(v.id) + '" data-title="' + esc(v.title) + '">' +
            '<button class="vposter" type="button" style="background-image:url(https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg)" ' +
            'aria-label="Play: ' + esc(v.title) + '">' +
            '<span class="play"' + (rtl ? ' dir="rtl"' : '') + '><span class="tri"></span><span><strong>' + esc(v.title) + '</strong><br>' +
            esc(v.ch) + (v.len ? ' \u00b7 ' + esc(v.len) : '') + ' \u00b7 ' + esc(label) + '</span></span></button></div>' +
            '<p class="watchopen"><a href="https://youtu.be/' + esc(v.id) + '" target="_blank" rel="noopener">Open on YouTube</a></p>';
    }
    /* Play a recommended video with the YouTube API, and fall back to the thumbnail plus a
       direct link if the owner does not allow embedding (or nothing plays within four seconds). */
    var ytLoading = false, ytWaiters = [];
    function loadYT(cb) {
        if (window.YT && window.YT.Player) { cb(); return; }
        ytWaiters.push(cb);
        if (ytLoading) return;
        ytLoading = true;
        window.onYouTubeIframeAPIReady = function () {
            for (var i = 0; i < ytWaiters.length; i++) { try { ytWaiters[i](); } catch (e) {} }
            ytWaiters = [];
        };
        var sc = document.createElement('script');
        sc.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(sc);
    }
    function watchFallback(video, id, title) {
        video.innerHTML = '<a class="vfallback" href="https://youtu.be/' + esc(id) + '" target="_blank" rel="noopener" ' +
            'style="background-image:url(https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg)" ' +
            'aria-label="Watch on YouTube: ' + esc(title) + '">' +
            '<span class="play"><span class="tri"></span><span><strong>' + esc(title) + '</strong><br>Watch on YouTube</span></span></a>';
    }
    function playWatch(video) {
        var id = video.getAttribute('data-video');
        var title = video.getAttribute('data-title') || '';
        if (!id) return;
        var started = false, timer;
        video.innerHTML = '<div class="ytplayer"></div>';
        var holder = video.firstChild;
        function ok() { started = true; clearTimeout(timer); }
        loadYT(function () {
            timer = setTimeout(function () { if (!started) watchFallback(video, id, title); }, 4000);
            try {
                new window.YT.Player(holder, {
                    videoId: id,
                    playerVars: { autoplay: 1, rel: 0, playsinline: 1 },
                    events: {
                        onReady: ok,
                        onStateChange: function (e) { if (e.data === 1 || e.data === 3) ok(); },
                        onError: function () { clearTimeout(timer); watchFallback(video, id, title); }
                    }
                });
            } catch (e) { clearTimeout(timer); watchFallback(video, id, title); }
        });
    }

    function watchBlock(key) {
        var W = window.WATCH || {};
        var w = W[key];
        if (!w || !w.en) return '';
        var h = '<div class="watchblock"><p class="kicker">Watch it done</p>' + watchPlayer(w.en, 'English', false);
        if (w.ar) h += '<p class="kicker watchar">\u0628\u0627\u0644\u0639\u0631\u0628\u064a</p>' + watchPlayer(w.ar, '\u0639\u0631\u0628\u064a', true);
        var seen = !!(state.watched && state.watched[key]);
        h += '<label class="watchseen' + (seen ? ' on' : '') + '"><input type="checkbox" data-watched="' + esc(key) + '" aria-label="' + esc('\u0634\u0641\u062a \u0627\u0644\u0641\u064a\u062f\u064a\u0648: ' + (w.en.title || '')) + '"' + (seen ? ' checked' : '') + '> ' +
            '<span>\u0634\u0641\u062a \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u062f\u0647</span></label>';
        return h + '<p class="small">Plays here, nothing loads until you press play. Watching is optional; the lab is not. The tick is yours only: no points, no effect on the day.</p></div>';
    }

    function videoBlock(day) {
        var v = VIDEOS[day.n];
        if (!v) return '';
        return '<section class="block">' +
            '<p class="kicker">Video</p>' +
            '<div class="video" data-video="' + esc(v.id) + '" data-title="' + esc(v.title) + '">' +
            '<button class="vposter" type="button" style="background-image:url(https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg)" ' +
            'aria-label="Play: ' + esc(v.title) + '">' +
            '<span class="play"><span class="tri"></span><span><strong>' + esc(v.title) + '</strong><br>' + esc(v.channel) + '</span></span>' +
            '</button></div>' +
            '<p class="small">' + esc(v.channel) + '. Plays here; nothing loads until you press play.</p>' +
            '</section>';
    }

    function mustList(item, id) {
        var must = item.must || [];
        if (!must.length) return '';
        var ticks = state.musts[id] || [];
        var hit = 0;
        var h = '<div class="musts"><p class="kicker">Your answer must contain</p><ul>';
        for (var i = 0; i < must.length; i++) {
            var on = !!ticks[i];
            if (on) hit++;
            h += '<li><label><input type="checkbox" data-must="' + id + ':' + i + '"' + (on ? ' checked' : '') + '><span>' + esc(must[i]) + '</span></label></li>';
        }
        h += '</ul><p class="small">' + hit + ' of ' + must.length + ' ticked. Grade against these points, not a feeling.</p></div>';
        return h;
    }

    /* ---------- the day content: the material itself, not a link to it ---------- */
    function contentKey(scope, n) {
        if (scope === 'm') return 'd' + n;
        if (scope === 't') return 't' + n;
        return n;
    }
    function dayContentHtml(n, scope) {
        var c = DAYCONTENT[contentKey(scope, n)] || DAYCONTENT[n];
        if (!c) return '';
        var h = '', i, j, k;
        for (i = 0; i < c.blocks.length; i++) {
            var b = c.blocks[i];
            /* a long block shows its first sentence and opens on click, so the day stays readable */
            /* the first view of a day stays short: prose over 70 words, a six-row table or an eight-item
               list opens on click. Nothing is removed; the body is one tap away. */
            var longBlock = (b.en && b.en.split(/\s+/).length > 60) ||
                (b.rows && b.rows.length >= 4) || (b.items && b.items.length >= 5);
            var lead = '', rest = '';
            if (longBlock) {
                if (b.en) {
                    var cut = b.en.indexOf('. ');
                    if (cut > 0) { lead = b.en.slice(0, cut + 1); rest = b.en.slice(cut + 2); } else { lead = b.en; }
                } else if (b.rows && b.rows.length) {
                    lead = b.rows.length + ' rows. Open to read the table.';
                } else if (b.items) {
                    lead = b.items.length + ' points. Open to read them.';
                }
            }
            h += '<div class="cblock' + (longBlock ? ' clong' : '') + '"><h4>' + esc(b.h) + '</h4>';
            if (longBlock) h += '<p class="csum">' + esc(lead) + '</p><div class="cfull">';
            if (b.en && (!longBlock || rest)) h += '<p>' + esc(longBlock ? rest : b.en) + '</p>';
            if (b.cols && b.rows) {
                var rowsAr = b.rowsAr || null;
                h += '<div class="ctablewrap"><table class="ctable"><thead><tr>';
                for (k = 0; k < b.cols.length; k++) h += '<th>' + esc(b.cols[k]) + '</th>';
                h += '</tr></thead><tbody>';
                for (j = 0; j < b.rows.length; j++) {
                    h += '<tr>';
                    for (k = 0; k < b.rows[j].length; k++) h += '<td>' + esc(b.rows[j][k]) + '</td>';
                    h += '</tr>';
                    if (rowsAr && rowsAr[j] && rowsAr[j].length) {
                        h += '<tr class="ctar">';
                        for (k = 0; k < b.rows[j].length; k++) h += '<td>' + esc(rowsAr[j][k] || '') + '</td>';
                        h += '</tr>';
                    }
                }
                h += '</tbody></table></div>';
            }
            if (b.items) {
                var steps = b.kind === 'steps';
                h += steps ? '<ol class="dolist csteps">' : '<ul class="clist">';
                for (j = 0; j < b.items.length; j++) {
                    h += '<li><span class="citem">' + esc(b.items[j].en) + '</span>' +
                        (b.items[j].ar ? '<span class="car">' + esc(b.items[j].ar) + '</span>' : '') + '</li>';
                }
                h += steps ? '</ol>' : '</ul>';
            }
            if (b.ar) h += '<div class="ar"><p>' + esc(b.ar) + '</p></div>';
            if (longBlock) h += '</div><button type="button" class="cmore" data-cmore>Read more</button>';
            h += '</div>';
        }
        return h;
    }
    function contentSources(n, scope) {
        var c = DAYCONTENT[contentKey(scope, n)] || DAYCONTENT[n];
        if (!c || !c.sources) return null;
        var out = [];
        for (var i = 0; i < c.sources.length; i++) out.push({ title: c.sources[i].title, url: c.sources[i].url });
        return out;
    }

    /* ---------- the lab, done by hand: the only part the exam cannot test ---------- */
    function extraLabHtml(key) {
        var x = EXTRALAB[key];
        if (!x) return '';
        var h = '<div class="extralab"><p class="kicker">The extra lab on this one</p><h4>' + esc(x.title) + '</h4><p>' + esc(x.why) + '</p><ol class="dolist">';
        for (var i = 0; i < x.steps.length; i++) h += '<li>' + esc(x.steps[i]) + '</li>';
        return h + '</ol><p class="small"><strong>You are done when:</strong> ' + esc(x.proof) + '</p></div>';
    }
    function labDoneHtml(key) {
        var on = !!state.labDone[key];
        return '<div class="labcheck' + (on ? ' on' : '') + '">' +
            '<button type="button" class="' + (on ? '' : 'primary') + '" data-labdone="' + key + '">' +
            (on ? '\u2713 Done by hand \u00b7 undo' : 'I did this lab in the sandbox, by hand') + '</button>' +
            '<p class="small">' + (on ? 'Counted. This is the part the exam cannot test and a client will.' :
                'Tick it only after you actually posted it in your own company. Reading the steps does not count.') + '</p></div>';
    }
    function labDoneCount() {
        var n = 0;
        for (var k in state.labDone) { if (Object.prototype.hasOwnProperty.call(state.labDone, k) && state.labDone[k]) n++; }
        return n;
    }
    function labTotal() { return DAYS.length + TECHDAYS.length + M820.length; }
    function labCounterHtml() {
        var done = labDoneCount(), total = labTotal();
        var pct = Math.round(done / Math.max(1, total) * 100);
        return '<div class="labbar"><div class="row2"><span><strong>' + done + '</strong> of ' + total + ' labs done by hand</span>' +
            '<span class="accent">' + pct + '%</span></div><div class="bar"><span style="width:' + pct + '%"></span></div>' +
            '<p class="small">Days finished and labs done are two different numbers on purpose. A day you read is not a day you can do.</p></div>';
    }
    function mockReminderHtml() {
        return '<div class="mockrem"><p class="kicker">Before you book</p>' +
            '<p>Two timed mocks, 100 minutes each, on different days. You are ready when the second one is above 70% and no single area is under 60%. One mock is a look; two is evidence.</p>' +
            '<p><a class="btnlink" href="#/mock">Open the mock exam</a></p></div>';
    }

    /* ---------- auto-marked question types ---------- */
    function orderInit(item) {
        var n = item.steps.length, ord = [], i, t;
        for (i = 0; i < n; i++) ord.push(i);
        ord.push(ord.shift());
        for (i = 0; i + 1 < n; i += 2) { t = ord[i]; ord[i] = ord[i + 1]; ord[i + 1] = t; }
        return ord;
    }
    function matchInit(item) {
        var n = item.pairs.length, ord = [], i, t;
        for (i = 0; i < n; i++) ord.push(i);
        ord.push(ord.shift());
        if (n > 2) { t = ord[0]; ord[0] = ord[n - 1]; ord[n - 1] = t; }
        return ord;
    }
    function autoPick(id) {
        var st = state.picks[id];
        if (!st) { st = state.picks[id] = {}; }
        return st;
    }

    /* Marking a question is study time as well: a minute of work per question,
       credited to today and to the day the question belongs to. */
    function creditQuestionTime(id) {
        var t = ensureTime();
        var SEC = 60;
        t.total += SEC;
        t.byDate[dateKey(new Date())] = (t.byDate[dateKey(new Date())] || 0) + SEC;
        var dayId = String(id || '').split('-')[0];
        var n = parseInt(dayId.slice(1), 10);
        if (dayId.charAt(0) === 'd') t.byDay[n] = (t.byDay[n] || 0) + SEC;
        else if (dayId.charAt(0) === 'm') t.byM820[dayId] = (t.byM820[dayId] || 0) + SEC;
        else t.byTechDay[dayId] = (t.byTechDay[dayId] || 0) + SEC;
        updateClock();
    }

    function autoGrade(item, id) {
        var st = autoPick(id);
        var sel = st.sel || [];
        var value = 'missed';
        var i, right = 0, wrong = 0;
        if (item.type === 'mc') {
            value = sel.length === 1 && sel[0] === item.answer ? 'got' : 'missed';
        } else if (item.type === 'tf') {
            value = sel.length === 1 && sel[0] === (item.answer ? 0 : 1) ? 'got' : 'missed';
        } else if (item.type === 'multi') {
            for (i = 0; i < sel.length; i++) { if (item.answer.indexOf(sel[i]) !== -1) right++; else wrong++; }
            if (wrong === 0 && right === item.answer.length) value = 'got';
            else if (right > 0) value = 'partly';
            else value = 'missed';
        } else if (item.type === 'order') {
            var ord = st.order || orderInit(item);
            for (i = 0; i < ord.length; i++) { if (ord[i] === i) right++; }
            if (right === ord.length) value = 'got';
            else if (right > 0) value = 'partly';
            else value = 'missed';
        } else if (item.type === 'match') {
            var rord = matchInit(item);
            var m = st.match || [];
            for (i = 0; i < item.pairs.length; i++) {
                if (typeof m[i] === 'number' && m[i] === rord.indexOf(i)) right++;
            }
            if (right === item.pairs.length) value = 'got';
            else if (right > 0) value = 'partly';
            else value = 'missed';
        }
        var firstMark = !state.marks[id];
        state.marks[id] = value;
        state.marksAt[id] = Date.now();
        if (window.STUDY && STUDY.schedule) STUDY.schedule(id, value);
        if (firstMark) creditQuestionTime(id);
        save();
        autoRefresh(id, value);
    }
    function autoRefresh(id, value) {
        var item = findQuestion(id);
        var box = document.querySelector('.q[data-q="' + id + '"]');
        if (box && item) box.outerHTML = questionBlock(item, id, qNumber(id));
        markFx(value);
        var snaps = document.querySelectorAll('.snap[data-snap]');
        for (var si = 0; si < snaps.length; si++) {
            var sp = snaps[si].getAttribute('data-snap');
            var bigSnap = snaps[si].className.indexOf('snap-big') !== -1;
            snaps[si].outerHTML = snapshotHtml(sp, bigSnap);
        }
        var dayId = id.split('-')[0];
        var dnum = parseInt(dayId.slice(1), 10);
        var dqa = dayId.charAt(0) === 'd' ? ((LESSONS[dnum] || {}).qa || []) : (dayId.charAt(0) === 't' ? ((techByN(dnum) || {}).qa || []) : ((mbByN(dnum) || {}).qa || []));
        var allMarked = dqa.length > 0;
        for (var qi = 0; qi < dqa.length; qi++) { if (!state.marks[dayId + '-' + qi]) { allMarked = false; break; } }
        if (allMarked) toast('Every question marked \u00b7 your report is ready');
    }
    function autoBlock(item, id, n) {
        var st = autoPick(id);
        var mark = state.marks[id] || '';
        var locked = !!mark;
        var i, cls, on, isRight;
        var h = '<div class="q qauto" data-q="' + id + '">' +
            '<p class="qt">' + n + '. ' + esc(item.q) + '</p>';
        if (item.type === 'mc' || item.type === 'tf' || item.type === 'multi') {
            var opts = item.type === 'tf' ? ['True', 'False'] : item.options;
            var sel = st.sel || [];
            var rightIdx = item.type === 'tf' ? (item.answer ? 0 : 1) : null;
            h += '<p class="qhint">' + (item.type === 'multi' ? 'Choose all that apply, then check.' : item.type === 'tf' ? 'True or false.' : 'Choose one.') + '</p><div class="qopts' + (item.type === 'tf' ? ' qtf' : '') + '">';
            for (i = 0; i < opts.length; i++) {
                on = sel.indexOf(i) !== -1;
                cls = 'qopt' + (on ? ' sel' : '');
                if (locked) {
                    isRight = item.type === 'mc' ? i === item.answer : item.type === 'tf' ? i === rightIdx : item.answer.indexOf(i) !== -1;
                    if (isRight) cls += ' ok';
                    else if (on) cls += ' bad';
                }
                h += '<button type="button" class="' + cls + '" data-qa="pick" data-q="' + id + '" data-i="' + i + '"' + (locked ? ' disabled' : '') + '>' +
                    (item.type === 'tf' ? '' : '<span class="qmark">' + String.fromCharCode(65 + i) + '</span>') +
                    '<span>' + esc(opts[i]) + '</span></button>';
            }
            h += '</div>';
            if (!locked && item.type === 'multi') h += '<div class="row"><button class="primary" type="button" data-qa="check" data-q="' + id + '">Check answer</button></div>';
        } else if (item.type === 'order') {
            var ord = st.order || orderInit(item);
            h += '<p class="qhint">Put them in order with the arrows, then check.</p><ol class="qorder">';
            for (i = 0; i < ord.length; i++) {
                cls = 'qoline';
                if (locked && ord[i] === i) cls += ' ok';
                h += '<li class="' + cls + '"><span class="qotext">' + esc(item.steps[ord[i]]) + '</span>' +
                    (locked ? '' : '<span class="qomove"><button type="button" data-qa="move" data-q="' + id + '" data-i="' + i + '" data-d="-1" aria-label="Move up">&#9650;</button>' +
                        '<button type="button" data-qa="move" data-q="' + id + '" data-i="' + i + '" data-d="1" aria-label="Move down">&#9660;</button></span>') + '</li>';
            }
            h += '</ol>';
            if (!locked) h += '<div class="row"><button class="primary" type="button" data-qa="check" data-q="' + id + '">Check answer</button></div>';
        } else if (item.type === 'match') {
            var rord = matchInit(item);
            var m = st.match || [];
            h += '<p class="qhint">Pick the match for each one, then check.</p><div class="qmatch">';
            for (i = 0; i < item.pairs.length; i++) {
                cls = 'qmline';
                if (locked && typeof m[i] === 'number' && m[i] === rord.indexOf(i)) cls += ' ok';
                h += '<div class="' + cls + '"><span class="qleft">' + esc(item.pairs[i][0]) + '</span><select data-qasel="1" data-q="' + id + '" data-i="' + i + '"' + (locked ? ' disabled' : '') + '>' +
                    '<option value="">-</option>';
                for (var r = 0; r < rord.length; r++) {
                    h += '<option value="' + r + '"' + (typeof m[i] === 'number' && m[i] === r ? ' selected' : '') + '>' + esc(item.pairs[rord[r]][1]) + '</option>';
                }
                h += '</select></div>';
            }
            h += '</div>';
            if (!locked) h += '<div class="row"><button class="primary" type="button" data-qa="check" data-q="' + id + '">Check answer</button></div>';
        }
        if (locked) {
            h += '<div class="model qwhy"><p class="kicker">' + (mark === 'got' ? 'Correct' : mark === 'partly' ? 'Partly right' : 'Not quite') + '</p>' + esc(item.why) +
                (mark !== 'got' && item.type === 'order' ? '<p class="small">Correct order: ' + esc(item.steps.join(' \u2192 ')) + '</p>' : '') + '</div>';
        }
        return h + '</div>';
    }

    function questionBlock(item, id, n) {
        if (item.type) return autoBlock(item, id, n);
        var mark = state.marks[id] || '';
        var answer = state.answers[id] || '';
        var revealed = !!mark || state.answers[id + ':r'] === '1';
        var h = '<div class="q" data-q="' + id + '">' +
            '<p class="qt">' + n + '. ' + esc(item.q) + '</p>' +
            '<textarea data-answer="' + id + '" placeholder="Write your answer first. The model answer stays hidden until you ask for it.">' + esc(answer) + '</textarea>';
        if (!revealed) {
            h += '<div class="row"><button class="primary" type="button" data-reveal="' + id + '">Show model answer</button>' +
                '<button type="button" data-giveup="' + id + '">I could not answer</button></div>';
        } else {
            h += '<div class="model"><p class="kicker">Model answer</p>' + esc(item.a) + '</div>' + mustList(item, id) +
                '<div class="row"><span class="status">How did you do?</span>' +
                '<button type="button" data-mark="' + id + '" data-value="got"' + (mark === 'got' ? ' class="chosen"' : '') + '>Got it</button>' +
                '<button type="button" data-mark="' + id + '" data-value="partly"' + (mark === 'partly' ? ' class="chosen"' : '') + '>Partly</button>' +
                '<button type="button" data-mark="' + id + '" data-value="missed"' + (mark === 'missed' ? ' class="chosen"' : '') + '>Missed it</button>' +
                '</div>';
        }
        return h + '</div>';
    }

    function checks(items, prefix) {
        var h = '';
        for (var i = 0; i < items.length; i++) h += questionBlock(items[i], prefix + '-' + i, i + 1);
        return h;
    }

    function logDone(kind, n) {
        state.lastStudyAt = Date.now();
        if (!state.doneLog) state.doneLog = [];
        state.doneLog.push({ k: kind, n: n, at: Date.now() });
        if (state.doneLog.length > 400) state.doneLog = state.doneLog.slice(-400);
    }

    /* ---------- answer feedback: correct / partly / missed ---------- */
    function fx(kind, title, sub) {
        var wrap = document.createElement('div');
        wrap.className = 'fx ' + kind;
        var mark = kind === 'got'
            ? '<svg viewBox="0 0 52 52" class="fxmark"><circle cx="26" cy="26" r="22"/><path d="M15 27l7.5 7.5L37 19"/></svg>'
            : kind === 'partly'
                ? '<svg viewBox="0 0 52 52" class="fxmark"><circle cx="26" cy="26" r="22"/><path d="M26 14v13"/><path d="M26 33v2"/></svg>'
                : '<svg viewBox="0 0 52 52" class="fxmark"><circle cx="26" cy="26" r="22"/><path d="M18 18l16 16"/><path d="M34 18L18 34"/></svg>';
        wrap.innerHTML = mark + '<p class="fxt">' + esc(title) + '</p>' + (sub ? '<p class="fxs">' + esc(sub) + '</p>' : '');
        document.body.appendChild(wrap);
        setTimeout(function () { wrap.className = 'fx ' + kind + ' out'; }, 850);
        setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 1400);
    }
    function markFx(value) {
        var b = document.querySelector('.q [data-mark][data-value="' + value + '"].chosen');
        pop(b, value === 'got' ? 'pop-good' : 'pop-warn');
    }
    /* One short beat on the thing you just pressed: 200ms, once, and nothing moves if motion is reduced. */
    function pop(node, cls) {
        if (!node) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        node.classList.remove('pop', 'pop-good', 'pop-warn');
        void node.offsetWidth;
        node.classList.add('pop', cls || 'pop-good');
        setTimeout(function () { if (node.classList) node.classList.remove('pop', 'pop-good', 'pop-warn'); }, 260);
    }

    /* ---------- the study clock: pause and resume ---------- */
    function updatePauseBtn() {
        var b = el('pausebtn');
        if (!b) return;
        b.textContent = state.paused ? 'Resume' : 'Pause';
        b.setAttribute('aria-pressed', state.paused ? 'true' : 'false');
        b.className = 'pausebtn' + (state.paused ? ' paused' : '');
    }

    function countUp(node, to) {
        if (!node) return;
        var start = Date.now();
        function step() {
            var k = Math.min(1, (Date.now() - start) / 900);
            node.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + ' / 1000';
            if (k < 1) requestAnimationFrame(step);
        }
        step();
    }

    /* ---------- the map: what this site is, and where you are ---------- */
    function mapNodes() {
        return [
            { href: '#/plan', tag: 'MB-800', name: '84 days', cls: 'a',
              what: 'The exam track. One topic a day for twelve weeks, and you configure it in your own company.',
              ar: 'التراك الأساسي: كل يوم موضوع، وبتعمله بإيدك في شركتك.',
              done: state.done.length, total: DAYS.length },
            { href: '#/technical', tag: 'Inside MB-800', name: 'Technical', cls: 'b',
              what: '24 days of AL inside the 84. Read code, publish an extension, talk to a developer without guessing.',
              ar: '24 يوم AL جوه الـ84: تفهم الكود وتنزّل extension بنفسك.',
              done: state.tdone.length, total: TECHDAYS.length },
            { href: '#/mb820', tag: 'Second exam', name: 'MB-820', cls: 'c',
              what: 'The developer exam, 49 days. A separate certification: start it after the functional one.',
              ar: 'امتحان المطوّر، 49 يوم، تبدأه بعد ما تخلص الفانكشنال.',
              done: state.mdone.length, total: M820.length },
            { href: '#/mock', tag: 'Measurement', name: 'Mock', cls: 'd',
              what: 'Two full papers, 50 questions in 100 minutes each. Sit them on day 78 and day 80 only.',
              ar: 'امتحان تجريبي كامل، متستخدمهوش غير يوم 78 و80.',
              done: 0, total: 0 }
        ];
    }
    function mapSmall() {
        return [
            { href: '#/craft', name: 'Job', what: 'The consulting part the exam never asks: discovery, fit-gap, testing, cutover, handover.', ar: 'الشغل نفسه: discovery وfit-gap والتسليم.' },
            { href: '#/coverage', name: 'Coverage', what: 'Every skill Microsoft publishes, mapped to the day that teaches it.', ar: 'كل سكيل في المنهج ومرتبط باليوم اللي بيشرحه.' },
            { href: '#/external', name: 'Community questions', what: 'Unofficial community questions from ExamTopics, in their own section you can hide or delete.', ar: 'أسئلة من برّه، متسمّية بمصدرها، في قسم لوحده.' }
        ];
    }
    function tabTable() {
        var rows = [
            ['Start', 'Your next step, the map, and the time you put in.', 'البداية: الخطوة الجاية والخريطة.'],
            ['84 days', 'The plan week by week: every day, its topic, and how far you got.', 'الخطة كلها أسبوع بأسبوع.'],
            ['Technical', 'The 24 AL days that sit inside the 84. Its own progress.', 'الـ24 يوم AL اللي جوه الـ84.'],
            ['MB-820', 'The second exam, 49 days, its own track.', 'الامتحان التاني، 49 يوم.'],
            ['Job', 'The part the exam never asks: discovery, fit-gap, cutover, handover.', 'الشغل الحقيقي اللي الامتحان مش بيسأل عليه.'],
            ['Mock', 'Two timed papers, scored by skill area against the 700 line.', 'امتحانين تجريبيين بالوقت وبنتيجة لكل محور.'],
            ['External', 'Community questions with their source label and a warning about votes.', 'أسئلة مجتمع بمصدرها وتحذير عن التصويتات.'],
            ['Coverage', 'Every published skill mapped to the day that teaches it.', 'كل سكيل ومرتبط باليوم بتاعه.'],
            ['Report', 'What you got wrong, your weak areas, and what to do tomorrow. Built from your own marks, not a guess.', 'الريبورت: غلطت في إيه، وضعفك فين، وبكرة تعمل إيه.'],
            ['Map', 'This page: the whole site in one diagram.', 'الصفحة دي: الموقع كله في رسمة.']
        ];
        var h = '<div class="maptabs"><p class="kicker">Every tab, in one line</p><ul class="tablist">';
        for (var i = 0; i < rows.length; i++) {
            h += '<li><b>' + esc(rows[i][0]) + '</b><span>' + esc(rows[i][1]) + '</span><span class="tar">' + esc(rows[i][2]) + '</span></li>';
        }
        return h + '</ul></div>';
    }
    function timerCard() {
        return '<div class="maptimer"><p class="kicker">Where the clock comes from</p>' +
            '<p>The clock counts while a page of this site is open in a tab you can see, in 15-second steps. It stops when you switch tabs or lock the device, and it stops when you press Pause. The time is saved against today\'s date and against the day you are reading, so "on this day" is real time spent there.</p>' +
            '<p class="small">The mock exam timer is separate: it runs down whether you are looking or not, the way the real exam does.</p></div>';
    }
    function mapHtml(full) {
        var nodes = mapNodes(), i, h = '';
        h += '<section class="map" id="map">' +
            '<p class="kicker">Where you are</p>' +
            '<p class="maplead">One site, one hour a day. Below is every part of it, what it is for, and how far you got. Tap any box to go there.</p>' +
            '<div class="mapyou"><span class="mydot" aria-hidden="true"></span><span><strong>You are here</strong><span class="mysub">one hour a day, saved in this browser on this device</span></span></div>' +
            '<div class="mapgrid">';
        for (i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            var pct = n.total ? Math.round(n.done / n.total * 100) : 0;
            h += '<a class="mapcard ' + n.cls + '" href="' + n.href + '">' +
                '<span class="mtag">' + esc(n.tag) + '</span>' +
                '<span class="mname">' + esc(n.name) + '</span>' +
                '<span class="mwhat">' + esc(n.what) + '</span>' +
                '<span class="mar">' + esc(n.ar) + '</span>' +
                (n.total
                    ? '<span class="mprogrow"><span class="mprog"><span style="width:' + pct + '%"></span></span><span class="mcount">' + n.done + ' of ' + n.total + '</span></span>'
                    : '<span class="mcount">measure, not practice</span>') +
                '</a>';
        }
        h += '</div><div class="maprow">';
        var small = mapSmall();
        for (i = 0; i < small.length; i++) {
            h += '<a class="mapsmall" href="' + small[i].href + '"><b>' + esc(small[i].name) + '</b><span>' + esc(small[i].what) + '</span><span class="mar">' + esc(small[i].ar) + '</span></a>';
        }
        h += '</div>' +
            '<div class="mapflow"><p class="kicker">How one day runs</p><ol class="flowlist">' +
            '<li><b>Idea</b><span>the concept in plain words</span></li>' +
            '<li><b>Why</b><span>what breaks at the company if you skip it</span></li>' +
            '<li><b>Do</b><span>the setting in your own company</span></li>' +
            '<li><b>Check</b><span>answer, reveal, then mark yourself</span></li>' +
            '</ol></div>';
        if (full) h += tabTable() + timerCard();
        return h + '</section>';
    }
    function viewMap() {
        return '<h1>The map</h1><p class="meta">What this site is, in one screen</p>' + mapHtml(true) +
            '<p class="small">Everything here is saved in this browser on this device. Clearing your browser data erases it, and it does not follow you to another device.</p>';
    }

    /* ---------- the report: what went wrong, where, and what to do tomorrow ---------- */
    function cut(s, n) { s = String(s == null ? '' : s); return s.length > n ? s.slice(0, n - 1).trim() + '\u2026' : s; }
    function checkRows() {
        var rows = [], i, j, d, t, m, qa;
        for (i = 0; i < DAYS.length; i++) {
            d = DAYS[i]; qa = (LESSONS[d.n] || {}).qa || [];
            for (j = 0; j < qa.length; j++) rows.push({ id: 'd' + d.n + '-' + j, area: d.area || 'Context', topic: d.topic, href: '#/day/' + d.n, item: qa[j], where: 'Day ' + d.n });
        }
        for (i = 0; i < TECHDAYS.length; i++) {
            t = TECHDAYS[i]; qa = t.qa || [];
            for (j = 0; j < qa.length; j++) rows.push({ id: 't' + t.n + '-' + j, area: 'Technical (AL)', topic: t.topic, href: '#/technical/' + t.n, item: qa[j], where: 'Technical day ' + t.n });
        }
        for (i = 0; i < M820.length; i++) {
            m = M820[i]; qa = m.qa || [];
            for (j = 0; j < qa.length; j++) rows.push({ id: 'm' + m.n + '-' + j, area: 'MB-820 \u00b7 ' + (m.area || 'AL'), topic: m.topic, href: '#/mb820/' + m.n, item: qa[j], where: 'MB-820 day ' + m.n });
        }
        for (i = 0; i < rows.length; i++) {
            rows[i].mark = state.marks[rows[i].id] || '';
            rows[i].at = state.marksAt[rows[i].id] || 0;
            rows[i].must = state.musts[rows[i].id] || [];
            rows[i].wrote = String(state.answers[rows[i].id] || '').length;
        }
        return rows;
    }
    function pctOf(o) {
        var m = o.got + o.partly + o.missed;
        if (!m) return null;
        return Math.round((o.got + o.partly * 0.5) / m * 100);
    }
    function nextTarget() {
        var i;
        for (i = 0; i < DAYS.length; i++) if (!isDone(DAYS[i].n)) return { href: '#/day/' + DAYS[i].n, label: 'Day ' + DAYS[i].n + ' \u00b7 ' + DAYS[i].topic };
        for (i = 0; i < TECHDAYS.length; i++) if (!isTDone(TECHDAYS[i].n)) return { href: '#/technical/' + TECHDAYS[i].n, label: 'Technical day ' + TECHDAYS[i].n + ' \u00b7 ' + TECHDAYS[i].topic };
        for (i = 0; i < M820.length; i++) if (!isMDone(M820[i].n)) return { href: '#/mb820/' + M820[i].n, label: 'MB-820 day ' + M820[i].n + ' \u00b7 ' + M820[i].topic };
        return null;
    }



    /* ---------- cross-device sync ---------- */
    function syncApply(d) {
        if (!d) return;
        var k;
        var fields = ['done', 'tdone', 'mdone', 'doneLog'];
        for (k = 0; k < fields.length; k++) if (Array.isArray(d[fields[k]])) state[fields[k]] = d[fields[k]];
        var maps = ['marks', 'marksAt', 'answers', 'lab', 'labDone', 'mock', 'picks', 'musts', 'open', 'seen'];
        for (k = 0; k < maps.length; k++) if (d[maps[k]] && typeof d[maps[k]] === 'object') state[maps[k]] = d[maps[k]];
        if (d.time && typeof d.time === 'object') { state.time = d.time; recalcTime(); }
        if (window.__adoptRun) window.__adoptRun(d.run || null, Number(d.runAt) || 0);
        if (d.examDate !== undefined) state.examDate = d.examDate;
        if (d.examDateAt !== undefined) state.examDateAt = d.examDateAt;
        if (d.examAsked !== undefined) state.examAsked = !!d.examAsked;
        if (d.nameAt !== undefined) state.nameAt = d.nameAt;
        if (d.msSeen) state.msSeen = d.msSeen;
        /* an empty map from the server never wipes what is already here */
        if (d.notes && typeof d.notes === 'object' && Object.keys(d.notes).length) state.notes = d.notes;
        if (d.review && typeof d.review === 'object' && Object.keys(d.review).length) state.review = d.review;
        if (Array.isArray(d.mockLog) && d.mockLog.length) state.mockLog = d.mockLog;
        if (d.practiceWrong && typeof d.practiceWrong === 'object' && Object.keys(d.practiceWrong).length) state.practiceWrong = d.practiceWrong;
        if (d.bm && typeof d.bm === 'object' && Object.keys(d.bm).length) state.bm = d.bm;
        if (d.lbWatch && window.LB && LB.applyWatch) LB.applyWatch(d.lbWatch);
        save(); flushSave();
        if (window.LB && LB.applyRemote && (d.lbName || d.lbTrack || d.lbId)) LB.applyRemote(d.lbName || '', d.lbTrack || '', d.lbId || '');
    }
    function syncPromptBlock() {
        var k = SYNC.pending();
        return '<section class="block syncprompt"><h2>Open the progress behind code ' + esc(k) + '?</h2>' +
            '<p>This device already has its own progress saved' + (SYNC.code() ? ' (code ' + esc(SYNC.code()) + ')' : '') + '. ' +
            'Opening the other one brings what is saved there onto this device, and keeps the newer version of each item.</p>' +
            '<div class="row"><button type="button" class="primary" data-syncopen="1">Open it</button>' +
            '<button type="button" data-synckeep="1">Keep mine</button></div></section>';
    }
    function syncBlock() {
        if (!window.SYNC) return '';
        setTimeout(mountGoogle, 0);
        return '<section class="block syncblock"><h2>Keep your progress</h2>' +
            '<p class="secnote">Everything you do stays in this browser. These three steps are how you put a name on it and carry it to another device.</p>' + SYNC.view() + '</section>';
    }

    /* ---------- leaderboard points: one function, computed from stored facts only ----------
       day done 10 - lab by hand 5 - auto question right 1 - full mock 25 (+25 at 700+)
       streak +2 per consecutive day, capped at 20. Nothing is incremented, so a reload
       cannot count the same day twice. */
    function lbStreakDays() {
        var days = {}, i;
        for (i = 0; i < state.doneLog.length; i++) {
            if (state.doneLog[i] && state.doneLog[i].at) days[dayKeyOf(new Date(state.doneLog[i].at))] = 1;
        }
        var n = 0, d = new Date();
        if (!days[dayKeyOf(d)]) d.setDate(d.getDate() - 1);
        while (days[dayKeyOf(d)]) { n++; d.setDate(d.getDate() - 1); }
        return n;
    }
    function lbStats() {
        var k, days = state.done.length + state.tdone.length + state.mdone.length;
        var labs = 0;
        for (k in state.labDone) { if (state.labDone[k]) labs++; }
        var correct = 0;
        for (k in state.marks) { if (state.marks[k] === 'got') correct++; }
        var mocks = 0, bonus = 0;
        for (k in state.mock) {
            var m = state.mock[k];
            if (!m || !m.total) continue;
            mocks++;
            if (m.scaled >= 700) bonus++;
        }
        var streak = lbStreakDays();
        var streakPts = Math.min(streak * 2, 20);
        var points = days * 10 + labs * 5 + correct * 1 + mocks * 25 + bonus * 25 + streakPts;
        return { days: days, labs: labs, correct: correct, mocks: mocks, streak: streak, points: points };
    }
    var lbPoll = null;
    /* ---------- leaderboard ---------- */
    function myTrackGuess() {
        var d = state.done.length, t = state.tdone.length, m = state.mdone.length;
        if (m > d && m > t) return 'mb820';
        if (t > d && t > m) return 'tech';
        return 'mb800';
    }
    function lbInner() {
        if (!window.LB) return '<p class="small">The leaderboard could not start in this browser.</p>';
        var h = '<div id="lbbody">';
        /* the board is worth reading before you join it */
        h += '<div id="lblist" style="margin-top:4px">' + LB.view() + '</div>';
        if (!LB.hasName()) {
            h += '<p class="lead" style="margin-top:16px">Put your name on the board. It shows your track, the days you finished, the labs you did by hand and your streak \u2014 nothing else.</p>' + LB.form(myTrackGuess());
        } else {
            h += LB.form(myTrackGuess());
        }
        return h + '</div>';
    }
    function lbLegend() {
        var st = lbStats();
        return '<div class="note lblegend"><strong>How points work</strong> a day finished 10 \u00b7 a lab done by hand 5 \u00b7 an auto question right 1 \u00b7 a full mock 25 (and 25 more at 700+) \u00b7 your streak 2 a day, up to 20. Nothing is counted twice: it is worked out from what you marked, every time.</div>' +
            '<p class="small">You right now: <strong>' + st.points + '</strong> points \u00b7 ' + st.days + ' days \u00b7 ' + st.labs + ' labs \u00b7 ' +
            st.correct + ' questions right \u00b7 ' + st.mocks + ' mocks \u00b7 streak ' + st.streak + '</p>' +
            '<p class="small boardnote">Ranks and badges on this board belong to this site: they are not Microsoft certifications, and a pass on the practice paper here is not a passed exam. ' +
            '<span dir="rtl">\u0627\u0644\u0623\u0644\u0642\u0627\u0628 \u0648\u0627\u0644\u0634\u0627\u0631\u0627\u062a \u0647\u0646\u0627 \u0645\u0646 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u0645\u0634 \u0634\u0647\u0627\u062f\u0627\u062a \u0645\u0627\u064a\u0643\u0631\u0648\u0633\u0648\u0641\u062a\u060c \u0648\u0627\u0644\u0646\u062c\u0627\u062d \u0641\u064a \u0627\u0645\u062a\u062d\u0627\u0646 \u0627\u0644\u062a\u062f\u0631\u064a\u0628 \u0647\u0646\u0627 \u0645\u0634 \u0646\u062c\u0627\u062d \u0641\u064a \u0627\u0645\u062a\u062d\u0627\u0646 \u0645\u0627\u064a\u0643\u0631\u0648\u0633\u0648\u0641\u062a.</span></p>';
    }
    /* One line, and the button, on the board itself: this is where the question comes up. */
    function boardSigninLine() {
        if (!window.SYNC) return '';
        if (SYNC.signedIn && SYNC.signedIn()) {
            return '<p class="small boardsync ok">Signed in as <strong>' + esc(SYNC.email()) + '</strong>. Your name, your row and your progress follow this account on every device you sign in on.</p>';
        }
        return '<div class="boardsync"><p class="small"><strong>Your row is saved in this browser.</strong> Sign in with Google here, and on your phone, and the same row and progress follow you to both.</p><div data-gbtn></div></div>';
    }
    /* Every day page ends with the reader's own words about that day. */
    function notesBlock(path) {
        var m = path.match(/^\/(day|technical|mb820)\/(\d+)$/);
        if (!m) return '';
        var kind = m[1] === 'day' ? 'd' : (m[1] === 'technical' ? 't' : 'm');
        var key = kind + m[2];
        if (!state.notes) state.notes = {};
        var txt = state.notes[key] || '';
        return '<section class="block notesblock"><h2>Your notes on this day</h2>' +
            '<p class="secnote">In your own words, so the next time you open this day you start from where you stopped.</p>' +
            '<textarea class="notebox" data-notekey="' + key + '" rows="4" placeholder="What clicked, what did not, what to try in the sandbox next.">' + esc(txt) + '</textarea>' +
            '<p class="small"><span id="notestate">' + (txt ? 'Saved.' : '') + '</span> · <a href="#/notes">all your notes</a></p></section>';
    }
    /* Restoring a backup replaces the study state and keeps the device keys. */
    function applyBackup(s2) {
        for (var k in s2) {
            if (!Object.prototype.hasOwnProperty.call(s2, k)) continue;
            if (k === 'rev') continue;
            state[k] = s2[k];
        }
        state.lastSeen = new Date().toISOString();
        save(); flushSave();
    }
    function nextDayNumber() {
        for (var i = 0; i < DAYS.length; i++) if (state.done.indexOf(DAYS[i].n) < 0) return DAYS[i].n;
        return null;
    }
    function mountGoogle() {
        if (!window.SYNC || !SYNC.googleConfig) return;
        if (!document.querySelector('[data-gbtn]')) return;
        SYNC.googleConfig(function (id) {
            if (id && SYNC.googleInit) {
                SYNC.googleInit(id);
                setTimeout(function () { if (SYNC.googleRender) SYNC.googleRender(); }, 400);
            }
        });
    }
    function viewLeaderboard() {
        if (lbPoll) clearInterval(lbPoll);
        lbPoll = setInterval(function () {
            if (currentPath() !== '/leaderboard') { clearInterval(lbPoll); lbPoll = null; return; }
            if (window.LB && LB.hasName()) LB.refresh();
        }, 25000);
        return '<h1>The board</h1>' +
            '<p class="meta">Ranked by points, worked out from what each person marked done</p>' +
            boardSigninLine() +
            lbLegend() + lbInner();
    }
    /* The "someone passed you" banner sits under the header on every page, so it
       is in front of the person the moment they open the site, not only on the board. */
    function paintBanner() {
        var b = el('lbbanner');
        if (!b) return;
        b.innerHTML = (window.LB && LB.bannerHtml) ? LB.bannerHtml() : '';
    }
    function lbRepaint() {
        var box = el('lbbody');
        if (!box || !window.LB) return;
        var h = '';
        h += '<div id="lblist" style="margin-top:4px">' + LB.view() + '</div>';
        if (!LB.hasName()) h += '<p class="lead" style="margin-top:16px">Put your name on the board. It shows your track, the days you finished, the labs you did by hand and your streak \u2014 nothing else.</p>' + LB.form(myTrackGuess());
        else h += LB.form(myTrackGuess());
        box.innerHTML = h;
    }

    function viewReport() {
        var rows = checkRows(), i, r, byArea = {}, order = [];
        var dk = dateKey(new Date());
        var today = { got: 0, partly: 0, missed: 0, marked: 0, secs: todaySeconds() };
        for (i = 0; i < rows.length; i++) {
            r = rows[i];
            if (!byArea[r.area]) { byArea[r.area] = { got: 0, partly: 0, missed: 0 }; order.push(r.area); }
            if (!r.mark) continue;
            byArea[r.area][r.mark] = (byArea[r.area][r.mark] || 0) + 1;
            if (r.at && dateKey(new Date(r.at)) === dk) { today.marked++; today[r.mark] = (today[r.mark] || 0) + 1; }
        }
        var wrong = [];
        for (i = 0; i < rows.length; i++) if (rows[i].mark === 'missed' || rows[i].mark === 'partly') wrong.push(rows[i]);
        wrong.sort(function (a, b) { return b.at - a.at; });

        var scored = [];
        for (i = 0; i < order.length; i++) {
            var o = byArea[order[i]], p = pctOf(o);
            if (p === null) continue;
            scored.push({ area: order[i], pct: p, marked: o.got + o.partly + o.missed });
        }
        scored.sort(function (a, b) { return a.pct - b.pct; });
        var solid = [];
        for (i = 0; i < scored.length; i++) if (scored[i].marked >= 2) solid.push(scored[i]);
        var weakPick = solid.length ? solid : scored;

        var nt = nextTarget();
        var daysToday = 0;
        if (state.doneLog) for (i = 0; i < state.doneLog.length; i++) if (dateKey(new Date(state.doneLog[i].at)) === dk) daysToday++;

        var h = '<h1>Your report</h1><p class="meta">' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) +
            ' \u00b7 built from what you marked, not from a guess</p>' + rankLineHtml();
        h += examReportBlock();

        /* today */
        h += '<section class="block"><h2>Today</h2><p class="secnote">What you did today on this device, from midnight.</p><div class="statgrid">' +
            '<div class="stat"><b>' + fmtMin(today.secs) + '</b><span>studied today</span></div>' +
            '<div class="stat"><b>' + today.marked + '</b><span>' + (today.marked === 1 ? 'question marked' : 'questions marked') + '</span></div>' +
            '<div class="stat ok"><b>' + today.got + '</b><span>got it</span></div>' +
            '<div class="stat warn"><b>' + today.partly + '</b><span>partly</span></div>' +
            '<div class="stat bad"><b>' + today.missed + '</b><span>missed</span></div>' +
            '<div class="stat"><b>' + daysToday + '</b><span>days finished</span></div>' +
            '</div>';
        if (!today.marked && !today.secs) h += '<p class="small">Nothing recorded yet today. Mark a check question and this page fills itself in.</p>';
        h += '</section>';

        /* tomorrow */
        h += '<section class="block nextblock"><h2>What to do tomorrow</h2><p class="secnote">The weakest area you have measured, and the exact questions to redo first.</p>';
        if (!scored.length) {
            h += '<p class="note">Nothing marked yet, so there is no weak area to name. Start with ' + (nt ? '<a href="' + nt.href + '">' + esc(nt.label) + '</a>' : 'the next day') +
                ' and answer the check at the end of it. One marked day is enough for this page to say something true.</p>';
        } else {
            var weak = weakPick[0];
            h += '<p class="note"><strong>Weakest right now: ' + esc(weak.area) + ' (' + weak.pct + '% over ' + weak.marked + ' question' + (weak.marked === 1 ? '' : 's') + ').</strong> ' +
                (weakPick[1] ? 'Next: ' + esc(weakPick[1].area) + ' at ' + weakPick[1].pct + '%. ' : '') +
                (weakPick[1] ? 'Both are in the list below with the exact questions.' : 'It is in the list below with the exact question.') + '</p>';
            var picks = [];
            for (i = 0; i < wrong.length && picks.length < 4; i++) {
                if (wrong[i].area === weak.area || (weakPick[1] && wrong[i].area === weakPick[1].area)) picks.push(wrong[i]);
            }
            if (picks.length) {
                h += '<p class="kicker">Redo these first, 15 minutes</p><ul class="picklist">';
                for (i = 0; i < picks.length; i++) {
                    h += '<li><a href="' + picks[i].href + '">' + esc(picks[i].where) + '</a> \u00b7 ' + esc(cut(picks[i].item.q, 100)) +
                        ' <span class="small">(' + (picks[i].mark === 'missed' ? 'missed' : 'partly') + ')</span></li>';
                }
                h += '</ul>';
            }
        }
        if (nt) h += '<p>Then carry on: <a href="' + nt.href + '">' + esc(nt.label) + '</a></p>';
        h += '</section>';

        /* weak areas */
        h += '<section class="block"><h2>Your areas</h2><p class="secnote">Right answers per area, worked out from the questions you marked.</p>';
        if (!scored.length) h += '<p class="small">No area has been measured yet.</p>';
        else {
            h += '<table class="areatable"><tbody>';
            for (i = 0; i < scored.length; i++) {
                var s = scored[i];
                h += '<tr><td>' + esc(s.area) + '<span class="small"> \u00b7 ' + s.marked + ' question' + (s.marked === 1 ? '' : 's') + '</span></td>' +
                    '<td class="barcol"><span class="minibar"><span style="width:' + s.pct + '%" class="' + (s.pct >= 70 ? 'good' : (s.pct >= 50 ? 'mid' : 'low')) + '"></span></span></td>' +
                    '<td class="num">' + s.pct + '%</td></tr>';
            }
            h += '</tbody></table>';
            var unmeasured = [];
            for (i = 0; i < order.length; i++) if (!pctOf(byArea[order[i]])) unmeasured.push(order[i]);
            if (unmeasured.length) {
                var shown = unmeasured.slice(0, 4).join(', ');
                h += '<p class="small">Not measured yet: ' + esc(shown) + (unmeasured.length > 4 ? ' and ' + (unmeasured.length - 4) + ' more.' : '.') + '</p>';
            }
        }
        h += '</section>';

        /* mocks */
        h += '<section class="block"><h2>Mock exams</h2><p class="secnote">The papers you sat, scored out of 1000.</p>';
        var anyMock = false;
        for (var mk in state.mock) {
            if (!Object.prototype.hasOwnProperty.call(state.mock, mk)) continue;
            anyMock = true;
            var mres = state.mock[mk];
            h += '<div class="mockline"><p><strong>' + (mk === 'mb820' ? 'MB-820' : 'MB-800') + '</strong> \u00b7 ' + mres.scaled + '/1000 \u00b7 ' +
                mres.score + ' of ' + mres.total + ' \u00b7 ' + esc(mres.takenAt) + '</p>';
            for (var ak in mres.byArea) {
                if (!Object.prototype.hasOwnProperty.call(mres.byArea, ak)) continue;
                var e = mres.byArea[ak], ap = Math.round(e.right / Math.max(1, e.total) * 100);
                h += '<div class="arealine"><span>' + esc(ak) + '</span><span class="v ' + (ap >= 60 ? 'ok' : 'bad') + '">' + e.right + '/' + e.total + ' \u00b7 ' + ap + '%</span></div>';
            }
            h += '</div>';
        }
        if (!anyMock) h += '<p class="small">No paper sat yet. They are on the Mock tab, and they are a measurement: day 78 and day 80.</p>';
        h += '</section>';

        /* everything wrong */
        h += '<section class="block"><h2>What you got wrong</h2><p class="secnote">Every question you marked partly or missed, newest first.</p>';
        if (!wrong.length) h += '<p class="small">Nothing marked as partly or missed. Either you are solid or you have not marked anything yet, and the top of this page says which.</p>';
        else {
            h += '<p class="small">' + wrong.length + ' question' + (wrong.length === 1 ? '' : 's') + ' partly or missed, newest first. Tap a day to go back to it.</p>';
            var lim = Math.min(wrong.length, 12);
            for (i = 0; i < lim; i++) {
                var w = wrong[i];
                var missedMust = 0;
                for (var mi = 0; mi < (w.item.must || []).length; mi++) if (!w.must[mi]) missedMust++;
                h += '<div class="wrongcard"><p class="kicker">' + esc(w.area) + ' \u00b7 <a href="' + w.href + '">' + esc(w.where) + '</a> \u00b7 ' + (w.mark === 'missed' ? 'missed' : 'partly') + '</p>' +
                    '<p class="wq">' + esc(cut(w.item.q, 160)) + '</p>' +
                    (w.wrote ? '<p class="small">Your answer: ' + esc(cut(state.answers[w.id], 120)) + '</p>' : '<p class="small">You did not write an answer.</p>') +
                    '<p class="small">Model answer: ' + esc(cut(w.item.a, 170)) + '</p>' +
                    ((w.item.must || []).length ? '<p class="small">Points you did not tick: ' + missedMust + ' of ' + w.item.must.length + '</p>' : '') +
                    '</div>';
            }
            if (wrong.length > lim) h += '<p class="small">Showing the newest ' + lim + '. The rest are on their days.</p>';
        }
        h += '</section>';

        /* time */
        h += '<section class="block"><h2>Time, last seven days</h2><p class="secnote">Minutes counted while a page of this site is open, day by day.</p><div class="weekbars">';
        var T = ensureTime(), maxv = 1;
        var days = [];
        for (i = 6; i >= 0; i--) {
            var dd = new Date(); dd.setDate(dd.getDate() - i);
            var k2 = dateKey(dd), v = T.byDate[k2] || 0;
            if (v > maxv) maxv = v;
            days.push({ k: k2, v: v, d: dd });
        }
        for (i = 0; i < days.length; i++) {
            h += '<div class="wb"><span class="wbar"><span style="height:' + Math.round(days[i].v / maxv * 100) + '%"></span></span>' +
                '<span class="wl">' + days[i].d.toLocaleDateString('en-GB', { weekday: 'narrow' }) + '</span>' +
                '<span class="wv">' + (days[i].v >= 60 ? Math.round(days[i].v / 60) + 'm' : '') + '</span></div>';
        }
        h += '</div><p class="small">Total so far: ' + fmtMin(T.total) + '. The clock runs only while you are on a page here, and only when it is not paused.</p></section>';

        h += syncBlock();
        return h;
    }

    /* ---------- the business process behind each day ---------- */
    var PROC = {
        impl: {
            name: 'The implementation itself',
            what: 'An implementation starts before any configuration. The consultant interviews the people who do the work, writes what they need as numbered requirements, and agrees which ones the product already does, which need configuration and which need a developer. The fit-gap, the design, the test script and the training are all built on those requirements.',
            who: 'The owner and the finance manager decide and sign. Warehouse and sales leads describe the work. The consultant runs the interviews, writes the requirement list and defends each decision in business terms. The developer estimates the gaps.',
            out: 'A requirement list with IDs, a fit-gap sheet, a decision log and a first draft of the test script. If you cannot point to a requirement behind a setting, the setting is a guess.',
            ar: 'قبل أي إعداد، بتقعد مع اللي بيشتغلوا فعلاً وتطلع متطلبات بأرقام. أي إعداد من غير متطلب وراه = تخمين.'
        },
        setup: {
            name: 'Core setup: the skeleton of the company',
            what: 'Before anybody posts a transaction the company needs its skeleton: a company, a chart of accounts, posting groups, dimensions, number series, and users with permission sets. Nobody outside the project sees this part, and everything else depends on it.',
            who: 'Finance owns the chart of accounts and the dimension list. IT or the admin owns users and permissions. The consultant decides the order of the work and records why each choice was made, because in six months somebody will ask.',
            out: 'A company a user can log into, a chart of accounts signed off by finance, dimensions agreed with management, and permission sets that stop a warehouse user from posting journals.',
            ar: 'الأساس اللي محدش بيشوفه: شجرة حسابات، مجموعات ترحيل، أبعاد، أرقام مسلسلة وصلاحيات. لو ده غلط، كل اللي بعده بيلخبط.'
        },
        r2r: {
            name: 'Record to report',
            what: 'Money enters the system all month as documents: invoices, payments, journals. Once a month finance closes the books: accruals, depreciation, revaluation, reconciliation, then the statements. Every posting lands in an account, the accounts roll into statements, and the statements have to agree with reality.',
            who: 'The bookkeeper posts and reconciles. The financial controller reviews, adjusts and signs the close. The auditor later asks for the evidence behind each balance. The consultant makes sure the system produces that evidence without a spreadsheet.',
            out: 'A trial balance you can defend line by line, a reconciled bank account, and a close checklist the client can run without you.',
            ar: 'كل قيد بيروح على حساب، والحسابات بتطلع منها القوائم، والقوائم لازم تطابق الواقع. الشغل: ترحيل، تسويات، إقفال، وقوائم تقدر تدافع عنها.',
            video: { id: '3W8Wu3fY7FU', title: 'How To Do the Month End Close: a step-by-step explainer', channel: 'FloQast', len: '6 min', note: 'The end of record to report: what a finance team actually does at close, in the order they do it.' }
        },
        o2c: {
            name: 'Order to cash',
            what: 'A customer asks for a price and gets a quote, the order is confirmed, the goods are shipped, an invoice is posted, the money arrives and is applied to the invoice. Each step creates a document and an accounting entry, and the chain has to stay connected: ship without an invoice and the stock is gone with no receivable behind it.',
            who: 'Sales owns the quote and the order. The warehouse ships and owns the item ledger. Finance raises the invoice, chases the money and applies the payment. The consultant makes sure credit limits, prices and posting groups follow the customer, not the mood of the day.',
            out: 'An order-to-cash chain you can trace end to end: order, shipment, invoice, payment application, and the entries each one posted.',
            ar: 'من عرض السعر للتحصيل: أمر بيع، شحن، فاتورة، تحصيل. كل خطوة مستند وقيد، والسلسلة لازم تفضل متوصلة.',
            video: { id: 'E8Pcc9XkuQg', title: 'Order to Cash (O2C) process overview and accounting entries', channel: 'Galal Academy', len: '4 min', note: 'The same chain outside Business Central, with the entries each step creates.' }
        },
        p2p: {
            name: 'Procure to pay',
            what: 'Someone needs something, purchasing raises a purchase order, the goods arrive and are received, the vendor sends an invoice, finance pays it. The control point is the match: what was ordered, what was received, what was invoiced. Break that match and you pay for what never arrived.',
            who: 'The requester raises the need. Purchasing owns the order and the price. The warehouse receives and owns the quantity. Finance owns the invoice match and the payment run. The consultant makes sure the three documents are linked and the vendor ledger agrees with the vendor statement.',
            out: 'A purchase chain where every invoice points to a receipt and an order, and a vendor ledger that reconciles to the vendor statement.',
            ar: 'من الطلب للدفع: أمر شراء، استلام، فاتورة مورّد، دفع. نقطة التحكم هي المطابقة: طلبت إيه، استلمت إيه، اتحاسبك على إيه.',
            video: { id: 'sYq0mzVEzB4', title: 'What is the procure-to-pay (P2P) process?', channel: 'The Procurement Life', len: '3 min', note: 'The buying cycle from the procurement side, before any system is involved.' }
        },
        inv: {
            name: 'Inventory and cost',
            what: 'Stock moves all day: receipts, shipments, transfers, adjustments. Every movement writes an item ledger entry and a value entry. Cost is calculated from those movements, adjusted at month end, and the total has to agree with the inventory account in the general ledger.',
            who: 'The warehouse owns quantities and locations. Purchasing owns what it costs to bring stock in. Finance owns the valuation and the reconciliation. The consultant makes sure the costing method, the posting groups and the adjustment settings produce numbers finance can defend.',
            out: 'Item ledger and value entries that reconcile to the G/L inventory account, with the costing method written down and the adjustment run explained.',
            ar: 'كل حركة مخزون بتكتب قيد صنف وقيد قيمة، والتكلفة بتتحسب منها وبتتظبط آخر الشهر، والمجموع لازم يطابق حساب المخزون في الأستاذ.',
            video: { id: 'sl5zEPRkp0U', title: 'What is inventory management?', channel: 'Fishbowl', len: '4 min', note: 'Why holding stock is a decision with a cost, in plain terms.' }
        },
        dev: {
            name: 'Shipping an extension to a client',
            what: 'The client has a requirement the standard product cannot meet, so the work leaves the configuration and becomes a product: a package with a version, an id range, a translation, a test in a sandbox, and a deployment the customer can repeat. The extension is built once and installed on every environment, which means the design has to survive an upgrade nobody is thinking about today.',
            who: 'The client\'s process owner decides what the extension must do. The consultant writes the requirement and refuses the ones the product already covers. The developer owns the package, the version, the translation files and the deployment. Whoever supports it later owns the logs.',
            out: 'An extension with a version and a documented id range, installed in the sandbox, tested against the requirement, translated where the client needs it, and a deployment step the customer can run again without you.',
            ar: 'لما المتطلب يخرج عن الإعداد، الشغل بيبقى منتج: باكدج برقم إصدار، مدى أرقام، ترجمة، تيست في sandbox، ونشر العميل يقدر يعمله تاني لوحده. أي حاجة بتتعمل مرة واحدة بس ومحدش يعرف يعيدها = مش تسليم.'
        },
        mfg: {
            name: 'Manufacturing',
            what: 'A production order takes components out of stock, consumes capacity, and puts a finished item back at a calculated cost. What the customer buys is the flow: bill of materials, routing, order, consumption, output, cost.',
            who: 'Production planning owns the order and the dates. The shop floor reports consumption and output. Costing owns the standard cost. The consultant decides whether manufacturing is configured in the system or handled outside it, and writes that decision down.',
            out: 'A production order you can follow from components to finished item, with the cost explained line by line.',
            ar: 'أمر إنتاج بيسحب مكوّنات ويستهلك وقت ويرجّع صنف تام بتكلفة محسوبة. اللي بيتقرأ هنا هو التدفق: BOM، مسار، أمر، استهلاك، إنتاج، تكلفة.',
            video: { id: 'Jnsh18HNQ3Q', title: 'Business Central manufacturing demo', channel: 'Sabre Limited', len: '15 min', note: 'The same flow inside Business Central: bill of materials, production order, consumption, output.' }
        }
    };
    var PROCWEEK = { 1: 'impl', 2: 'setup', 3: 'r2r', 4: 'r2r', 5: 'r2r', 6: 'inv', 7: 'r2r', 8: 'o2c', 9: 'p2p', 10: 'r2r', 11: 'inv', 12: null };
    var PROCDAY = { 36: 'inv', 41: 'inv', 53: 'o2c', 54: 'o2c', 55: 'o2c', 57: 'p2p', 58: 'p2p', 59: 'p2p', 68: 'r2r', 69: 'inv', 71: 'inv', 72: 'inv', 75: 'mfg' };
    function procOf(n) {
        if (Object.prototype.hasOwnProperty.call(PROCDAY, n)) return PROCDAY[n];
        var day = dayByN(n);
        if (!day) return null;
        var w = PROCWEEK[day.w];
        return w || null;
    }
    function procVideo(v) {
        return '<div class="video" data-video="' + esc(v.id) + '" data-title="' + esc(v.title) + '">' +
            '<button class="vposter" type="button" style="background-image:url(https://i.ytimg.com/vi/' + esc(v.id) + '/hqdefault.jpg)" ' +
            'aria-label="Play: ' + esc(v.title) + '">' +
            '<span class="play"><span class="tri"></span><span><strong>' + esc(v.title) + '</strong><br>' + esc(v.channel) + ' \u00b7 ' + esc(v.len) + '</span></span>' +
            '</button></div>' +
            '<p class="small">' + esc(v.note) + ' Plays here; nothing loads until you press play.</p>';
    }
    function procBlock(key) {
        var p = PROC[key];
        if (!p) return '';
        var h = '<p class="kicker">The process behind today</p>' +
            '<h3>' + esc(p.name) + '</h3>' +
            '<p><strong>What happens at the company.</strong> ' + esc(p.what) + '</p>' +
            '<p><strong>Who does what.</strong> ' + esc(p.who) + '</p>' +
            '<p><strong>What you should come out with.</strong> ' + esc(p.out) + '</p>' +
            '<div class="ar"><p class="kicker">بالمصري</p>' + esc(p.ar) + '</div>';
        if (p.video) h += '<p class="kicker">Watch the process</p>' + procVideo(p.video);
        return h;
    }

    /* ---------- start ---------- */

    /* ---------- pace to the exam date: what today owes, by exam weight ---------- */
    var W800 = { 'Set up BC': 22.5, 'Financials': 32.5, 'Sales & purchasing': 12.5, 'Operations': 32.5, 'Context': 0, 'Review': 0, 'Exam prep': 0 };
    var D800 = { 'Set up BC': 'Set up Business Central (20-25%)', 'Financials': 'Configure financials (30-35%)', 'Sales & purchasing': 'Configure sales and purchasing (10-15%)', 'Operations': 'Perform Business Central operations (30-35%)', 'Context': 'context, not scored on its own', 'Review': 'review day, no new weight', 'Exam prep': 'exam prep, no new weight' };
    var W820 = { 'Setup': 12.5, 'Tables': 32.5, 'Pages': 20, 'Deploy': 12.5, 'Debug': 12.5, 'Review': 0, 'AL': 32.5, 'UI': 20, 'Reports': 32.5, 'Codeunits': 32.5, 'Events': 32.5, 'ALM': 12.5, 'Queries': 32.5, 'Security': 7.5, 'Integration': 17.5, 'Performance': 12.5, 'Testing': 12.5, 'Telemetry': 12.5, 'Design': 7.5 };
    var D820 = { 'Setup': 'Install, develop, and deploy (10-15%)', 'Deploy': 'Install, develop, and deploy (10-15%)', 'ALM': 'Install, develop, and deploy (10-15%)', 'Tables': 'Develop objects by using AL (30-35%)', 'Codeunits': 'Develop objects by using AL (30-35%)', 'Queries': 'Develop objects by using AL (30-35%)', 'Reports': 'Develop objects by using AL (30-35%)', 'Events': 'Develop objects by using AL (30-35%)', 'Pages': 'Develop user experiences and logic (15-20%)', 'UI': 'Develop user experiences and logic (15-20%)', 'Integration': 'Integrate with other applications (15-20%)', 'Debug': 'Test and monitor AL code (10-15%)', 'Testing': 'Test and monitor AL code (10-15%)', 'Telemetry': 'Test and monitor AL code (10-15%)', 'Performance': 'Test and monitor AL code (10-15%)', 'Security': 'Design Business Central solutions (5-10%)', 'Design': 'Design Business Central solutions (5-10%)', 'AL': 'Develop objects by using AL (30-35%)', 'Review': 'review day, no new weight' };

    function paceQueue() {
        var q = [], i, d;
        for (i = 0; i < DAYS.length; i++) {
            d = DAYS[i];
            if (isDone(d.n)) continue;
            q.push({ key: 'd' + d.n, label: 'Day ' + d.n + ' \u00b7 ' + d.topic, href: '#/day/' + d.n, w: (W800[d.area] != null ? W800[d.area] : 10), dom: D800[d.area] || 'Set up Business Central (20-25%)', track: 'mb800' });
        }
        for (i = 0; i < TECHDAYS.length; i++) {
            d = TECHDAYS[i];
            if (isTDone(d.n)) continue;
            q.push({ key: 't' + d.n, label: 'Technical day ' + d.n + ' \u00b7 ' + d.topic, href: '#/technical/' + d.n, w: 32.5, dom: 'Develop objects by using AL (30-35%)', track: 'tech' });
        }
        for (i = 0; i < M820.length; i++) {
            d = M820[i];
            if (isMDone(d.n)) continue;
            q.push({ key: 'm' + d.n, label: 'MB-820 day ' + d.n + ' \u00b7 ' + d.topic, href: '#/mb820/' + d.n, w: (W820[d.area] != null ? W820[d.area] : 10), dom: D820[d.area] || 'Develop objects by using AL (30-35%)', track: 'mb820' });
        }
        return q;
    }
    /* a day counts as worked when it is marked done, or when the lab was ticked
       "done by hand", or when its lab notes hold a real answer. Not the clock. */
    function labEvidence(key) {
        if (state.labDone && state.labDone[key]) return true;
        var l = state.lab && state.lab[key];
        if (!l) return false;
        return ((l.d || '').length >= 40 || (l.u || '').length >= 20);
    }
    function itemDone(key) {
        var n = parseInt(key.slice(1), 10);
        var marked = false;
        if (key.charAt(0) === 'd') marked = isDone(n);
        else if (key.charAt(0) === 't') marked = isTDone(n);
        else if (key.charAt(0) === 'm') marked = isMDone(n);
        return marked || labEvidence(key);
    }
    function pacePlan() {
        var left = daysToExam();
        if (left === null || left < 0) return null;
        var q = paceQueue();
        if (!q.length) return { left: left, perDay: 0, queue: q, today: [], doneToday: 0, feasible: true, done: true };
        var cal = Math.max(1, left + 1);
        var perDay = Math.ceil(q.length / cal);
        var k = dayKeyOf(new Date());
        if (!state.planToday || state.planToday.k !== k || state.planToday.perDay !== perDay) {
            var ids = [];
            for (var i = 0; i < Math.min(perDay, q.length); i++) ids.push(q[i].key);
            state.planToday = { k: k, perDay: perDay, ids: ids };
            save();
        }
        var byKey = {};
        for (var j = 0; j < q.length; j++) byKey[q[j].key] = q[j];
        var today = [], doneToday = 0;
        for (var m = 0; m < state.planToday.ids.length; m++) {
            var it = byKey[state.planToday.ids[m]];
            if (!it) continue;
            var dn = itemDone(it.key);
            if (dn) doneToday++;
            today.push({ key: it.key, label: it.label, href: it.href, done: dn });
        }
        return { left: left, perDay: perDay, queue: q, today: today, doneToday: doneToday, feasible: perDay <= 3, done: false };
    }
    function priorityList(q) {
        var buckets = {}, order = [];
        for (var i = 0; i < q.length; i++) {
            var it = q[i];
            if (it.w <= 0) continue;
            if (!buckets[it.dom]) { buckets[it.dom] = { dom: it.dom, w: it.w, n: 0, first: it }; order.push(it.dom); }
            buckets[it.dom].n++;
        }
        order.sort(function (a, b) { return buckets[b].w - buckets[a].w; });
        return order.map(function (d) { return buckets[d]; });
    }
    function paceBlock() {
        var p = pacePlan();
        if (!p) return '';
        if (p.done) return '<section class="block paceblock"><h2>Today</h2><p class="note">Every day in the plan is marked done. Nothing is owed today \u2014 sit the mock exams again before the date.</p></section>';
        var leftInPlan = p.queue.length;
        var h = '<section class="block paceblock"><h2>Today</h2>' +
            '<div class="statgrid">' +
            '<div class="stat"><b>' + p.perDay + '</b><span>' + (p.perDay === 1 ? 'day assigned today' : 'days assigned today') + '</span></div>' +
            '<div class="stat ok"><b>' + p.doneToday + '</b><span>of them done</span></div>' +
            '<div class="stat warn"><b>' + Math.max(0, p.today.length - p.doneToday) + '</b><span>still to do today</span></div>' +
            '<div class="stat"><b>' + leftInPlan + '</b><span>days left in the plan</span></div>' +
            '</div>' +
            '<p class="small">' + p.left + ' days to your exam, ' + leftInPlan + ' days of work left, so ' + p.perDay + ' a day. Counted from the days you marked done and the labs you ticked or wrote up, not from the clock.</p>' +
            '<p class="small">' + esc('النهارده عليك ' + p.perDay + ' يوم، خلصت منهم ' + p.doneToday + '، وفاضلك ' + Math.max(0, p.today.length - p.doneToday) + ' النهارده.') + '</p>' +
            '<ul class="tightlist">';
        for (var i = 0; i < p.today.length; i++) {
            var t = p.today[i];
            h += '<li>' + (t.done ? '<b>done</b> \u00b7 ' : '') + '<a href="' + t.href + '">' + esc(t.label) + '</a></li>';
        }
        h += '</ul>';
        if (!p.feasible) {
            h += '<p class="note"><strong>The time is not enough for all of it.</strong> ' + leftInPlan + ' days of work in ' + p.left + ' days is ' + p.perDay + ' days a day, and a day here is written as an hour or more. Pick in this order and let the rest go.</p>' +
                '<ul class="tightlist">';
            var pr = priorityList(p.queue);
            for (var j = 0; j < Math.min(4, pr.length); j++) {
                h += '<li><strong>' + esc(pr[j].dom) + '</strong> \u2014 ' + pr[j].n + ' days left, start at <a href="' + pr[j].first.href + '">' + esc(pr[j].first.label) + '</a></li>';
            }
            h += '</ul>';
        }
        h += '</section>';
        return h;
    }

    function viewStart() {
        var last = state.last && state.last.path ? state.last : null;
        var kicker = 'Nothing started yet';
        var label = 'Day 1 \u00b7 ' + esc((dayByN(1) || {}).topic || 'How an implementation runs');
        var href = '#/day/1';
        var note = '';
        if (last) {
            var mD = last.path.match(/^\/day\/(\d+)/);
            var mT = last.path.match(/^\/technical\/(\d+)/);
            var mM = last.path.match(/^\/mb820\/(\d+)/);
            if (mD) {
                var rn = parseInt(mD[1], 10), rd = dayByN(rn) || {};
                if (isDone(rn) && rn < DAYS.length) {
                    var nx = dayByN(rn + 1) || {};
                    kicker = 'Day ' + rn + ' done \u00b7 next up';
                    label = 'Day ' + (rn + 1) + ' \u00b7 ' + esc(nx.topic || '');
                    href = '#/day/' + (rn + 1);
                } else {
                    kicker = 'You stopped here';
                    label = 'Day ' + rn + ' \u00b7 ' + esc(rd.topic || '');
                    href = '#/day/' + rn;
                    note = last.step ? 'Next inside it: ' + esc(last.step) : '';
                }
            } else if (mM) {
                var mn = parseInt(mM[1], 10), md = mbByN(mn) || {};
                if (isMDone(mn) && mn < M820.length) {
                    var nm = mbByN(mn + 1) || {};
                    kicker = 'MB-820 day ' + mn + ' done \u00b7 next up';
                    label = 'MB-820 day ' + (mn + 1) + ' \u00b7 ' + esc(nm.topic || '');
                    href = '#/mb820/' + (mn + 1);
                } else {
                    kicker = 'You stopped here \u00b7 MB-820';
                    label = 'MB-820 day ' + mn + ' \u00b7 ' + esc(md.topic || '');
                    href = '#/mb820/' + mn;
                    note = last.step ? 'Next inside it: ' + esc(last.step) : '';
                }
            } else if (mT) {
                var tn = parseInt(mT[1], 10), td = techByN(tn) || {};
                if (isTDone(tn) && tn < TECHDAYS.length) {
                    var nt = techByN(tn + 1) || {};
                    kicker = 'Technical day ' + tn + ' done \u00b7 next up';
                    label = 'Technical day ' + (tn + 1) + ' \u00b7 ' + esc(nt.topic || '');
                    href = '#/technical/' + (tn + 1);
                } else {
                    kicker = 'You stopped here \u00b7 technical';
                    label = 'Technical day ' + tn + ' \u00b7 ' + esc(td.topic || '');
                    href = '#/technical/' + tn;
                    note = last.step ? 'Next inside it: ' + esc(last.step) : '';
                }
            }
        }
        var T = ensureTime();
        var done = state.done.length + state.tdone.length + state.mdone.length;
        var cta = last ? 'Continue where I stopped' : 'Start Day 1';
        return '<div class="examprompt nameprompt" id="namepromptinline" hidden></div>' +
            '<header class="hero">' +
            '<p class="kicker">MB-800 \u00b7 MB-820 \u00b7 Business Central</p>' +
            '<h1>Learn Business Central by building it, one hour a day.</h1>' +
            '<p class="herosub">84 days of short lessons, each with a lab you do in your own sandbox and a question that tells you what you actually know. Then a technical track and MB-820.</p>' +
            '<div class="herocta"><a class="btn primary-link" href="' + href + '">' + cta + '</a>' +
            '<a class="btn ghostbtn" href="#/plan">See the 84 days</a></div>' +
            '<p class="herosmall">' + (done ? done + ' of 157 days done on this device' : 'No account needed. Your progress stays in this browser.') + '</p>' +
            '</header>' +
            standingHtml() +
            '<div class="examprompt" id="exampromptinline" hidden></div>' +
            paceBlock() +

            mapHtml(false) +

            '<div class="resume"><p class="kicker">' + kicker + '</p>' +
            '<p class="rl">' + label + '</p>' +
            (note ? '<p class="small" style="margin:-4px 0 12px">' + note + '</p>' : '') +
            '</div>' +

            '<div class="homecards">' +
            '<a class="homecard" href="#/report"><b>Your report</b><span>What you got wrong, which area is weak, and what to redo first tomorrow. Built from your own marks.</span>' + esc('الريبورت: غلطت في إيه وبكرة تعمل إيه.') + '</a>' +
            '<a class="homecard" href="#/mock"><b>The mock exams</b><span>Two papers, 50 questions in 100 minutes. Sit them on day 78 and day 80, nowhere else.</span>' + esc('امتحانين تجريبيين بالوقت، يوم 78 و80 بس.') + '</a>' +
            '<a class="homecard" href="#/craft"><b>The job, not the exam</b><span>Discovery, fit-gap, testing, cutover, handover: what the client pays for.</span>' + esc('الشغل نفسه، اللي الامتحان مش بيسأل عليه.') + '</a>' +
            '</div>' +

            '<section class="block"><h2>Before Day 1</h2><ul class="tightlist">' +
            '<li><strong>A company you can break.</strong> A trial or a sandbox. You create NORTHWIND on day 3.</li>' +
            '<li><strong>Somewhere to write.</strong> The lab boxes hold your words, and day 79 is built on them.</li>' +
            '<li><strong>No AL experience needed.</strong> The technical track starts with installing the tools.</li>' +
            '</ul></section>' +

            '<section class="block"><h2>Your progress</h2>' +
            '<div class="statgrid">' +
            '<div class="stat"><b>' + fmtMin(todaySeconds()) + '</b><span>studied today</span></div>' +
            '<div class="stat"><b>' + fmtMin(T.total) + '</b><span>in total</span></div>' +
            '<div class="stat"><b>' + state.done.length + '</b><span>of ' + DAYS.length + ' days done</span></div>' +
            '</div>' +
            '<p class="small" style="margin-top:10px">Time counts while a page here is open in a tab you can see, 15 seconds at a time, and it stops on Pause. Days done, answers, lab notes and marks are saved in this browser on this device; clearing browser data erases them.</p>' +
            '</section>';
    }

    /* ---------- plan ---------- */
    function lastDayN() {
        if (!state.last || !state.last.path) return 1;
        var m = state.last.path.match(/^\/day\/(\d+)/);
        return m ? parseInt(m[1], 10) : 1;
    }
    function weekOpenFrom(from, to, doneList) {
        var here = lastDayN();
        if (here >= from && here <= to) return true;
        for (var i = from; i <= to; i++) if (doneList.indexOf(i) === -1) return here > to ? false : (i === firstUndone(doneList, from, to));
        return false;
    }
    function firstUndone(doneList, from, to) {
        for (var i = from; i <= to; i++) if (doneList.indexOf(i) === -1) return i;
        return -1;
    }
    function viewPlan() {
        var pct = Math.round(state.done.length / Math.max(1, DAYS.length) * 100);
        var h = '<h1>The 84 days</h1>' + trackChip('f') +
            '<div class="place"><div class="row2"><span>' + state.done.length + ' of ' + DAYS.length + ' days done</span>' +
            '<span class="accent">' + pct + '%</span></div>' +
            '<div class="bar"><span style="width:' + pct + '%"></span></div></div>' +
            '<p>Twelve weeks, one hour a day. Open a week to see its days. Each week opens with what must already exist in your company.</p>' +
            labCounterHtml() + mockReminderHtml();
        var opened = false;
        var nextUp = firstUndone(state.done, 1, DAYS.length);
        for (var w = 0; w < WEEKS.length; w++) {
            var week = WEEKS[w];
            var inWeek = 0, doneInWeek = 0;
            for (var j = 0; j < DAYS.length; j++) {
                var dj = DAYS[j];
                if (dj.n < week.from || dj.n > week.to) continue;
                inWeek++;
                if (isDone(dj.n)) doneInWeek++;
            }
            var openIt = false;
            if (!opened && (weekOpenFrom(week.from, week.to, state.done) || doneInWeek < inWeek)) { openIt = true; opened = true; }
            h += '<details class="weekblock"' + (openIt ? ' open' : '') + '>' +
                '<summary><span class="wt">Week ' + week.w + ' · ' + esc(week.heading) + '</span>' +
                '<span class="wm">' + doneInWeek + '/' + inWeek + ' done</span></summary>' +
                '<p class="small">Prerequisites: ' + esc(week.prereq) + '</p>';
            for (var i = 0; i < DAYS.length; i++) {
                var d = DAYS[i];
                if (d.n < week.from || d.n > week.to) continue;
                h += '<a class="dayrow' + (isDone(d.n) ? ' done' : '') + (d.n === nextUp ? ' current' : '') + '" href="#/day/' + d.n + '">' +
                    '<span class="n">' + d.n + '</span>' +
                    '<span class="body"><span class="t">' + esc(d.topic) + '</span>' +
                    '<span class="d">' + esc(d.nw) + '</span>' + marksHtml('d', d.n, isDone(d.n)) + '</span>' +
                    '<span class="a">' + esc(d.area) + '</span></a>';
            }
            h += '</details>';
        }
        return h;
    }

    /* ---------- day ---------- */
    function stepOpen(n, i) {
        var map = (state.open && state.open[n]) || {};
        if (map[i] === undefined || map[i] === null) return i === 0;
        return !!map[i];
    }
    function setStep(n, i, on) {
        if (!state.open) state.open = {};
        if (!state.open[n]) state.open[n] = {};
        state.open[n][i] = on ? 1 : 0;
        save();
    }
    function markSeen(n, upto) {
        if (!state.seen) state.seen = {};
        if (!state.seen[n]) state.seen[n] = {};
        for (var i = 0; i < upto; i++) state.seen[n][i] = 1;
        save();
    }
    function stepDone(n, i, steps) {
        var st = steps[i] || {};
        if (st.check && st.qaCount) {
            for (var q = 0; q < st.qaCount; q++) if (!state.marks[st.check + '-' + q]) return false;
            return true;
        }
        if (st.lab) {
            var rec = (state.lab && state.lab[st.lab]) || {};
            return !!(String(rec.u || '').trim() && String(rec.d || '').trim());
        }
        var map = (state.seen && state.seen[n]) || {};
        return !!map[i];
    }
    function pad2(x) { return (x < 10 ? '0' : '') + x; }
    function dateKey(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
    /* The sums shown anywhere are rebuilt from the per-device map, so a merge
       from the server can never inflate them. */
    function recalcTime(t) {
        t = t || ensureTime();
        var total = 0;
        var sums = { byDate: {}, byDay: {}, byTechDay: {}, byM820: {} };
        for (var id in t.dev) {
            if (!Object.prototype.hasOwnProperty.call(t.dev, id)) continue;
            var d = t.dev[id] || {};
            total += Number(d.total) || 0;
            for (var m = 0; m < TIME_MAPS.length; m++) {
                var f = TIME_MAPS[m], src = d[f] || {}, dst = sums[f];
                for (var k in src) {
                    if (!Object.prototype.hasOwnProperty.call(src, k)) continue;
                    dst[k] = (Number(dst[k]) || 0) + (Number(src[k]) || 0);
                }
            }
        }
        t.total = total;
        for (var m2 = 0; m2 < TIME_MAPS.length; m2++) t[TIME_MAPS[m2]] = sums[TIME_MAPS[m2]];
        return t;
    }
    function ensureTime() {
        if (!state.time) state.time = { total: 0, byDate: {}, byDay: {}, byTechDay: {}, byM820: {}, dev: {} };
        if (!state.time.dev || typeof state.time.dev !== 'object') {
            /* older saved state: whatever this browser accumulated becomes this device's row */
            state.time.dev = {};
            state.time.dev[DEVICE] = {
                total: Number(state.time.total) || 0,
                byDate: state.time.byDate || {},
                byDay: state.time.byDay || {},
                byTechDay: state.time.byTechDay || {},
                byM820: state.time.byM820 || {}
            };
        }
        if (!state.time.dev[DEVICE]) state.time.dev[DEVICE] = { total: 0, byDate: {}, byDay: {}, byTechDay: {}, byM820: {} };
        return state.time;
    }
    function devTime() {
        var t = ensureTime();
        var d = t.dev[DEVICE];
        for (var m = 0; m < TIME_MAPS.length; m++) if (!d[TIME_MAPS[m]]) d[TIME_MAPS[m]] = {};
        return d;
    }
    function fmtMin(sec) {
        sec = Math.max(0, Math.round(sec || 0));
        if (sec < 60) return '0m';
        var m = Math.round(sec / 60);
        if (m < 60) return m + 'm';
        var h = Math.floor(m / 60);
        return h + 'h ' + (m % 60) + 'm';
    }
    function todaySeconds() { var t = ensureTime(); return t.byDate[dateKey(new Date())] || 0; }
    function updateClock() {
        var c = el('clock');
        if (!c) return;
        var secs = todaySeconds();
        if (state.paused) {
            c.style.display = '';
            c.className = 'clock paused';
            c.textContent = 'paused \u00b7 ' + fmtMin(secs) + ' today';
            return;
        }
        c.className = 'clock';
        if (secs < 60) { c.style.display = 'none'; return; }
        c.style.display = '';
        c.textContent = fmtMin(secs) + ' studied today';
    }
    function tickTime() {
        if (state.paused) return;
        if (document.visibilityState && document.visibilityState !== 'visible') return;
        var TICK = 15;
        var now = new Date();
        var d = devTime();
        d.total = (Number(d.total) || 0) + TICK;
        var dk = dateKey(now);
        d.byDate[dk] = (Number(d.byDate[dk]) || 0) + TICK;
        var k = currentKey();
        if (typeof k === 'number') d.byDay[k] = (Number(d.byDay[k]) || 0) + TICK;
        else if (typeof k === 'string') {
            if (k.charAt(0) === 'm') d.byM820[k] = (Number(d.byM820[k]) || 0) + TICK;
            else d.byTechDay[k] = (Number(d.byTechDay[k]) || 0) + TICK;
        }
        recalcTime();
        save();
        updateClock();
    }
    function celebrate(kind, title, sub) {
        var wrap = document.createElement('div');
        wrap.className = 'celebrate ' + kind;
        var dots = '';
        for (var i = 0; i < 16; i++) dots += '<span style="--a:' + Math.round(i * 360 / 16) + 'deg;--d:' + (i % 4) + '"></span>';
        wrap.innerHTML = '<div class="burst">' + dots + '</div>' +
            '<div class="ccard"><svg class="tick" viewBox="0 0 52 52" aria-hidden="true">' +
            '<circle class="ring" cx="26" cy="26" r="23"></circle>' +
            '<path class="mark" d="M15 27 l7.5 7.5 L37 19"></path></svg>' +
            '<p class="ct">' + esc(title) + '</p><p class="cs">' + esc(sub) + '</p></div>';
        document.body.appendChild(wrap);
        setTimeout(function () { wrap.className = 'celebrate ' + kind + ' out'; }, 1600);
        setTimeout(function () { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 2300);
    }
    /* One small line when a day lands: the day, and the streak it makes.
       Shown once per streak number, so a reload cannot repeat it. */
    /* 3, 4, 7, 14 and 30 days in a row are milestones: a different, bigger card, once each. */
    var STREAK_MS = { 3: 'Three days in a row', 4: 'Four days in a row', 7: 'A full week', 14: 'Two weeks in a row', 30: 'A month, every day' };
    function streakChip(what) {
        var streak = lbStreakDays();
        if (state.streakSeen === streak) return;
        state.streakSeen = streak;
        save();
        var old = document.querySelector('.streakchip');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        var ms = STREAK_MS[streak];
        state.msSeen = state.msSeen || {};
        if (ms && !state.msSeen[streak]) {
            state.msSeen[streak] = Date.now();
            save();
            var big = document.createElement('div');
            big.className = 'streakchip milestone';
            big.setAttribute('role', 'status');
            big.innerHTML = '<span class="msring" aria-hidden="true"></span>' +
                '<span class="sctext"><b>' + esc(ms) + '</b> \u00b7 ' + streak + ' days, no gap. ' + esc(what) + ' done.</span>';
            document.body.appendChild(big);
            setTimeout(function () { big.className = 'streakchip milestone out'; }, 4200);
            setTimeout(function () { if (big.parentNode) big.parentNode.removeChild(big); }, 4800);
            return;
        }
        var el2 = document.createElement('div');
        el2.className = 'streakchip';
        el2.setAttribute('role', 'status');
        el2.innerHTML = '<span class="scdot" aria-hidden="true"></span>' +
            '<span class="sctext"><b>' + esc(what) + ' done</b> \u00b7 streak ' + streak + (streak === 1 ? ' day' : ' days') + '</span>';
        document.body.appendChild(el2);
        setTimeout(function () { el2.className = 'streakchip out'; }, 3200);
        setTimeout(function () { if (el2.parentNode) el2.parentNode.removeChild(el2); }, 3800);
    }
    function weekOfDay(n) {
        for (var i = 0; i < WEEKS.length; i++) if (n >= WEEKS[i].from && n <= WEEKS[i].to) return WEEKS[i];
        return null;
    }
    function celebrateProgress(n, isTech) {
        if (isTech === 'm820') {
            var mt = mbByN(n);
            var sameWeek = M820.filter(function (x) { return x.w === mt.w; });
            var allWeek = sameWeek.every(function (x) { return state.mdone.indexOf(x.n) !== -1; });
            if (state.mdone.length === M820.length) { celebrate('all', 'MB-820 track complete', 'Forty-two days of AL. Book the developer exam.'); return true; }
            if (allWeek) { celebrate('week', 'Week ' + mt.w + ' of MB-820 done', 'Every AL day in that week behind you.'); return true; }
            streakChip('MB-820 day ' + n);
            return true;
        }
        if (isTech) {
            var t = techByN(n);
            var sameWeek = TECHDAYS.filter(function (x) { return x.w === t.w; });
            var allWeek = sameWeek.every(function (x) { return state.tdone.indexOf(x.n) !== -1; });
            if (state.tdone.length === TECHDAYS.length) { celebrate('all', 'Technical track complete', 'Twenty-four builds, all of them yours.'); return true; }
            if (allWeek) { celebrate('week', 'Week ' + t.w + ' of the build done', 'All ' + sameWeek.length + ' technical days in that week.'); return true; }
            streakChip('Technical day ' + n);
            return true;
        }
        var w = weekOfDay(n);
        if (state.done.length === DAYS.length) { celebrate('all', '84 days', 'That is the whole roadmap. Now book the exam.'); return true; }
        if (w) {
            var daysInWeek = DAYS.filter(function (d) { return d.n >= w.from && d.n <= w.to; });
            var all = daysInWeek.every(function (d) { return state.done.indexOf(d.n) !== -1; });
            if (all) { celebrate('week', 'Week ' + w.w + ' done', esc(w.heading) + '. ' + daysInWeek.length + ' days behind you.'); return true; }
        }
        streakChip('Day ' + n);
        return true;
    }
    function toast(msg) {
        var t = document.getElementById('toast');
        if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
        t.textContent = msg;
        window.requestAnimationFrame(function () { t.className = 'toast show'; });
        clearTimeout(t._h);
        t._h = setTimeout(function () { t.className = 'toast'; }, 2600);
    }
    function firstUnfinished(n, steps) {
        for (var i = 0; i < steps.length; i++) if (!stepDone(n, i, steps)) return i;
        return -1;
    }
    function firstClosed(n, total) {
        for (var i = 0; i < total; i++) if (!stepOpen(n, i)) return i;
        return -1;
    }
    function currentDayN() {
        var p = currentPath();
        return p.indexOf('/day/') === 0 ? parseInt(p.slice(5), 10) : null;
    }
    function currentKey() {
        var p = currentPath();
        if (p.indexOf('/day/') === 0) return parseInt(p.slice(5), 10);
        if (p.indexOf('/technical/') === 0) return 't' + parseInt(p.slice(11), 10);
        if (p.indexOf('/mb820/') === 0) return 'm' + parseInt(p.slice(7), 10);
        return null;
    }
    function techByN(n) {
        for (var i = 0; i < TECHDAYS.length; i++) if (TECHDAYS[i].n === n) return TECHDAYS[i];
        return null;
    }
    function isTDone(n) { return state.tdone.indexOf(n) !== -1; }
    function mbByN(n) {
        for (var i = 0; i < M820.length; i++) if (M820[i].n === n) return M820[i];
        return null;
    }
    function isMDone(n) { return state.mdone.indexOf(n) !== -1; }
    function whyFor(kind, n) {
        var w = null;
        if (kind === 'd') w = WHY800[String(n)];
        else if (kind === 't') w = WHY_TECH[String(n)];
        else if (kind === 'm') w = WHY_820[String(n)];
        return w || null;
    }

    function whyBlock(w) {
        if (!w) return '';
        var h = '<div class="whybox"><p class="kicker">Why we do this \u00b7 \u0644\u064a\u0647 \u0628\u0646\u0639\u0645\u0644 \u062f\u0647</p>';
        if (w.p) h += '<p><strong>The problem it solves.</strong> ' + esc(w.p) + '</p>';
        if (w.n) h += '<p><strong>If you skip it.</strong> ' + esc(w.n) + '</p>';
        if (w.w) h += '<p><strong>When you choose it.</strong> ' + esc(w.w) + '</p>';
        h += '</div>';
        if (w.ar && w.ar.length) {
            h += '<div class="ar"><p class="kicker">\u0628\u0627\u0644\u0645\u0635\u0631\u064a</p>';
            for (var i = 0; i < w.ar.length; i++) h += '<p>' + esc(w.ar[i]) + '</p>';
            h += '</div>';
        }
        return h;
    }

    function daySteps(n) {
        var day = dayByN(n);
        var lesson = LESSONS[n] || { why: '', qa: [] };
        var depth = DEPTH[n] || {};
        var week = weekOf(n);
        var isReview = day.area === 'Review';
        var steps = [];

        var dc = DAYCONTENT[n];
        var s1 = '';
        if (dc) {
            s1 = '<div class="rich">' + dayContentHtml(n) + '</div>';
            steps.push({ label: 'The content · ' + (dc.contentMinutes || dc.minutes) + ' min', hint: dc.basis, body: s1 });
        } else {
        if (depth.concept) s1 += '<h3>The idea</h3><p>' + esc(depth.concept) + '</p>';
        var w800 = whyFor('d', n);
        if (w800) s1 += whyBlock(w800);
        if (lesson.why) s1 += '<p class="small"><strong>In one line.</strong> ' + esc(lesson.why) + '</p>';
        if (depth.example) s1 += '<h3>In Northwind</h3><p>' + esc(depth.example) + '</p>';
        if (depth.say) s1 += '<div class="say"><p class="kicker">What you tell the client</p>' + esc(depth.say) + '</div>';
        steps.push({ label: 'Block 1 · 30 min · the setting and why', hint: 'start here', body: s1 });
        }

        if (lesson.check) {
            steps.push({
                label: dc ? 'Validation in your own company \u00b7 20 min' : 'Block 2 \u00b7 30 min \u00b7 validation in your own company',
                hint: '30 min',
                body: '<h3>Read the entries, not the page</h3><p>' + esc(lesson.check) + '</p>'
            });
        }
        var lab = '<p class="kicker">What you are doing now</p><ol class="dolist">';
        var labItems = (dc && dc.exercises) ? dc.exercises.map(function (x) { return x.en; }) : (lesson.do || []);
        for (var li = 0; li < labItems.length; li++) lab += '<li>' + esc(labItems[li]) + '</li>';
        lab += '</ol>' + extraLabHtml('d' + n) + labDoneHtml('d' + n) +
            '<p class="kicker">What you understood</p>' +
            '<textarea data-labkey="d' + n + '" data-labfield="u" rows="3" placeholder="In your own words, before you move on: why does this setting exist, and what did you just do?">' + esc((state.lab['d' + n] || {}).u || '') + '</textarea>' +
            '<p class="kicker">What you did</p>' +
            '<textarea data-labkey="d' + n + '" data-labfield="d" rows="4" placeholder="What actually happened: the page, the field, the document you posted, the entries you saw, and anything that failed and how you fixed it.">' + esc((state.lab['d' + n] || {}).d || '') + '</textarea>' +
            '<p class="small">Both boxes are saved on this device with the rest of your progress.</p>';
        var pk = procOf(n);
        if (pk) steps.push({ label: 'The business process behind it', hint: 'what happens at the company', body: procBlock(pk) });

        steps.push({ label: (dc ? 'Lab \u00b7 25 min \u00b7 ' : 'Lab \u00b7 ') + 'do it in Northwind, then write it down', hint: 'your words', body: lab, lab: 'd' + n });

        var vid = videoBlock(day);
        if (vid) {
            var v = VIDEOS[n];
            steps.push({ label: 'Watch', hint: v && v.channel ? esc(v.channel) : 'video', body: vid });
        }
        else {
            var wb = watchBlock('d' + n);
            if (wb) steps.push({ label: 'Watch it done', hint: 'one video for this day', body: wb });
        }
        if (lesson.ar) {
            steps.push({
                label: 'Arabic note',
                hint: 'لو النقطة دي صعبة',
                body: '<div class="ar">' + esc(lesson.ar) + '</div>'
            });
        }
        steps.push({
            label: 'If you want the source',
            hint: ((contentSources(n) || day.links || []).length) + ' pages',
            body: linksList(contentSources(n) || day.links) + '<p class="small">Prerequisites for this week: ' + esc(week.prereq) + '</p>'
        });
        var qa = lesson.qa || [];
        if (qa.length) {
            steps.push({
                label: isReview ? 'Ten scenarios: decide, then compare' : 'Knowledge check',
                hint: qa.length + ' questions',
                check: 'd' + n,
                qaCount: qa.length,
                body: '<p>' + (isReview
                    ? 'Write the decision you would take and the reason. The model decision stays hidden until you ask for it. Note any scenario you could not answer with confidence: those go on the Day 79 gap list.'
                    : 'Write your answer before you reveal the model answer. One question on every day is what goes wrong at the client if this is set wrong, so answer it for Northwind in one or two sentences.') + '</p>' +
                    checks(qa, 'd' + n) + snapshotHtml('d' + n)
            });
        }
        return steps;
    }

    function stepDoneCount(n, steps) {
        var c = 0;
        for (var i = 0; i < steps.length; i++) if (stepDone(n, i, steps)) c++;
        return c;
    }

    function viewDay(n) {
        var day = dayByN(n);
        if (!day) return '<h1>Not found</h1><p><a href="#/plan">Back to the 84 days</a></p>';
        var week = weekOf(n);
        var steps = daySteps(n);
        var nextOpen = firstUnfinished(n, steps);
        var doneCount = stepDoneCount(n, steps);
        var allClosed = nextOpen === -1;
        var continueLabel;
        if (nextOpen >= 0) continueLabel = (doneCount === 0 ? 'Start: ' : 'Continue: ') + steps[nextOpen].label.split(' · ')[0];
        else if (!isDone(n)) continueLabel = 'Mark this day done';
        else if (n < DAYS.length) continueLabel = 'Next: Day ' + (n + 1);
        else continueLabel = 'Back to the plan';

        var dcn = DAYCONTENT[n];
        var h = '<p class="meta">Day ' + n + ' of ' + DAYS.length + ' · Week ' + week.w + ' · ' + esc(day.area) +
            ' · day ' + (n - week.from + 1) + ' of ' + (week.to - week.from + 1) + ' this week</p>' +
            '<h1>' + esc(day.topic) + '</h1>' + chipRow('d', n, isDone(n), 'Day') +
            (dcn ? '<p class="timebasis"><strong>' + dcn.minutes + ' minutes</strong> \u00b7 ' + esc(dcn.basis) + '</p>' +
                (dcn.split ? '<p class="timesplit">' + esc(dcn.split) + '</p>' : '') +
                (dcn.paths ? '<div class="paths"><p class="kicker">Three ways to take this day</p>' +
                    '<p><b>30 min</b> \u00b7 ' + esc(dcn.paths.m30) + '</p>' +
                    '<p><b>60 min</b> \u00b7 ' + esc(dcn.paths.m60) + '</p>' +
                    '<p><b>90 min</b> \u00b7 ' + esc(dcn.paths.m90) + '</p></div>' : '') : '') +
            '<p class="note"><strong>Northwind:</strong> ' + esc(day.nw) + '</p>' +
            '<div class="place">' +
            '<div class="row2"><span>' + stepDoneCount(n, steps) + ' of ' + steps.length + ' steps' + (allClosed ? ' · all steps finished' : '') + '</span>' +
            '<span class="accent">' + fmtMin(ensureTime().byDay[n] || 0) + ' on this day</span></div>' +
            '<div class="bar"><span style="width:' + Math.round(stepDoneCount(n, steps) / Math.max(1, steps.length) * 100) + '%"></span></div>' +
            '<p class="small" style="margin:8px 0 0">Week ' + week.w + ' · ' + esc(week.heading) + ' · ' + state.done.length + ' of ' + DAYS.length + ' days done overall' + (isDone(n) ? ' · this day is marked done' : '') + '</p>' +

            '</div>' +
            '<div class="row"><button class="primary continue" type="button" data-continue="1">' + esc(continueLabel) + '</button></div>';

        for (var i = 0; i < steps.length; i++) {
            var open = stepOpen(n, i);
            var done = stepDone(n, i, steps);
            h += '<section class="step' + (open ? ' open' : '') + (done ? ' done' : '') + '" id="step-' + i + '">' +
                '<button type="button" class="stephead" data-toggle="' + i + '">' +
                '<span class="sn">' + (done ? '✓' : (i + 1)) + '</span>' +
                '<span class="sl">' + esc(steps[i].label) + '</span>' +
                '<span class="sh">' + (open ? '▾' : (esc(steps[i].hint || '') + ' ▸')) + '</span>' +
                '</button>';
            if (open) {
                h += '<div class="stepbody">' + steps[i].body;
                if (i < steps.length - 1) {
                    h += '<button type="button" class="nextbtn" data-next="' + (i + 1) + '">Next: ' + esc(steps[i + 1].label.split(' · ')[0]) + ' →</button>';
                }
                h += '</div>';
            }
            h += '</section>';
        }

        h += snapshotHtml('d' + n, true);

        h += '<section class="block" id="day-progress"><p class="kicker">Progress</p>' +
            (allClosed && !isDone(n) ? '<p class="hintline">Every step is finished. Mark the day done and it counts on your progress.</p>' : '') +
            '<div class="row"><button type="button" class="' + (isDone(n) ? '' : 'primary') + '" data-day="' + n + '">' +
            (isDone(n) ? 'Undo: mark as not done' : 'Mark this day done') + '</button>' +
            '<span class="status">' + state.done.length + ' of ' + DAYS.length + ' days done · saved on this device</span></div>' +
            '<div class="pager">' +
            (n > 1 ? '<a class="btnlink" href="#/day/' + (n - 1) + '">← Day ' + (n - 1) + '</a>' : '<span></span>') +
            (n < DAYS.length ? '<a class="btnlink" href="#/day/' + (n + 1) + '">Day ' + (n + 1) + ' →</a>' : '<a class="btnlink" href="#/plan">Back to the plan</a>') +
            '</div></section>';

        return h;
    }

    /* ---------- technical ---------- */
    function viewTechnical() {
        var h = '<h1>The technical track</h1>' + trackChip('t') +
            '<p class="meta accent">' + TECHDAYS.length + ' days · built instead of configured</p>' +
            '<p>You are not becoming a developer. You are becoming a consultant who can build a small extension, read someone else\'s, and tell a client what is possible without guessing. Every day ends with something published to your own sandbox and a sentence you could say to a client.</p>' +
            '<p>This runs beside the 84 functional days, at the same shape and the same one-hour rhythm. Its progress counts on its own.</p>' +
            '<div class="place"><div class="row2"><span>' + state.tdone.length + ' of ' + TECHDAYS.length + ' technical days done</span>' +
            '<span class="accent">' + Math.round(state.tdone.length / Math.max(1, TECHDAYS.length) * 100) + '%</span></div>' +
            '<div class="bar"><span style="width:' + Math.round(state.tdone.length / Math.max(1, TECHDAYS.length) * 100) + '%"></span></div></div>';

        var lastWeek = 0;
        var tOpened = false;
        var hereT = 0;
        if (state.last && state.last.path) { var mt = state.last.path.match(/^\/technical\/(\d+)/); if (mt) hereT = parseInt(mt[1], 10); }
        for (var i = 0; i < TECHDAYS.length; i++) {
            var t = TECHDAYS[i];
            if (t.w !== lastWeek) {
                if (lastWeek) h += '</details>';
                lastWeek = t.w;
                var wk = null;
                for (var k = 0; k < WEEKS.length; k++) if (WEEKS[k].w === t.w) wk = WEEKS[k];
                var inW = 0, doneW = 0;
                for (var q = 0; q < TECHDAYS.length; q++) if (TECHDAYS[q].w === t.w) { inW++; if (isTDone(TECHDAYS[q].n)) doneW++; }
                var openT = (!tOpened && (t.n === hereT || doneW < inW));
                if (openT) tOpened = true;
                h += '<details class="weekblock"' + (openT ? ' open' : '') + '><summary><span class="wt">Week ' + t.w + (wk ? ' · ' + esc(wk.heading) : '') + '</span><span class="wm">' + doneW + '/' + inW + ' done</span></summary>';
            }
            h += '<a class="dayrow' + (isTDone(t.n) ? ' done' : '') + '" href="#/technical/' + t.n + '">' +
                '<span class="n">' + t.n + '</span>' +
                '<span class="body"><span class="t">' + esc(t.topic) + '</span>' +
                '<span class="d">' + esc(t.nw) + '</span>' + marksHtml('t', t.n, isTDone(t.n)) + '</span>' +
                '<span class="a">Build</span></a>';
            var next = TECHDAYS[i + 1];
            if (!next || next.w !== t.w) h += '</details>';
        }
        return h;
    }

    function devSteps(t, pfx, exLabel) {
        pfx = pfx || 't';
        exLabel = exLabel || 'In Northwind';
        var steps = [];
        var s1 = '<h3>The idea</h3><p>' + esc(t.concept) + '</p>';
        var wdev = whyFor(pfx, t.n);
        if (wdev) s1 += whyBlock(wdev);
        if (t.example) s1 += '<h3>' + esc(exLabel) + '</h3><p>' + esc(t.example) + '</p>';
        if (t.say) s1 += '<div class="say"><p class="kicker">What you tell the client</p>' + esc(t.say) + '</div>';
        steps.push({ label: 'Block 1 · the idea and why', hint: 'start here', body: s1 });

        if (t.proc && PROC[t.proc]) steps.push({ label: 'The business process behind it', hint: 'what happens at the company', body: procBlock(t.proc) });

        var lab = '<p class="kicker">What you are doing now</p><ol class="dolist">';
        for (var i = 0; i < (t.do || []).length; i++) lab += '<li>' + esc(t.do[i]) + '</li>';
        lab += '</ol>' + extraLabHtml(pfx + t.n) + labDoneHtml(pfx + t.n) +
            '<p class="kicker">What you understood</p>' +
            '<textarea data-labkey="' + pfx + t.n + '" data-labfield="u" rows="3" placeholder="In your own words: what did this do, and why does it work that way?">' + esc((state.lab[pfx + t.n] || {}).u || '') + '</textarea>' +
            '<p class="kicker">What you did</p>' +
            '<textarea data-labkey="' + pfx + t.n + '" data-labfield="d" rows="4" placeholder="What actually happened: what you published, what the environment said, what failed and how you fixed it.">' + esc((state.lab[pfx + t.n] || {}).d || '') + '</textarea>' +
            '<p class="small">Both boxes are saved on this device with the rest of your progress.</p>';
        steps.push({ label: 'Lab · build it, then write it down', hint: 'your words', body: lab, lab: pfx + t.n });

        if (t.ar) {
            steps.push({ label: 'Arabic note', hint: 'لو النقطة دي صعبة', body: '<div class="ar">' + esc(t.ar) + '</div>' });
        }
        var wb2 = watchBlock(pfx + t.n);
        if (wb2) steps.push({ label: 'Watch it done', hint: 'one video for this day', body: wb2 });
        steps.push({
            label: 'Microsoft Learn links for today',
            hint: (t.links || []).length + ' pages',
            body: linksList((t.links || []).map(function (x) { return typeof x === 'string' ? { title: x } : x; }))
        });
        var qa = t.qa || [];
        if (qa.length) {
            steps.push({
                label: 'Knowledge check', hint: qa.length + ' questions',
                check: pfx + t.n, qaCount: qa.length,
                body: '<p>Write your answer before you reveal the model one, then tick what your answer contained.</p>' + checks(qa, pfx + t.n) + snapshotHtml(pfx + t.n)
            });
        }
        return steps;
    }

    function techSteps(t) { return devSteps(t, 't'); }
    function mbSteps(t) { return devSteps(t, 'm', 'In your app'); }


    /* the same content shape on the technical and MB-820 day pages */
    function foreignContent(n, scope) {
        var dc = DAYCONTENT[contentKey(scope, n)];
        if (!dc) return { head: '', step: null };
        var head = '<p class="timebasis"><strong>' + dc.minutes + ' minutes</strong> \u00b7 ' + esc(dc.basis) + '</p>' +
            (dc.split ? '<p class="timesplit">' + esc(dc.split) + '</p>' : '') +
            (dc.paths ? '<div class="paths"><p class="kicker">Three ways to take this day</p>' +
                '<p><b>30 min</b> \u00b7 ' + esc(dc.paths.m30) + '</p>' +
                '<p><b>60 min</b> \u00b7 ' + esc(dc.paths.m60) + '</p>' +
                '<p><b>90 min</b> \u00b7 ' + esc(dc.paths.m90) + '</p></div>' : '');
        var step = {
            label: 'The content \u00b7 ' + (dc.contentMinutes || dc.minutes) + ' min',
            hint: dc.basis,
            body: '<div class="rich">' + dayContentHtml(n, scope) + '</div>'
        };
        return { head: head, step: step };
    }

    function viewTechDay(n) {
        var t = techByN(n);
        if (!t) return '<h1>Not found</h1><p><a href="#/technical">Back to the technical track</a></p>';
        var steps = techSteps(t);
        var fc = foreignContent(n, 't');
        if (fc.step) steps.unshift(fc.step);
        var key = 't' + n;
        var nextOpen = firstUnfinished(key, steps);
        var doneCount = stepDoneCount(key, steps);
        var continueLabel;
        if (nextOpen >= 0) continueLabel = (doneCount === 0 ? 'Start: ' : 'Continue: ') + steps[nextOpen].label.split(' · ')[0];
        else if (!isTDone(n)) continueLabel = 'Mark this day done';
        else if (n < TECHDAYS.length) continueLabel = 'Next: technical day ' + (n + 1);
        else continueLabel = 'Back to the technical track';

        var h = '<p class="meta">Technical day ' + n + ' of ' + TECHDAYS.length + ' · Week ' + t.w + '</p>' +
            '<h1>' + esc(t.topic) + '</h1>' + chipRow('t', n, isTDone(n), 'Day') +
            '<p class="note"><strong>Northwind:</strong> ' + esc(t.nw) + '</p>' +
            fc.head +
            '<div class="place">' +
            '<div class="row2"><span>' + stepDoneCount(key, steps) + ' of ' + steps.length + ' steps' + (nextOpen === -1 ? ' · all steps finished' : '') + '</span>' +
            '<span class="accent">' + fmtMin(ensureTime().byTechDay[key] || 0) + ' on this day</span></div>' +
            '<div class="bar"><span style="width:' + Math.round(stepDoneCount(key, steps) / Math.max(1, steps.length) * 100) + '%"></span></div>' +
            '<p class="small" style="margin:8px 0 0">Technical track · week ' + t.w + ' · ' + state.tdone.length + ' of ' + TECHDAYS.length + ' technical days done' + (isTDone(n) ? ' · this day is marked done' : '') + '</p>' +
            '</div>' +
            '<div class="row"><button class="primary continue" type="button" data-continue="1">' + esc(continueLabel) + '</button></div>';

        for (var i = 0; i < steps.length; i++) {
            var open = stepOpen(key, i);
            var done = stepDone(key, i, steps);
            h += '<section class="step' + (open ? ' open' : '') + (done ? ' done' : '') + '" id="step-' + i + '">' +
                '<button type="button" class="stephead" data-toggle="' + i + '">' +
                '<span class="sn">' + (done ? '✓' : (i + 1)) + '</span>' +
                '<span class="sl">' + esc(steps[i].label) + '</span>' +
                '<span class="sh">' + (open ? '▾' : (esc(steps[i].hint || '') + ' ▸')) + '</span>' +
                '</button>';
            if (open) {
                h += '<div class="stepbody">' + steps[i].body;
                if (i < steps.length - 1) h += '<button type="button" class="nextbtn" data-next="' + (i + 1) + '">Next: ' + esc(steps[i + 1].label.split(' · ')[0]) + ' →</button>';
                h += '</div>';
            }
            h += '</section>';
        }

        h += snapshotHtml('t' + t.n, true);

        h += '<section class="block" id="day-progress"><p class="kicker">Progress</p>' +
            '<div class="row"><button type="button" class="' + (isTDone(n) ? '' : 'primary') + '" data-tday="' + n + '">' +
            (isTDone(n) ? 'Undo: mark as not done' : 'Mark this technical day done') + '</button>' +
            '<span class="status">' + state.tdone.length + ' of ' + TECHDAYS.length + ' technical days done · saved on this device</span></div>' +
            '<div class="pager">' +
            (n > 1 ? '<a class="btnlink" href="#/technical/' + (n - 1) + '">← Day ' + (n - 1) + '</a>' : '<span></span>') +
            (n < TECHDAYS.length ? '<a class="btnlink" href="#/technical/' + (n + 1) + '">Day ' + (n + 1) + ' →</a>' : '<a class="btnlink" href="#/technical">Back to the track</a>') +
            '</div></section>';
        return h;
    }


    /* ---------- MB-820 track ---------- */
    function viewMb820Day(n) {
        var t = mbByN(n);
        if (!t) return '<h1>Not found</h1><p><a href="#/mb820">Back to the MB-820 track</a></p>';
        var steps = mbSteps(t);
        var fc = foreignContent(n, 'm');
        if (fc.step) steps.unshift(fc.step);
        var key = 'm' + n;
        var nextOpen = firstUnfinished(key, steps);
        var doneCount = stepDoneCount(key, steps);
        var continueLabel;
        if (nextOpen >= 0) continueLabel = (doneCount === 0 ? 'Start: ' : 'Continue: ') + steps[nextOpen].label.split(' \u00b7 ')[0];
        else if (!isMDone(n)) continueLabel = 'Mark this day done';
        else if (n < M820.length) continueLabel = 'Next: MB-820 day ' + (n + 1);
        else continueLabel = 'Back to the MB-820 track';

        var h = '<p class="meta">MB-820 day ' + n + ' of ' + M820.length + ' \u00b7 Week ' + t.w + ' \u00b7 separate exam</p>' +
            '<h1>' + esc(t.topic) + '</h1>' + chipRow('m', n, isMDone(n), 'Day') +
            '<p class="note"><strong>You build:</strong> ' + esc(t.nw) + '</p>' +
            fc.head +
            '<div class="place">' +
            '<div class="row2"><span>' + stepDoneCount(key, steps) + ' of ' + steps.length + ' steps' + (nextOpen === -1 ? ' \u00b7 all steps finished' : '') + '</span>' +
            '<span class="accent">' + fmtMin(ensureTime().byM820[key] || 0) + ' on this day</span></div>' +
            '<div class="bar"><span style="width:' + Math.round(stepDoneCount(key, steps) / Math.max(1, steps.length) * 100) + '%"></span></div>' +
            '<p class="small" style="margin:8px 0 0">MB-820 \u00b7 week ' + t.w + ' \u00b7 ' + state.mdone.length + ' of ' + M820.length + ' days done' + (isMDone(n) ? ' \u00b7 this day is marked done' : '') + '</p>' +
            '</div>' +
            '<div class="row"><button class="primary continue" type="button" data-continue="1">' + esc(continueLabel) + '</button></div>';

        for (var i = 0; i < steps.length; i++) {
            var open = stepOpen(key, i);
            var done = stepDone(key, i, steps);
            h += '<section class="step' + (open ? ' open' : '') + (done ? ' done' : '') + '" id="step-' + i + '">' +
                '<button type="button" class="stephead" data-toggle="' + i + '">' +
                '<span class="sn">' + (done ? '\u2713' : (i + 1)) + '</span>' +
                '<span class="sl">' + esc(steps[i].label) + '</span>' +
                '<span class="sh">' + (open ? '\u25be' : (esc(steps[i].hint || '') + ' \u25b8')) + '</span>' +
                '</button>';
            if (open) {
                h += '<div class="stepbody">' + steps[i].body;
                if (i < steps.length - 1) h += '<button type="button" class="nextbtn" data-next="' + (i + 1) + '">Next: ' + esc(steps[i + 1].label.split(' \u00b7 ')[0]) + ' \u2192</button>';
                h += '</div>';
            }
            h += '</section>';
        }

        h += snapshotHtml('m' + n, true);

        h += '<section class="block" id="day-progress"><p class="kicker">Progress</p>' +
            '<div class="row"><button type="button" class="' + (isMDone(n) ? '' : 'primary') + '" data-mday="' + n + '">' +
            (isMDone(n) ? 'Undo: mark as not done' : 'Mark this MB-820 day done') + '</button>' +
            '<span class="status">' + state.mdone.length + ' of ' + M820.length + ' MB-820 days done \u00b7 saved on this device</span></div>' +
            '<div class="pager">' +
            (n > 1 ? '<a class="btnlink" href="#/mb820/' + (n - 1) + '">\u2190 Day ' + (n - 1) + '</a>' : '<span></span>') +
            (n < M820.length ? '<a class="btnlink" href="#/mb820/' + (n + 1) + '">Day ' + (n + 1) + ' \u2192</a>' : '<a class="btnlink" href="#/mb820">Back to the track</a>') +
            '</div></section>';
        return h;
    }

    function viewMb820() {
        var pct = Math.round(state.mdone.length / Math.max(1, M820.length) * 100);
        var h = '<h1>MB-820, the developer exam</h1>' + trackChip('m') +
            '<p class="meta accent">A separate certification \u00b7 ' + M820.length + ' days \u00b7 one hour a day</p>' +
            '<p>MB-820 is <strong>Developing Solutions with Microsoft Dynamics 365 Business Central</strong>, the developer exam. It is not a harder MB-800, and it is not the technical track inside the 84 days. MB-800 asks you to configure a company. MB-820 asks you to write the extension.</p>' +
            '<p>All of it is AL: tables, pages, reports, codeunits, events, queries, permission sets, tests, telemetry, APIs and Copilot. You need a sandbox and Visual Studio Code. Nothing here is configured by hand.</p>' +
            '<p>Keep it separate from the 84 days. Sit MB-800 first if you are still learning the product, then start this. If you already write AL, this can run on its own.</p>' +
            '<div class="place"><div class="row2"><span>' + state.mdone.length + ' of ' + M820.length + ' days done</span>' +
            '<span class="accent">' + pct + '%</span></div>' +
            '<div class="bar"><span style="width:' + pct + '%"></span></div></div>' +
            '<p><a class="btn" href="#/mock820">Sit the MB-820 mock exam \u00b7 50 questions, 100 minutes</a></p>';

        var lastWeek = 0, opened = false, hereN = 0;
        if (state.last && state.last.path) { var mm = state.last.path.match(/^\/mb820\/(\d+)/); if (mm) hereN = parseInt(mm[1], 10); }
        for (var i = 0; i < M820.length; i++) {
            var t = M820[i];
            if (t.w !== lastWeek) {
                if (lastWeek) h += '</details>';
                lastWeek = t.w;
                var inW = 0, doneW = 0;
                for (var q = 0; q < M820.length; q++) if (M820[q].w === t.w) { inW++; if (isMDone(M820[q].n)) doneW++; }
                var openW = !opened && (t.n === hereN || doneW < inW);
                if (openW) opened = true;
                h += '<details class="weekblock"' + (openW ? ' open' : '') + '><summary><span class="wt">Week ' + t.w + ' \u00b7 ' + esc(t.wt || '') + '</span><span class="wm">' + doneW + '/' + inW + ' done</span></summary>';
            }
            h += '<a class="dayrow' + (isMDone(t.n) ? ' done' : '') + '" href="#/mb820/' + t.n + '">' +
                '<span class="n">' + t.n + '</span>' +
                '<span class="body"><span class="t">' + esc(t.topic) + '</span>' +
                '<span class="d">' + esc(t.nw) + '</span>' + marksHtml('m', t.n, isMDone(t.n)) + '</span>' +
                '<span class="a">' + esc(t.area || 'AL') + '</span></a>';
            var nxt = M820[i + 1];
            if (!nxt || nxt.w !== t.w) h += '</details>';
        }
        return h;
    }

    /* ---------- craft ---------- */
    function viewCraft() {
        var h = '<h1>The job, not the exam</h1><p class="meta accent">8 things a consultant actually does</p>' +
            '<p>Passing MB-800 makes you certified. This is the part that makes you useful on Monday: how to run discovery, map a process, keep a fit-gap register, write the design, test it, cut over and hand it back.</p>' +
            '<p>Every section has the steps and a template you can copy. The templates are plain text on purpose: they go into whatever document the client uses.</p>' +
            '<nav class="jump"><p class="kicker">On this page</p><ul class="jumplist">' +
            CRAFT.map(function (c, ix) { return '<li><span class="jn">' + (ix + 1) + '</span><button type="button" class="jumplink" data-scroll="craft-' + ix + '">' + esc(c.title) + '</button></li>'; }).join('') +
            '</ul></nav>';
        for (var i = 0; i < CRAFT.length; i++) {
            var s = CRAFT[i];
            h += '<section class="block" id="craft-' + i + '"><h2>' + (i + 1) + '. ' + esc(s.title) + '</h2><p>' + esc(s.lead) + '</p><ol>';
            for (var j = 0; j < s.steps.length; j++) h += '<li>' + esc(s.steps[j]) + '</li>';
            h += '</ol>';
            if (s.template) {
                h += '<p class="kicker">' + esc(s.template.label) + '</p>' +
                    '<pre class="tpl" id="tpl-' + i + '">' + esc(s.template.text) + '</pre>' +
                    '<div class="row"><button type="button" data-copy="tpl-' + i + '">Copy this template</button>' +
                    '<span class="status" id="copy-' + i + '"></span></div>';
            }
            h += '</section>';
        }
        return h;
    }

    /* ---------- coverage ---------- */
    /* ---------- coverage: every published objective, against a day ---------- */
    function covExam(key, examLabel, hrefFor, verdict) {
        var data = (typeof COVDATA !== 'undefined' && COVDATA[key]) ? COVDATA[key] : [];
        var ok = 0, part = 0, gap = [], i, j, k, total = 0;
        for (i = 0; i < data.length; i++) {
            for (j = 0; j < data[i].items.length; j++) {
                var it = data[i].items[j];
                total++;
                if (it.status === 'ok') ok++;
                else if (it.status === 'part') part++;
                else gap.push(it);
            }
        }
        var h = '<h2>' + esc(examLabel) + '</h2>' +
            '<p class="covstats"><strong>' + ok + '</strong> of ' + total + ' objectives have a day that teaches them' +
            (part ? ' \u00b7 <strong>' + part + '</strong> only touched on' : '') +
            (gap.length ? ' \u00b7 <strong class="bad">' + gap.length + '</strong> with no day at all' : ' \u00b7 <strong class="ok">no gaps</strong>') + '.</p>';
        h += '<div class="verdict"><p class="kicker">Straight answer</p><p>' + esc(verdict) + '</p></div>';
        if (gap.length) {
            h += '<div class="gaps"><p class="kicker">No day covers these</p><ul>';
            for (k = 0; k < gap.length; k++) h += '<li>' + esc(gap[k].skill) + ' <span class="small">(' + esc(gap[k].group) + ')</span></li>';
            h += '</ul></div>';
        }
        for (i = 0; i < data.length; i++) {
            h += '<section class="covarea"><h3>' + esc(data[i].area) + '</h3><ul class="covlist">';
            for (j = 0; j < data[i].items.length; j++) {
                var s = data[i].items[j];
                var days = String(s.days || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; });
                var chips = '';
                for (k = 0; k < days.length; k++) chips += '<a class="chip" href="' + hrefFor(days[k]) + '">' + esc((key === 'mb820' ? 'Day ' : 'Day ') + days[k]) + '</a>';
                h += '<li class="cov-' + s.status + '"><span class="cs">' + esc(s.skill) + '</span>' +
                    (s.status === 'gap' ? '<span class="chip chip-gap">not covered</span>' : chips + (s.status === 'part' ? '<span class="chip chip-part">touched on</span>' : '')) +
                    '</li>';
            }
            h += '</ul></section>';
        }
        return h;
    }
    function viewCoverage() {
        var v800 = 'Yes, every published objective now has a day that teaches it, and day 76 carries a real lab on Copilot and the agents: enable the capability, use it on Northwind data, and find the switch that turns it off. The condition is the environment, not the content: the exam asks you to do things in a company, so the 84 days only work if you actually build Northwind in a sandbox you can break and tick each lab as you do it. Sit the mock twice and be above 70% with no area under 60% before you book.';
        var v820 = 'Yes, with the honest caveat that the newest part moves. Every published MB-820 objective has a day: the classic AL work in days 1 to 42, then a seventh week for the newest part of the exam (days 43 to 49). The three objectives that were only touched on now carry their own labs: user assistance and master data standards on day 4, document patterns on day 15. Copilot and agents are preview features, so build them in a sandbox and expect the details to change between releases.';
        return '<h1>Coverage</h1>' +
            '<p class="meta accent">Every published objective, read from Microsoft\'s live study guides on 17 December 2026</p>' +
            '<p>This page is the audit, not the plan. Each objective Microsoft publishes is listed under the day that teaches it, and anything with no day is named as a gap instead of being quietly left out.</p>' +
            '<p class="small"><a href="coverage.html">Open the full skill-by-skill table</a> \u2014 every published skill with its exam weight and the days that teach it, on one page you can print or read on a phone.</p>' +
            covExam('mb800', 'MB-800 \u00b7 the 84 days', function (d) { return '#/day/' + d; }, v800) +
            covExam('mb820', 'MB-820 \u00b7 the 49 days', function (d) { return '#/mb820/' + d; }, v820) +
            '<section class="block"><h2>What is not in either table</h2>' +
            '<p>The exam also measures things a page cannot give you: hands-on speed in a real company, reading a client situation and choosing, and the confidence to say "that needs a developer". Those come from the sandbox, the mock papers and the job section, not from reading.</p>' +
            '<p class="small">Sources: the MB-800 study guide (skills measured as of 18 December 2026) and the MB-820 study guide (as of 20 November 2026), both fetched on 17 December 2026.</p></section>';
    }

    /* ---------- mock exams ---------- */
    var MOCK820Q = (typeof MB820MOCK !== 'undefined' && MB820MOCK.questions) ? MB820MOCK.questions : [];
    var MOCK800X = (typeof MB800MOCKEXT !== 'undefined' && MB800MOCKEXT.questions) ? MB800MOCKEXT.questions : [];
    var MOCKCASE = {
        'mb800': (typeof MB800MOCKEXT !== 'undefined' && MB800MOCKEXT.cases) ? MB800MOCKEXT.cases : {},
        'mb820': (typeof MB820MOCK !== 'undefined' && MB820MOCK.cases) ? MB820MOCK.cases : {}
    };
    var MOCKBANK = { 'mb800': (D.mockExam || []).concat(MOCK800X), 'mb820': MOCK820Q };
    /* Every MB-800 question carries the Microsoft Learn page that documents its
       answer, so the review after a paper can point at the source. */
    (function attachSources() {
        var S = window.MOCK800SRC;
        if (!S || !MOCKBANK.mb800) return;
        var base = S.base || '';
        var plain = D.mockExam || [];
        for (var i = 0; i < plain.length; i++) { if (S.mb800 && S.mb800[i]) plain[i].src = base + S.mb800[i]; }
        for (var j = 0; j < MOCK800X.length; j++) { if (S.ext && S.ext[j]) MOCK800X[j].src = base + S.ext[j]; }
    })();
    var MOCKS = {
        'mb800': {
            key: 'mb800', label: 'MB-800', title: 'MB-800 mock exam', minutes: 100,
            blurb: 'The functional consultant exam. You configure a company in Business Central.',
            weights: [['Set up BC', '20-25%', 11], ['Financials', '30-35%', 16], ['Sales & purchasing', '10-15%', 6], ['Operations', '30-35%', 17]],
            guide: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/mb-800',
            practice: 'https://aiskillsnavigator.microsoft.com/en-us/credentials/cert-23d27935c06f3d0a7c451d799b6b75da78cee8eb0d21958e3458825c17131ed0',
            sandbox: 'https://mscertdemo.starttest.com/'
        },
        'mb820': {
            key: 'mb820', label: 'MB-820', title: 'MB-820 mock exam', minutes: 100,
            blurb: 'The developer exam. You write the extension in AL.',
            weights: [['Design', '5-10%', 4], ['Install & deploy', '10-15%', 6], ['AL objects', '30-35%', 16], ['AL logic & UX', '15-20%', 9], ['Test & monitor', '10-15%', 6], ['Integrate', '15-20%', 9]],
            guide: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/mb-820',
            practice: 'https://aiskillsnavigator.microsoft.com/en-us/credentials/cert-31f6b8b4b59192e7bf63ccc85f9a553acf1518d13ffca2f6d8d69fa11a1d38ba',
            sandbox: 'https://mscertdemo.starttest.com/'
        }
    };
    var mockRun = null;
    var MOCKRUN_KEY = 'mb800.mockrun';
    var MOCKRUN_AT = (function () { try { return Number(localStorage.getItem('mb800.mockrun.at')) || 0; } catch (e) { return 0; } })();
    function setRunAt(v) { MOCKRUN_AT = v; try { localStorage.setItem('mb800.mockrun.at', String(v)); } catch (e) {} }
    /* What travels to the server: the paper, where they are, and the answers.
       The deadline is absolute, so the clock reads the same on any device. */
    window.__runSnapshot = function () {
        if (!mockRun || mockRun.phase !== 'run') return { run: null, at: MOCKRUN_AT };
        return { run: { key: mockRun.key, paper: mockRun.paper, index: mockRun.index, answers: mockRun.answers,
            marks: mockRun.marks, order: mockRun.order, deadline: mockRun.deadline }, at: MOCKRUN_AT };
    };
    /* A newer paper from the server replaces this browser's copy; a cleared one
       (they submitted somewhere else) removes it here too. */
    window.__adoptRun = function (run, at) {
        if (!at || at <= MOCKRUN_AT) return;
        setRunAt(at);
        if (run && run.paper && run.paper.length) {
            mockRun = { key: run.key || 'mb800', phase: 'run', paper: run.paper, index: run.index || 0,
                answers: run.answers || {}, marks: run.marks || {}, order: run.order || {},
                deadline: run.deadline, confirm: false };
            try { localStorage.setItem(MOCKRUN_KEY, JSON.stringify({ key: mockRun.key, paper: mockRun.paper, index: mockRun.index, answers: mockRun.answers, marks: mockRun.marks, order: mockRun.order, deadline: mockRun.deadline })); } catch (e) {}
        } else {
            mockRun = null;
            try { localStorage.removeItem(MOCKRUN_KEY); } catch (e) {}
        }
        /* the paper can arrive while the reader is on another page: repaint so a
           mock route they open later shows the run, not the start screen */
        startTimer();
        render();
    };
    /* The paper lives in the browser, not only in memory: a refresh during a
       100-minute exam must not throw the attempt away. The deadline is stored as
       an absolute timestamp, so the clock keeps running across a reload. */
    function persistMockRun() {
        try {
            if (!mockRun || mockRun.phase !== 'run') { localStorage.removeItem(MOCKRUN_KEY); setRunAt(Date.now()); return; }
            localStorage.setItem(MOCKRUN_KEY, JSON.stringify({
                key: mockRun.key, paper: mockRun.paper, index: mockRun.index,
                answers: mockRun.answers, marks: mockRun.marks, order: mockRun.order,
                deadline: mockRun.deadline
            }));
            setRunAt(Date.now());
        } catch (e) {}
    }
    function restoreMockRun() {
        try {
            var raw = localStorage.getItem(MOCKRUN_KEY);
            if (!raw) return false;
            var r = JSON.parse(raw);
            if (!r || !r.paper || !r.paper.length || !r.deadline) { localStorage.removeItem(MOCKRUN_KEY); return false; }
            mockRun = { key: r.key || 'mb800', phase: 'run', paper: r.paper, index: r.index || 0,
                answers: r.answers || {}, marks: r.marks || {}, order: r.order || {},
                deadline: r.deadline, confirm: false };
            return true;
        } catch (e) { return false; }
    }

    function shuffle(a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
    }
    function copyQ(q) { var o = {}, k; for (k in q) { if (Object.prototype.hasOwnProperty.call(q, k)) o[k] = q[k]; } return o; }

    function buildPaper(key) {
        var cfg = MOCKS[key], bank = MOCKBANK[key] || [], cases = MOCKCASE[key] || {};
        var caseQ = [], plain = [], i;
        for (i = 0; i < bank.length; i++) { if (bank[i].case && cases[bank[i].case]) caseQ.push(bank[i]); else plain.push(bank[i]); }
        var picked = [];
        for (var w = 0; w < cfg.weights.length; w++) {
            var area = cfg.weights[w][0], want = cfg.weights[w][2];
            var inCase = [], pool = [];
            for (i = 0; i < caseQ.length; i++) { if (caseQ[i].area === area) inCase.push(caseQ[i]); }
            for (i = 0; i < plain.length; i++) { if (plain[i].area === area) pool.push(plain[i]); }
            pool = shuffle(pool);
            var need = Math.max(0, want - inCase.length);
            for (i = 0; i < need && i < pool.length; i++) picked.push(pool[i]);
            for (i = 0; i < inCase.length; i++) picked.push(inCase[i]);
        }
        picked = shuffle(picked);
        var block = [], rest = [];
        for (i = 0; i < picked.length; i++) { if (picked[i].case) block.push(picked[i]); else rest.push(picked[i]); }
        block.sort(function (a, b) { return bank.indexOf(a) - bank.indexOf(b); });
        var at = Math.min(rest.length, Math.round(rest.length * 0.45));
        var paper = rest.slice(0, at).concat(block, rest.slice(at));
        for (i = 0; i < paper.length; i++) { paper[i] = copyQ(paper[i]); paper[i]._id = 'p' + i; }
        return paper;
    }

    function startMock(key) {
        var paper = buildPaper(key), i, j;
        mockRun = { key: key, phase: 'run', paper: paper, index: 0, answers: {}, marks: {}, order: {},
            deadline: Date.now() + MOCKS[key].minutes * 60000, confirm: false };
        for (i = 0; i < paper.length; i++) {
            if (paper[i].type === 'order') {
                var idx = [];
                for (j = 0; j < paper[i].options.length; j++) idx.push(j);
                mockRun.order[paper[i]._id] = shuffle(idx);
            }
        }
        persistMockRun();
        render();
        startTimer();
    }

    function mockCorrect(q, a) {
        if (a === undefined || a === null) return false;
        if (q.type === 'multi') {
            if (!a.length) return false;
            return a.slice().sort().join(',') === q.answer.slice().sort().join(',');
        }
        if (q.type === 'order') return a.join(',') === q.answer.join(',');
        return a === q.answer;
    }

    function letters(arr) {
        var out = [];
        for (var i = 0; i < arr.length; i++) out.push(String.fromCharCode(65 + arr[i]));
        return out.join(', ');
    }

    function answerText(q, a) {
        if (a === undefined || a === null || (q.type === 'multi' && !a.length)) return 'Not answered';
        if (q.type === 'order') {
            var parts = [];
            for (var i = 0; i < a.length; i++) parts.push((i + 1) + '. ' + q.options[a[i]]);
            return parts.join('  ');
        }
        if (q.type === 'multi') return letters(a);
        return String.fromCharCode(65 + a) + '. ' + q.options[a];
    }
    function correctText(q) {
        if (q.type === 'order') {
            var parts = [];
            for (var i = 0; i < q.answer.length; i++) parts.push((i + 1) + '. ' + q.options[q.answer[i]]);
            return parts.join('  ');
        }
        if (q.type === 'multi') return letters(q.answer) + '. ' + q.answer.map(function (x) { return q.options[x]; }).join(' / ');
        return String.fromCharCode(65 + q.answer) + '. ' + q.options[q.answer];
    }

    /* the same number the board shows: how many days of the plan are finished */
    function daysDoneText() {
        var n = (state.done || []).length + (state.tdone || []).length + (state.mdone || []).length;
        return n + (n === 1 ? ' day' : ' days');
    }

    function viewMock(key) {
        key = key || 'mb800';
        var cfg = MOCKS[key];
        if (!mockRun || mockRun.key !== key) {
            var bank = MOCKBANK[key] || [];
            var total = 0;
            for (var w = 0; w < cfg.weights.length; w++) total += cfg.weights[w][2];
            var h = '<p class="switchrow"><a href="#/mock"' + (key === 'mb800' ? ' class="on"' : '') + '>MB-800 mock' + (state.mock && state.mock.mb800 ? ' \u2713' : '') + '</a>' +
                '<a href="#/mock820"' + (key === 'mb820' ? ' class="on"' : '') + '>MB-820 mock' + (state.mock && state.mock.mb820 ? ' \u2713' : '') + '</a></p>' +
                '<h1>' + esc(cfg.title) + '</h1>' +
                (state.mock && state.mock[key] ? '<div class="chiprow"><span class="mk ok">\u2713 Practice exam passed \u00b7 ' + daysDoneText() + '</span><span class="mk">' + state.mock[key].scaled + '/1000</span><span class="badge-note">Practice paper on this site, not the Microsoft exam.</span></div>' : '') +
                '<p class="meta accent">' + total + ' questions \u00b7 ' + cfg.minutes + ' minutes \u00b7 pass 700 out of 1000</p>' +
                '<p>' + esc(cfg.blurb) + ' This paper is written to the skill areas Microsoft publishes for the exam, in the question shapes the exam uses. It is not a real paper and nothing in it is copied from one.</p>' +
                '<div class="factbox"><p class="kicker">What Microsoft actually publishes about this exam</p><ul class="small">' +
                '<li><strong>' + cfg.minutes + ' minutes</strong> of exam time: Microsoft\u2019s own exam page says \u201cyou will have 100 minutes to complete this assessment\u201d, and the exam-duration page puts associate role-based exams without labs at 100 minutes (120 minutes of seat time).</li>' +
                '<li><strong>40\u201360 questions</strong> is the usual range for a Microsoft role-based exam. Microsoft does not publish the count for MB-800, and it changes as the exam is updated. This paper is 50.</li>' +
                '<li><strong>700 out of 1000 passes.</strong> Microsoft scales the score rather than publishing a raw percentage, so the number at the end of this paper is your percentage carried onto the same 1000 scale, not a prediction.</li>' +
                '<li><strong>Case studies:</strong> Microsoft does not publish which exams contain them. Case studies are a documented format for role-based exams, they are not timed separately, and the exam\u2019s own introduction screen states what your paper contains. This paper includes one scenario set to practise that shape \u2014 it is practice, not a claim about MB-800.</li>' +
                '</ul><p class="small">Sources: <a href="https://learn.microsoft.com/en-us/credentials/certifications/exams/mb-800/" target="_blank" rel="noopener">exam page</a> \u00b7 <a href="https://learn.microsoft.com/en-us/credentials/support/exam-duration-exam-experience" target="_blank" rel="noopener">exam duration and experience</a> \u00b7 <a href="https://learn.microsoft.com/en-us/credentials/certifications/frequently-asked-questions" target="_blank" rel="noopener">certification FAQ</a></p></div>' +
                '<p>Give yourself the full ' + cfg.minutes + ' minutes, no notes, and mark every guess on paper as you go. A correct guess is still a gap.</p>' +
                '<table class="wtable"><tbody><tr><td><strong>Skill area</strong></td><td class="num"><strong>Weight</strong></td><td class="num"><strong>Here</strong></td></tr>';
            for (var a = 0; a < cfg.weights.length; a++) {
                h += '<tr><td>' + esc(cfg.weights[a][0]) + '</td><td class="num">' + esc(cfg.weights[a][1]) + '</td><td class="num">' + cfg.weights[a][2] + '</td></tr>';
            }
            h += '</tbody></table>' +
                '<p class="small">Question shapes in the paper: one best answer, choose two or three, build a list in the right order, and one scenario set (a case, then questions on it, the shape Microsoft documents for case studies).</p>' +
                '<p class="small">Official things worth opening before or after: the <a href="' + cfg.practice + '" target="_blank" rel="noopener">Microsoft Practice Assessment</a> (free, needs a Microsoft sign-in), the <a href="' + cfg.sandbox + '" target="_blank" rel="noopener">exam sandbox</a> (the real exam interface, no sign-in), and the <a href="' + cfg.guide + '" target="_blank" rel="noopener">study guide</a>.</p>';
            var last = state.mock && state.mock[key];
            if (last) h += '<p class="note"><strong>Last practice exam:</strong> ' + esc(last.takenAt) + '. Starting again replaces that result.</p>';
            h += '<div class="row"><button class="primary" type="button" data-mock-start="' + key + '">Start the ' + cfg.minutes + ' minutes</button></div>';
            return h;
        }
        if (mockRun.phase === 'run') {
            var q = mockRun.paper[mockRun.index];
            var chosen = mockRun.answers[q._id];
            var left = Math.max(0, mockRun.deadline - Date.now());
            var mins = Math.floor(left / 60000), secs = Math.floor((left % 60000) / 1000);
            var answered = 0;
            for (var kk in mockRun.answers) { if (Object.prototype.hasOwnProperty.call(mockRun.answers, kk)) answered++; }
            var hh = '<p class="meta">Question ' + (mockRun.index + 1) + ' of ' + mockRun.paper.length + ' \u00b7 ' + esc(q.area) + (q.case ? ' \u00b7 case study' : '') + '</p>' +
                '<div class="mockbar"><span class="timer' + (mins < 10 ? ' low' : '') + '" id="mock-timer">' + mins + ':' + (secs < 10 ? '0' : '') + secs + ' left</span>' +
                '<span class="status">' + answered + ' answered \u00b7 ' + (mockRun.paper.length - answered) + ' to go</span></div>';
            var grid = '';
            for (var gi = 0; gi < mockRun.paper.length; gi++) {
                var gq = mockRun.paper[gi], ga = mockRun.answers[gq._id];
                var isAns = ga !== undefined && ga !== null && !(gq.type === 'multi' && !ga.length);
                grid += '<button type="button" class="mg' + (isAns ? ' a' : '') + (mockRun.marks[gq._id] ? ' m' : '') + (gi === mockRun.index ? ' cur' : '') + '" data-mock-goto="' + gi + '" aria-label="Question ' + (gi + 1) + '">' + (gi + 1) + '</button>';
            }
            hh += '<div class="mockgridrow"><button type="button" class="markbtn' + (mockRun.marks[q._id] ? ' on' : '') + '" data-mock-mark="1">' + (mockRun.marks[q._id] ? '\u2691 Marked for review' : '\u2691 Mark for review') + '</button>' +
                '<span class="small">Jump to any question \u00b7 green answered, flagged marked</span></div>' +
                '<div class="mockgrid">' + grid + '</div>';
            if (q.case && MOCKCASE[mockRun.key][q.case]) {
                var cs = MOCKCASE[mockRun.key][q.case];
                hh += '<div class="casebox"><p class="kicker">Case study</p><p class="casetitle">' + esc(cs.title) + '</p><p class="small">' + esc(cs.scenario) + '</p></div>';
            }
            hh += '<h2 style="margin-top:8px">' + esc(q.q) + '</h2>';
            if (q.type === 'multi') {
                hh += '<p class="small">Choose ' + q.pick + '. Every correct choice has to be selected, and no wrong one.</p>';
                var cur = chosen || [];
                for (var o = 0; o < q.options.length; o++) {
                    hh += '<button type="button" class="opt' + (cur.indexOf(o) !== -1 ? ' chosen' : '') + '" data-pickmulti="' + o + '">' +
                        '<b>' + String.fromCharCode(65 + o) + '.</b> ' + esc(q.options[o]) + '</button>';
                }
            } else if (q.type === 'order') {
                hh += '<p class="small">Put these in the right order. The first line is the first step.</p>';
                var ord = mockRun.order[q._id] || [];
                for (var oi = 0; oi < ord.length; oi++) {
                    hh += '<div class="ordrow"><span class="ordn">' + (oi + 1) + '</span><span class="ordt">' + esc(q.options[ord[oi]]) + '</span>' +
                        '<span class="ordbtns"><button type="button" data-move="up" data-i="' + oi + '"' + (oi === 0 ? ' disabled' : '') + '>\u2191</button>' +
                        '<button type="button" data-move="down" data-i="' + oi + '"' + (oi === ord.length - 1 ? ' disabled' : '') + '>\u2193</button></span></div>';
                }
            } else {
                for (var o2 = 0; o2 < q.options.length; o2++) {
                    hh += '<button type="button" class="opt' + (chosen === o2 ? ' chosen' : '') + '" data-pick="' + o2 + '">' +
                        '<b>' + String.fromCharCode(65 + o2) + '.</b> ' + esc(q.options[o2]) + '</button>';
                }
            }
            hh += '<div class="row">' +
                '<button type="button" data-mock-nav="prev"' + (mockRun.index === 0 ? ' disabled' : '') + '>Previous</button>' +
                (mockRun.index < mockRun.paper.length - 1
                    ? '<button type="button" data-mock-nav="next">Next</button>'
                    : '<button type="button" class="primary" data-mock-nav="finish">Finish</button>') +
                '<button type="button" data-mock-nav="submit">Submit now</button></div>';
            if (mockRun.confirm) {
                var unanswered = mockRun.paper.length - answered;
                hh += '<p class="note">' + (unanswered > 0 ? 'You have not answered ' + unanswered + ' questions. An unanswered question scores zero. ' : '') +
                    '<button type="button" class="primary" data-mock-nav="confirm">' + (unanswered > 0 ? 'Submit anyway' : 'Submit') + '</button></p>';
            }
            return hh;
        }
        /* done */
        var res = mockRun.result;
        window.__score = res.scaled;
        var pct = Math.round((res.score / res.total) * 100);
        var out = '<h1>Result</h1><p class="meta">' + esc(res.takenAt) + ' \u00b7 ' + esc(cfg.title) + '</p>' +
            '<p class="score" id="scoreline">' + res.scaled + ' / 1000</p>' +
            '<p class="meta">' + (res.scaled >= 700 ? '<strong class="ok">At or above the 700 pass line</strong>' : '<strong class="bad">Below the 700 pass line</strong>') +
            ' \u00b7 ' + res.score + ' of ' + res.total + ' right (' + pct + '%)</p>';
        for (var k = 0; k < cfg.weights.length; k++) {
            var entry = res.byArea[cfg.weights[k][0]];
            if (!entry) continue;
            var ap = Math.round((entry.right / entry.total) * 100);
            out += '<div class="arealine"><span>' + esc(cfg.weights[k][0]) + ' <span class="small">(' + esc(cfg.weights[k][1]) + ' of the exam)</span></span><span class="v ' + (ap >= 60 ? 'ok' : 'bad') + '">' +
                entry.right + ' of ' + entry.total + ' \u00b7 ' + ap + '%</span></div>';
        }
        var hist = (state.mockLog || []).filter(function (x) { return x.key === key; }).slice(-8).reverse();
        if (hist.length) {
            out += '<h2>Your mock history</h2><table class="wtable"><tbody><tr><td><strong>Attempt</strong></td><td class="num"><strong>Score</strong></td><td class="num"><strong>Right</strong></td><td class="num"><strong>700 line</strong></td></tr>';
            for (var hi = 0; hi < hist.length; hi++) {
                var he = hist[hi], hd = new Date(he.at);
                out += '<tr><td>' + esc(hd.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })) + ' \u00b7 ' + esc(hd.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) + '</td>' +
                    '<td class="num">' + he.scaled + '</td><td class="num">' + he.score + '/' + he.total + '</td><td class="num">' + (he.scaled >= 700 ? 'passed' : 'below') + '</td></tr>';
            }
            out += '</tbody></table><p class="small">Every attempt stays on this device. Sitting the paper again adds a row; nothing is deleted.</p>';
        }
        out += '<p class="note">Microsoft scores the real exam with a scaled score out of 1000 and 700 passes. This number is your percentage carried onto the same 1000 scale, so treat it as an estimate, not a prediction. ' +
            'Above 70% overall with no area below 60% is a reasonable place to be before you book.</p>' +
            '<div class="row"><button type="button" id="mock-review">Review every answer</button>' +
            '<button class="primary" type="button" data-mock-start="' + key + '">Sit it again</button></div>' +
            '<div id="mock-review-list"></div>';
        return out;
    }

    function mockReviewHtml() {
        var h = '', paper = mockRun.paper;
        for (var i = 0; i < paper.length; i++) {
            var q = paper[i];
            var a = mockRun.answers[q._id];
            var right = mockCorrect(q, a);
            h += '<div class="q rv ' + (right ? 'rv-ok' : 'rv-bad') + '" style="animation-delay:' + (i * 45) + 'ms">' +
                '<span class="rvstamp">' + (right ? 'Right' : 'Wrong') + '</span>' +
                '<p class="qt">' + (i + 1) + '. ' + esc(q.q) + '</p>' +
                (q.case && MOCKCASE[mockRun.key][q.case] ? '<p class="small accent">Case study: ' + esc(MOCKCASE[mockRun.key][q.case].title) + '</p>' : '') +
                '<p class="small ' + (right ? 'ok' : 'bad') + '">' + esc(answerText(q, a)) + '</p>' +
                (!right ? '<p class="small">Correct: ' + esc(correctText(q)) + '</p>' : '') +
                '<p class="small">' + esc(q.why) + '</p>' +
                (q.src ? '<p class="small"><a href="' + esc(q.src) + '" target="_blank" rel="noopener">Source on Microsoft Learn</a></p>' : '') + '</div>';
        }
        return h;
    }

    function finishMock() {
        var byArea = {}, right = 0, i;
        var paper = mockRun.paper;
        for (i = 0; i < paper.length; i++) {
            var q = paper[i];
            if (!byArea[q.area]) byArea[q.area] = { right: 0, total: 0 };
            byArea[q.area].total++;
            if (mockCorrect(q, mockRun.answers[q._id])) { byArea[q.area].right++; right++; }
        }
        var d = new Date();
        var takenAt = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
        mockRun.phase = 'done';
        mockRun.result = { score: right, total: paper.length, scaled: Math.round((right / paper.length) * 1000), byArea: byArea, takenAt: takenAt, at: Date.now() };
        if (!state.mock) state.mock = {};
        state.mock[mockRun.key] = mockRun.result;
        if (!state.mockLog) state.mockLog = [];
        state.mockLog.push({ key: mockRun.key, at: mockRun.result.at, score: mockRun.result.score, total: mockRun.result.total, scaled: mockRun.result.scaled });
        if (state.mockLog.length > 40) state.mockLog = state.mockLog.slice(-40);
        state.lastStudyAt = Date.now();
        try { localStorage.removeItem(MOCKRUN_KEY); } catch (e) {}
        setRunAt(Date.now());
        save();
        render();
    }

    /* ---------- external questions ---------- */
    var extTried = false;
    function loadExternal() {
        if (extTried || window.EXTQ) return;
        extTried = true;
        var sc = document.createElement('script');
        sc.src = 'external.js?v=7';
        sc.onload = function () { extTried = true; render(); };
        sc.onerror = function () { render(); };
        document.head.appendChild(sc);
    }
    function viewExternal() {
        if (state.extOff) {
            return '<h1>Community questions (unofficial)</h1><p>This section is switched off. Nothing from it is shown, and it is not counted anywhere in your progress.</p>' +
                '<div class="row"><button type="button" data-extoff="0">Turn the section back on</button></div>';
        }
        if (!window.EXTQ) {
            loadExternal();
            return '<h1>Community questions (unofficial)</h1><p class="meta">Loading...</p>';
        }
        var e = window.EXTQ;
        var key = state.extExam === 'mb-820' ? 'mb-820' : 'mb-800';
        var mkey = key === 'mb-820' ? 'mb820' : 'mb800';
        var set = (e.exams && e.exams[key]) ? e.exams[key] : { questions: [], listUrl: '' };
        var h = '<h1>Community questions (unofficial)</h1>' +
            '<div class="warnbox"><p><strong>Not mine, not official.</strong> These questions are quoted from ExamTopics with a link back to each one. The answer shown is the community vote on that page, not Microsoft\'s official answer, and it can be wrong. Nothing here is scored, and it does not move your progress.</p>' +
            '<p class="small">These are real exam questions that leaked. Microsoft\'s exam rules forbid using them, and using them can get a certification revoked. Read them as a last check of what the exam asks, not as your study plan.</p>' +
            '<p class="small">Source: <a href="' + esc(set.listUrl || 'https://www.examtopics.com/exams/microsoft/mb-800/') + '" target="_blank" rel="noopener">' + esc(set.listUrl || '') + '</a> \u00b7 Official practice instead: <a href="' + MOCKS[mkey].practice + '" target="_blank" rel="noopener">Microsoft Practice Assessment</a> \u00b7 <a href="' + MOCKS[mkey].sandbox + '" target="_blank" rel="noopener">exam sandbox</a> \u00b7 <a href="' + MOCKS[mkey].guide + '" target="_blank" rel="noopener">study guide</a></p></div>' +
            '<p class="switchrow"><a href="#/external" data-extexam="mb-800"' + (key === 'mb-800' ? ' class="on"' : '') + '>MB-800</a>' +
            '<a href="#/external" data-extexam="mb-820"' + (key === 'mb-820' ? ' class="on"' : '') + '>MB-820</a></p>' +
            '<p class="meta">' + set.questions.length + ' questions here, all of them from page 1 of the exam on ExamTopics, which is what the site shows a visitor without an account. ' + set.questions.filter(function (x) { return x.answers && x.answers.length; }).length + ' carry a text answer; the rest are drag and drop or case study questions whose answer is an image on the source. The remaining questions and the discussions behind them need an ExamTopics account, so they are not reproduced here.</p>';
        for (var i = 0; i < set.questions.length; i++) {
            var q = set.questions[i];
            h += '<div class="extcard"><p class="meta">Question ' + q.n + ' \u00b7 ' + esc(q.topic) + '</p>' +
                '<p class="qt">' + esc(q.q) + '</p>';
            for (var o = 0; o < q.options.length; o++) {
                var isAns = q.answers.indexOf(o) !== -1;
                h += '<p class="extopt' + (isAns ? ' correct' : '') + '"><b>' + String.fromCharCode(65 + o) + '.</b> ' + esc(q.options[o]) + (isAns ? ' <span class="tick">community answer</span>' : '') + '</p>';
            }
            if (!q.options.length && q.answerNote) {
                h += '<p class="small"><b>Answer:</b> ' + esc(q.answerNote) + '</p>';
            }
            if (q.explain) {
                h += '<p class="small"><b>Why:</b> ' + esc(q.explain) + '</p>';
            } else {
                h += '<p class="small"><b>Why:</b> the reasoning sits in the discussion on ExamTopics, which needs an account there, so it is not reproduced here.</p>';
            }
            h += '<p class="small"><a href="' + esc(q.url) + '" target="_blank" rel="noopener">Open question ' + q.n + ' on ExamTopics</a></p></div>';
        }
        h += '<div class="row"><button type="button" data-extoff="1">Hide this section</button></div>' +
            '<p class="small">Hiding it removes it from the menu on this device. The file can be deleted outright if you ever want it gone.</p>';
        return h;
    }

    /* ---------- events ---------- */
    /* the optional watched tick: a change event, not a click, so the label's
       forwarded click cannot toggle it twice */
    document.addEventListener('change', function (ev) {
        var box = ev.target;
        if (!box || !box.getAttribute || !box.getAttribute('data-watched')) return;
        var wk = box.getAttribute('data-watched');
        state.watched = state.watched || {};
        if (box.checked) state.watched[wk] = 1; else delete state.watched[wk];
        save();
        var lab = box.closest('.watchseen');
        if (lab) lab.classList.toggle('on', !!box.checked);
    });

    document.addEventListener('click', function (ev) {
        var SEL = '[data-toggle],[data-next],[data-scroll],[data-mday],[data-continue],[data-must],[data-reveal],[data-giveup],[data-mark],[data-tday],[data-day],[data-copy],[data-mock-start],[data-extoff],[data-extexam],[data-examsave],[data-examskip],[data-examclear],[data-namesave],[data-nameskip],[data-lbsave],[data-lbleave],[data-lbdismiss],[data-syncrestore],[data-synccopy],[data-syncname],[data-synclink],[data-syncopen],[data-synckeep],[data-pick],[data-pickmulti],[data-move],[data-qa],[data-labdone],[data-mock-nav],[data-mock-goto],[data-mock-mark],[data-navgroup],.vposter';
        var raw = ev.target;
        var t = (raw && raw.closest) ? raw.closest(SEL) : null;
        if (!t && raw && raw.closest) t = raw.closest('#pausebtn,#mock-review');
        if (!t) return;
        var navg = t.getAttribute('data-navgroup');
        if (navg) {
            navOpen = (navOpen === navg) ? null : navg;
            renderNav(currentPath());
            return;
        }
        if (t.id === 'pausebtn') {
            state.paused = !state.paused;
            save();
            updateClock();
            updatePauseBtn();
            toast(state.paused ? 'Paused. Nothing is counted until you resume.' : 'Running again.');
            return;
        }

        var ld = t.getAttribute('data-labdone');
        if (ld) {
            state.labDone[ld] = !state.labDone[ld];
            if (state.labDone[ld]) state.lastStudyAt = Date.now();
            save();
            render();
            if (state.labDone[ld]) toast('Lab counted \u00b7 ' + labDoneCount() + ' of ' + labTotal() + ' by hand');
            var lb2 = document.querySelector('[data-labdone="' + ld + '"]');
            pop(lb2, 'pop-good');
            return;
        }

        var qa = t.getAttribute('data-qa');
        if (qa) {
            var qid = t.getAttribute('data-q');
            var qitem = findQuestion(qid);
            if (qitem) {
                var qst = autoPick(qid);
                if (qa === 'pick') {
                    var oi = parseInt(t.getAttribute('data-i'), 10);
                    if (qitem.type === 'multi') {
                        qst.sel = qst.sel || [];
                        var at = qst.sel.indexOf(oi);
                        if (at === -1) qst.sel.push(oi); else qst.sel.splice(at, 1);
                        save();
                        var qbox = t.closest('.q');
                        if (qbox) qbox.outerHTML = questionBlock(qitem, qid, qNumber(qid));
                    } else {
                        qst.sel = [oi];
                        save();
                        autoGrade(qitem, qid);
                    }
                } else if (qa === 'check') {
                    autoGrade(qitem, qid);
                } else if (qa === 'move') {
                    var mf = parseInt(t.getAttribute('data-i'), 10);
                    var md = parseInt(t.getAttribute('data-d'), 10);
                    qst.order = qst.order || orderInit(qitem);
                    var mto = mf + md;
                    if (mto >= 0 && mto < qst.order.length) {
                        var sw = qst.order[mf]; qst.order[mf] = qst.order[mto]; qst.order[mto] = sw;
                        save();
                        var qbox2 = t.closest('.q');
                        if (qbox2) qbox2.outerHTML = questionBlock(qitem, qid, qNumber(qid));
                    }
                }
            }
            return;
        }

        var toggle = t.getAttribute('data-toggle');
        if (toggle !== null && toggle !== undefined) {
            var tn = currentKey();
            if (tn) {
                var ti = parseInt(toggle, 10);
                setStep(tn, ti, !stepOpen(tn, ti));
                pendingScroll = 'step-' + ti;
                render();
            }
            return;
        }
        var nextStep = t.getAttribute('data-next');
        if (nextStep !== null && nextStep !== undefined) {
            var nn = currentKey();
            if (nn) {
                var ni = parseInt(nextStep, 10);
                markSeen(nn, ni);
                setStep(nn, ni, true);
                pendingScroll = 'step-' + ni;
                render();
            }
            return;
        }
        var sc = t.getAttribute('data-scroll');
        if (sc) {
            var target = document.getElementById(sc);
            if (target) target.scrollIntoView({ block: 'start' });
            return;
        }
        var mday = t.getAttribute('data-mday');
        if (mday !== null && mday !== undefined) {
            var mn = parseInt(mday, 10);
            var wasDone = isMDone(mn);
            if (wasDone) { state.mdone = state.mdone.filter(function (x) { return x !== mn; }); }
            else { state.mdone.push(mn); logDone('m', mn); }
            save();
            render();
            if (!wasDone) { if (!celebrateProgress(mn, 'm820')) toast('MB-820 day ' + mn + ' done \u00b7 ' + state.mdone.length + ' of ' + M820.length); }
            return;
        }
        var cont = t.getAttribute('data-continue');
        if (cont !== null && cont !== undefined) {
            var cn = currentKey();
            if (cn && typeof cn === 'string' && cn.charAt(0) === 'm') {
                var md = mbByN(parseInt(cn.slice(1), 10));
                var msteps = mbSteps(md);
                var mi = firstUnfinished(cn, msteps);
                var justDone = false;
                if (mi >= 0) { setStep(cn, mi, true); pendingScroll = 'step-' + mi; }
                else if (!isMDone(md.n)) { state.mdone.push(md.n); logDone('m', md.n); save(); pendingScroll = 'day-progress'; justDone = true; }
                else if (md.n < M820.length) { location.hash = '#/mb820/' + (md.n + 1); return; }
                else pendingScroll = 'day-progress';
                render();
                if (justDone && !celebrateProgress(md.n, 'm820')) toast('MB-820 day ' + md.n + ' done');
                return;
            }
            if (cn && typeof cn === 'string') {
                var td = techByN(parseInt(cn.slice(1), 10));
                var csteps = techSteps(td);
                var ci2 = firstUnfinished(cn, csteps);
                var tJustDone = false;
                if (ci2 >= 0) { setStep(cn, ci2, true); pendingScroll = 'step-' + ci2; }
                else if (!isTDone(td.n)) { state.tdone.push(td.n); logDone('t', td.n); save(); pendingScroll = 'day-progress'; if (!celebrateProgress(td.n, true)) toast('Technical day ' + td.n + ' done · ' + state.tdone.length + ' of ' + TECHDAYS.length); }
                else if (td.n < TECHDAYS.length) { location.hash = '#/technical/' + (td.n + 1); return; }
                else pendingScroll = 'day-progress';
                render();
                if (tJustDone && !celebrateProgress(td.n, true)) toast('Technical day ' + td.n + ' done');
                return;
            }
            if (cn) {
                var justDone = false;
                var csteps = daySteps(cn);
                var ci = firstUnfinished(cn, csteps);
                if (ci >= 0) {
                    setStep(cn, ci, true);
                    pendingScroll = 'step-' + ci;
                } else if (!isDone(cn)) {
                    state.done.push(cn);
                    logDone('d', cn);
                    save();
                    pendingScroll = 'day-progress';
                    if (!celebrateProgress(cn, false)) toast('Day ' + cn + ' done · ' + state.done.length + ' of ' + DAYS.length);
                } else if (cn < DAYS.length) {
                    location.hash = '#/day/' + (cn + 1);
                    return;
                } else {
                    pendingScroll = 'day-progress';
                }
                render();
                if (justDone && !celebrateProgress(cn, false)) toast('Day ' + cn + ' done');
            }
            return;
        }
        var must = t.getAttribute('data-must');
        if (must && t.tagName === 'INPUT') {
            var parts = must.split(':');
            var mid = parts[0], midx = parseInt(parts[1], 10);
            var arr = state.musts[mid] || [];
            arr[midx] = t.checked ? 1 : 0;
            state.musts[mid] = arr;
            save();
            var mbox = t.closest('.q');
            if (mbox) {
                var mitem = findQuestion(mid);
                if (mitem) mbox.outerHTML = questionBlock(mitem, mid, qNumber(mid));
            }
            return;
        }
        var reveal = t.getAttribute('data-reveal');
        if (reveal) {
            state.answers[reveal + ':r'] = '1';
            save();
            var box = t.closest('.q');
            if (box) {
                var item = findQuestion(reveal);
                if (item) box.outerHTML = questionBlock(item, reveal, qNumber(reveal));
            }
            return;
        }
        var giveup = t.getAttribute('data-giveup');
        if (giveup) {
            state.answers[giveup] = state.answers[giveup] || 'I could not answer this.';
            state.answers[giveup + ':r'] = '1';
            save();
            var box2 = t.closest('.q');
            if (box2) {
                var item2 = findQuestion(giveup);
                if (item2) box2.outerHTML = questionBlock(item2, giveup, qNumber(giveup));
            }
            return;
        }
        var markBtn = t.getAttribute('data-mark');
        if (markBtn) {
            var markVal = t.getAttribute('data-value');
            state.marks[markBtn] = markVal;
            state.marksAt[markBtn] = Date.now();
            save();
            var box3 = t.closest('.q');
            if (box3) {
                var item3 = findQuestion(markBtn);
                if (item3) box3.outerHTML = questionBlock(item3, markBtn, qNumber(markBtn));
            }
            markFx(markVal);
            var snaps = document.querySelectorAll('.snap[data-snap]');
            for (var si = 0; si < snaps.length; si++) {
                var sp = snaps[si].getAttribute('data-snap');
                var bigSnap = snaps[si].className.indexOf('snap-big') !== -1;
                snaps[si].outerHTML = snapshotHtml(sp, bigSnap);
            }
            var dayId = markBtn.split('-')[0];
            var dnum = parseInt(dayId.slice(1), 10);
            var dqa = dayId.charAt(0) === 'd' ? ((LESSONS[dnum] || {}).qa || []) : (dayId.charAt(0) === 't' ? ((techByN(dnum) || {}).qa || []) : ((mbByN(dnum) || {}).qa || []));
            var allMarked = dqa.length > 0;
            for (var qi = 0; qi < dqa.length; qi++) { if (!state.marks[dayId + '-' + qi]) { allMarked = false; break; } }
            if (allMarked) toast('Every question marked \u00b7 your report is ready');
            return;
        }
        var tdayBtn = t.getAttribute('data-tday');
        if (tdayBtn) {
            var tnum = parseInt(tdayBtn, 10);
            var tidx = state.tdone.indexOf(tnum);
            var tmarking = tidx === -1;
            if (tmarking) { state.tdone.push(tnum); logDone('t', tnum); } else state.tdone.splice(tidx, 1);
            save(); render();
            if (tmarking) {
                pop(document.querySelector('.progbar span, #pbarfill'), 'pop-grow');
                if (!celebrateProgress(tnum, true)) toast('Technical day ' + tnum + ' done · ' + state.tdone.length + ' of ' + TECHDAYS.length);
            }
            else toast('Technical day ' + tnum + ' unmarked');
            return;
        }
        var dayBtn = t.getAttribute('data-day');
        if (dayBtn) {
            var n = parseInt(dayBtn, 10);
            var idx = state.done.indexOf(n);
            var marking = idx === -1;
            if (marking) { state.done.push(n); logDone('d', n); } else state.done.splice(idx, 1);
            save();
            render();
            if (marking) {
                pop(document.querySelector('.progbar span, #pbarfill'), 'pop-grow');
                if (!celebrateProgress(n, false)) toast('Day ' + n + ' done · ' + state.done.length + ' of ' + DAYS.length);
            }
            else toast('Day ' + n + ' unmarked');
            return;
        }
        var video = t.closest ? t.closest('.video') : null;
        if (video && t.classList.contains('vposter') && video.closest && video.closest('.watchblock')) {
            playWatch(video);
            return;
        }
        if (video && t.classList.contains('vposter')) {
            var id = video.getAttribute('data-video');
            video.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="' +
                esc(video.getAttribute('data-title')) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
            return;
        }
        var copy = t.getAttribute('data-copy');
        if (copy) {
            var src = document.getElementById(copy);
            var msg = document.getElementById('copy-' + copy.replace('tpl-', ''));
            var text = src ? src.textContent : '';
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () {
                    if (msg) msg.textContent = 'Copied.';
                }, function () {
                    if (msg) msg.textContent = 'Copy blocked by the browser: select the text and copy it.';
                });
            } else if (msg) {
                msg.textContent = 'Select the text and copy it.';
            }
            return;
        }
        var mstart = t.getAttribute('data-mock-start');
        if (mstart) { startMock(mstart); return; }
        if (t.id === 'mock-review') {
            var list = el('mock-review-list');
            list.innerHTML = list.innerHTML ? '' : mockReviewHtml();
            return;
        }
        var extOff = t.getAttribute('data-extoff');
        if (extOff !== null) {
            state.extOff = extOff === '1';
            save();
            if (state.extOff && location.hash === '#/external') location.hash = '#/';
            render();
            return;
        }
        if (t.getAttribute('data-syncname') !== null && window.LB) {
            var sn = el('syncname');
            var snv = sn ? sn.value.trim().slice(0, 24) : '';
            if (!snv) { toast('Write a name first.'); if (sn) sn.focus(); return; }
            state.nameAt = Date.now();
            save(); flushSave();
            LB.set(snv, LB.track()).then(lbRepaint);
            lbRepaint();
            if (window.SYNC) SYNC.push(false);
            toast('Name saved. Your row on the board is updated.');
            return;
        }
        if (t.getAttribute('data-syncrestore') !== null && window.SYNC) {
            var sc = el('synccode');
            var cv = sc ? sc.value : '';
            SYNC.restore(cv).then(function (ok) {
                render();
                toast(ok ? 'Progress brought over.' : (SYNC.error() || 'That code did not work.'));
            });
            return;
        }
        if (t.getAttribute('data-synclink') !== null && window.SYNC) {
            var lnk = SYNC.link();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(lnk).then(function () { toast('Link copied.'); }, function () { toast('Copy it by hand: ' + lnk); });
            } else { toast('Your link: ' + lnk); }
            return;
        }
        if (t.getAttribute('data-syncopen') !== null && window.SYNC) {
            SYNC.resolvePending(true).then(function () { render(); toast(SYNC.error() ? SYNC.error() : 'Progress brought over.'); });
            return;
        }
        if (t.getAttribute('data-synckeep') !== null && window.SYNC) {
            SYNC.resolvePending(false).then(function () { render(); toast('Kept this device as it is.'); });
            return;
        }
        if (t.getAttribute('data-synccopy') !== null && window.SYNC) {
            var codeEl = el('synccodeval');
            var codeTxt = codeEl ? codeEl.innerText : SYNC.code();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(codeTxt).then(function () { toast('Code copied.'); }, function () { toast('Copy it by hand: ' + codeTxt); });
            } else { toast('Your code: ' + codeTxt); }
            return;
        }
        if (t.getAttribute('data-lbdismiss') !== null && window.LB) { LB.dismiss(); return; }
        if (t.getAttribute('data-lbleave') !== null && window.LB) {
            if (!window.confirm('Remove your row from the board? Your progress stays on this device.')) return;
            var keepY = window.scrollY || 0;
            LB.leave().then(function (ok) {
                if (window.SYNC) SYNC.push(false);
                toast(ok ? 'You are off the board.' : 'Could not reach the board. Try again.');
                render();
                if (window.scrollY !== keepY) window.scrollTo(0, keepY);
            });
            return;
        }
        if (t.getAttribute('data-namesave') !== null && window.LB) {
            var nf = el('namefirst');
            var nfv = nf ? nf.value.trim().slice(0, 24) : '';
            if (!nfv) { toast('Type your name first, or press Not now.'); if (nf) nf.focus(); return; }
            state.nameAt = Date.now();
            save(); flushSave();
            LB.set(nfv, LB.track()).then(lbRepaint);
            lbRepaint();
            if (window.SYNC) SYNC.push(false);
            render();
            toast('Saved. Your row on the board says ' + nfv + '.');
            return;
        }
        if (t.getAttribute('data-nameskip') !== null) {
            state.nameAsked = true;
            save(); flushSave();
            render();
            return;
        }
        if (t.getAttribute('data-lbsave') !== null && window.LB) {
            var nm = el('lbname'), tr = el('lbtrack');
            var nmv = nm ? nm.value.trim().slice(0, 24) : '';
            if (!nmv) { toast('Write a name first.'); if (nm) nm.focus(); return; }
            state.nameAt = Date.now();
            save(); flushSave();
            LB.set(nmv, tr ? tr.value : 'mb800').then(lbRepaint);
            lbRepaint();
            if (window.SYNC) SYNC.push(false);
            toast('Saved. You are on the board.');
            return;
        }
        if (t.getAttribute('data-examsave') !== null) {
            var inp = el(t.getAttribute('data-examsave') === '2' ? 'examdate2' : 'examdate');
            var val = inp ? inp.value : '';
            if (parseDayKey(val)) {
                state.examDate = val;
                state.examDateAt = Date.now();
                state.examAsked = true;
                save(); flushSave();
                toast('Exam date saved.');
            } else {
                toast('Pick a date first.');
            }
            render();
            return;
        }
        if (t.getAttribute('data-examskip') !== null) {
            state.examAsked = true;
            save(); flushSave();
            render();
            return;
        }
        if (t.getAttribute('data-examclear') !== null) {
            state.examDate = null;
            save(); flushSave();
            render();
            return;
        }
        var extExam = t.getAttribute('data-extexam');
        if (extExam) {
            state.extExam = extExam;
            save();
            render();
            return;
        }
        var pick = t.getAttribute('data-pick');
        if (pick !== null && mockRun && mockRun.phase === 'run') {
            var cq = mockRun.paper[mockRun.index];
            mockRun.answers[cq._id] = parseInt(pick, 10);
            persistMockRun();
            render();
            return;
        }
        var pickM = t.getAttribute('data-pickmulti');
        if (pickM !== null && mockRun && mockRun.phase === 'run') {
            var mq = mockRun.paper[mockRun.index];
            var at = parseInt(pickM, 10);
            var cur = (mockRun.answers[mq._id] || []).slice();
            var pos = cur.indexOf(at);
            if (pos === -1) { if (cur.length < (mq.pick || 2)) cur.push(at); } else { cur.splice(pos, 1); }
            mockRun.answers[mq._id] = cur;
            persistMockRun();
            render();
            return;
        }
        var move = t.getAttribute('data-move');
        if (move && mockRun && mockRun.phase === 'run') {
            var oq = mockRun.paper[mockRun.index];
            var ord = (mockRun.order[oq._id] || []).slice();
            var i2 = parseInt(t.getAttribute('data-i'), 10);
            var j2 = move === 'up' ? i2 - 1 : i2 + 1;
            if (j2 >= 0 && j2 < ord.length) {
                var tmp = ord[i2]; ord[i2] = ord[j2]; ord[j2] = tmp;
                mockRun.order[oq._id] = ord;
                mockRun.answers[oq._id] = ord.slice();
            }
            persistMockRun();
            render();
            return;
        }
        var gotoI = t.getAttribute('data-mock-goto');
        if (gotoI !== null && mockRun && mockRun.phase === 'run') {
            mockRun.index = Math.max(0, Math.min(mockRun.paper.length - 1, parseInt(gotoI, 10)));
            persistMockRun();
            render();
            return;
        }
        if (t.getAttribute('data-mock-mark') && mockRun && mockRun.phase === 'run') {
            var mkId = mockRun.paper[mockRun.index]._id;
            if (mockRun.marks[mkId]) delete mockRun.marks[mkId]; else mockRun.marks[mkId] = 1;
            persistMockRun();
            render();
            return;
        }
        var nav = t.getAttribute('data-mock-nav');
        if (nav && mockRun) {
            if (nav === 'prev') mockRun.index = Math.max(0, mockRun.index - 1);
            if (nav === 'next') mockRun.index = Math.min(mockRun.paper.length - 1, mockRun.index + 1);
            if (nav === 'submit') { mockRun.confirm = true; }
            if (nav === 'finish') { finishMock(); return; }
            if (nav === 'confirm') { finishMock(); return; }
            persistMockRun();
            render();
            return;
        }
    });

    function findQuestion(id) {
        var parts = id.split('-');
        var prefix = parts[0], index = parseInt(parts[1], 10);
        if (prefix.charAt(0) === 'd') {
            var lesson = LESSONS[parseInt(prefix.slice(1), 10)];
            return lesson && lesson.qa ? lesson.qa[index] : null;
        }
        if (prefix.charAt(0) === 't') {
            var td2 = techByN(parseInt(prefix.slice(1), 10));
            return td2 && td2.qa ? td2.qa[index] : null;
        }
        if (prefix.charAt(0) === 'm') {
            var md3 = mbByN(parseInt(prefix.slice(1), 10));
            return md3 && md3.qa ? md3.qa[index] : null;
        }
        return null;
    }
    function qNumber(id) {
        return parseInt(id.split('-')[1], 10) + 1;
    }

    document.addEventListener('input', function (ev) {
        var id = ev.target.getAttribute && ev.target.getAttribute('data-answer');
        if (id) { state.answers[id] = ev.target.value; save(); return; }
        var key = ev.target.getAttribute && ev.target.getAttribute('data-labkey');
        if (key) {
            var field = ev.target.getAttribute('data-labfield');
            if (!state.lab) state.lab = {};
            if (!state.lab[key]) state.lab[key] = { u: '', d: '' };
            state.lab[key][field] = ev.target.value;
            save();
        }
    });

    var timerHandle = null;
    function startTimer() {
        if (timerHandle) clearInterval(timerHandle);
        timerHandle = setInterval(function () {
            if (!mockRun || mockRun.phase !== 'run') { clearInterval(timerHandle); return; }
            var left = mockRun.deadline - Date.now();
            var t = el('mock-timer');
            if (left <= 0) { finishMock(); return; }
            if (t) {
                var m = Math.floor(left / 60000), s = Math.floor((left % 60000) / 1000);
                t.textContent = m + ':' + (s < 10 ? '0' : '') + s + ' left';
                if (m < 10) t.className = 'timer low';
            }
        }, 1000);
    }

    /* ---------- router ---------- */
    function currentPath() {
        var h = location.hash || '#/';
        return h.replace(/^#/, '');
    }

    var pendingScroll = null;
    /* Scroll memory, per page, for this tab. A route change still opens at the top,
       but going Back, or reloading, puts the reader back where they were. */
    var scrollMem = {};
    try { scrollMem = JSON.parse(sessionStorage.getItem('mb800.scroll') || '{}') || {}; } catch (e) { scrollMem = {}; }
    var scrollT = null;
    function rememberScroll() {
        clearTimeout(scrollT);
        scrollT = setTimeout(function () {
            try { scrollMem[currentPath()] = window.scrollY || 0; sessionStorage.setItem('mb800.scroll', JSON.stringify(scrollMem)); } catch (e) {}
        }, 120);
    }
    var backNav = false;
    window.addEventListener('popstate', function () { backNav = true; });
    /* the sticky header is as tall as its content: anchored jumps must clear it */
    function syncScrollPadding() {
        var h = document.querySelector('header.topbar');
        if (!h) return;
        var pad = Math.round(h.getBoundingClientRect().height) + 10;
        if (document.documentElement.style.scrollPaddingTop !== pad + 'px') document.documentElement.style.scrollPaddingTop = pad + 'px';
    }
    /* One jump to the top, once, when the route changes. Nothing scrolls after that. */
    function jumpToTop() {
        var de = document.documentElement;
        var prev = de.style.scrollBehavior;
        de.style.scrollBehavior = 'auto';
        window.scrollTo(0, 0);
        if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
        if (document.body) document.body.scrollTop = 0;
        de.style.scrollBehavior = prev;
    }
    /* A re-render on the same page (sync reply, board refresh, clock) must not move the reader. */
    function restoreScroll(y) {
        if (!y) { jumpToTop(); return; }
        var de = document.documentElement;
        var prev = de.style.scrollBehavior;
        de.style.scrollBehavior = 'auto';
        window.scrollTo(0, y);
        de.style.scrollBehavior = prev;
    }
    function recordPlace() {
        var path = currentPath();
        if (path.indexOf('/day/') !== 0 && path.indexOf('/technical/') !== 0 && path.indexOf('/mb820/') !== 0) return;
        var key = currentKey();
        var steps;
        if (typeof key === 'string') {
            steps = key.charAt(0) === 'm' ? mbSteps(mbByN(parseInt(key.slice(1), 10))) : techSteps(techByN(parseInt(key.slice(1), 10)));
        } else steps = daySteps(key);
        var nf = firstUnfinished(key, steps);
        var stepLabel = nf >= 0 ? steps[nf].label.split(' · ')[0] : 'all steps finished';
        state.last = { path: path, step: stepLabel, at: Date.now() };
        save();
    }
    var lastRenderedPath = null;

    /* ---------- exam date counter (all on this device, no account) ---------- */
    function dayKeyOf(d) {
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    function parseDayKey(k) {
        if (!k || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return null;
        var p = k.split('-');
        return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
    }
    function daysToExam() {
        var d = parseDayKey(state.examDate);
        if (!d) return null;
        var t = new Date(); t.setHours(0, 0, 0, 0);
        return Math.round((d.getTime() - t.getTime()) / 86400000);
    }
    function examPhrase() {
        var n = daysToExam();
        if (n === null) return '';
        if (n > 1) return n + ' days to your exam';
        if (n === 1) return 'Your exam is tomorrow';
        if (n === 0) return 'Your exam is today';
        if (n === -1) return 'Your exam was yesterday';
        return 'Your exam was ' + Math.abs(n) + ' days ago';
    }
    function updateExamChip() {
        var chip = el('examchip');
        if (!chip) return;
        var n = daysToExam();
        if (n === null) {
            chip.hidden = true;
            chip.innerHTML = '';
            return;
        }
        chip.hidden = false;
        chip.className = 'examchip' + (n <= 7 && n >= 0 ? ' soon' : '') + (n < 0 ? ' past' : '');
        chip.innerHTML = '<a href="#/report">' + esc(examPhrase()) + '</a>';
    }
    function examCardHtml() {
        return '<div class="examcard"><p class="kicker">One question, then never again</p>' +
            '<p><strong>When is your exam?</strong> The site counts the days down in the header and on your report. It stays on this device, no account and nothing sent anywhere.</p>' +
            '<div class="row"><input type="date" id="examdate" aria-label="Exam date">' +
            '<button type="button" data-examsave="1">Save the date</button>' +
            '<button type="button" class="ghostbtn" data-examskip="1">Not decided yet</button></div></div>';
    }
    /* The first thing a new reader is asked: a name, so the board row is theirs. One field, and a way past it. */
    function nameCardHtml() {
        var lb = window.LB && LB.name ? LB.name() : '';
        return '<div class="examcard namecard">' +
            '<p class="kicker">Make your progress yours</p>' +
            '<p><strong>What\'s your name?</strong> It goes on the leaderboard with the days you finish. Nothing else leaves this device.</p>' +
            '<div class="row"><input type="text" id="namefirst" maxlength="24" autocomplete="nickname" placeholder="First name or nickname" value="' + esc(lb) + '" aria-label="Your display name">' +
            '<button type="button" data-namesave="1">Join the board</button></div>' +
            '<p class="small"><button type="button" class="linkbtn" data-nameskip="1">Not now, just let me study</button></p></div>';
    }
    function renderNamePrompt(path) {
        var slot = el('namepromptinline');
        var home = (path === '/' || path === '' || path === undefined);
        var named = !!state.nameAt || (window.LB && LB.name && LB.name());
        var show = home && !named && !state.nameAsked;
        var old = el('namepromptunder');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        if (!slot) return;
        slot.innerHTML = '';
        slot.hidden = true;
        if (!show) return;
        var hero = document.querySelector('#app .hero');
        if (hero) {
            hero.insertAdjacentHTML('afterend', '<div id="namepromptunder" class="nameprompt">' + nameCardHtml() + '</div>');
            return;
        }
        slot.innerHTML = nameCardHtml();
        slot.hidden = false;
    }
    /* The one-time question sits under the home hero, never above a page's own title. */
    function renderExamPrompt(path) {
        var outside = el('examprompt');
        if (outside) { outside.hidden = true; outside.innerHTML = ''; }
        var slot = el('exampromptinline');
        if (!slot) return;
        var home = (path === '/' || path === '' || path === undefined);
        var named = !!state.nameAt || (window.LB && LB.name && LB.name());
        var show = home && !state.examDate && !state.examAsked && (named || state.nameAsked);
        slot.innerHTML = show ? examCardHtml() : '';
        slot.hidden = !show;
    }
    function examReportBlock() {
        var n = daysToExam();
        var first = state.firstSeen ? new Date(state.firstSeen) : null;
        var last = state.lastSeen ? new Date(state.lastSeen) : null;
        var fmt = function (d) { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
        var fmtT = function (d) {
            var o = { day: 'numeric', month: 'short' };
            if (d.getFullYear() !== new Date().getFullYear()) o.year = 'numeric';
            return d.toLocaleDateString('en-GB', o) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
        };
        var h = '<section class="block"><h2>The countdown</h2><p class="secnote">Days left until your exam date. The date stays on this device.</p>';
        if (n === null) {
            h += '<p class="note">No exam date set. Add it and this page counts the days for you.</p>';
        } else {
            h += '<div class="statgrid"><div class="stat' + (n >= 0 && n <= 7 ? ' warn' : '') + '"><b>' + (n >= 0 ? n : Math.abs(n)) + '</b><span>' + (n >= 0 ? (n === 1 ? 'day to the exam' : 'days to the exam') : (n === -1 ? 'day since the exam' : 'days since the exam')) + '</span></div>' +
                '<div class="stat"><b>' + esc(parseDayKey(state.examDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })) + '</b><span>your exam date</span></div></div>';
            h += '<p class="small">' + esc(examPhrase()) + (n > 0 && n <= 7 ? '. Short enough that the mock exams are worth more than new material now.' : '.') + '</p>';
        }
        h += '<p class="small"><strong>First time here:</strong> ' + (first ? esc(fmt(first) + ' at ' + first.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })) : 'today') +
            ' · <strong>Last time you were here:</strong> ' + (last ? esc(fmtT(last)) : 'now') + '</p>';
        h += '<div class="row"><label class="small" for="examdate2">Exam date</label><input type="date" id="examdate2" value="' + esc(state.examDate || '') + '">' +
            '<button type="button" data-examsave="2">Save</button>' +
            (state.examDate ? '<button type="button" class="ghostbtn" data-examclear="1">Clear it</button>' : '') + '</div>' +
            '</section>';
        return h;
    }

    /* Screen readers read Arabic with an English voice unless the block says so. */
    function markArabic() {
        var nodes = document.querySelectorAll('#app .ar, #app .car, #app .mar, #app .badge-ar, #app .watchar, #app .cool-ar');
        for (var i = 0; i < nodes.length; i++) {
            if (!nodes[i].getAttribute('lang')) nodes[i].setAttribute('lang', 'ar');
            if (!nodes[i].getAttribute('dir')) nodes[i].setAttribute('dir', 'rtl');
        }
    }

    /* ---------- light / dark: default light, the choice is remembered, the OS is ignored ---------- */
    function applyTheme(theme) {
        var root = document.documentElement;
        if (theme === 'dark') root.setAttribute('data-theme', 'dark');
        else root.removeAttribute('data-theme');
        var btn = el('themetoggle');
        if (btn) {
            btn.textContent = theme === 'dark' ? 'Light' : 'Dark';
            btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
            btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme');
        }
    }
    function currentTheme() {
        try { return localStorage.getItem('bc-theme') === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; }
    }
    function wireTheme() {
        applyTheme(currentTheme());
        var btn = el('themetoggle');
        if (btn && !btn.__wired) {
            btn.__wired = true;
            btn.addEventListener('click', function () {
                var next = currentTheme() === 'dark' ? 'light' : 'dark';
                try { localStorage.setItem('bc-theme', next); } catch (e) {}
                applyTheme(next);
            });
        }
    }

    /* the nav scrolls sideways on a phone; drop the fade once it is at the end */
    function navFade() {
        var n = el('nav');
        if (!n) return;
        var more = (n.scrollWidth - n.clientWidth - n.scrollLeft) > 6;
        if (more) n.classList.remove('nav-end'); else n.classList.add('nav-end');
    }
    document.addEventListener('scroll', function (e) {
        if (e.target && e.target.id === 'nav') navFade();
    }, true);
    window.addEventListener('resize', navFade);

    function render() {
        var path = currentPath();
        var routeChanged = (path !== lastRenderedPath);
        var keepY = routeChanged ? 0 : (window.scrollY || 0);
        lastRenderedPath = path;
        if (routeChanged) {
            if (document.activeElement && document.activeElement !== document.body && document.activeElement.blur) document.activeElement.blur();
            jumpToTop();
        }
        var old = document.querySelector('.celebrate');
        if (old && old.parentNode) old.parentNode.removeChild(old);
        recordPlace();
        renderNav(path);
        navFade();
        updateExamChip();
        updatePauseBtn();
        var app = el('app');
        if (path === '/' || path === '') app.innerHTML = viewStart();
        else if (path === '/plan') app.innerHTML = viewPlan();
        else if (path.indexOf('/day/') === 0) app.innerHTML = viewDay(parseInt(path.slice(5), 10));
        else if (path === '/technical') app.innerHTML = viewTechnical();
        else if (path.indexOf('/technical/') === 0) app.innerHTML = viewTechDay(parseInt(path.slice(11), 10));
        else if (path === '/craft') app.innerHTML = viewCraft();
        else if (path === '/coverage') app.innerHTML = viewCoverage();
        else if (path === '/mb820') app.innerHTML = viewMb820();
        else if (path.indexOf('/mb820/') === 0) app.innerHTML = viewMb820Day(parseInt(path.slice(7), 10));
        else if (path === '/mock') app.innerHTML = viewMock('mb800');
        else if (path === '/mock820') app.innerHTML = viewMock('mb820');
        else if (path === '/external') app.innerHTML = viewExternal();
        else if (path === '/leaderboard') app.innerHTML = viewLeaderboard();
        else if (path === '/report') app.innerHTML = viewReport();
        else if (path === '/map') app.innerHTML = viewMap();
        else if (window.STUDY && STUDY.has(path)) app.innerHTML = STUDY.view(path);
        else app.innerHTML = '<h1>Not found</h1><p><a href="#/">Start here</a></p>';
        markArabic();
        wireTheme();
        renderNamePrompt(path);
        renderExamPrompt(path);
        if (routeChanged && app) { app.className = 'wrap route-in'; setTimeout(function () { if (app) app.className = 'wrap'; }, 260); }
        if (el('scoreline') && typeof window.__score === 'number') { countUp(el('scoreline'), window.__score); window.__score = null; }
        if (pendingScroll) {
            var target = document.getElementById(pendingScroll);
            pendingScroll = null;
            if (target) { target.scrollIntoView({ block: 'start' }); return; }
        }
        syncScrollPadding();
        if (routeChanged) {
            if (backNav) {
                var back = scrollMem[path] || 0;
                if (back) restoreScroll(back);
            }
            backNav = false;
        } else if (window.scrollY !== keepY) restoreScroll(keepY);
        paintBanner();
        if (window.LB) {
            if (path === '/leaderboard') { if (LB.opened) LB.opened(); LB.refresh(); }
            LB.sync();
        }
        if (path === '/' || path === '') {
            var oldT = document.getElementById('todaywrap');
            if (oldT && oldT.parentNode) oldT.parentNode.removeChild(oldT);
            var heroEl = document.querySelector('#app .hero');
            if (heroEl && window.STUDY) heroEl.insertAdjacentHTML('afterend', '<div id="todaywrap">' + STUDY.todayCard() + '</div>');
        }
        if (window.STUDY && /^\/(day|technical|mb820)\//.test(path)) {
            app.insertAdjacentHTML('beforeend', notesBlock(path));
        }
        mountGoogle();
        if (window.SYNC && SYNC.pending && SYNC.pending() && app) {
            app.insertAdjacentHTML('afterbegin', syncPromptBlock());
        }
        if (window.SYNC) SYNC.auto();
    }

    window.addEventListener('hashchange', function () {
        var h = location.hash || '';
        if (h.length > 1 && h.charAt(1) !== '/') {
            var anchor = document.getElementById(h.slice(1));
            if (anchor) { anchor.scrollIntoView({ block: 'start' }); return; }
        }
        if (mockRun && mockRun.phase === 'run') mockRun = null;
        navOpen = null;
        render();
    });

    document.addEventListener('change', function (ev) {
        var sl = ev.target;
        if (sl && sl.id === 'lbtrack' && window.LB && LB.hasName()) { LB.setTrack(sl.value).then(lbRepaint); return; }
        if (!sl || !sl.getAttribute || !sl.getAttribute('data-qasel')) return;
        var qid = sl.getAttribute('data-q');
        var qitem = findQuestion(qid);
        if (!qitem) return;
        var qst = autoPick(qid);
        qst.match = qst.match || [];
        var vi = parseInt(sl.getAttribute('data-i'), 10);
        var vv = sl.value === '' ? null : parseInt(sl.value, 10);
        if (vv === null) qst.match[vi] = undefined; else qst.match[vi] = vv;
        save();
    });

    /* ---------- study tools: one listener for their buttons ---------- */
    document.addEventListener('click', function (ev) {
        var ct = ev.target;
        while (ct && ct !== document.body && !(ct.getAttribute && ct.getAttribute('data-cmore') !== null)) ct = ct.parentNode;
        if (!ct || ct === document.body) return;
        var box = ct.parentNode;
        if (!box || !box.classList) return;
        box.classList.toggle('open');
        ct.textContent = box.classList.contains('open') ? 'Show less' : 'Read more';
    });

    document.addEventListener('click', function (ev) {
        var t = ev.target;
        while (t && t !== document.body && !(t.getAttribute && (t.getAttribute('data-searchgo') !== null || t.getAttribute('data-rv') || t.getAttribute('data-pracstart') !== null || t.getAttribute('data-prac') !== null || t.getAttribute('data-pracwrong') !== null || t.getAttribute('data-bkexport') !== null))) t = t.parentNode;
        if (!t || t === document.body) return;
        if (t.getAttribute('data-searchgo') !== null) {
            var q = (el('sq') || {}).value || '';
            location.hash = '#/search?q=' + encodeURIComponent(q.trim());
            render();
            return;
        }
        if (t.getAttribute('data-rv')) {
            var qid = t.getAttribute('data-qid');
            var v = t.getAttribute('data-rv');
            state.marks[qid] = v; state.marksAt[qid] = Date.now();
            STUDY.schedule(qid, v);
            save(); render();
            return;
        }
        if (t.getAttribute('data-pracstart') !== null) {
            var exam = (el('pexam') || {}).value || '';
            var areaSel = (el('parea') || {}).value || '';
            var n = parseInt((el('pcount') || {}).value || '10', 10);
            state.practice = { items: STUDY.set(n, exam, areaSel, false), answers: {}, done: 0, right: 0 };
            save(); render(); return;
        }
        if (t.getAttribute('data-pracwrong') !== null) {
            state.practice = { items: STUDY.set(20, '', '', true), answers: {}, done: 0, right: 0 };
            save(); render(); return;
        }
        if (t.getAttribute('data-prac') !== null) {
            var pi = parseInt(t.getAttribute('data-prac'), 10), po = parseInt(t.getAttribute('data-opt'), 10);
            var st2 = state.practice; if (!st2 || !st2.items[pi]) return;
            var qq = st2.items[pi];
            if (st2.answers[qq.id] !== undefined) return;
            st2.answers[qq.id] = po; st2.done = (st2.done || 0) + 1;
            if (po === qq.answer) st2.right = (st2.right || 0) + 1;
            else { if (!state.practiceWrong) state.practiceWrong = {}; state.practiceWrong[qq.id] = 1; }
            state.lastStudyAt = Date.now();
            save(); render(); return;
        }
        if (t.getAttribute('data-bkexport') !== null) { STUDY.exportFile(); return; }
    }, true);
    document.addEventListener('input', function (ev) {
        var k = ev.target && ev.target.getAttribute && ev.target.getAttribute('data-notekey');
        if (!k) return;
        if (!state.notes) state.notes = {};
        state.notes[k] = ev.target.value;
        var st3 = el('notestate');
        if (st3) st3.textContent = 'Saving…';
        clearTimeout(window.__noteT);
        window.__noteT = setTimeout(function () { save(); flushSave(); var s4 = el('notestate'); if (s4) s4.textContent = 'Saved.'; }, 500);
    });
    document.addEventListener('change', function (ev) {
        if (ev.target && ev.target.id === 'bkfile' && ev.target.files && ev.target.files[0]) STUDY.importFile(ev.target.files[0]);
    });

    /* offline: the shell is cached, so the site opens without a connection */
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js').catch(function () {});
        });
    }
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.APPX = {
        state: state, save: save, render: render, esc: esc, toast: toast,
        DAYS: DAYS, TECHDAYS: TECHDAYS, M820: M820, LESSONS: LESSONS,
        techByN: techByN, mbByN: mbByN, dayByN: dayByN,
        MOCKQ: (D.mockExam || []), MOCK820Q: MOCK820Q,
        nextDay: nextDayNumber, streak: lbStreakDays, applyBackup: applyBackup,
        firstUnfinished: firstUnfinished
    };
    mergeQuiz();
    load();
    if (window.LB) LB.boot(lbStats, lbRepaint, paintBanner);
    if (window.SYNC) SYNC.boot(function () { return state; }, syncApply, function () { if (currentPath() === '/report') render(); });
    (function stampVisit() {
        var now = new Date().toISOString();
        if (!state.firstSeen) state.firstSeen = now;
        state.lastSeen = now;
        save(); flushSave();
    })();
    if (restoreMockRun()) startTimer();
    render();
    (function afterReload() {
        try {
            var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
            if (nav && nav.type === 'reload') {
                var y = scrollMem[currentPath()] || 0;
                if (y) setTimeout(function () { restoreScroll(y); }, 60);
            }
        } catch (e) {}
    })();
    window.addEventListener('scroll', rememberScroll, { passive: true });
    updateClock();
    updatePauseBtn();
    setInterval(tickTime, 15000);
    document.addEventListener('visibilitychange', function () { updateClock(); if (document.visibilityState === 'hidden') flushSave(); });
    window.addEventListener('pagehide', flushSave);
    window.addEventListener('beforeunload', flushSave);
})();
