// TEKEL! — Core Game Controller (Daily Street, Endless Market, URL Challenge & Story Export)
(() => {
  const ROUND_SECONDS = 35;
  const TOTAL_ROUNDS = 5;

  const screens = {
    landing: document.getElementById("landingScreen"),
    game: document.getElementById("gameScreen"),
    summary: document.getElementById("summaryScreen")
  };

  const landingControls = document.getElementById("landingControls");
  const musicToggleLanding = document.getElementById("musicToggleLanding");
  const sfxToggleLanding = document.getElementById("sfxToggleLanding");
  const musicToggleGame = document.getElementById("musicToggleGame");
  const sfxToggleGame = document.getElementById("sfxToggleGame");

  const dailyNumberEl = document.getElementById("dailyNumber");
  const dailyStatusPill = document.getElementById("dailyStatusPill");
  const poolCountPill = document.getElementById("poolCountPill");
  const dailyCountdownText = document.getElementById("dailyCountdownText");
  const challengeBanner = document.getElementById("challengeBanner");
  const challengeBannerText = document.getElementById("challengeBannerText");
  const btnAcceptChallenge = document.getElementById("btnAcceptChallenge");

  const btnDaily = document.getElementById("btnDaily");
  const btnEndless = document.getElementById("btnEndless");
  const suggestForm = document.getElementById("suggestForm");
  const suggestInput = document.getElementById("suggestInput");
  const suggestMsg = document.getElementById("suggestMsg");

  // HUD & Dock
  const roundLabel = document.getElementById("roundLabel");
  const modeLabel = document.getElementById("modeLabel");
  const timerLabel = document.getElementById("timerLabel");
  const scoreLabel = document.getElementById("scoreLabel");
  const btnExitGame = document.getElementById("btnExitGame");
  const cashFill = document.getElementById("cashFill");
  const goalHint = document.getElementById("goalHint");
  const locTag = document.getElementById("locTag");
  const locEvent = document.getElementById("locEvent");
  const locRent = document.getElementById("locRent");
  const locPrompt = document.getElementById("locPrompt");
  const timerBarFill = document.getElementById("timerBarFill");
  const canvasOverlayMsg = document.getElementById("canvasOverlayMsg");

  const playPhase = document.getElementById("playPhase");
  const revealPhase = document.getElementById("revealPhase");
  const dockFeedback = document.getElementById("dockFeedback");
  const answerForm = document.getElementById("answerForm");
  const answerInput = document.getElementById("answerInput");
  const hintChips = document.getElementById("hintChips");

  const revealTier = document.getElementById("revealTier");
  const revealProfit = document.getElementById("revealProfit");
  const revealMetrics = document.getElementById("revealMetrics");
  const revealComment = document.getElementById("revealComment");
  const revealExamples = document.getElementById("revealExamples");
  const btnNextRound = document.getElementById("btnNextRound");

  // Summary
  const summaryBadge = document.getElementById("summaryBadge");
  const summaryScoreLine = document.getElementById("summaryScoreLine");
  const summaryRank = document.getElementById("summaryRank");
  const summaryDesc = document.getElementById("summaryDesc");
  const challengeResultBox = document.getElementById("challengeResultBox");
  const summaryEmojiGrid = document.getElementById("summaryEmojiGrid");
  const summaryBreakdown = document.getElementById("summaryBreakdown");
  const btnChallengeLink = document.getElementById("btnChallengeLink");
  const btnShareText = document.getElementById("btnShareText");
  const btnShareStory = document.getElementById("btnShareStory");
  const btnPlayAgain = document.getElementById("btnPlayAgain");
  const btnBackHome = document.getElementById("btnBackHome");
  const shareToast = document.getElementById("shareToast");

  let state = {
    mode: "daily", // "daily" | "endless" | "challenge"
    locations: [],
    roundIndex: 0,
    totalProfit: 0,
    streak: 0,
    activeEvent: null,
    timeLeft: ROUND_SECONDS,
    timerId: null,
    history: [],
    recentIds: [],
    incomingChallenge: null
  };

  function formatTL(val) {
    return `${Math.round(val).toLocaleString("tr-TR")} ₺`;
  }

  function showScreen(name) {
    Object.entries(screens).forEach(([k, el]) => { el.hidden = k !== name; });
    landingControls.hidden = name === "game";
  }

  function syncAudio() {
    const sfx = SoundFX.isEnabled();
    [sfxToggleLanding, sfxToggleGame].forEach((b) => {
      b.setAttribute("aria-pressed", String(sfx));
      b.textContent = sfx ? "🔊" : "🔇";
    });
    const mus = SoundFX.isMusicEnabled();
    [musicToggleLanding, musicToggleGame].forEach((b) => {
      b.setAttribute("aria-pressed", String(mus));
      b.style.opacity = mus ? "1" : "0.45";
    });
  }

  function showFloatingPill(text, duration = 1500) {
    canvasOverlayMsg.textContent = text;
    canvasOverlayMsg.hidden = false;
    clearTimeout(canvasOverlayMsg._t);
    canvasOverlayMsg._t = setTimeout(() => { canvasOverlayMsg.hidden = true; }, duration);
  }

  function getRankInfo(total) {
    if (total >= 850000) {
      return { badge: "👑", rank: "Piyasa Tekeli", desc: "Caddede rakibin kalmadı, her sokakta parayı kasa kasa topladın!" };
    }
    if (total >= 500000) {
      return { badge: "💼", rank: "Usta Esnaf", desc: "Piyasayı iyi okuyorsun, kiraları rahatça çıkarıp kârı cebe indirdin." };
    }
    if (total >= 250000) {
      return { badge: "🏪", rank: "Mahalle Girişimcisi", desc: "Bazı dükkanlar tuttu ama birkaç yerde rekabete yakalandın." };
    }
    return { badge: "📉", rank: "Kepenk İndirdi", desc: "Herkesin açtığı dükkanı açınca kâr eridi… Yarın yeni caddede şansını dene!" };
  }

  function getDailyStorageKey() {
    return `tekel_daily_${getDailyInfo().dateKey}`;
  }

  function loadDaily() {
    try {
      const r = localStorage.getItem(getDailyStorageKey());
      return r ? JSON.parse(r) : null;
    } catch { return null; }
  }

  function saveDaily(payload) {
    try { localStorage.setItem(getDailyStorageKey(), JSON.stringify(payload)); } catch {}
  }

  function updateLanding() {
    const { dayIndex } = getDailyInfo();
    dailyNumberEl.textContent = `#${dayIndex}`;
    poolCountPill.textContent = `${LOCATIONS_POOL.length} LOKASYON`;
    const saved = loadDaily();
    dailyStatusPill.textContent = saved ? `TAMAMLANDI · ${Math.round(saved.totalProfit / 1000)}K ₺` : "GÜNLÜK";
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const diff = Math.max(0, midnight - now);
    dailyCountdownText.textContent = `Yeni cadde: ${Math.floor(diff / 3600000)} sa ${Math.floor((diff % 3600000) / 60000)} dk sonra`;
  }

  function startGame(mode) {
    SoundFX.click();
    clearInterval(state.timerId);

    if (mode === "daily") {
      const saved = loadDaily();
      if (saved) {
        state.mode = "daily";
        state.totalProfit = saved.totalProfit;
        state.history = saved.history;
        state.locations = getDailyLocations();
        renderSummary();
        return;
      }
      state.locations = getDailyLocations();
    } else if (mode === "challenge" && state.incomingChallenge) {
      state.locations = state.incomingChallenge.locIndexes.map((i) => LOCATIONS_POOL[i]).filter(Boolean);
      if (state.locations.length < 5) state.locations = getDailyLocations();
    } else {
      state.locations = getRandomLocations(state.recentIds);
      state.recentIds = [...state.recentIds.slice(-15), ...state.locations.map((l) => l.id)];
    }

    state.mode = mode;
    state.roundIndex = 0;
    state.totalProfit = 0;
    state.streak = 0;
    state.history = [];
    resetCommentHistory();
    showScreen("game");
    startRound();
  }

  function updateCashHUD(bump = false) {
    scoreLabel.textContent = formatTL(state.totalProfit);
    if (bump) {
      scoreLabel.classList.remove("bump");
      void scoreLabel.offsetWidth;
      scoreLabel.classList.add("bump");
      setTimeout(() => scoreLabel.classList.remove("bump"), 260);
    }
    const pct = Math.min(100, (state.totalProfit / 1000000) * 100);
    cashFill.style.width = `${pct}%`;
    cashFill.classList.toggle("gold", state.totalProfit >= 850000);

    if (state.totalProfit >= 850000) {
      goalHint.textContent = "👑 PİYASA TEKELİ OLDUN!";
      goalHint.classList.add("reached");
    } else if (state.totalProfit >= 500000) {
      goalHint.textContent = `💼 Usta Esnaf oldun! 👑 Tekel için kalan: ${formatTL(850000 - state.totalProfit)}`;
      goalHint.classList.add("reached");
    } else {
      goalHint.textContent = `🎯 500K ₺ Usta Esnaf (kalan: ${formatTL(500000 - state.totalProfit)}) · 850K ₺ Tekel`;
      goalHint.classList.remove("reached");
    }
  }

  function startRound() {
    clearInterval(state.timerId);
    const loc = state.locations[state.roundIndex];
    state.timeLeft = ROUND_SECONDS;

    const { dayIndex } = getDailyInfo();
    const eventSeed = state.mode === "endless" ? Math.floor(Math.random() * 999) : (dayIndex * 37 + state.roundIndex * 11);
    state.activeEvent = getEventForLocation(loc, eventSeed);

    roundLabel.textContent = `Dükkan ${state.roundIndex + 1}/${TOTAL_ROUNDS}`;
    if (state.mode === "daily") modeLabel.textContent = `GÜNÜN CADDESİ #${dayIndex}`;
    else if (state.mode === "challenge") modeLabel.textContent = `⚔️ MEYDAN OKUMA (${Math.round(state.incomingChallenge.targetProfit / 1000)}K ₺)`;
    else modeLabel.textContent = "SONSUZ PİYASA";

    updateCashHUD();
    locTag.textContent = loc.tag;
    locEvent.textContent = state.activeEvent.label;
    locRent.textContent = `Kira: ${loc.rent}`;
    locPrompt.textContent = loc.prompt;

    StreetScene.setRoundReady();

    playPhase.hidden = false;
    revealPhase.hidden = true;
    dockFeedback.className = "dock-hint";
    dockFeedback.textContent = "Buraya kimsenin açmadığı ama tutacak bir dükkan/iş yaz:";
    answerInput.value = "";
    hintChips.innerHTML = `
      <span class="hint-chip">💡 ${loc.audienceHint}</span>
      <span class="hint-chip">⚡ ${state.activeEvent.hint}</span>
    `;

    setTimeout(() => answerInput.focus(), 60);

    updateTimerUI();
    state.timerId = setInterval(() => {
      state.timeLeft -= 1;
      updateTimerUI();
      if (state.timeLeft <= 5 && state.timeLeft > 0) SoundFX.tick();
      if (state.timeLeft <= 0) {
        clearInterval(state.timerId);
        handleTimeout(loc);
      }
    }, 1000);
  }

  function updateTimerUI() {
    timerLabel.textContent = `${state.timeLeft} sn`;
    timerLabel.classList.toggle("urgent", state.timeLeft <= 5);
    timerBarFill.style.width = `${(state.timeLeft / ROUND_SECONDS) * 100}%`;
    timerBarFill.classList.toggle("danger", state.timeLeft <= 6);
  }

  function handleTimeout(loc) {
    SoundFX.clicheSlam();
    state.streak = 0;
    const res = {
      tier: "cliche",
      profit: 0,
      emoji: "⬜",
      badge: "⏰ DÜKKANI AÇAMADIN",
      comment: "Süre doldu, dükkanı başkası tuttu! +0 ₺"
    };
    finalizeRound(loc, "(Boş kaldı)", res);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const val = answerInput.value.trim();
    const loc = state.locations[state.roundIndex];
    const evalRes = evaluateBusinessIdea(val, loc, state.activeEvent);

    if (!evalRes.accepted) {
      SoundFX.reject();
      dockFeedback.className = "dock-hint error";
      dockFeedback.textContent = evalRes.reason;
      showFloatingPill("❌ Olmadı — başka iş dene!", 1200);
      answerInput.classList.remove("shake");
      void answerInput.offsetWidth;
      answerInput.classList.add("shake");
      answerInput.select();
      return;
    }

    clearInterval(state.timerId);

    // Speed & Streak Bonuses
    let speedBonus = 0;
    let streakBonus = 0;
    if (evalRes.tier === "tekel" || evalRes.tier === "solid") {
      state.streak += 1;
      if (state.streak === 2) streakBonus = 20000;
      else if (state.streak === 3) streakBonus = 35000;
      else if (state.streak >= 4) streakBonus = 50000;
    } else {
      state.streak = 0;
    }

    if (evalRes.tier !== "cliche" && state.timeLeft >= 20) {
      speedBonus = 15000;
    }

    const totalRoundProfit = evalRes.profit + (evalRes.eventBonus || 0) + speedBonus + streakBonus;
    finalizeRound(loc, val, {
      ...evalRes,
      baseProfit: evalRes.profit,
      profit: totalRoundProfit,
      speedBonus,
      streakBonus,
      streakCount: state.streak
    });
  }

  function finalizeRound(loc, answerText, res) {
    state.totalProfit += res.profit;
    state.history.push({ loc, answer: answerText, ...res });
    updateCashHUD(res.profit > 0);

    StreetScene.setShopResult(res.tier, answerText, res.profit);

    if (res.tier === "tekel") {
      SoundFX.chaChing();
      showFloatingPill(`👑 PİYASA TEKELİ! +${formatTL(res.profit)}`);
    } else if (res.tier === "solid") {
      SoundFX.solidProfit();
      showFloatingPill(`📈 SAĞLAM CİRO · +${formatTL(res.profit)}`);
    } else if (res.tier === "mid") {
      SoundFX.solidProfit();
      showFloatingPill(`💡 FARKLI HAMLE · +${formatTL(res.profit)}`);
    } else {
      SoundFX.clicheSlam();
      showFloatingPill(`🐑 REKABETTEN EZİLDİN · +${formatTL(res.profit)}`);
    }

    playPhase.hidden = true;
    revealPhase.hidden = false;
    revealTier.textContent = res.badge;
    revealProfit.textContent = `+${formatTL(res.profit)}`;
    revealProfit.className = "reveal-profit";
    if (res.tier === "mid") revealProfit.classList.add("mid");
    else if (res.tier === "cliche") revealProfit.classList.add("low");

    const pills = [];
    if (res.metrics) {
      pills.push(`<span class="metric-pill">👥 ~${res.metrics.customers} müşteri/gün</span>`);
      const rivalCls = res.metrics.rivals >= 6 ? "metric-pill warn" : "metric-pill";
      const rivalText = res.metrics.rivals === 0 ? "0 rakip (Tekel!)" : `${res.metrics.rivals} rakip`;
      pills.push(`<span class="${rivalCls}">⚔️ ${rivalText}</span>`);
      pills.push(`<span class="metric-pill">📊 ${res.metrics.rentMultiple}x kira</span>`);
    }
    if (res.eventBonus > 0) pills.push(`<span class="metric-pill bonus">✨ Olay Bonusu +${Math.round(res.eventBonus / 1000)}K</span>`);
    if (res.speedBonus > 0) pills.push(`<span class="metric-pill bonus">⚡ Hızlı Karar +${Math.round(res.speedBonus / 1000)}K</span>`);
    if (res.streakBonus > 0) pills.push(`<span class="metric-pill bonus">🔥 ${res.streakCount}x Seri +${Math.round(res.streakBonus / 1000)}K</span>`);
    revealMetrics.innerHTML = pills.join("");

    revealComment.textContent = res.comment;
    revealExamples.innerHTML = `<strong>Bu lokasyondaki efsane dükkânlar:</strong> ${loc.showcase.join(" · ")}`;
    btnNextRound.textContent = state.roundIndex >= TOTAL_ROUNDS - 1 ? "Bilançoyu Gör →" : "Sonraki Lokasyon →";
  }

  function nextRound() {
    SoundFX.click();
    if (state.roundIndex >= TOTAL_ROUNDS - 1) {
      finishGame();
      return;
    }
    state.roundIndex += 1;
    startRound();
  }

  function finishGame() {
    SoundFX.finishFanfare(state.totalProfit >= 500000);
    if (state.totalProfit >= 500000) StreetScene.spawnMoney(30, true);
    if (state.mode === "daily") {
      saveDaily({ totalProfit: state.totalProfit, history: state.history });
      updateLanding();
    }
    renderSummary();
  }

  function renderSummary() {
    showScreen("summary");
    shareToast.hidden = true;
    const rank = getRankInfo(state.totalProfit);
    summaryBadge.textContent = rank.badge;
    summaryScoreLine.textContent = `Toplam Net Kâr: ${formatTL(state.totalProfit)}`;
    summaryRank.textContent = rank.rank;
    summaryDesc.textContent = rank.desc;
    summaryEmojiGrid.textContent = state.history.map((h) => h.emoji).join("");

    if (state.mode === "challenge" && state.incomingChallenge) {
      const opp = state.incomingChallenge.targetProfit;
      const diff = state.totalProfit - opp;
      challengeResultBox.hidden = false;
      if (diff > 0) {
        challengeResultBox.innerHTML = `<strong>🏆 MEYDAN OKUMAYI KAZANDIN!</strong><br/>Sen: <strong>${formatTL(state.totalProfit)}</strong> · Arkadaşın: <strong>${formatTL(opp)}</strong> (+${formatTL(diff)} fark!)`;
      } else if (diff === 0) {
        challengeResultBox.innerHTML = `<strong>🤝 BERABERE!</strong><br/>İkiniz de <strong>${formatTL(state.totalProfit)}</strong> ciro yaptınız!`;
      } else {
        challengeResultBox.innerHTML = `<strong>😅 ARKADAŞIN KAZANDI!</strong><br/>Sen: <strong>${formatTL(state.totalProfit)}</strong> · Arkadaşın: <strong>${formatTL(opp)}</strong>`;
      }
    } else {
      challengeResultBox.hidden = true;
    }

    summaryBreakdown.innerHTML = "";
    state.history.forEach((h, i) => {
      const div = document.createElement("div");
      div.className = "breakdown-item";
      div.innerHTML = `
        <div class="breakdown-item-q">${i + 1}. ${h.loc.tag} → "${h.answer}"</div>
        <div class="breakdown-item-meta">${h.emoji} ${h.badge} · <strong>+${formatTL(h.profit)}</strong></div>
      `;
      summaryBreakdown.appendChild(div);
    });

    btnPlayAgain.textContent = state.mode === "daily" ? "Sonsuz Piyasa Oyna" : "Yeni 5 Lokasyon";
  }

  async function copyChallengeLink() {
    SoundFX.click();
    const idxs = state.locations.map((l) => LOCATIONS_POOL.findIndex((x) => x.id === l.id)).filter((i) => i >= 0);
    const base = `${window.location.origin}${window.location.pathname}`;
    const url = `${base}?c=${idxs.join("-")}&p=${state.totalProfit}`;
    const text = `⚔️ Esnaf Online Meydan Okuması\n5 lokasyonda ${formatTL(state.totalProfit)} net kâr yaptım. Aynı 5 caddede beni geçebilir misin? 👇\n${url}`;
    try {
      await navigator.clipboard.writeText(text);
      shareToast.textContent = "⚔️ Meydan okuma linki kopyalandı! WhatsApp'tan atabilirsin.";
    } catch { shareToast.textContent = url; }
    shareToast.hidden = false;
  }

  async function copyShareText() {
    SoundFX.click();
    const { dayIndex } = getDailyInfo();
    const rank = getRankInfo(state.totalProfit);
    const grid = state.history.map((h) => h.emoji).join("");
    const head = state.mode === "daily" ? `🏪 Esnaf Online #${dayIndex}` : "🏪 Esnaf Online (Sonsuz Piyasa)";
    const text = `${head}\n${grid} · ${formatTL(state.totalProfit)}\n${rank.badge} ${rank.rank}\n"Sıradan esnaf olma, caddenin boşluğunu kap!"\n${window.location.origin}`;
    try {
      await navigator.clipboard.writeText(text);
      shareToast.textContent = "Sonuç kopyalandı! X veya WhatsApp'ta paylaşabilirsin.";
    } catch { shareToast.textContent = text; }
    shareToast.hidden = false;
  }

  function exportStoryCard() {
    SoundFX.click();
    const c = document.createElement("canvas");
    c.width = 1080; c.height = 1920;
    const x = c.getContext("2d");

    const bg = x.createLinearGradient(0, 0, 0, 1920);
    bg.addColorStop(0, "#1c3347"); bg.addColorStop(0.55, "#28584a"); bg.addColorStop(1, "#e2a22b");
    x.fillStyle = bg; x.fillRect(0, 0, 1080, 1920);

    x.fillStyle = "#faf6ec"; x.strokeStyle = "#1e1b18"; x.lineWidth = 8;
    x.beginPath(); x.roundRect(90, 260, 900, 1360, 44); x.fill(); x.stroke();

    x.textAlign = "center"; x.fillStyle = "#1e1b18";
    x.font = "96px Georgia"; x.fillText("🏪", 540, 405);
    x.font = "bold 76px Georgia"; x.fillText("ESNAF ONLİNE", 540, 510);
    x.font = "italic 30px Georgia"; x.fillStyle = "#59524a";
    x.fillText("sıradan esnaf olma, caddenin boşluğunu kap", 540, 570);

    const { dayIndex } = getDailyInfo();
    const rank = getRankInfo(state.totalProfit);
    x.font = "bold 28px system-ui, sans-serif"; x.fillStyle = "#1f7a4c";
    x.fillText(state.mode === "daily" ? `GÜNÜN CADDESİ #${dayIndex}` : "SONSUZ PİYASA", 540, 645);

    x.font = "120px Georgia"; x.fillText(rank.badge, 540, 815);
    x.font = "bold 70px Georgia"; x.fillStyle = "#1e1b18"; x.fillText(rank.rank, 540, 920);
    x.font = "900 58px system-ui, sans-serif"; x.fillStyle = "#1f7a4c";
    x.fillText(formatTL(state.totalProfit), 540, 1015);

    const cols = { "🟩": "#1f7a4c", "🟧": "#e07a2f", "🟨": "#e2a22b", "⬜": "#c4beb2" };
    const sx = 540 - (5 * 105 - 15) / 2;
    state.history.forEach((h, i) => {
      x.fillStyle = cols[h.emoji]; x.strokeStyle = "#1e1b18"; x.lineWidth = 5;
      x.beginPath(); x.roundRect(sx + i * 105, 1130, 90, 90, 18); x.fill(); x.stroke();
      x.fillStyle = "#fff"; x.font = "bold 26px system-ui, sans-serif";
      x.fillText(`${Math.round(h.profit / 1000)}K`, sx + i * 105 + 45, 1185);
    });

    x.fillStyle = "#59524a"; x.font = "bold 30px system-ui, sans-serif";
    x.fillText(window.location.host || "esnafonline.vercel.app", 540, 1540);

    const a = document.createElement("a");
    a.download = `esnaf-online-${dayIndex}.png`;
    a.href = c.toDataURL("image/png");
    a.click();
    shareToast.textContent = "📸 Hikâye kartı PNG olarak indirildi!";
    shareToast.hidden = false;
  }

  function checkIncomingChallenge() {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("c");
    const pr = Number(p.get("p"));
    if (!c || Number.isNaN(pr)) return;
    const idxs = c.split("-").map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < LOCATIONS_POOL.length);
    if (idxs.length === 5) {
      state.incomingChallenge = { locIndexes: idxs, targetProfit: Math.max(0, pr) };
      challengeBannerText.textContent = `⚔️ Bir arkadaşın sana meydan okudu! Kârı: ${formatTL(state.incomingChallenge.targetProfit)}`;
      challengeBanner.hidden = false;
    }
  }

  // Events
  sfxToggleLanding.addEventListener("click", () => { SoundFX.setEnabled(!SoundFX.isEnabled()); syncAudio(); if (SoundFX.isEnabled()) SoundFX.click(); });
  sfxToggleGame.addEventListener("click", () => { SoundFX.setEnabled(!SoundFX.isEnabled()); syncAudio(); if (SoundFX.isEnabled()) SoundFX.click(); });
  musicToggleLanding.addEventListener("click", () => { SoundFX.setMusicEnabled(!SoundFX.isMusicEnabled()); syncAudio(); });
  musicToggleGame.addEventListener("click", () => { SoundFX.setMusicEnabled(!SoundFX.isMusicEnabled()); syncAudio(); });

  btnDaily.addEventListener("click", () => startGame("daily"));
  btnEndless.addEventListener("click", () => startGame("endless"));
  btnAcceptChallenge.addEventListener("click", () => startGame("challenge"));
  btnExitGame.addEventListener("click", () => { SoundFX.click(); clearInterval(state.timerId); showScreen("landing"); });
  answerForm.addEventListener("submit", handleSubmit);
  btnNextRound.addEventListener("click", nextRound);
  btnChallengeLink.addEventListener("click", copyChallengeLink);
  btnShareText.addEventListener("click", copyShareText);
  btnShareStory.addEventListener("click", exportStoryCard);
  btnPlayAgain.addEventListener("click", () => startGame("endless"));
  btnBackHome.addEventListener("click", () => { SoundFX.click(); updateLanding(); showScreen("landing"); });

  suggestForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = suggestInput.value.trim();
    if (val.length < 8) { suggestMsg.textContent = "Biraz daha detaylı bir lokasyon yaz!"; suggestMsg.hidden = false; return; }
    try {
      const s = JSON.parse(localStorage.getItem("tekel_suggestions") || "[]");
      s.push({ text: val, at: new Date().toISOString() });
      localStorage.setItem("tekel_suggestions", JSON.stringify(s));
    } catch {}
    SoundFX.chaChing();
    suggestInput.value = "";
    suggestMsg.textContent = "Harika lokasyon! Önerin kaydedildi 🏪";
    suggestMsg.hidden = false;
  });

  syncAudio();
  updateLanding();
  checkIncomingChallenge();
  setInterval(updateLanding, 60000);
})();
