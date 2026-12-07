// Tekel! Audio Engine: Upbeat Turkish Bazaar Groove + Cash Register Cha-Ching + Shutter Slam SFX
const SoundFX = (() => {
  let ctx = null;
  let sfxEnabled = true;
  let musicEnabled = true;
  let musicTimer = null;
  let step = 0;
  let musicMaster = null;

  // Cheerful, energetic 32-step commercial-street groove (D minor / F major bounce)
  const BASS = [
    146.8, null, 146.8, 220.0,  130.8, null, 130.8, 196.0,
    116.5, null, 116.5, 174.6,  110.0, null, 130.8, 164.8,
    174.6, null, 174.6, 261.6,  146.8, null, 174.6, 220.0,
    130.8, null, 146.8, 196.0,  110.0, 138.6, 164.8, 220.0
  ];
  const LEAD = [
    587.3, null, 659.3, 698.5,  659.3, null, 523.3, 440.0,
    466.2, null, 587.3, 659.3,  554.4, null, 440.0, null,
    698.5, null, 784.0, 880.0,  784.0, null, 698.5, 587.3,
    659.3, 698.5, 784.0, null,  659.3, 554.4, 587.3, null
  ];

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function getMaster() {
    const c = ensureCtx();
    if (!c) return null;
    if (!musicMaster) {
      musicMaster = c.createGain();
      musicMaster.gain.value = musicEnabled ? 0.25 : 0.0001;
      const lp = c.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 2600;
      musicMaster.connect(lp);
      lp.connect(c.destination);
    }
    return musicMaster;
  }

  function pluck(freq, dur, vol, type = "triangle") {
    const c = ensureCtx();
    const out = getMaster();
    if (!c || !out || !musicEnabled) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
    osc.connect(g); g.connect(out);
    osc.start(now); osc.stop(now + dur + 0.03);
  }

  function tickMusic() {
    if (!musicEnabled) return;
    const s = step % 32;
    if (BASS[s]) pluck(BASS[s], 0.22, 0.14, "sine");
    if (LEAD[s]) pluck(LEAD[s], 0.24, 0.075, "triangle");
    step = (step + 1) % 32;
  }

  function startMusic() {
    if (!musicEnabled || musicTimer) return;
    ensureCtx();
    tickMusic();
    musicTimer = setInterval(tickMusic, 220);
  }

  function stopMusic() {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }

  function tone(freq, dur, type = "sine", vol = 0.09, delay = 0) {
    if (!sfxEnabled) return;
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g); g.connect(c.destination);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function firstGesture() {
    if (musicEnabled) startMusic();
    window.removeEventListener("pointerdown", firstGesture);
    window.removeEventListener("keydown", firstGesture);
  }
  window.addEventListener("pointerdown", firstGesture, { passive: true });
  window.addEventListener("keydown", firstGesture, { passive: true });

  return {
    setEnabled(v) { sfxEnabled = Boolean(v); },
    isEnabled() { return sfxEnabled; },
    setMusicEnabled(v) {
      musicEnabled = Boolean(v);
      if (musicMaster && ctx) musicMaster.gain.setTargetAtTime(musicEnabled ? 0.25 : 0.0001, ctx.currentTime, 0.08);
      if (musicEnabled) startMusic(); else stopMusic();
    },
    isMusicEnabled() { return musicEnabled; },
    click() { tone(540, 0.05, "triangle", 0.07); },
    reject() {
      tone(220, 0.11, "sawtooth", 0.06, 0);
      tone(185, 0.14, "sawtooth", 0.06, 0.08);
    },
    // Cash Register Cha-Ching! (TEKEL!)
    chaChing() {
      tone(1046.5, 0.09, "triangle", 0.11, 0);
      tone(1318.5, 0.11, "triangle", 0.11, 0.06);
      tone(1568.0, 0.12, "triangle", 0.11, 0.12);
      tone(2093.0, 0.32, "sine", 0.10, 0.18);
    },
    solidProfit() {
      tone(587.3, 0.10, "triangle", 0.09, 0);
      tone(784.0, 0.16, "triangle", 0.09, 0.08);
      tone(987.8, 0.22, "sine", 0.08, 0.16);
    },
    clicheSlam() {
      tone(260, 0.18, "sawtooth", 0.07, 0);
      tone(190, 0.28, "sawtooth", 0.07, 0.14);
    },
    finishFanfare(win) {
      if (win) {
        [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.22, "triangle", 0.09, i * 0.08));
      } else {
        tone(340, 0.18, "triangle", 0.08, 0);
        tone(280, 0.26, "triangle", 0.08, 0.14);
      }
    },
    tick() { tone(880, 0.03, "sine", 0.03); }
  };
})();
