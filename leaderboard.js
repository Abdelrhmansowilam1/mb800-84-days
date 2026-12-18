/* Leaderboard client. Talks to /api/leaderboard. If the server is missing or
   down, the rest of the site keeps working and this section says so. */
(function () {
    'use strict';
    var KEY = 'mb800.lb.v1';
    var state = { id: null, name: '', track: 'mb800', last: '', lastSync: 0, rows: null, error: null, loading: false, asked: false, watch: null };
    var bannerRef = null;

    function load() {
        try {
            var raw = localStorage.getItem(KEY);
            if (raw) {
                var p = JSON.parse(raw);
                state.id = p.id || null;
                state.name = p.name || '';
                state.track = p.track || 'mb800';
                state.asked = !!p.asked;
                state.watch = p.watch || null;
                state.left = !!p.left;
                state.last = p.last || '';
            }
        } catch (e) {}
        if (!state.id) {
            var rnd = '';
            var chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
            for (var i = 0; i < 20; i++) rnd += chars.charAt(Math.floor(Math.random() * chars.length));
            state.id = 'u' + rnd;
        }
        save();
    }
    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify({ id: state.id, name: state.name, track: state.track, asked: state.asked, watch: state.watch, left: !!state.left, last: state.last || '' }));
        } catch (e) {}
    }
    function todayKey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function streak(doneLog) {
        if (!doneLog || !doneLog.length) return 0;
        var days = {}, i;
        for (i = 0; i < doneLog.length; i++) { if (doneLog[i] && doneLog[i].at) days[todayKey(new Date(doneLog[i].at))] = 1; }
        var n = 0, d = new Date();
        if (!days[todayKey(d)]) d.setDate(d.getDate() - 1);
        while (days[todayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
        return n;
    }
    function payload(getStats) {
        var st = getStats() || {};
        return {
            id: state.id, name: state.name, track: state.track,
            days: st.days || 0, labs: st.labs || 0, streak: st.streak || 0, points: st.points || 0
        };
    }
    var getStateRef = null, renderRef = null;
    function attach(getState, rerender) { getStateRef = getState; renderRef = rerender; }

    function fetchRows() {
        state.loading = true; state.error = null;
        if (renderRef) renderRef();
        return fetch('/api/leaderboard', { headers: { accept: 'application/json' } })
            .then(function (r) {
                if (!r.ok) throw new Error('http ' + r.status);
                return r.json();
            })
            .then(function (j) { state.rows = j.rows || []; state.error = null; checkRows(state.rows); })
            .catch(function (e) { state.error = String(e.message || e).slice(0, 80); state.rows = null; })
            .then(function () { state.loading = false; if (renderRef) renderRef(); });
    }
    function push() {
        if (!getStateRef || !state.name) return Promise.resolve();
        var body = payload(getStateRef);
        var sig = JSON.stringify(body);
        if (sig === state.last) return Promise.resolve();
        return fetch('/api/leaderboard', {
            method: 'POST', headers: { 'content-type': 'application/json' }, body: sig
        }).then(function (r) {
            if (!r.ok) throw new Error('http ' + r.status);
            return r.json();
        }).then(function (j) {
            state.last = sig; save(); state.rows = j.rows || state.rows; state.error = null; state.lastSync = Date.now();
            checkRows(state.rows);
            if (renderRef) renderRef();
        }).catch(function (e) { state.error = String(e.message || e).slice(0, 80); if (renderRef) renderRef(); });
    }
    var t = null;
    function syncSoon() {
        if (!state.name) return;
        clearTimeout(t);
        t = setTimeout(function () { push(); }, 1200);
    }

    /* ---------- "someone passed you" watch ----------
       The baseline travels inside the synced record: my points and rank, who was
       above me, and who I have already been told about. That makes it the same on
       every device. The pending alert itself stays on the device that saw the
       change, so the banner shows where the person is looking. */
    function watchNow() {
        var w = state.watch || {};
        return {
            me: w.me || null,
            above: Array.isArray(w.above) ? w.above : [],
            seen: (w.seen && typeof w.seen === 'object') ? w.seen : {}
        };
    }
    function pendingList() {
        var p = (state.watch || {}).pending;
        return Array.isArray(p) ? p : [];
    }
    /* Called on every board read. One pass: who is above me now, and did any of
       them get there since the last time I looked. */
    function checkRows(rows) {
        if (!rows || !rows.length) return;
        var i, me = null, myIdx = -1;
        for (i = 0; i < rows.length; i++) { if (rows[i].id === state.id) { me = rows[i]; myIdx = i; break; } }
        if (!me) return;                                    /* no row of mine on the board yet */
        var myPoints = Number(me.points) || 0;
        var above = [];
        for (i = 0; i < myIdx; i++) {
            above.push({ id: rows[i].id, name: rows[i].name, points: Number(rows[i].points) || 0, rank: i + 1 });
        }
        var w = watchNow();
        var seen = w.seen;
        var pending = pendingList().slice();
        if (w.me) {                                          /* first look stores a baseline, no banner */
            var before = {};
            for (i = 0; i < w.above.length; i++) before[w.above[i].id] = 1;
            var was = Number(w.me.points) || 0;
            for (i = 0; i < above.length; i++) {
                var a = above[i];
                if (a.id === state.id) continue;             /* my own row */
                if (before[a.id]) continue;                  /* already above me: not a new pass */
                if (!(a.points > myPoints)) continue;        /* equal points or a tiebreak flip is not a pass */
                if (!(a.points > was)) continue;             /* they did not gain on what I had */
                if (seen[a.id] != null && Number(seen[a.id]) >= a.points) continue;  /* already told */
                pending.push({ id: a.id, name: a.name, points: a.points, rank: a.rank, myPoints: myPoints, myRank: myIdx + 1, at: Date.now() });
            }
        }
        pending = pending.slice(-6);
        state.watch = { me: { points: myPoints, rank: myIdx + 1, at: Date.now() }, above: above, seen: seen, pending: pending };
        save();
        if (bannerRef) bannerRef();
    }
    /* Dismissing the banner, or opening the board, records what was seen so the
       same person at the same points never raises a second banner. */
    function markSeen() {
        var w = watchNow();
        var pending = pendingList();
        if (!pending.length && state.watch) return;
        var seen = {}, k;
        for (k in w.seen) if (Object.prototype.hasOwnProperty.call(w.seen, k)) seen[k] = Number(w.seen[k]) || 0;
        for (var i = 0; i < pending.length; i++) {
            seen[pending[i].id] = Math.max(Number(seen[pending[i].id]) || 0, Number(pending[i].points) || 0);
        }
        state.watch = { me: w.me, above: w.above, seen: seen, pending: [] };
        save();
        if (bannerRef) bannerRef();
    }
    window.LB = {
        boot: function (getState, rerender, repaint) {
            load(); attach(getState, rerender); bannerRef = repaint || null;
            /* look at the board on every open, not only when the board page is visited */
            if (state.name) fetchRows();
        },
        bannerHtml: function () {
            var p = pendingList();
            if (!p.length) return '';
            p = p.slice().sort(function (a, b) { return (b.points - a.points) || (b.at - a.at); });
            var x = p[0], d = Math.max(0, (Number(x.points) || 0) - (Number(x.myPoints) || 0));
            var more = p.length > 1 ? ' And ' + (p.length - 1) + ' more ' + (p.length === 2 ? 'is' : 'are') + ' above you too.' : '';
            return '<div class="lbbanner" role="status">' +
                '<div class="wrap">' +
                '<p class="kicker">Someone passed you on the board</p>' +
                '<p class="lbmsg"><strong>' + escapeHtml(x.name) + '</strong> is now #' + x.rank + ' with ' + (Number(x.points) || 0) + ' points. ' +
                'You are #' + x.myRank + ' with ' + (Number(x.myPoints) || 0) + ', so ' + d + ' point' + (d === 1 ? '' : 's') + ' behind.' + more + '</p>' +
                '<p class="lbar" dir="rtl">حد عدّاك على البورد: ' + escapeHtml(x.name) + ' بقى رقم ' + x.rank + ' بـ' + (Number(x.points) || 0) +
                ' نقطة، وإنت رقم ' + x.myRank + ' بـ' + (Number(x.myPoints) || 0) + '، فارق ' + d + ' نقطة.</p>' +
                '<div class="row"><button type="button" class="primary" data-lbdismiss="1">Got it</button>' +
                '<a class="btnlink" href="#/leaderboard">See the board</a></div>' +
                '</div></div>';
        },
        dismiss: markSeen,
        opened: markSeen,
        pending: pendingList,
        watchSnapshot: function () { var w = watchNow(); return w.me ? w : null; },
        applyWatch: function (remote) {
            if (!remote || !remote.me) return;
            var w = watchNow(), seen = {}, k;
            for (k in (remote.seen || {})) if (Object.prototype.hasOwnProperty.call(remote.seen, k)) seen[k] = Number(remote.seen[k]) || 0;
            for (k in w.seen) if (Object.prototype.hasOwnProperty.call(w.seen, k)) seen[k] = Math.max(Number(seen[k]) || 0, Number(w.seen[k]) || 0);
            var newer = !w.me || (Number(remote.me.at) || 0) > (Number(w.me.at) || 0);
            state.watch = {
                me: newer ? remote.me : w.me,
                above: newer ? (Array.isArray(remote.above) ? remote.above : []) : w.above,
                seen: seen,
                pending: pendingList()
            };
            save();
            if (bannerRef) bannerRef();
        },
        name: function () { return state.name; },
        left: function () { return !!state.left; },
        id: function () { return state.id; },
        track: function () { return state.track; },
        applyRemote: function (name, track, id) {
            if (state.left) name = '';
            var oldId = state.id;
            var changed = false;
            if (id && id !== state.id) { state.id = id; changed = true; }
            if (name && name !== state.name) { state.name = name; changed = true; }
            if (track && track !== state.track) { state.track = track; changed = true; }
            if (!changed) return Promise.resolve();
            state.asked = !!state.name;
            save(); state.last = '';
            var p = push().then(fetchRows);
            /* The row from the other device wins. The row this browser published under
               its own id is now a duplicate, so it goes: one name, one row, every device. */
            if (oldId && oldId !== state.id && state.name) {
                fetch('/api/leaderboard', {
                    method: 'DELETE', headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({ id: oldId })
                }).catch(function () {});
            }
            return p;
        },
        hasName: function () { return !!state.name; },
        asked: function () { return state.asked; },
        set: function (name, track) { state.name = name; state.track = track; state.asked = true; state.left = false; save(); state.last = ''; return push().then(fetchRows); },
        /* take your own row off the board: delete it on the server and forget the name here,
           so the next visit does not put it back */
        leave: function () {
            var id = state.id;
            state.name = ''; state.asked = false; state.left = true; state.last = '';
            state.watch = { me: null, above: [], seen: {}, pending: [] };
            save();
            return fetch('/api/leaderboard', {
                method: 'DELETE', headers: { 'content-type': 'application/json' },
                body: JSON.stringify({ id: id })
            }).then(function (r) {
                if (!r.ok) throw new Error('http ' + r.status);
                return r.json();
            }).then(function (j) {
                state.rows = j.rows || [];
                if (renderRef) renderRef();
                return true;
            }).catch(function () { if (renderRef) renderRef(); return false; });
        },
        setTrack: function (track) { state.track = track; save(); state.last = ''; return push().then(fetchRows); },
        sync: syncSoon,
        refresh: fetchRows,
        view: function () {
            if (state.loading && !state.rows) return '<p class="small">Loading the board\u2026</p>';
            if (state.error || !state.rows) {
                return '<div class="note"><strong>The leaderboard is not available right now.</strong> ' +
                    'Everything else on the site works and your progress is still saved on this device. ' +
                    'It will come back when the connection does.</div>';
            }
            var rows = state.rows;
            if (!rows.length) return '<p class="small">Nobody on the board yet. Yours is the first row as soon as you save a name.</p>';
            var h = '<div class="lbscroll"><table class="lbtable"><thead><tr><th>#</th><th>Name</th><th>Track</th><th class="n">Points</th><th class="n">Days</th><th class="n">Labs</th><th class="n">Streak</th></tr></thead><tbody>';
            for (var i = 0; i < rows.length; i++) {
                var r = rows[i], mine = r.id === state.id;
                h += '<tr' + (mine ? ' class="you"' : '') + '>' +
                    '<td class="n">' + (i + 1) + '</td>' +
                    '<td>' + escapeHtml(r.name) + (mine ? ' <span class="youtag">you</span>' : '') + rankTag(r) + '</td>' +
                    '<td><span class="trk trk-' + escapeHtml(r.track) + '">' + trackLabel(r.track) + '</span></td>' +
                    '<td class="n"><strong>' + (r.points || 0) + '</strong></td>' +
                    '<td class="n">' + (r.days || 0) + '</td><td class="n">' + (r.labs || 0) + '</td><td class="n">' + (r.streak || 0) + '</td></tr>';
            }
            return h + '</tbody></table></div>';
        },
        form: function (defaultTrack) {
            var t = state.track || defaultTrack || 'mb800';
            return '<div class="lbbar"><label class="small" for="lbname">Your name on the board</label>' +
                '<input id="lbname" type="text" maxlength="24" placeholder="First name is enough" value="' + escapeHtml(state.name) + '">' +
                '<select id="lbtrack"><option value="mb800"' + (t === 'mb800' ? ' selected' : '') + '>MB-800 functional</option>' +
                '<option value="tech"' + (t === 'tech' ? ' selected' : '') + '>Technical (AL)</option>' +
                '<option value="mb820"' + (t === 'mb820' ? ' selected' : '') + '>MB-820 developer</option></select>' +
                '<button type="button" class="primary" data-lbsave="1">' + (state.name ? 'Save' : 'Join the board') + '</button>' +
                (state.name ? '<button type="button" class="ghostbtn" data-lbleave="1">Leave the board</button>' : '') + '</div>' +
                (state.name ? '<p class="small">Leaving the board deletes your row and clears the name from this device. Your progress stays.</p>' : '');
        }
    };
    function trackLabel(t) { return t === 'tech' ? 'Technical' : (t === 'mb820' ? 'MB-820' : 'MB-800'); }
    /* The rank travels with the row: worked out from the points and the day the row was
       last written, so an old row shows the right standing without being re-saved. */
    function rankTag(r) {
        var k = (window.MBRANK && window.MBRANK.ofRow) ? window.MBRANK.ofRow(r) : null;
        if (!k) return '';
        return '<span class="lbrank' + (k.cooled ? ' cooled' : '') + '">' + escapeHtml(k.name) + (k.cooled ? ' \u00b7 cooling' : '') + '</span>';
    }
    function escapeHtml(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
})();
