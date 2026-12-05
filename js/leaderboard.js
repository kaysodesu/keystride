/* Global leaderboard on Firebase (Firestore + Anonymous Auth).
 *
 * Players never sign in. On first use, Firebase quietly gives this browser an anonymous ID,
 * which the security rules (firestore.rules) use so nobody can change someone else's scores
 * or use their username.
 *
 * Firestore layout:
 *   usernames/{username in lowercase}          { uid }            reserves a username
 *   leaderboards/{board}_{period}/entries/{uid} { username, wpm, accuracy, seconds, date }
 *     board:  all | words | k2 | g35 | g68 | g912 | adult
 *     period: all | 2026-W49 (ISO week)
 *   Each player has one entry per board and period: their best score.
 */
window.KS_LB = (function () {
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const cfg = window.KS_FIREBASE_CONFIG;
  const configured = !!(cfg && cfg.apiKey && cfg.projectId);
  const { LEVELS } = window.KS_DATA;

  const RULES = { minAccuracy: 90, minSeconds: 15, maxWpm: 250 };
  const BOARDS = [
    { id: 'all', name: 'Overall' },
    ...LEVELS.map(l => ({ id: l.id, name: l.name, grades: l.grades })),
    { id: 'words', name: 'Common words' },
  ];

  let fb = null, db = null, auth = null, readyPromise = null;

  function ready() {
    if (!configured) return Promise.reject(new Error('The leaderboard is not switched on yet.'));
    if (!readyPromise) {
      readyPromise = (async () => {
        const [a, b, c] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js')]);
        fb = { ...a, ...b, ...c };
        const app = fb.initializeApp(cfg);
        auth = fb.getAuth(app);
        db = fb.getFirestore(app);
        await auth.authStateReady();
        if (!auth.currentUser) await fb.signInAnonymously(auth);
      })().catch(e => { readyPromise = null; throw friendly(e); });
    }
    return readyPromise;
  }

  function friendly(e) {
    const code = (e && e.code) || '';
    if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') return new Error('Leaderboard setup isn’t finished: Anonymous sign-in is not turned on in Firebase.');
    if (code.startsWith('auth/api-key') || code === 'auth/invalid-api-key' || code === 'auth/configuration-not-found') return new Error('Leaderboard settings in js/firebase-config.js look wrong.');
    if (code === 'permission-denied') return new Error('The leaderboard refused this score.');
    if (code === 'unavailable' || code === 'auth/network-request-failed') return new Error('Could not reach the leaderboard. Check your connection.');
    return new Error(String((e && e.message) || 'Leaderboard error.').replace(/^Firebase:\s*/, ''));
  }

  /** ISO-8601 week key in UTC, e.g. "2026-W49". */
  function weekKey(d = new Date()) {
    const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    const week = Math.ceil(((t - yearStart) / 864e5 + 1) / 7);
    return `${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
  }

  function qualifies(r) {
    if (!r || !r.board) return { ok: false, why: 'Only passages and common words count toward the leaderboard.' };
    if (r.seconds < RULES.minSeconds) return { ok: false, why: `Tests need to last at least ${RULES.minSeconds} seconds to count.` };
    if (r.accuracy < RULES.minAccuracy) return { ok: false, why: `Scores need ${RULES.minAccuracy}% accuracy or better to count.` };
    if (r.wpm < 1 || r.wpm > RULES.maxWpm) return { ok: false, why: 'This score is outside the leaderboard’s range.' };
    return { ok: true };
  }

  /** Reserve a username for this browser. Returns 'ok' or 'taken'. */
  async function claimUsername(username) {
    await ready();
    const key = String(username).toLowerCase();
    const ref = fb.doc(db, 'usernames', key);
    try {
      const snap = await fb.getDoc(ref);
      if (snap.exists()) return snap.data().uid === auth.currentUser.uid ? 'ok' : 'taken';
      await fb.setDoc(ref, { uid: auth.currentUser.uid });
      return 'ok';
    } catch (e) { throw friendly(e); }
  }

  /** Submit a qualifying result. Returns { improved: [keys], rank, key }. */
  async function submit(r, username) {
    await ready();
    if ((await claimUsername(username)) === 'taken') {
      const err = new Error(`The username “${username}” is already used on the leaderboard. Change your username in your profile to join.`);
      err.code = 'taken';
      throw err;
    }
    const uid = auth.currentUser.uid;
    const wpm = Math.round(r.wpm);
    const entry = { username, wpm, accuracy: Math.round(r.accuracy * 10) / 10, seconds: Math.round(r.seconds * 10) / 10, date: fb.serverTimestamp() };
    const week = weekKey();
    const keys = [`${r.board}_${week}`, `${r.board}_all`, `all_${week}`, 'all_all'];
    const improved = [];
    try {
      await Promise.all(keys.map(async key => {
        const ref = fb.doc(db, 'leaderboards', key, 'entries', uid);
        const snap = await fb.getDoc(ref);
        if (!snap.exists() || wpm > snap.data().wpm) {
          await fb.setDoc(ref, entry);
          improved.push(key);
        }
      }));
      const col = fb.collection(db, 'leaderboards', keys[0], 'entries');
      const better = await fb.getCountFromServer(fb.query(col, fb.where('wpm', '>', wpm)));
      return { improved, rank: better.data().count + 1, key: keys[0] };
    } catch (e) { throw friendly(e); }
  }

  /** Top entries of one board and period ('all' or 'week'). */
  async function top(board, period, n = 50) {
    await ready();
    const key = `${board}_${period === 'week' ? weekKey() : 'all'}`;
    try {
      const snap = await fb.getDocs(fb.query(fb.collection(db, 'leaderboards', key, 'entries'), fb.orderBy('wpm', 'desc'), fb.limit(n)));
      return snap.docs.map(d => {
        const x = d.data();
        return { uid: d.id, username: x.username, wpm: x.wpm, accuracy: x.accuracy, date: x.date && x.date.toDate ? x.date.toDate() : null };
      });
    } catch (e) { throw friendly(e); }
  }

  /** Remove this browser's entries (current boards and week) and its reserved usernames. */
  async function removeMine(usernames = []) {
    if (!configured) return;
    await ready();
    const uid = auth.currentUser.uid, week = weekKey();
    const refs = [];
    BOARDS.forEach(b => ['all', week].forEach(p => refs.push(fb.doc(db, 'leaderboards', `${b.id}_${p}`, 'entries', uid))));
    usernames.forEach(n => refs.push(fb.doc(db, 'usernames', String(n).toLowerCase())));
    await Promise.all(refs.map(r => fb.deleteDoc(r).catch(() => {})));
  }

  return {
    configured, BOARDS, RULES, weekKey, qualifies, claimUsername, submit, top, removeMine,
    myUid: () => (auth && auth.currentUser ? auth.currentUser.uid : null),
  };
})();
