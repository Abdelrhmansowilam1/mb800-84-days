/* Leaderboard client. Talks to /api/leaderboard. If the server is missing or
   down, the rest of the site keeps working and this section says so. */
(function () {
    'use strict';
    var KEY = 'mb800.lb.v1';
    var state = { id: null, name: '', track: 'mb800', last: '', lastSync: 0, rows: null, error: null, loading: false, asked: false };

    function load() {
        try {
            var raw = localStorage.getItem(KEY);
            if (raw) {
                var p = JSON.parse(raw);
                state.id = p.id || null;
                state.name = p.name || '';
                state.track = p.track || 'mb800';
                state.asked = !!p.asked;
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
            localStorage.setItem(KEY, JSON.stringify({ id: state.id, name: state.name, track: state.track, asked: state.asked }));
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
            .then(function (j) { state.rows = j.rows || []; state.error = null; })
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
            state.last = sig; state.rows = j.rows || state.rows; state.error = null; state.lastSync = Date.now();
            if (renderRef) renderRef();
        }).catch(function (e) { state.error = String(e.message || e).slice(0, 80); if (renderRef) renderRef(); });
    }
    var t = null;
    function syncSoon() {
        if (!state.name) return;
        clearTimeout(t);
        t = setTimeout(function () { push(); }, 1200);
    }
    window.LB = {
        boot: function (getState, rerender) { load(); attach(getState, rerender); },
        name: function () { return state.name; },
        id: function () { return state.id; },
        track: function () { return state.track; },
        applyRemote: function (name, track, id) {
            var changed = false;
            if (id && id !== state.id) { state.id = id; changed = true; }
            if (name && name !== state.name) { state.name = name; changed = true; }
            if (track && track !== state.track) { state.track = track; changed = true; }
            if (!changed) return Promise.resolve();
            state.asked = !!state.name;
            save(); state.last = '';
            return push().then(fetchRows);
        },
        hasName: function () { return !!state.name; },
        asked: function () { return state.asked; },
        set: function (name, track) { state.name = name; state.track = track; state.asked = true; save(); state.last = ''; return push().then(fetchRows); },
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
                    '<td>' + escapeHtml(r.name) + (mine ? ' <span class="youtag">you</span>' : '') + '</td>' +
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
                '<button type="button" class="primary" data-lbsave="1">' + (state.name ? 'Save' : 'Join the board') + '</button></div>' +
                '<p class="small">Your name, your track, days finished, labs done by hand and your streak. Nothing else, no account, no email.</p>';
        }
    };
    function trackLabel(t) { return t === 'tech' ? 'Technical' : (t === 'mb820' ? 'MB-820' : 'MB-800'); }
    function escapeHtml(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
})();
