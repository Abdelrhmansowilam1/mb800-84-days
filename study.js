/* Study tools: search, review queue, practice, notes, mastery, backup, today's queue.
   It reads the site's own data through window.APPX, and adds routes app.js hands to it. */
(function () {
    'use strict';
    function A() { return window.APPX || null; }
    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function state() { var a = A(); return a ? a.state : null; }
    function now() { return Date.now(); }
    var DAY = 86400000;

    /* ---------- the material, in one shape ---------- */
    function tracks() {
        var a = A(); if (!a) return [];
        var out = [], i, d;
        for (i = 0; i < a.DAYS.length; i++) {
            d = a.DAYS[i];
            out.push({ kind: 'd', n: d.n, area: d.area || '', topic: d.topic || '', nw: d.nw || '', href: '#/day/' + d.n, label: 'Day ' + d.n });
        }
        for (i = 0; i < a.TECHDAYS.length; i++) {
            d = a.TECHDAYS[i];
            out.push({ kind: 't', n: d.n, area: d.area || 'AL', topic: d.topic || '', nw: d.nw || '', href: '#/technical/' + d.n, label: 'AL day ' + d.n });
        }
        for (i = 0; i < a.M820.length; i++) {
            d = a.M820[i];
            out.push({ kind: 'm', n: d.n, area: d.area || 'MB-820', topic: d.topic || '', nw: d.nw || '', href: '#/mb820/' + d.n, label: 'MB-820 day ' + d.n });
        }
        return out;
    }
    function lessonOf(kind, n) {
        var a = A();
        if (kind === 'd') return a.LESSONS[n] || null;
        if (kind === 't') return a.techByN(n) || null;
        return a.mbByN(n) || null;
    }
    /* every self-marked question on the site: id, where it lives, what it asks */
    function questions() {
        var out = [], list = tracks(), i, j, L, qa, k;
        for (i = 0; i < list.length; i++) {
            L = lessonOf(list[i].kind, list[i].n);
            if (!L || !L.qa) continue;
            for (j = 0; j < L.qa.length; j++) {
                qa = L.qa[j];
                if (!qa || !qa.q) continue;
                k = list[i].kind + list[i].n + '-' + j;
                out.push({ id: k, q: qa.q, a: qa.a || '', area: list[i].area, topic: list[i].topic, href: list[i].href, label: list[i].label, n: list[i].n, kind: list[i].kind });
            }
        }
        return out;
    }
    var QCACHE = null;
    function qs() { if (!QCACHE) QCACHE = questions(); return QCACHE; }

    /* ---------- spaced repetition ---------- */
    var LADDER = [1, 3, 7, 14, 30, 60];
    function reviewMap() { var s = state(); if (!s.review) s.review = {}; return s.review; }
    function schedule(id, mark) {
        var m = reviewMap(), e = m[id] || { n: 0, due: 0 };
        if (mark === 'got') { e.n = Math.min(e.n + 1, LADDER.length - 1); }
        else if (mark === 'partly') { e.n = Math.max(0, e.n - 1); }
        else { e.n = 0; }
        var days = LADDER[e.n] * (mark === 'partly' ? 0.5 : 1);
        e.due = now() + Math.max(0.25, days) * DAY;
        e.at = now();
        m[id] = e;
        var a = A(); if (a && a.save) a.save();
    }
    function due() {
        var m = reviewMap(), out = [], list = qs(), i, e;
        for (i = 0; i < list.length; i++) {
            e = m[list[i].id];
            if (e && e.due && e.due <= now()) out.push(list[i]);
        }
        out.sort(function (x, y) { return (m[x.id].due || 0) - (m[y.id].due || 0); });
        return out;
    }
    function seenCount() { return Object.keys(reviewMap()).length; }

    /* ---------- routes ---------- */
    var ROUTES = ['/search', '/review', '/practice', '/notes', '/backup', '/mastery'];
    function base(path) { var i = String(path || '').indexOf('?'); return i < 0 ? String(path || '') : String(path).slice(0, i); }
    function has(path) {
        var p = base(path);
        for (var i = 0; i < ROUTES.length; i++) if (p === ROUTES[i] || p.indexOf(ROUTES[i] + '/') === 0) return true;
        return false;
    }
    function view(path) {
        path = base(path);
        if (path === '/search') return viewSearch();
        if (path === '/review') return viewReview();
        if (path === '/practice') return viewPractice();
        if (path === '/notes') return viewNotes();
        if (path === '/backup') return viewBackup();
        if (path === '/mastery') return viewMastery();
        return '<h1>Not found</h1>';
    }

    /* search */
    function viewSearch() {
        var q = '';
        try {
            var hh = location.hash || '', ii = hh.indexOf('?');
            if (ii >= 0) { var mm = /(?:^|&)q=([^&]*)/.exec(hh.slice(ii + 1)); if (mm) q = decodeURIComponent(mm[1].replace(/\+/g, ' ')); }
        } catch (e) {}
        var h = '<h1>Search</h1><p class="secnote">Every lesson, every question and every area on the site, in one box.</p>' +
            '<div class="sbox"><input id="sq" type="search" placeholder="allocation, number series, event subscriber, deferral..." value="' + esc(q) + '" aria-label="Search the site"><button type="button" data-searchgo="1">Search</button></div>';
        if (q) h += results(q);
        else h += '<p class="small">Try an area (<em>inventory</em>), a feature (<em>dimensions</em>) or a phrase from a question.</p>';
        return h;
    }
    function score(text, terms) {
        var t = String(text || '').toLowerCase(), n = 0, i;
        for (i = 0; i < terms.length; i++) if (t.indexOf(terms[i]) >= 0) n++;
        return n;
    }
    function results(q) {
        var terms = String(q).toLowerCase().split(/\s+/).filter(function (x) { return x.length > 1; });
        if (!terms.length) return '<p class="small">Type at least two characters.</p>';
        var list = tracks(), out = [], i, L, j, s, hit;
        for (i = 0; i < list.length; i++) {
            L = lessonOf(list[i].kind, list[i].n) || {};
            s = score(list[i].topic, terms) * 6 + score(list[i].area, terms) * 3 + score(list[i].nw, terms) * 2 +
                score(L.why, terms) * 2 + score(L.do, terms) + score(L.check, terms) * 2;
            if (s > 0) out.push({ s: s, href: list[i].href, label: list[i].label, topic: list[i].topic, area: list[i].area, snip: String(L.check || L.nw || '').slice(0, 160) });
            if (L.qa) for (j = 0; j < L.qa.length; j++) {
                hit = score(L.qa[j].q, terms) * 4 + score(L.qa[j].a, terms);
                if (hit > 0) out.push({ s: hit, href: list[i].href, label: list[i].label + ' · question ' + (j + 1), topic: L.qa[j].q, area: list[i].area, snip: String(L.qa[j].a || '').slice(0, 160) });
            }
        }
        out.sort(function (x, y) { return y.s - x.s; });
        if (!out.length) return '<p class="note">Nothing matches “' + esc(q) + '”. Try one word from the feature name.</p>';
        var h = '<p class="small">' + out.length + ' result' + (out.length === 1 ? '' : 's') + '. Top ' + Math.min(out.length, 30) + ':</p><div class="sres">';
        for (i = 0; i < Math.min(out.length, 30); i++) {
            h += '<a class="srow" href="' + out[i].href + '"><b>' + esc(out[i].label) + ' · ' + esc(out[i].topic) + '</b>' +
                '<span>' + esc(out[i].area) + '</span>' + (out[i].snip ? '<em>' + esc(out[i].snip) + '</em>' : '') + '</a>';
        }
        return h + '</div>';
    }

    /* review queue */
    function viewReview() {
        var d = due(), m = reviewMap(), h;
        h = '<h1>Review</h1><p class="secnote">Questions you marked come back here on a schedule: a day, three, a week, two weeks, a month. Answering them again moves the date.</p>';
        h += '<div class="statgrid"><div class="stat"><b>' + d.length + '</b><span>due now</span></div>' +
            '<div class="stat"><b>' + seenCount() + '</b><span>questions in the queue</span></div>' +
            '<div class="stat"><b>' + qs().length + '</b><span>questions on the site</span></div></div>';
        if (!seenCount()) return h + '<p class="note">Nothing in the queue yet. Mark a few questions on a day page (Got it / Partly / Missed it) and they start coming back here.</p>';
        if (!d.length) return h + '<p class="note">Nothing due right now. The next question comes back ' + nextDueText() + '.</p>';
        h += '<div class="revlist">';
        for (var i = 0; i < Math.min(d.length, 20); i++) {
            h += '<div class="revcard"><p class="kicker">' + esc(d[i].label) + ' · ' + esc(d[i].area) + '</p>' +
                '<p class="revq">' + esc(d[i].q) + '</p>' +
                '<details><summary>Show the answer</summary><p>' + esc(d[i].a) + '</p></details>' +
                '<div class="row"><button type="button" data-rv="got" data-qid="' + d[i].id + '">Got it</button>' +
                '<button type="button" class="ghostbtn" data-rv="partly" data-qid="' + d[i].id + '">Partly</button>' +
                '<button type="button" class="ghostbtn" data-rv="missed" data-qid="' + d[i].id + '">Missed it</button>' +
                '<a class="small" href="' + d[i].href + '">open the day</a></div></div>';
        }
        return h + '</div>';
    }
    function nextDueText() {
        var m = reviewMap(), k, best = null;
        for (k in m) if (m[k] && m[k].due && (!best || m[k].due < best)) best = m[k].due;
        if (!best) return 'soon';
        var days = Math.max(1, Math.round((best - now()) / DAY));
        return 'in ' + days + ' day' + (days === 1 ? '' : 's');
    }

    /* practice: multiple choice from the mock papers, filtered */
    function bank() {
        var a = A(), out = [], i, j, src;
        var papers = [{ list: a.MOCKQ || [], exam: 'MB-800' }, { list: a.MOCK820Q || [], exam: 'MB-820' }];
        for (i = 0; i < papers.length; i++) {
            src = papers[i].list;
            for (j = 0; j < src.length; j++) {
                if (!src[j] || !src[j].q) continue;
                out.push({ id: 'p-' + papers[i].exam + '-' + (src[j].id || j), exam: papers[i].exam, area: src[j].area || '', q: src[j].q, options: src[j].options || [], answer: src[j].answer });
            }
        }
        return out;
    }
    function practiceSet(n, exam, area, onlyWrong) {
        var all = bank(), out = [], i;
        for (i = 0; i < all.length; i++) {
            if (exam && all[i].exam !== exam) continue;
            if (area && all[i].area !== area) continue;
            if (onlyWrong && !(state().practiceWrong || {})[all[i].id]) continue;
            out.push(all[i]);
        }
        for (i = out.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
        return out.slice(0, n || 10);
    }
    function viewPractice() {
        var s = state(), set = s.practice || null;
        var h = '<h1>Practice</h1><p class="secnote">Questions pulled out of the mock papers, by area, without sitting a whole paper. Every answer tells you why.</p>';
        var areas = {}, i2, allq = bank();
        for (i2 = 0; i2 < allq.length; i2++) if (allq[i2].area) areas[allq[i2].area] = 1;
        var areaOpts = '<option value="">Every area</option>';
        Object.keys(areas).sort().forEach(function (a) { areaOpts += '<option value="' + esc(a) + '">' + esc(a) + '</option>'; });
        h += '<div class="pracbar"><select id="pexam" aria-label="Exam"><option value="">Both exams</option><option value="MB-800">MB-800</option><option value="MB-820">MB-820</option></select>' +
            '<select id="parea" aria-label="Area">' + areaOpts + '</select>' +
            '<select id="pcount" aria-label="How many"><option>10</option><option>20</option><option>30</option></select>' +
            '<button type="button" data-pracstart="1">Start a set</button></div>';
        if (!set || !set.items || !set.items.length) return h + '<p class="note">Pick a count and press start. ' + bank().length + ' questions are in the bank.</p>';
        h += '<p class="small">' + set.items.length + ' questions · ' + (set.done || 0) + ' answered · ' + (set.right || 0) + ' right</p>';
        for (var i = 0; i < set.items.length; i++) {
            var q = set.items[i], given = (set.answers || {})[q.id];
            h += '<div class="pracq" id="pq-' + i + '"><p class="kicker">' + esc(q.exam) + (q.area ? ' · ' + esc(q.area) : '') + '</p><p class="pq">' + esc(q.q) + '</p>';
            for (var j = 0; j < q.options.length; j++) {
                var cls = 'popt';
                if (given !== undefined) {
                    if (j === q.answer) cls += ' right';
                    else if (j === given) cls += ' wrong';
                }
                h += '<button type="button" class="' + cls + '" data-prac="' + i + '" data-opt="' + j + '"' + (given !== undefined ? ' disabled' : '') + '>' + esc(q.options[j]) + '</button>';
            }
            if (given !== undefined) h += '<p class="small">' + (given === q.answer ? 'Right.' : 'The answer is: ' + esc(q.options[q.answer] || '')) + '</p>';
            h += '</div>';
        }
        return h + '<div class="row"><button type="button" data-pracstart="1">Another set</button><button type="button" class="ghostbtn" data-pracwrong="1">Only the ones I got wrong</button></div>';
    }

    /* notes and bookmarks */
    function viewNotes() {
        var s = state(), k, out = [], list = tracks(), i;
        for (i = 0; i < list.length; i++) {
            k = list[i].kind + list[i].n;
            if (s.notes && s.notes[k] && String(s.notes[k]).trim()) out.push({ k: k, label: list[i].label, topic: list[i].topic, href: list[i].href, text: s.notes[k] });
        }
        var h = '<h1>Notes</h1><p class="secnote">Your own words, next to the day they belong to. They stay on this device and travel with your progress when you sign in.</p>';
        if (!out.length) return h + '<p class="note">No notes yet. Every day page has a notes box at the bottom.</p>';
        h += '<div class="notelist">';
        for (i = 0; i < out.length; i++) {
            h += '<div class="notecard"><p class="kicker">' + esc(out[i].label) + ' · ' + esc(out[i].topic) + '</p><p>' + esc(out[i].text).replace(/\n/g, '<br>') + '</p>' +
                '<p class="small"><a href="' + out[i].href + '">open the day</a></p></div>';
        }
        return h + '</div>';
    }

    /* mastery: taught, practised, assessed, retained, per area */
    function masteryRows() {
        var s = state(), list = tracks(), rows = {}, i, r, L, j, qid, m, e, id;
        for (i = 0; i < list.length; i++) {
            r = rows[list[i].area] = rows[list[i].area] || { area: list[i].area, days: 0, done: 0, q: 0, marked: 0, right: 0, due: 0 };
            r.days++;
            var arr = list[i].kind === 'd' ? s.done : (list[i].kind === 't' ? s.tdone : s.mdone);
            if (arr && arr.indexOf(list[i].n) >= 0) r.done++;
            L = lessonOf(list[i].kind, list[i].n) || {};
            for (j = 0; j < (L.qa || []).length; j++) {
                r.q++;
                qid = list[i].kind + list[i].n + '-' + j;
                m = s.marks[qid];
                if (m) r.marked++;
                if (m === 'got') r.right++;
                e = s.review && s.review[qid];
                if (e && e.due && e.due <= now()) r.due++;
            }
        }
        var out = [], k;
        for (k in rows) out.push(rows[k]);
        out.sort(function (x, y) { return y.days - x.days; });
        return out;
    }
    function viewMastery() {
        var rows = masteryRows(), i, h = '<h1>Mastery</h1><p class="secnote">Four different things per area: what you finished, what you answered, what you got right, and what is still due for review.</p><div class="ctablewrap"><table class="ctable mtable"><thead><tr><th>Area</th><th class="n">Days done</th><th class="n">Answered</th><th class="n">Right</th><th class="n">Right %</th><th class="n">Due now</th></tr></thead><tbody>';
        for (i = 0; i < rows.length; i++) {
            var r = rows[i], pct = r.marked ? Math.round(r.right / r.marked * 100) : 0;
            h += '<tr><td>' + esc(r.area) + '</td>' +
                '<td class="n" data-label="Days done">' + r.done + ' / ' + r.days + '</td>' +
                '<td class="n" data-label="Questions">' + r.marked + ' / ' + r.q + '</td>' +
                '<td class="n" data-label="Right">' + r.right + '</td>' +
                '<td class="n" data-label="Right %">' + (r.marked ? pct + '%' : '—') + '</td>' +
                '<td class="n" data-label="Due now">' + (r.due || '—') + '</td></tr>';
        }
        h += '</tbody></table></div>';
        var log = (state().mockLog || []).slice().sort(function (a, b) { return b.at - a.at; });
        h += '<h2>Mock attempts</h2>';
        if (!log.length) h += '<p class="note">No full paper sat yet. The two papers are on the Mocks tab; every attempt is kept here with its score and date.</p>';
        else {
            h += '<div class="ctablewrap"><table class="ctable mtable"><thead><tr><th>Date</th><th>Paper</th><th class="n">Score</th><th class="n">Out of 1000</th></tr></thead><tbody>';
            for (i = 0; i < log.length; i++) {
                var L2 = log[i];
                h += '<tr><td>' + new Date(L2.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + '</td>' +
                    '<td data-label="Paper">' + esc(String(L2.key || '').toUpperCase()) + '</td>' +
                    '<td class="n" data-label="Score">' + L2.score + ' / ' + L2.total + '</td>' +
                    '<td class="n" data-label="Out of 1000">' + (L2.scaled || 0) + '</td></tr>';
            }
            h += '</tbody></table></div>';
        }
        return h;
    }

    /* backup */
    function viewBackup() {
        var s = state(), size = 0;
        try { size = JSON.stringify(s).length; } catch (e) {}
        return '<h1>Backup</h1><p class="secnote">Everything you have done lives in this browser. Take a copy, keep it somewhere, and put it back on any device.</p>' +
            '<div class="statgrid"><div class="stat"><b>' + (s.done || []).length + '</b><span>days done</span></div><div class="stat"><b>' + Object.keys(s.marks || {}).length + '</b><span>questions marked</span></div><div class="stat"><b>' + Math.round(size / 1024) + ' KB</b><span>size of the file</span></div></div>' +
            '<div class="row"><button type="button" class="primary" data-bkexport="1">Download my progress</button>' +
            '<label class="btn ghostbtn" for="bkfile">Restore from a file</label><input id="bkfile" type="file" accept="application/json,.json" hidden></div>' +
            '<p class="small">The file is plain JSON and holds your progress, marks, notes and review dates. Nothing leaves this device until you press download.</p>';
    }
    function exportFile() {
        var s = state(), blob, a;
        try {
            blob = new Blob([JSON.stringify({ app: 'mb800-84-days', at: new Date().toISOString(), state: s }, null, 2)], { type: 'application/json' });
            a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'mb800-progress-' + new Date().toISOString().slice(0, 10) + '.json';
            document.body.appendChild(a); a.click();
            setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1000);
            if (window.toast) toast('Saved. Keep the file somewhere safe.');
        } catch (e) { if (window.toast) toast('Could not build the file in this browser.'); }
    }
    function importFile(file) {
        if (!file) return;
        var fr = new FileReader();
        fr.onload = function () {
            try {
                var j = JSON.parse(String(fr.result || '{}'));
                var s2 = j.state || j;
                if (!s2 || typeof s2 !== 'object' || (!s2.done && !s2.marks)) throw new Error('not this site');
                var a = A();
                a.applyBackup(s2);
                if (window.toast) toast('Restored. Your progress is back.');
                a.render();
            } catch (e) { if (window.toast) toast('That file is not a backup from this site.'); }
        };
        fr.readAsText(file);
    }

    /* today's queue, on the home page */
    function todayCard() {
        var s = state(), a = A(), d = due().length, next = a.nextDay ? a.nextDay() : null, streak = a.streak ? a.streak() : 0;
        var h = '<div class="todaycard"><p class="kicker">Today</p><div class="todaygrid">';
        h += '<a class="todayitem" href="' + (next ? '#/day/' + next : '#/plan') + '"><b>' + (next ? 'Day ' + next : 'All done') + '</b><span>' + (next ? 'the next lesson' : 'the plan') + '</span></a>';
        h += '<a class="todayitem' + (d ? ' hot' : '') + '" href="#/review"><b>' + d + '</b><span>due for review</span></a>';
        h += '<a class="todayitem" href="#/practice"><b>' + bank().length + '</b><span>practice questions</span></a>';
        h += '<a class="todayitem" href="#/report"><b>' + streak + '</b><span>day streak</span></a>';
        h += '</div>';
        /* one quiet line, only while something has been waiting longer than a week */
        var late = 0, m = reviewMap(), cut = now() - 7 * DAY;
        var dl = due();
        for (var i = 0; i < dl.length; i++) if ((m[dl[i].id].due || 0) < cut) late++;
        if (late) h += '<a class="latebar" href="#/review">' + late + (late === 1 ? ' question has' : ' questions have') + ' been waiting more than a week. Clear ' + (late === 1 ? 'it' : 'them') + ' first.</a>';
        return h + '</div>';
    }

    window.STUDY = {
        has: has, view: view, schedule: schedule, dueCount: function () { return due().length; },
        set: practiceSet,
        todayCard: todayCard, exportFile: exportFile, importFile: importFile,
        masteryRows: masteryRows, bankSize: function () { return bank().length; }
    };
})();
