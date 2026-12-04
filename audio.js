// BOUNCER — Tactile Speakeasy SFX + Muffled-Door-to-Open Jazz Lounge Loop (Web Audio API)
(function (global) {
  let ctx = null;
  let muted = localStorage.getItem('bouncer_muted') === '1';

  // Background jazz music state
  let musicBus = null;
  let doorFilter = null;
  let musicStarted = false;
  let musicTimer = null;
  let musicStep = 0;
  let isDoorOpen = false;

  // Classic smoky midnight noir progression: Dm9 -> G13 -> Cmaj9 -> A7b9 (4 bars, 16 beats)
  const CHORDS = [
    [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
    [196.0, 246.94, 293.66, 349.23, 329.63], // G13
    [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
    [110.0, 138.59, 164.81, 196.0, 233.08]   // A7b9
  ];

  // Walking upright bass notes (4 beats per chord)
  const BASS_LINE = [
    73.42, 87.31, 98.0, 103.83,   // D2, F2, G2, G#2
    98.0, 87.31, 82.41, 73.42,    // G2, F2, E2, D2
    65.41, 82.41, 98.0, 123.47,   // C2, E2, G2, B2
    110.0, 98.0, 87.31, 82.41     // A2, G2, F2, E2
  ];

  let noiseBuffer = null;

  function getCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function ensureMusicGraph(c) {
    if (musicBus && doorFilter) return;
    doorFilter = c.createBiquadFilter();
    doorFilter.type = 'lowpass';
    doorFilter.frequency.value = isDoorOpen ? 4200 : 540;
    doorFilter.Q.value = 0.8;

    musicBus = c.createGain();
    musicBus.gain.value = muted ? 0.0001 : (isDoorOpen ? 0.42 : 0.3);

    doorFilter.connect(musicBus);
    musicBus.connect(c.destination);

    // Create soft pink-ish brush noise buffer once
    const len = c.sampleRate * 0.25;
    noiseBuffer = c.createBuffer(1, len, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (c.sampleRate * 0.055));
    }
  }

  function playBassNote(c, freq) {
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.42, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.62);

    osc.connect(gain);
    gain.connect(doorFilter);
    osc.start(now);
    osc.stop(now + 0.65);
  }

  function playRhodesChord(c, freqs) {
    const now = c.currentTime;
    freqs.forEach((f, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.018);

      gain.gain.setValueAtTime(0.0001, now + i * 0.018);
      gain.gain.linearRampToValueAtTime(0.095, now + i * 0.018 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.35);

      osc.connect(gain);
      gain.connect(doorFilter);
      osc.start(now + i * 0.018);
      osc.stop(now + 2.45);
    });
  }

  function playBrush(c, accent) {
    if (!noiseBuffer) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;

    const hp = c.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = accent ? 2600 : 1800;
    hp.Q.value = 1.2;

    const gain = c.createGain();
    gain.gain.setValueAtTime(accent ? 0.14 : 0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

    src.connect(hp);
    hp.connect(gain);
    gain.connect(doorFilter);
    src.start(now);
  }

  function tickMusic() {
    if (muted || !ctx || ctx.state !== 'running') return;
    ensureMusicGraph(ctx);

    const stepInBar = musicStep % 4;
    const barIdx = Math.floor(musicStep / 4) % CHORDS.length;

    // Walking bass every beat
    playBassNote(ctx, BASS_LINE[musicStep % BASS_LINE.length]);

    // Warm Rhodes chord on beat 1 (and soft syncopated stab on beat 3)
    if (stepInBar === 0) {
      playRhodesChord(ctx, CHORDS[barIdx]);
    } else if (stepInBar === 2 && barIdx % 2 === 1) {
      playRhodesChord(ctx, CHORDS[barIdx].slice(1, 4));
    }

    // Soft brushed snare on beats 2 & 4 (classic jazz swing)
    playBrush(ctx, stepInBar === 1 || stepInBar === 3);

    musicStep++;
  }

  // Real MP3 background track via <audio id="bg-music"> (synchronous play on user gesture)
  let bgAudio = null;
  let useMp3 = true;
  let mp3Initialized = false;
  let mp3MediaConnected = false;

  function ensureMp3() {
    if (mp3Initialized) return;
    mp3Initialized = true;
    bgAudio = document.getElementById('bg-music') || new Audio('assets/bg-music.mp3');
    bgAudio.loop = true;
    bgAudio.volume = muted ? 0 : (isDoorOpen ? 0.85 : 0.48);

    bgAudio.addEventListener('error', () => {
      useMp3 = false;
      bgAudio = null;
      if (!muted && !musicStarted) {
        startSynthLoop();
      }
    }, { once: true });
  }

  function startSynthLoop() {
    if (musicStarted || muted) return;
    const c = getCtx();
    if (!c) return;
    ensureMusicGraph(c);
    musicStarted = true;
    tickMusic();
    musicTimer = setInterval(tickMusic, 714);
  }

  function startMusicLoop() {
    if (muted) return;
    ensureMp3();
    if (useMp3 && bgAudio) {
      bgAudio.volume = mp3MediaConnected ? 1 : (isDoorOpen ? 0.85 : 0.48);
      if (bgAudio.paused) {
        const p = bgAudio.play();
        if (p && p.catch) p.catch(() => {});
      }
      return;
    }
    startSynthLoop();
  }

  function unlockAndStartMusic() {
    if (muted) return;
    // Call bgAudio.play() SYNCHRONOUSLY inside user gesture so Chrome/Edge never blocks it
    startMusicLoop();
    const c = getCtx();
    if (c && c.state === 'suspended') {
      c.resume().catch(() => {});
    }
  }

  window.addEventListener('pointerdown', unlockAndStartMusic, { passive: true });
  window.addEventListener('click', unlockAndStartMusic, { passive: true });
  window.addEventListener('keydown', unlockAndStartMusic, { passive: true });

  function playWhenReady(fn) {
    const c = getCtx();
    if (!c) return;
    if (c.state === 'suspended') {
      c.resume().then(() => {
        startMusicLoop();
        fn(c);
      }).catch(() => {});
    } else {
      startMusicLoop();
      fn(c);
    }
  }

  function tone(c, freq, duration, type = 'triangle', gainVal = 0.28, delay = 0, freqEnd = null) {
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function thud(c, delay = 0, pitch = 110, gainVal = 0.35) {
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.09);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  const SFX = {
    isMuted() {
      return muted;
    },
    setDoorOpen(open) {
      isDoorOpen = Boolean(open);
      if (useMp3 && bgAudio && !mp3MediaConnected && !muted) {
        bgAudio.volume = isDoorOpen ? 0.85 : 0.48;
      }
      if (ctx && doorFilter && musicBus && !muted) {
        const now = ctx.currentTime;
        // Sweep filter open when entering the club, muffle when outside the door
        doorFilter.frequency.cancelScheduledValues(now);
        doorFilter.frequency.exponentialRampToValueAtTime(isDoorOpen ? 4200 : 540, now + 0.9);
        musicBus.gain.cancelScheduledValues(now);
        musicBus.gain.linearRampToValueAtTime(isDoorOpen ? 0.44 : 0.3, now + 0.9);
      }
    },
    toggleMute() {
      muted = !muted;
      localStorage.setItem('bouncer_muted', muted ? '1' : '0');
      if (muted) {
        if (bgAudio) bgAudio.pause();
        if (musicBus && ctx) {
          musicBus.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08);
        }
      } else {
        ensureMp3();
        if (useMp3 && bgAudio) {
          bgAudio.volume = mp3MediaConnected ? 1 : (isDoorOpen ? 0.85 : 0.48);
          bgAudio.play().catch(() => {});
        }
        playWhenReady((c) => {
          ensureMusicGraph(c);
          musicBus.gain.setTargetAtTime(isDoorOpen ? 0.44 : 0.3, c.currentTime, 0.12);
          tone(c, 523.25, 0.12, 'triangle', 0.22, 0);
          tone(c, 659.25, 0.16, 'triangle', 0.22, 0.06);
        });
      }
      return muted;
    },
    approve() {
      playWhenReady((c) => {
        thud(c, 0, 125, 0.32);
        tone(c, 523.25, 0.18, 'triangle', 0.26, 0.03);
        tone(c, 659.25, 0.28, 'triangle', 0.28, 0.11);
      });
    },
    reject() {
      playWhenReady((c) => {
        thud(c, 0, 95, 0.36);
        tone(c, 195, 0.16, 'sawtooth', 0.16, 0.02, 145);
        tone(c, 150, 0.24, 'sawtooth', 0.16, 0.12, 108);
      });
    },
    examStart() {
      playWhenReady((c) => {
        tone(c, 329.63, 0.16, 'triangle', 0.24, 0);
        tone(c, 440.0, 0.18, 'triangle', 0.24, 0.09);
        tone(c, 554.37, 0.26, 'triangle', 0.26, 0.18);
      });
    },
    examCorrect() {
      playWhenReady((c) => {
        thud(c, 0, 130, 0.24);
        tone(c, 587.33, 0.14, 'triangle', 0.26, 0.02);
        tone(c, 880.0, 0.24, 'triangle', 0.26, 0.08);
      });
    },
    examFail() {
      playWhenReady((c) => {
        thud(c, 0, 85, 0.38);
        tone(c, 220, 0.2, 'sawtooth', 0.18, 0.02, 135);
        tone(c, 135, 0.38, 'sawtooth', 0.18, 0.16, 82);
      });
    },
    vipWin() {
      playWhenReady((c) => {
        thud(c, 0, 140, 0.32);
        const notes = [261.63, 329.63, 392.0, 493.88, 587.33];
        notes.forEach((n, idx) => {
          tone(c, n, 0.85, 'triangle', 0.2, 0.06 + idx * 0.075);
        });
        tone(c, 130.81, 0.95, 'sine', 0.28, 0.06);
      });
    },
    click() {
      playWhenReady((c) => {
        tone(c, 640, 0.055, 'triangle', 0.16, 0, 520);
      });
    }
  };

  global.BOUNCER_SFX = SFX;
})(window);
