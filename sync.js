/* Progress sync client. Pushes this browser's progress to /api/sync under a
   short code, and adopts whatever the server sends back (it merges, newest wins
   per item). If the server is down the site keeps working from localStorage. */
(function () {
    'use strict';
    var KEY = 'mb800.sync.v1';
    var st = { code: '', last: '', busy: false, error: null, info: '', at: 0, pending: '', g: null, gEmail: '' };
    var getState = null, applyState = null, rerender = null, timer = null;

    function normCode(v) {
        var c = String(v == null ? '' : v).toUpperCase().replace(/[^A-Z0-9]/g, '');
        return c.length >= 8 && c.length <= 24 ? c : '';
    }
    function linkCode() {
        try {
            var u = new URL(location.href);
            return normCode(u.searchParams.get('k') || u.searchParams.get('code') || '');
        } catch (e) { return ''; }
    }
    function cleanUrl() {
        try {
            var u = new URL(location.href);
            if (u.searchParams.has('k') || u.searchParams.has('code')) {
                u.searchParams.delete('k');
                u.searchParams.delete('code');
                var q = u.searchParams.toString();
                history.replaceState(null, '', u.pathname + (q ? '?' + q : '') + u.hash);
            }
        } catch (e) {}
    }
    function myLink() { return location.origin + '/?k=' + st.code; }
    function load() {
        try {
            var raw = localStorage.getItem(KEY);
            if (raw) { var p = JSON.parse(raw); st.code = p.code || ''; st.at = p.at || 0; }
        } catch (e) {}
    }
    function save() {
        try { localStorage.setItem(KEY, JSON.stringify({ code: st.code, at: st.at, g: st.g, gEmail: st.gEmail })); } catch (e) {}
    }
    function googleUsable() {
        if (!st.g) return false;
        try {
            var p = JSON.parse(atob(String(st.g).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return p && p.exp && p.exp * 1000 > Date.now() + 60000;
        } catch (e) { return false; }
    }
    function googlePush() {
        if (!googleUsable()) return Promise.resolve(false);
        var rev0 = getState ? (getState().rev || 0) : 0;
        var snap = snapshot();
        st.busy = true; if (rerender) rerender();
        return fetch('/api/sync', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ idToken: st.g, snapshot: snap })
        }).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
          .then(function (j) {
              st.last = JSON.stringify(j.snapshot.data);
              st.gEmail = j.email || st.gEmail;
              st.at = Date.now(); st.error = null;
              st.info = 'Saved to your Google account';
              if (applyState && j.snapshot && j.snapshot.data && (!getState || (getState().rev || 0) === rev0)) applyState(j.snapshot.data);
              /* The board row belongs to the account, not to this browser: take the
                 account's identity even when the state itself is newer here. */
              adoptIdentity(j.snapshot && j.snapshot.data);
              save();
              return true;
          })
          .catch(function (e) { st.error = String((e && e.message) || e).slice(0, 60); return false; })
          .then(function (ok) { st.busy = false; if (rerender) rerender(); return ok; });
    }
    /* name, track and board id come from the account, so the same row follows the
       person to any browser that signs in. The id only counts together with the
       name it was published under: a browser that has not named itself yet must
       not capture the account's row id, or every device would fight over it. */
    function adoptIdentity(d) {
        if (!d || !window.LB || !LB.applyRemote) return;
        if (d.lbLeft === true) return;
        if (!d.lbName && !d.lbTrack) return;
        LB.applyRemote(d.lbName || '', d.lbTrack || '', d.lbName ? (d.lbId || '') : '');
    }
    function googleCredential(resp) {
        st.g = resp && resp.credential ? resp.credential : '';
        try {
            var p = JSON.parse(atob(String(st.g).split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            st.gEmail = p.email || '';
        } catch (e) { st.gEmail = ''; }
        save();
        /* the page says "signed in" the moment Google answers, not on the next render */
        if (rerender) rerender();
        googlePush();
    }
    var gClientId = '';
    function googleRender() {
        var boxes = document.querySelectorAll('[data-gbtn]');
        if (!boxes.length || !window.google || !google.accounts || !google.accounts.id || !gClientId) return;
        for (var i = 0; i < boxes.length; i++) {
            var box = boxes[i];
            box.innerHTML = '';
            try {
                google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', text: 'signin_with', shape: 'rectangular', locale: 'en', width: 260 });
            } catch (e) {}
        }
    }
    function googleInit(clientId) {
        if (clientId) gClientId = clientId;
        if (!gClientId) return;
        if (window.google && google.accounts && google.accounts.id) {
            if (!window.__gCb) {
                try {
                    google.accounts.id.initialize({ client_id: gClientId, callback: googleCredential, auto_select: false, ux_mode: 'popup' });
                    window.__gCb = true;
                } catch (e) { st.error = 'Google is not available right now.'; if (rerender) rerender(); return; }
            }
            googleRender();
            return;
        }
        if (window.__gScript) return;
        window.__gScript = true;
        var sc = document.createElement('script');
        sc.src = 'https://accounts.google.com/gsi/client?hl=en';
        sc.async = true;
        sc.onload = function () { googleInit(gClientId); };
        sc.onerror = function () { st.error = 'Google is not available right now.'; if (rerender) rerender(); };
        document.head.appendChild(sc);
    }
    var gCfg = null;
    function googleConfig(cb) {
        if (gCfg !== null) { cb(gCfg); return; }
        fetch('/api/sync?config=1').then(function (r) { return r.json(); })
            .then(function (j) { gCfg = j && j.google_client_id ? j.google_client_id : ''; cb(gCfg); })
            .catch(function () { cb(''); });
    }
    function runSnap() {
        try { return window.__runSnapshot ? window.__runSnapshot() : { run: null, at: 0 }; }
        catch (e) { return { run: null, at: 0 }; }
    }
    function snapshot() {
        var s = getState() || {};
        return {
            v: 1, at: Date.now(),
            data: {
                done: s.done || [], tdone: s.tdone || [], mdone: s.mdone || [],
                marks: s.marks || {}, marksAt: s.marksAt || {}, doneLog: s.doneLog || [],
                answers: s.answers || {}, lab: s.lab || {}, labDone: s.labDone || {},
                mock: s.mock || {}, picks: s.picks || {}, musts: s.musts || {},
                open: s.open || {}, seen: s.seen || {},
                examDate: s.examDate || null, examDateAt: s.examDateAt || null, examAsked: !!s.examAsked,
                notes: s.notes || {},
            review: s.review || {},
            mockLog: s.mockLog || [],
            practiceWrong: s.practiceWrong || {},
            bm: s.bm || {},
            /* the row id is only sent with a name, so a nameless browser cannot
               overwrite the account's identity */
            lbId: (window.LB && LB.id && LB.name && LB.name() ? LB.id() : null),
                lbName: (window.LB && LB.name ? (LB.name() || null) : null),
                lbLeft: !!(window.LB && LB.left && LB.left()),
                lbTrack: (window.LB && LB.track ? LB.track() : null),
                lbWatch: (window.LB && LB.watchSnapshot ? LB.watchSnapshot() : null),
                nameAt: s.nameAt || null,
                time: s.time || { total: 0, byDate: {}, byDay: {}, byTechDay: {}, byM820: {} },
                /* the exam paper in progress travels too, so it opens on another device */
                run: runSnap().run,
                runAt: runSnap().at
            }
        };
    }
    /* A signed-in account and the personal link both stay current: the same
       snapshot goes to both, so the link never goes stale while someone is
       moving over to Google. */
    function push(silent) {
        if (!getState) return Promise.resolve();
        if (googleUsable()) {
            return googlePush().then(function (ok) { return st.code ? pushCode(silent) : ok; });
        }
        return pushCode(silent);
    }
    function pushCode(silent) {
        var rev0 = getState ? (getState().rev || 0) : 0;
        var snap = snapshot();
        var sig = JSON.stringify(snap.data);
        if (sig === st.last && silent) return Promise.resolve();
        st.busy = true; if (rerender) rerender();
        return fetch('/api/sync', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ code: st.code, snapshot: snap })
        }).then(function (r) {
            if (!r.ok) throw new Error('http ' + r.status);
            return r.json();
        }).then(function (j) {
            if (j && j.code) st.code = j.code;
            st.last = JSON.stringify(j.snapshot.data);
            st.at = Date.now(); st.error = null;
            st.info = 'Saved ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            if (applyState && j.snapshot && j.snapshot.data && (!getState || (getState().rev || 0) === rev0)) applyState(j.snapshot.data);
            adoptIdentity(j.snapshot && j.snapshot.data);
            save();
        }).catch(function (e) {
            st.error = String((e && e.message) || e).slice(0, 60);
        }).then(function () { st.busy = false; if (rerender) rerender(); });
    }
    function fetchRemote(code) {
        return fetch('/api/sync?code=' + encodeURIComponent(code)).then(function (r) {
            if (r.status === 404) return { found: false };
            if (!r.ok) throw new Error('http ' + r.status);
            return r.json().then(function (j) { return { found: true, snapshot: j.snapshot }; });
        });
    }
    /* Adopt a code that already has something saved on the server. A code
       nobody has used is not adopted: the server would happily create an empty
       record and the person would think their progress was gone. */
    function restore(code) {
        var c = normCode(code);
        if (!c) { st.error = 'Type the 8-character code first.'; if (rerender) rerender(); return Promise.resolve(false); }
        return fetchRemote(c).then(function (res) {
            if (!res.found) { st.error = 'That code has nothing saved yet.'; if (rerender) rerender(); return false; }
            st.code = c; save(); st.last = '';
            return push(false).then(function () { return !st.error; });
        }).catch(function (e) {
            st.error = String((e && e.message) || e).slice(0, 60);
            if (rerender) rerender();
            return false;
        });
    }
    function autoSync() {
        if (!st.code) return;
        clearTimeout(timer);
        timer = setTimeout(function () { push(true); }, 2500);
    }
    window.SYNC = {
        signedIn: function () { return !!(st.gEmail && googleUsable()); },
        email: function () { return st.gEmail || ''; },
        boot: function (g, a, r) {
            load(); getState = g; applyState = a; rerender = r;
            var k = linkCode();
            if (k) {
                cleanUrl();
                if (!st.code) { restore(k); }
                else if (st.code === k) { push(true); }
                else { st.pending = k; if (rerender) rerender(); }
                return;
            }
            /* first visit: the server mints the code, we just store it */
            if (!st.code) push(true);
            if (googleUsable()) googlePush();
            else googleConfig(function (id) { if (id) googleInit(id); });
        },
        pending: function () { return st.pending; },
        resolvePending: function (open) {
            var k = st.pending;
            st.pending = '';
            if (open && k) { return restore(k).then(function () { if (rerender) rerender(); }); }
            if (rerender) rerender();
            return Promise.resolve();
        },
        error: function () { return st.error || ''; },
        googleInit: googleInit,
        googleRender: googleRender,
        googleConfig: googleConfig,
        googleSignedIn: function () { return googleUsable(); },
        link: myLink,
        code: function () { return st.code; },
        debug: function () { return { code: st.code, busy: st.busy, last: String(st.last).slice(0, 40), err: st.error }; },
        push: push,
        restore: restore,
        auto: autoSync,
        view: function () {
            var nmv = (window.LB && LB.name) ? LB.name() : '';
            var h = '<div class="syncsteps">';

            h += '<div class="syncstep"><span class="sn">1</span><div class="sbody">' +
                '<h3>Your name on the board</h3>' +
                '<p class="small">Your name, your track, the days you finished, the labs you did by hand and your streak. Nothing else.</p>' +
                '<div class="syncrow"><input id="syncname" type="text" maxlength="24" placeholder="First name or nickname" value="' + esc(nmv) + '" aria-label="Your name on the board">' +
                '<button type="button" data-syncname="1">Save the name</button></div></div></div>';

            if (st.code) {
                h += '<div class="syncstep"><span class="sn">2</span><div class="sbody">' +
                    '<h3>Carry your progress to another device</h3>' +
                    '<p class="small">Copy your link and open it on the other device. Your code is inside the link, so one tap is enough.</p>' +
                    '<div class="syncrow"><button type="button" class="primary" data-synclink="1">Copy my link</button>' +
                    '<button type="button" class="ghostbtn" data-synccopy="1">Copy the code instead</button></div>' +
                    '<details class="synccodebox"><summary>Show my code</summary>' +
                    '<p class="small">If you cannot send the link, type these 8 characters on the other device:</p>' +
                    '<code class="synccode" id="synccodeval">' + esc(st.code) + '</code></details></div></div>';
            }

            h += '<div class="syncstep"><span class="sn">3</span><div class="sbody">' +
                '<h3>Coming from another device?</h3>' +
                '<p class="small">Type the 8 characters that device showed you. It is not a password: it only moves your own progress.</p>' +
                '<div class="syncrow"><input id="synccode" type="text" maxlength="12" placeholder="8 characters, e.g. K7M2QP4X" aria-label="Sync code">' +
                '<button type="button" class="primary" data-syncrestore="1">Bring my progress here</button></div></div></div>';

            h += '<div class="syncgoogle">' +
                (st.gEmail && googleUsable()
                    ? '<p class="small"><strong>Signed in with Google as ' + esc(st.gEmail) + '.</strong> Your progress is saved to that account, so any device you sign in on has it.</p>'
                    : '<h3>Or keep it with your Google account</h3><p class="small">Sign in once, and every device that signs in with the same account has your progress, your name and your board row.</p><div data-gbtn></div>') +
                '</div>';
            if (st.error) h += '<p class="small syncerr">' + esc(friendly(st.error)) + '</p>';
            h += '</div>';
            return h;
        }
    };
    /* never show a raw exception to a reader */
    function friendly(msg) {
        var m = String(msg || '');
        if (/undefined|Cannot read|TypeError|is not a function|NaN/i.test(m)) return 'Could not reach the sync server just now. Try again in a moment.';
        return m;
    }
    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
})();
