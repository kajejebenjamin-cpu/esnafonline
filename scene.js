// Lush Living Turkish Çarşı Boulevard (Kadıköy / İstiklal style) — Tram, Delivery Scooter, Rival Copycats & Customer Queue
const StreetScene = (() => {
  const canvas = document.getElementById("streetCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0, h = 0, dpr = 1, t = 0;
  let shopState = "open_empty"; // "open_empty" | "cliche" | "mid" | "solid" | "tekel"
  let shopSignText = "SENİN TEZGÂHIN";
  let queueTarget = 0;
  let queueCount = 0;
  let shutterDrop = 0;
  let targetShutter = 0;
  let shakeMag = 0;

  const bills = [];
  const passers = Array.from({ length: 8 }, (_, i) => ({
    x: Math.random(),
    dir: i % 2 === 0 ? 1 : -1,
    speed: 0.016 + Math.random() * 0.018,
    color: ["#2f5d62", "#c84b31", "#3a6b35", "#6b4c7a", "#d97706", "#2c4975"][i % 6],
    hasBag: i % 2 === 0,
    phase: i * 1.7
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function setRoundReady() {
    shopState = "open_empty";
    shopSignText = "SENİN TEZGÂHIN";
    queueTarget = 0;
    targetShutter = 0;
  }

  function setShopResult(tier, signName) {
    shopState = tier;
    shopSignText = (signName || "TEZGÂH").toUpperCase().slice(0, 18);
    if (tier === "tekel") {
      queueTarget = 9;
      targetShutter = 0;
      spawnMoney(28, true);
    } else if (tier === "solid") {
      queueTarget = 5;
      targetShutter = 0;
      spawnMoney(14, false);
    } else if (tier === "mid") {
      queueTarget = 3;
      targetShutter = 0;
      spawnMoney(8, false);
    } else {
      queueTarget = 0;
      targetShutter = 0.88;
      shakeMag = 7.5;
    }
  }

  function spawnMoney(count = 16, gold = false) {
    for (let i = 0; i < count; i++) {
      bills.push({
        x: w * 0.5 + (Math.random() - 0.5) * 150,
        y: h * 0.50,
        vx: (Math.random() - 0.5) * 4.4,
        vy: -2.4 - Math.random() * 3.5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.16,
        life: 1,
        text: gold && i % 2 === 0 ? "👑" : "₺"
      });
    }
  }

  function drawSky(horizonY) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);
    sky.addColorStop(0, "#1c2d42");
    sky.addColorStop(0.42, "#516c85");
    sky.addColorStop(0.78, "#d88a62");
    sky.addColorStop(1, "#fbd692");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 14);

    // Warm golden-hour sun halo
    const sx = w * 0.76, sy = horizonY * 0.48;
    const glow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 130);
    glow.addColorStop(0, "rgba(255, 250, 215, 0.95)");
    glow.addColorStop(0.35, "rgba(255, 215, 140, 0.42)");
    glow.addColorStop(1, "rgba(255, 195, 110, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 130, 0, Math.PI * 2); ctx.fill();

    // Soft clouds
    ctx.fillStyle = "rgba(255, 245, 228, 0.36)";
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (10 + i * 4) + i * w * 0.36) % (w + 260)) - 130;
      const cy = horizonY * (0.24 + i * 0.17);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 68 + i * 16, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 30, cy - 8, 38, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHistoricBuilding(x, groundY, bw, bh, wallColor, signBg, signLabel, s, isRivalFlash = false) {
    const top = groundY - bh + 14 * s;
    ctx.save();
    // Building body
    ctx.fillStyle = wallColor;
    ctx.strokeStyle = "#1e1b18";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - bw / 2, top, bw, bh, [8, 8, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Roof cornice
    ctx.fillStyle = "#5a392c";
    ctx.fillRect(x - bw / 2 - 3, top - 4 * s, bw + 6, 6 * s);

    // Upper floor warm arched windows + tiny wrought-iron balconies
    const cols = 2;
    const winW = bw * 0.24;
    const winH = 22 * s;
    for (let c = 0; c < cols; c++) {
      const wx = x - bw * 0.24 + c * bw * 0.48;
      const wy = top + 14 * s;
      ctx.fillStyle = "#ffe6a3";
      ctx.beginPath();
      ctx.roundRect(wx - winW / 2, wy, winW, winH, [8, 8, 0, 0]);
      ctx.fill();
      ctx.stroke();
      // Balcony rail
      ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 1.6;
      ctx.strokeRect(wx - winW * 0.62, wy + winH - 5 * s, winW * 1.24, 6 * s);
    }

    // Ground floor signboard
    const sY = groundY - 48 * s;
    ctx.fillStyle = isRivalFlash && Math.sin(t * 10) > 0 ? "#ff4d40" : signBg;
    ctx.beginPath();
    ctx.roundRect(x - bw * 0.44, sY, bw * 0.88, 18 * s, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fffdf8";
    ctx.font = `900 ${Math.round(8.5 * s)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(signLabel, x, sY + 12 * s);

    // Ground floor shop window
    ctx.fillStyle = "#2f4152";
    ctx.fillRect(x - bw * 0.36, sY + 21 * s, bw * 0.72, 34 * s);
    ctx.strokeRect(x - bw * 0.36, sY + 21 * s, bw * 0.72, 34 * s);
    ctx.restore();
  }

  function drawNostalgicTram(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(18, 12, 8, 0.3)";
    ctx.beginPath(); ctx.ellipse(0, 12, 46, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Classic Istiklal Red Tram
    ctx.fillStyle = "#c93b2b"; ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-42, -26, 84, 34, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f7f1e3"; ctx.fillRect(-40, -20, 80, 14);
    // Warm lit windows
    ctx.fillStyle = "#ffe8a3";
    for (let wx = -32; wx <= 24; wx += 18) {
      ctx.fillRect(wx, -18, 12, 10);
    }
    // Roof pantograph
    ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(0, -38); ctx.lineTo(6, -26); ctx.stroke();
    ctx.restore();
  }

  function drawDeliveryScooter(x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    const vib = Math.sin(t * 24) * 0.8;
    ctx.translate(0, vib);
    // Wheels
    ctx.fillStyle = "#1e1b18";
    ctx.beginPath(); ctx.arc(-14, 6, 6, 0, Math.PI * 2); ctx.arc(14, 6, 6, 0, Math.PI * 2); ctx.fill();
    // Scooter body
    ctx.fillStyle = "#e03a2f"; ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.roundRect(-16, -6, 30, 10, 4); ctx.fill(); ctx.stroke();
    // Delivery box on back
    ctx.fillStyle = "#e2a22b";
    ctx.fillRect(-22, -20, 15, 14); ctx.strokeRect(-22, -20, 15, 14);
    // Rider
    ctx.fillStyle = "#243b55";
    ctx.beginPath(); ctx.roundRect(-4, -20, 11, 14, 4); ctx.fill();
    ctx.fillStyle = "#faf6ec";
    ctx.beginPath(); ctx.arc(2, -25, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Headlight glow
    ctx.fillStyle = "rgba(255, 240, 165, 0.55)";
    ctx.beginPath(); ctx.moveTo(15, -4); ctx.lineTo(38, -10); ctx.lineTo(38, 4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawMiniPerson(x, y, color, s, facing = 1, bobPhase = 0, hasBag = false) {
    const bob = Math.abs(Math.sin(t * 7 + bobPhase)) * 3 * s;
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(s * facing, s);
    ctx.fillStyle = "rgba(18, 12, 8, 0.3)";
    ctx.beginPath(); ctx.ellipse(0, 14 + bob / s, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-8, -8, 16, 20, 6); ctx.fill(); ctx.stroke();
    if (hasBag) {
      ctx.fillStyle = "#e2a22b";
      ctx.fillRect(7, 2, 7, 9); ctx.strokeRect(7, 2, 7, 9);
    }
    ctx.fillStyle = "#f2cfa9";
    ctx.beginPath(); ctx.arc(0, -16, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#261b16";
    ctx.beginPath(); ctx.arc(0, -18, 8, Math.PI, 0); ctx.fill();
    ctx.restore();
  }

  function drawBoulevard(horizonY) {
    const isDesktop = w >= 720;
    const s = Math.max(0.88, Math.min(1.38, Math.min(w / 500, h / 560)));
    const groundY = isDesktop ? Math.min(h * 0.62, horizonY + 158) : Math.min(h * 0.58, horizonY + 114);

    // Warm cobblestone sidewalk + boulevard road
    ctx.fillStyle = "#dfd2bc";
    ctx.fillRect(0, horizonY + 6, w, groundY - horizonY + 34);
    // Perspective cobblestone lines
    ctx.strokeStyle = "rgba(90, 72, 54, 0.14)"; ctx.lineWidth = 1;
    for (let y = horizonY + 20; y < groundY + 22; y += 14) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    ctx.fillStyle = "#4d525b";
    ctx.fillRect(0, groundY + 18 * s, w, h - groundY);
    // Tram rails + dashed lane
    ctx.strokeStyle = "rgba(255, 245, 220, 0.42)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 32 * s); ctx.lineTo(w, groundY + 32 * s);
    ctx.moveTo(0, groundY + 40 * s); ctx.lineTo(w, groundY + 40 * s);
    ctx.stroke();

    const centerX = w / 2;
    const shopW = 172 * s;
    const shopH = 114 * s;
    const shopTop = groundY - shopH + 14 * s;

    // Historic multi-story colorful Istanbul Çarşı buildings left & right!
    const isCliche = shopState === "cliche";
    drawHistoricBuilding(
      centerX - shopW * 1.12, groundY, 134 * s, 148 * s,
      isCliche ? "#f4d2cb" : "#e8c4a2",
      isCliche ? "#c93b2b" : "#3a5a78",
      isCliche ? "ÇİĞKÖFTECİ #1" : "MANAV & ŞARKÜTERİ",
      s, isCliche
    );
    drawHistoricBuilding(
      centerX + shopW * 1.12, groundY, 134 * s, 148 * s,
      isCliche ? "#f4d2cb" : "#d2dec8",
      isCliche ? "#c93b2b" : "#6b4c7a",
      isCliche ? "KAHVECİ #2" : "KADIKÖY PASAF",
      s, isCliche
    );
    if (isDesktop) {
      drawHistoricBuilding(centerX - shopW * 2.02, groundY, 126 * s, 136 * s, "#d8c8de", "#4a6650", "KİTABEVİ", s, false);
      drawHistoricBuilding(centerX + shopW * 2.02, groundY, 126 * s, 136 * s, "#f0ddb8", "#8a4b38", "FIRIN", s, false);
    }

    // Overhead festive Istanbul street string lights across the boulevard!
    ctx.strokeStyle = "rgba(30, 22, 18, 0.55)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, shopTop - 16 * s);
    ctx.quadraticCurveTo(w * 0.5, shopTop + 14 * s, w, shopTop - 16 * s);
    ctx.stroke();
    const bulbCount = isDesktop ? 13 : 8;
    for (let i = 1; i < bulbCount; i++) {
      const u = i / bulbCount;
      const bx = w * u;
      const by = (1 - u) * (1 - u) * (shopTop - 16 * s) + 2 * (1 - u) * u * (shopTop + 14 * s) + u * u * (shopTop - 16 * s);
      const bGlow = ctx.createRadialGradient(bx, by + 4, 1, bx, by + 4, 15);
      bGlow.addColorStop(0, "rgba(255, 232, 155, 0.85)");
      bGlow.addColorStop(1, "rgba(255, 195, 95, 0)");
      ctx.fillStyle = bGlow; ctx.beginPath(); ctx.arc(bx, by + 4, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff8dc"; ctx.beginPath(); ctx.arc(bx, by + 4, 3.2, 0, Math.PI * 2); ctx.fill();
    }

    // ===== CENTRAL HERO STOREFRONT: YOUR TEZGÂH! =====
    if (shopState === "tekel") {
      const aura = ctx.createRadialGradient(centerX, shopTop + shopH / 2, 20, centerX, shopTop + shopH / 2, 185 * s);
      aura.addColorStop(0, "rgba(255, 214, 90, 0.62)");
      aura.addColorStop(1, "rgba(255, 214, 90, 0)");
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(centerX, shopTop + shopH / 2, 185 * s, 0, Math.PI * 2); ctx.fill();
    }

    ctx.fillStyle = shopState === "tekel" ? "#fff6db" : "#faf6ec";
    ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(centerX - shopW / 2, shopTop, shopW, shopH, [12, 12, 0, 0]); ctx.fill(); ctx.stroke();

    // Potted olive plants flanking your shop entrance
    [centerX - shopW * 0.48, centerX + shopW * 0.48].forEach((px) => {
      ctx.fillStyle = "#b55239";
      ctx.fillRect(px - 6 * s, groundY + 2 * s, 12 * s, 12 * s);
      ctx.fillStyle = "#3a7a47";
      ctx.beginPath(); ctx.arc(px, groundY - 3 * s, 9 * s, 0, Math.PI * 2); ctx.fill();
    });

    // Dynamic Signboard with player's shop name
    const signColor = shopState === "tekel" ? "#e2a22b" : shopState === "solid" ? "#1f7a4c" : isCliche ? "#c93b2b" : "#243b55";
    ctx.fillStyle = signColor;
    ctx.beginPath(); ctx.roundRect(centerX - shopW * 0.45, shopTop + 8 * s, shopW * 0.9, 25 * s, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shopState === "tekel" ? "#1e1b18" : "#fffdf8";
    ctx.font = `900 ${Math.round(11 * s)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(shopSignText, centerX, shopTop + 24 * s);

    // Striped Awning
    const awnY = shopTop + 35 * s;
    const stripeCount = 6;
    const stW = (shopW * 0.92) / stripeCount;
    const awnMain = isCliche ? "#c93b2b" : shopState === "tekel" ? "#e2a22b" : "#1f7a4c";
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? awnMain : "#faf6ec";
      ctx.fillRect(centerX - shopW * 0.46 + i * stW, awnY, stW, 14 * s);
    }
    ctx.strokeRect(centerX - shopW * 0.46, awnY, shopW * 0.92, 14 * s);

    // Shop Window & Warm Interior
    const winY = awnY + 16 * s;
    const winH = shopH - 54 * s;
    ctx.fillStyle = shopState === "tekel" ? "#ffe699" : "#a8d8ea";
    ctx.fillRect(centerX - shopW * 0.4, winY, shopW * 0.8, winH);
    ctx.strokeRect(centerX - shopW * 0.4, winY, shopW * 0.8, winH);

    // Animated Iron Shutter (DEVREDİLİR on cliché!)
    shutterDrop += (targetShutter - shutterDrop) * 0.14;
    if (shutterDrop > 0.02) {
      const shH = winH * shutterDrop;
      ctx.fillStyle = "#8a9096";
      ctx.fillRect(centerX - shopW * 0.4, winY, shopW * 0.8, shH);
      ctx.strokeStyle = "#4b5056"; ctx.lineWidth = 1.5;
      for (let sy = winY + 6; sy < winY + shH; sy += 7) {
        ctx.beginPath(); ctx.moveTo(centerX - shopW * 0.4, sy); ctx.lineTo(centerX + shopW * 0.4, sy); ctx.stroke();
      }
      if (shutterDrop > 0.6) {
        ctx.fillStyle = "#c93b2b";
        ctx.fillRect(centerX - 40 * s, winY + shH * 0.38, 80 * s, 18 * s);
        ctx.fillStyle = "#fff";
        ctx.font = `900 ${Math.round(10 * s)}px system-ui, sans-serif`;
        ctx.fillText("DEVREDİLİR", centerX, winY + shH * 0.38 + 13 * s);
      }
    }

    if (shopState === "tekel") {
      ctx.font = `${Math.round(26 * s)}px Georgia`;
      ctx.fillText("👑", centerX, shopTop - 8 * s - Math.sin(t * 4) * 3);
    }

    // Animated Customer Queue with shopping bags!
    queueCount += (queueTarget - queueCount) * 0.08;
    const visibleQueue = Math.round(queueCount);
    const qColors = ["#e03a2f", "#2563eb", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#db2777", "#ca8a04", "#4f46e5"];
    for (let i = 0; i < visibleQueue; i++) {
      const qx = centerX - 18 * s - i * 24 * s;
      const qy = groundY + 14 * s + (i % 2) * 3 * s;
      drawMiniPerson(qx, qy, qColors[i % qColors.length], s * 0.92, 1, i * 0.8, true);
    }

    // Strolling shoppers on sidewalk
    passers.forEach((p) => {
      p.x += p.speed * p.dir * 0.016;
      if (p.x > 1.08) p.x = -0.08;
      if (p.x < -0.08) p.x = 1.08;
      drawMiniPerson(p.x * w, groundY + 22 * s, p.color, s * 0.78, p.dir, p.phase, p.hasBag);
    });

    // Nostalgic Red Tram gliding across street!
    const tramX = ((t * 36) % (w + 260)) - 130;
    drawNostalgicTram(tramX, groundY + 34 * s, s * 0.9);

    // Zipping Turkish Delivery Scooter!
    const scootX = w + 120 - ((t * 95) % (w + 340));
    drawDeliveryScooter(scootX, groundY + 46 * s, s * 0.88);
  }

  function drawBills() {
    for (let i = bills.length - 1; i >= 0; i--) {
      const b = bills[i];
      b.x += b.vx; b.y += b.vy; b.vy += 0.09; b.rot += b.vrot; b.life -= 0.016;
      if (b.life <= 0) { bills.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = b.life;
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.font = "900 22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = b.text === "₺" ? "#1f7a4c" : "#e2a22b";
      ctx.strokeStyle = "#fffdf8"; ctx.lineWidth = 3;
      ctx.strokeText(b.text, 0, 0);
      ctx.fillText(b.text, 0, 0);
      ctx.restore();
    }
  }

  function loop() {
    t += 0.016;
    ctx.save();
    if (shakeMag > 0.2) {
      ctx.translate((Math.random() - 0.5) * shakeMag, (Math.random() - 0.5) * shakeMag);
      shakeMag *= 0.85;
    } else {
      shakeMag = 0;
    }
    const horizonY = h * 0.37;
    drawSky(horizonY);
    drawBoulevard(horizonY);
    drawBills();
    ctx.restore();
    requestAnimationFrame(loop);
  }

  loop();

  return { setRoundReady, setShopResult, spawnMoney };
})();
