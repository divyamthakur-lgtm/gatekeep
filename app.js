// BOUNCER — Main Game Controller
(function () {
  const { RULES, clean, getDailyRule, getDateKey } = window.BOUNCER_RULES;
  const SFX = window.BOUNCER_SFX;

  const MAX_PROBES = 15;
  const MAX_EXAM_TRIES = 2;
  const HINT_UNLOCK_AT = 5;

  const LINES_APPROVE = [
    '“Yeah, that checks out. Step aside.”',
    '“You’re on the list. Keep moving.”',
    '“Smooth. That one gets past the rope.”',
    '“Alright, I’ll allow it.”',
    '“Clean entry. Next!”'
  ];

  const LINES_REJECT = [
    '“Not on my watch. Back of the line.”',
    '“Nope. Doesn’t fit tonight’s policy.”',
    '“Nice try, pal. Rejected.”',
    '“Read the vibe. That’s a hard no.”',
    '“Bounced. Try again.”'
  ];

  // DOM refs
  const el = {
    stage: document.getElementById('club-stage'),
    stamp: document.getElementById('verdict-stamp'),
    speech: document.getElementById('bouncer-speech'),
    nightBadge: document.getElementById('night-badge'),
    clubName: document.getElementById('club-name'),
    diffBadge: document.getElementById('difficulty-badge'),
    practiceBanner: document.getElementById('practice-banner'),
    btnBackToday: document.getElementById('btn-back-today'),

    probeControls: document.getElementById('probe-controls'),
    probeForm: document.getElementById('probe-form'),
    probeInput: document.getElementById('probe-input'),
    btnPitch: document.getElementById('btn-pitch'),
    probeCount: document.getElementById('probe-count'),
    probeMax: document.getElementById('probe-max'),
    examTries: document.getElementById('exam-tries'),
    btnHint: document.getElementById('btn-hint'),
    hintBox: document.getElementById('hint-box'),
    hintText: document.getElementById('hint-text'),
    btnStartExam: document.getElementById('btn-start-exam'),
    inputError: document.getElementById('input-error'),

    examPanel: document.getElementById('exam-panel'),
    examDots: document.getElementById('exam-dots'),
    examStepNum: document.getElementById('exam-step-num'),
    examWord: document.getElementById('exam-word'),
    btnCallIn: document.getElementById('btn-call-in'),
    btnCallOut: document.getElementById('btn-call-out'),

    resultPanel: document.getElementById('result-panel'),
    resultBadge: document.getElementById('result-badge'),
    resultTier: document.getElementById('result-tier'),
    revealTitle: document.getElementById('reveal-title'),
    revealDesc: document.getElementById('reveal-desc'),
    countdownTimer: document.getElementById('countdown-timer'),
    btnShare: document.getElementById('btn-share'),
    btnOpenArchiveEnd: document.getElementById('btn-open-archive-end'),
    shareToast: document.getElementById('share-toast'),

    listIn: document.getElementById('list-in'),
    listOut: document.getElementById('list-out'),
    countIn: document.getElementById('count-in'),
    countOut: document.getElementById('count-out'),

    btnHelp: document.getElementById('btn-help'),
    btnStats: document.getElementById('btn-stats'),
    btnAuth: document.getElementById('btn-auth'),
    btnArchive: document.getElementById('btn-archive'),
    btnSound: document.getElementById('btn-sound'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),

    modalHelp: document.getElementById('modal-help'),
    modalStats: document.getElementById('modal-stats'),
    modalAuth: document.getElementById('modal-auth'),
    modalArchive: document.getElementById('modal-archive'),
    archiveList: document.getElementById('archive-list'),

    authLoggedOut: document.getElementById('auth-logged-out'),
    authLoggedIn: document.getElementById('auth-logged-in'),
    authUnconfigured: document.getElementById('auth-unconfigured'),
    authForm: document.getElementById('auth-form'),
    authEmail: document.getElementById('auth-email'),
    authPassword: document.getElementById('auth-password'),
    authMessage: document.getElementById('auth-message'),
    btnAuthSubmit: document.getElementById('btn-auth-submit'),
    btnAuthToggle: document.getElementById('btn-auth-toggle'),
    authUserEmail: document.getElementById('auth-user-email'),
    btnSignOut: document.getElementById('btn-sign-out'),

    statPlayed: document.getElementById('stat-played'),
    statWinrate: document.getElementById('stat-winrate'),
    statStreak: document.getElementById('stat-streak'),
    statMaxStreak: document.getElementById('stat-max-streak'),
    statAvgProbes: document.getElementById('stat-avg-probes'),

    calMonthLabel: document.getElementById('cal-month-label'),
    calGrid: document.getElementById('cal-grid'),
    btnCalPrev: document.getElementById('btn-cal-prev'),
    btnCalNext: document.getElementById('btn-cal-next')
  };

  // Current game state
  const todayInfo = getDailyRule();
  const todayKey = getDateKey();

  let state = null;
  let examIndex = 0;
  let stageResetTimer = null;

  function loadStats() {
    try {
      const parsed = JSON.parse(localStorage.getItem('bouncer_stats'));
      if (parsed && typeof parsed === 'object') {
        if (!parsed.history || typeof parsed.history !== 'object') parsed.history = {};
        if (!Array.isArray(parsed.solvedIds)) parsed.solvedIds = [];
        return parsed;
      }
    } catch {}
    return { played: 0, wins: 0, streak: 0, maxStreak: 0, totalWinProbes: 0, lastWonDate: null, solvedIds: [], history: {} };
  }

  const AUTH = window.GATEKEEP_AUTH;
  let authMode = 'signin'; // 'signin' | 'signup'

  function syncCloud() {
    if (!AUTH || !AUTH.getUser()) return;
    const stats = loadStats();
    const dailyToPush = state && state.isDaily ? state : null;
    AUTH.pushProgress(stats, todayKey, dailyToPush);
  }

  function mergeStats(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    const solvedSet = new Set([...(local.solvedIds || []), ...(remote.solvedIds || [])]);
    const mergedHistory = { ...(remote.history || {}), ...(local.history || {}) };
    const useRemoteTotals = (remote.played || 0) > (local.played || 0);
    return {
      played: Math.max(local.played || 0, remote.played || 0),
      wins: Math.max(local.wins || 0, remote.wins || 0),
      streak: useRemoteTotals ? (remote.streak || 0) : Math.max(local.streak || 0, remote.streak || 0),
      maxStreak: Math.max(local.maxStreak || 0, remote.maxStreak || 0),
      totalWinProbes: useRemoteTotals ? (remote.totalWinProbes || 0) : Math.max(local.totalWinProbes || 0, remote.totalWinProbes || 0),
      lastWonDate: [local.lastWonDate, remote.lastWonDate].filter(Boolean).sort().pop() || null,
      solvedIds: Array.from(solvedSet),
      history: mergedHistory
    };
  }

  async function handleAuthUserChange(user) {
    if (user) {
      el.btnAuth.textContent = 'Account';
      el.btnAuth.classList.add('is-signed-in');
      el.authUserEmail.textContent = user.email || '';
      el.authLoggedOut.classList.add('hidden');
      el.authLoggedIn.classList.remove('hidden');

      const remote = await AUTH.pullProgress();
      if (remote) {
        const merged = mergeStats(loadStats(), remote.stats);
        localStorage.setItem('bouncer_stats', JSON.stringify(merged));

        // If cloud has today's progress with more probes or finished status, restore it
        if (remote.daily_date === todayKey && remote.daily_state && state && state.isDaily) {
          const rState = remote.daily_state;
          const rDone = rState.status === 'won' || rState.status === 'lost';
          const lDone = state.status === 'won' || state.status === 'lost';
          if ((rDone && !lDone) || (!lDone && (rState.probes?.length || 0) > state.probes.length)) {
            localStorage.setItem(getStorageKey(true, todayInfo.rule.id), JSON.stringify(rState));
            loadGame(todayInfo.ruleIndex, todayInfo.nightNumber, true);
          }
        }
      }
      syncCloud();
    } else {
      el.btnAuth.textContent = 'Sign In';
      el.btnAuth.classList.remove('is-signed-in');
      el.authLoggedOut.classList.remove('hidden');
      el.authLoggedIn.classList.add('hidden');
    }
  }

  function saveStats(stats) {
    localStorage.setItem('bouncer_stats', JSON.stringify(stats));
    syncCloud();
  }

  function getStorageKey(isDaily, ruleId) {
    return isDaily ? `bouncer_v2_daily_${todayKey}` : `bouncer_v2_archive_${ruleId}`;
  }

  function createFreshState(ruleObj, nightNumber, isDaily) {
    return {
      isDaily,
      nightNumber,
      ruleId: ruleObj.id,
      probes: [], // { word: 'APPLE', allowed: true, source: 'probe' | 'exam-clue' }
      examTriesLeft: MAX_EXAM_TRIES,
      hintUsed: false,
      status: 'playing', // 'playing' | 'exam' | 'won' | 'lost'
      recordedInStats: false
    };
  }

  function saveState() {
    if (!state) return;
    localStorage.setItem(getStorageKey(state.isDaily, state.ruleId), JSON.stringify(state));
    syncCloud();
  }

  function loadGame(ruleIndex, nightNumber, isDaily) {
    const rule = RULES[ruleIndex];
    const key = getStorageKey(isDaily, rule.id);
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(key));
    } catch {
      saved = null;
    }

    if (saved && saved.ruleId === rule.id) {
      state = saved;
      if (state.status === 'exam') state.status = 'playing'; // resume cleanly at probe screen
    } else {
      state = createFreshState(rule, nightNumber, isDaily);
    }

    examIndex = 0;
    renderAll();

    if (state.status === 'won') {
      SFX.setDoorOpen(true);
      setStageState('vip', 'VIP IN', `“Welcome inside ${rule.clubName}. You earned your spot.”`, true);
    } else if (state.status === 'lost') {
      SFX.setDoorOpen(false);
      setStageState('reject', 'BOUNCED', `“Doors are closed for tonight. Come back at midnight.”`, true);
    } else {
      SFX.setDoorOpen(false);
      setStageState('idle', '', `“Tonight’s rule is strict. Pitch me a word to test the door — or step up when you’ve cracked it.”`, true);
      el.probeInput.focus();
    }
  }

  function getActiveRule() {
    return RULES.find((r) => r.id === state.ruleId) || RULES[0];
  }

  function getAllKnownWords() {
    const rule = getActiveRule();
    const set = new Set([clean(rule.starterIn), clean(rule.starterOut)]);
    state.probes.forEach((p) => set.add(clean(p.word)));
    return set;
  }

  function getUserProbeCount() {
    return state.probes.filter((p) => p.source === 'probe').length;
  }

  function pickLine(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function setStageState(mode, stampText, speechText, persist = false) {
    if (stageResetTimer) {
      clearTimeout(stageResetTimer);
      stageResetTimer = null;
    }

    el.stage.classList.remove('state-idle', 'state-approve', 'state-reject', 'state-vip');
    el.stage.classList.add(`state-${mode}`);

    el.stamp.className = 'ink-stamp';
    if (stampText) {
      el.stamp.textContent = stampText;
      if (mode === 'approve') el.stamp.classList.add('show-in');
      else if (mode === 'reject') el.stamp.classList.add('show-out');
      else if (mode === 'vip') el.stamp.classList.add('show-vip');
    }

    if (speechText) {
      el.speech.textContent = speechText;
    }

    if (!persist && (mode === 'approve' || mode === 'reject')) {
      stageResetTimer = setTimeout(() => {
        if (state && (state.status === 'playing' || state.status === 'exam')) {
          el.stage.classList.remove('state-approve', 'state-reject');
          el.stage.classList.add('state-idle');
          el.stamp.className = 'ink-stamp';
        }
      }, 1500);
    }
  }

  function getVipTier(probeCount, hintUsed) {
    if (probeCount <= 3 && !hintUsed) return 'BACKSTAGE PASS';
    if (probeCount <= 5) return 'VIP ENTRY';
    if (probeCount <= 8) return 'GUEST LIST';
    return 'SQUEEZED IN';
  }

  function renderClipboard() {
    const rule = getActiveRule();
    const inItems = [{ word: rule.starterIn, tag: 'CLUE', isStarter: true }];
    const outItems = [{ word: rule.starterOut, tag: 'CLUE', isStarter: true }];

    state.probes.forEach((p) => {
      const item = {
        word: p.word,
        tag: p.source === 'exam-clue' ? 'EXAM' : '',
        isStarter: false
      };
      if (p.allowed) inItems.push(item);
      else outItems.push(item);
    });

    el.countIn.textContent = inItems.length;
    el.countOut.textContent = outItems.length;

    const renderList = (container, items) => {
      container.innerHTML = '';
      items.forEach((item) => {
        const li = document.createElement('li');
        li.className = `ledger-entry${item.isStarter ? ' is-starter' : ''}`;
        const wordSpan = document.createElement('span');
        wordSpan.textContent = item.word;
        li.appendChild(wordSpan);
        if (item.tag) {
          const span = document.createElement('span');
          span.className = 'entry-tag';
          span.textContent = item.tag;
          li.appendChild(span);
        }
        container.appendChild(li);
      });
    };

    renderList(el.listIn, inItems);
    renderList(el.listOut, outItems);
  }

  function renderAll() {
    const rule = getActiveRule();
    const probesUsed = getUserProbeCount();

    el.nightBadge.textContent = `NIGHT NO. ${state.nightNumber}`;
    el.clubName.textContent = rule.clubName;
    el.diffBadge.textContent = rule.difficulty;
    el.diffBadge.className = `meta-diff diff-${rule.difficulty.toLowerCase()}`;

    el.practiceBanner.classList.toggle('hidden', state.isDaily);

    el.probeCount.textContent = probesUsed;
    el.probeMax.textContent = MAX_PROBES;
    el.examTries.textContent = state.examTriesLeft;

    // Hint button state
    if (state.hintUsed) {
      el.btnHint.disabled = true;
      el.btnHint.textContent = 'Hint Revealed';
      el.hintText.textContent = rule.hint;
      el.hintBox.classList.remove('hidden');
    } else if (probesUsed >= HINT_UNLOCK_AT) {
      el.btnHint.disabled = false;
      el.btnHint.textContent = 'Eavesdrop Hint';
      el.hintBox.classList.add('hidden');
    } else {
      const left = HINT_UNLOCK_AT - probesUsed;
      el.btnHint.disabled = true;
      el.btnHint.textContent = `Hint in ${left} probe${left === 1 ? '' : 's'}`;
      el.hintBox.classList.add('hidden');
    }

    // Disable probing if max probes reached (must take exam)
    const outOfProbes = probesUsed >= MAX_PROBES;
    el.probeInput.disabled = outOfProbes || state.status !== 'playing';
    el.btnPitch.disabled = outOfProbes || state.status !== 'playing';
    if (outOfProbes && state.status === 'playing') {
      el.probeInput.placeholder = 'No probes left — step up for the Door Check.';
    } else {
      el.probeInput.placeholder = 'Pitch a single word to test the door...';
    }

    // Section visibility
    el.probeControls.classList.toggle('hidden', state.status !== 'playing');
    el.examPanel.classList.toggle('hidden', state.status !== 'exam');
    el.resultPanel.classList.toggle('hidden', state.status !== 'won' && state.status !== 'lost');

    if (state.status === 'won' || state.status === 'lost') {
      const won = state.status === 'won';
      el.resultPanel.classList.toggle('result-lost', !won);
      el.resultBadge.textContent = won ? 'VIP ENTRY GRANTED' : 'TURNED AWAY FOR THE NIGHT';
      el.resultTier.textContent = won ? getVipTier(probesUsed, state.hintUsed) : 'TRY TOMORROW';
      el.revealTitle.textContent = rule.title;
      el.revealDesc.textContent = rule.explanation;
    }

    renderClipboard();
  }

  function handleProbeSubmit(e) {
    e.preventDefault();
    if (state.status !== 'playing') return;

    const raw = el.probeInput.value.trim();
    const cleaned = clean(raw);
    el.inputError.textContent = '';

    if (cleaned.length < 2) {
      el.inputError.textContent = 'Enter a word with at least 2 letters.';
      return;
    }
    if (/[^a-zA-Z]/.test(raw)) {
      el.inputError.textContent = 'Single words with letters A–Z only (no spaces or numbers).';
      return;
    }
    if (window.BOUNCER_DICT && !window.BOUNCER_DICT.has(cleaned)) {
      SFX.reject();
      el.inputError.textContent = `“${cleaned.toUpperCase()}” isn’t a recognized English dictionary word (no names or gibberish).`;
      return;
    }
    if (getAllKnownWords().has(cleaned)) {
      el.inputError.textContent = `“${cleaned.toUpperCase()}” is already on the clipboard!`;
      return;
    }
    if (getUserProbeCount() >= MAX_PROBES) {
      el.inputError.textContent = 'Out of probes — step up for the Door Check!';
      return;
    }

    const rule = getActiveRule();
    const allowed = Boolean(rule.test(cleaned));
    const upper = cleaned.toUpperCase();

    state.probes.push({ word: upper, allowed, source: 'probe' });
    el.probeInput.value = '';
    saveState();
    renderAll();

    if (allowed) {
      SFX.approve();
      setStageState('approve', 'ALLOWED IN', `${upper} — ${pickLine(LINES_APPROVE)}`);
    } else {
      SFX.reject();
      setStageState('reject', 'BOUNCED', `${upper} — ${pickLine(LINES_REJECT)}`);
    }

    if (getUserProbeCount() >= MAX_PROBES) {
      el.speech.textContent = '“That’s your last probe. Step up and take the 5-Guest Door Check now!”';
    }
  }

  function startExam() {
    if (state.status !== 'playing' || state.examTriesLeft <= 0) return;
    SFX.examStart();
    state.status = 'exam';
    examIndex = 0;
    renderAll();
    renderExamStep();
    setStageState('idle', '', '“Alright smart guy — you work the door for 5 guests. Miss one and you’re back in line.”', true);
  }

  function renderExamStep() {
    const rule = getActiveRule();
    const word = rule.exam[examIndex];
    el.examStepNum.textContent = examIndex + 1;
    el.examWord.textContent = word;

    const dots = el.examDots.querySelectorAll('.exam-pip');
    dots.forEach((dot, idx) => {
      dot.classList.remove('current', 'passed');
      if (idx < examIndex) dot.classList.add('passed');
      else if (idx === examIndex) dot.classList.add('current');
    });
  }

  function handleExamAnswer(playerSaysIn) {
    if (state.status !== 'exam') return;
    const rule = getActiveRule();
    const word = rule.exam[examIndex];
    const actualIn = Boolean(rule.test(clean(word)));

    if (playerSaysIn === actualIn) {
      SFX.examCorrect();
      examIndex++;
      if (examIndex >= rule.exam.length) {
        finishGame(true);
      } else {
        setStageState('approve', 'GOOD CALL', `“Spot on (${word} is ${actualIn ? 'IN' : 'OUT'}). Next guest!”`);
        renderExamStep();
      }
    } else {
      SFX.examFail();
      state.examTriesLeft--;

      // Add the missed exam word to clipboard as a free clue if not already there
      if (!getAllKnownWords().has(clean(word))) {
        state.probes.push({ word, allowed: actualIn, source: 'exam-clue' });
      }

      if (state.examTriesLeft <= 0) {
        finishGame(false, `“Wrong call! ${word} was supposed to be ${actualIn ? 'ALLOWED IN' : 'BOUNCED'}. No more tries tonight.”`);
      } else {
        state.status = 'playing';
        saveState();
        renderAll();
        setStageState(
          'reject',
          'WRONG CALL',
          `“Wrong call. ${word} is actually ${actualIn ? 'ADMITTED' : 'TURNED AWAY'} — I added it to the ledger. One door check left.”`
        );
        el.probeInput.focus();
      }
    }
  }

  function finishGame(won, customSpeech) {
    const rule = getActiveRule();
    state.status = won ? 'won' : 'lost';

    if (!state.recordedInStats) {
      const stats = loadStats();
      if (won && !stats.solvedIds.includes(rule.id)) {
        stats.solvedIds.push(rule.id);
      }
      if (state.isDaily) {
        stats.played++;
        stats.history[todayKey] = {
          status: won ? 'won' : 'lost',
          probes: getUserProbeCount()
        };
        if (won) {
          stats.wins++;
          stats.totalWinProbes += getUserProbeCount();
          // Check consecutive daily streak
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          const yKey = getDateKey(yesterday);
          if (stats.lastWonDate === yKey) {
            stats.streak++;
          } else if (stats.lastWonDate !== todayKey) {
            stats.streak = 1;
          }
          stats.maxStreak = Math.max(stats.maxStreak, stats.streak);
          stats.lastWonDate = todayKey;
        } else {
          stats.streak = 0;
        }
      }
      saveStats(stats);
      state.recordedInStats = true;
    }

    saveState();
    renderAll();

    if (won) {
      SFX.setDoorOpen(true);
      SFX.vipWin();
      setStageState('vip', 'VIP IN!', `“You cracked ${rule.clubName}! Velvet rope’s open — enjoy the night.”`, true);
    } else {
      SFX.setDoorOpen(false);
      setStageState('reject', 'BOUNCED', customSpeech || '“Doors are closed for tonight. Come back at midnight!”', true);
    }
  }

  function buildShareText() {
    const probes = state.probes.filter((p) => p.source === 'probe');
    const emojis = probes.map((p) => (p.allowed ? '🟩' : '🟥')).join('') || '⚡';
    const won = state.status === 'won';
    const tier = won ? getVipTier(probes.length, state.hintUsed) : 'BOUNCED';
    const hintMark = state.hintUsed ? ' 💡' : '';
    const outcome = won ? `🔓 ${tier} (${probes.length} probe${probes.length === 1 ? '' : 's'}${hintMark})` : '🚫 Bounced at the door';
    return `GATEKEEP — Night #${state.nightNumber} 🍸\n${emojis}\n${outcome}\nhttps://divyamthakur-lgtm.github.io/gatekeep/`;
  }

  function copyShare() {
    const text = buildShareText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showShareToast).catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showShareToast();
  }

  function showShareToast() {
    SFX.click();
    el.shareToast.classList.remove('hidden');
    setTimeout(() => el.shareToast.classList.add('hidden'), 2400);
  }

  function updateCountdown() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diff = Math.max(0, midnight - now);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    el.countdownTimer.textContent = `${h}:${m}:${s}`;
  }

  const nowDate = new Date();
  let calViewYear = nowDate.getFullYear();
  let calViewMonth = nowDate.getMonth();

  function renderCalendar(stats) {
    const history = stats.history || {};
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    el.calMonthLabel.textContent = `${monthNames[calViewMonth]} ${calViewYear}`;

    const isCurrentMonth = calViewYear === nowDate.getFullYear() && calViewMonth === nowDate.getMonth();
    el.btnCalNext.disabled = isCurrentMonth;

    const firstWeekday = new Date(calViewYear, calViewMonth, 1).getDay();
    const daysInMonth = new Date(calViewYear, calViewMonth + 1, 0).getDate();

    el.calGrid.innerHTML = '';

    for (let i = 0; i < firstWeekday; i++) {
      const blank = document.createElement('div');
      blank.className = 'cal-day is-empty';
      el.calGrid.appendChild(blank);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${calViewYear}-${String(calViewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const cell = document.createElement('div');
      cell.className = 'cal-day';
      cell.textContent = day;

      const entry = history[key];
      if (entry && entry.status === 'won') {
        cell.classList.add('is-won');
        cell.title = `${key}: Admitted (${entry.probes} probe${entry.probes === 1 ? '' : 's'})`;
      } else if (entry && entry.status === 'lost') {
        cell.classList.add('is-lost');
        cell.title = `${key}: Turned Away`;
      } else if (key > todayKey) {
        cell.classList.add('is-future');
      } else {
        cell.title = `${key}: Not played`;
      }

      if (key === todayKey) {
        cell.classList.add('is-today');
      }

      el.calGrid.appendChild(cell);
    }
  }

  function renderStatsModal() {
    const stats = loadStats();
    // Backfill today's entry if user already finished today before calendar was added
    if (state && state.isDaily && (state.status === 'won' || state.status === 'lost') && !stats.history[todayKey]) {
      stats.history[todayKey] = { status: state.status, probes: getUserProbeCount() };
      saveStats(stats);
    }
    el.statPlayed.textContent = stats.played;
    el.statWinrate.textContent = stats.played ? `${Math.round((stats.wins / stats.played) * 100)}%` : '0%';
    el.statStreak.textContent = stats.streak;
    el.statMaxStreak.textContent = stats.maxStreak;
    el.statAvgProbes.textContent = stats.wins ? (stats.totalWinProbes / stats.wins).toFixed(1) : '—';
    renderCalendar(stats);
  }

  function renderArchiveModal() {
    const stats = loadStats();
    el.archiveList.innerHTML = '';

    RULES.forEach((rule, idx) => {
      const isToday = idx === todayInfo.ruleIndex;
      const isSolved = stats.solvedIds.includes(rule.id);
      const btn = document.createElement('button');
      btn.className = `archive-item${isToday ? ' is-today' : ''}${isSolved ? ' is-solved' : ''}`;
      btn.innerHTML = `
        <div class="archive-top">
          <span>${isToday ? 'TONIGHT' : `CLUB NO. ${idx + 1}`}</span>
          <span>${isSolved ? 'ADMITTED' : rule.difficulty.toUpperCase()}</span>
        </div>
        <div class="archive-club">${rule.clubName}</div>
      `;
      btn.addEventListener('click', () => {
        SFX.click();
        closeModals();
        if (isToday) {
          loadGame(todayInfo.ruleIndex, todayInfo.nightNumber, true);
        } else {
          loadGame(idx, idx + 1, false);
        }
      });
      el.archiveList.appendChild(btn);
    });
  }

  function openModal(modal) {
    SFX.click();
    modal.classList.remove('hidden');
  }

  function closeModals() {
    [el.modalHelp, el.modalStats, el.modalAuth, el.modalArchive].forEach((m) => {
      if (m) m.classList.add('hidden');
    });
  }

  function syncSoundIcon() {
    const muted = SFX.isMuted();
    el.iconSoundOn.classList.toggle('hidden', muted);
    el.iconSoundOff.classList.toggle('hidden', !muted);
  }

  // Event bindings
  el.probeForm.addEventListener('submit', handleProbeSubmit);
  el.btnStartExam.addEventListener('click', startExam);
  el.btnCallIn.addEventListener('click', () => handleExamAnswer(true));
  el.btnCallOut.addEventListener('click', () => handleExamAnswer(false));

  el.btnHint.addEventListener('click', () => {
    if (getUserProbeCount() < HINT_UNLOCK_AT || state.hintUsed) return;
    SFX.click();
    state.hintUsed = true;
    saveState();
    renderAll();
  });

  el.btnShare.addEventListener('click', copyShare);

  el.btnHelp.addEventListener('click', () => openModal(el.modalHelp));
  el.btnStats.addEventListener('click', () => {
    calViewYear = nowDate.getFullYear();
    calViewMonth = nowDate.getMonth();
    renderStatsModal();
    openModal(el.modalStats);
  });

  el.btnCalPrev.addEventListener('click', () => {
    calViewMonth--;
    if (calViewMonth < 0) {
      calViewMonth = 11;
      calViewYear--;
    }
    renderCalendar(loadStats());
  });

  el.btnCalNext.addEventListener('click', () => {
    if (calViewYear === nowDate.getFullYear() && calViewMonth === nowDate.getMonth()) return;
    calViewMonth++;
    if (calViewMonth > 11) {
      calViewMonth = 0;
      calViewYear++;
    }
    renderCalendar(loadStats());
  });

  el.btnAuth.addEventListener('click', () => {
    el.authMessage.textContent = '';
    el.authMessage.classList.remove('is-ok');
    const configured = AUTH && AUTH.isConfigured();
    el.authUnconfigured.classList.toggle('hidden', configured);
    el.btnAuthSubmit.disabled = !configured;
    openModal(el.modalAuth);
  });

  el.btnAuthToggle.addEventListener('click', () => {
    authMode = authMode === 'signin' ? 'signup' : 'signin';
    el.authMessage.textContent = '';
    el.authMessage.classList.remove('is-ok');
    el.btnAuthSubmit.textContent = authMode === 'signin' ? 'Sign In' : 'Create Account';
    el.btnAuthToggle.textContent = authMode === 'signin'
      ? 'Need an account? Create one'
      : 'Already have an account? Sign in';
    el.authPassword.autocomplete = authMode === 'signin' ? 'current-password' : 'new-password';
  });

  el.authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!AUTH || !AUTH.isConfigured()) return;
    const email = el.authEmail.value.trim();
    const password = el.authPassword.value;
    el.authMessage.textContent = '';
    el.authMessage.classList.remove('is-ok');
    el.btnAuthSubmit.disabled = true;

    const res = authMode === 'signin'
      ? await AUTH.signIn(email, password)
      : await AUTH.signUp(email, password);

    el.btnAuthSubmit.disabled = false;

    if (res.error) {
      el.authMessage.textContent = res.error;
    } else if (res.needsConfirmation) {
      el.authMessage.classList.add('is-ok');
      el.authMessage.textContent = 'Check your inbox to confirm your email, then sign in.';
    } else {
      el.authPassword.value = '';
      closeModals();
    }
  });

  el.btnSignOut.addEventListener('click', async () => {
    if (!AUTH) return;
    await AUTH.signOut();
    closeModals();
  });

  el.btnSound.addEventListener('click', () => {
    SFX.toggleMute();
    syncSoundIcon();
    if (!SFX.isMuted()) SFX.click();
  });

  document.querySelectorAll('[data-close]').forEach((node) => {
    node.addEventListener('click', closeModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
  });

  // Boot — strictly 1 Daily Challenge per day (365-day date-seeded bank)
  syncSoundIcon();
  loadGame(todayInfo.ruleIndex, todayInfo.nightNumber, true);
  if (AUTH) AUTH.init(handleAuthUserChange);
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Show How-to-Play on very first visit
  if (!localStorage.getItem('bouncer_seen_help')) {
    localStorage.setItem('bouncer_seen_help', '1');
    el.modalHelp.classList.remove('hidden');
  }
})();
