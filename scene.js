// Full-Bleed Animated Turkish Commercial Boulevard (Çarşı) — Live Storefront, Customer Queue & Floating ₺
const StreetScene = (() => {
  const canvas = document.getElementById("streetCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0, h = 0, dpr = 1, t = 0;
  let shopState = "open_empty"; // "open_empty" | "cliche" | "mid" | "solid" | "tekel"
  let shopSignText = "KİRALIK DÜKKAN";
  let queueTarget = 0;
  let queueCount = 0;
  let shutterDrop = 0; // 0 = open, 1 = slammed shut
  let targetShutter = 0;
  let shakeMag = 0;

  const bills = []; // floating ₺ banknotes / gold coins
  const passers = Array.from({ length: 8 }, (_, i) => ({
    x: Math.random(),
    dir: i % 2 === 0 ? 1 : -1,
    speed: 0.015 + Math.random() * 0.018,
    color: ["#3b5998", "#c84b31", "#2d6a4f", "#7b2cbf", "#d97706", "#1d3557"][i % 6],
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
    shopSignText = "SENİN DÜKKANIN";
    queueTarget = 0;
    targetShutter = 0;
  }

  function setShopResult(tier, signName, profit) {
    shopState = tier;
    shopSignText = (signName || "DÜKKAN").toUpperCase().slice(0, 18);
    if (tier === "tekel") {
      queueTarget = 9;
      targetShutter = 0;
      spawnMoney(26, true);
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
      targetShutter = 0.85; // iron shutter slams down!
      shakeMag = 7;
    }
  }

  function spawnMoney(count = 16, gold = false) {
    for (let i = 0; i < count; i++) {
      bills.push({
        x: w * 0.5 + (Math.random() - 0.5) * 140,
        y: h * 0.52,
        vx: (Math.random() - 0.5) * 4,
        vy: -2.2 - Math.random() * 3.4,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.16,
        life: 1,
        text: gold && i % 2 === 0 ? "👑" : "₺"
      });
    }
  }

  function drawSky(horizonY) {
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#1f3a52");
    sky.addColorStop(0.5, "#4f7da0");
    sky.addColorStop(1, "#f4d299");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 8);

    // Warm sun
    const sx = w * 0.78, sy = horizonY * 0.45;
    const glow = ctx.createRadialGradient(sx, sy, 6, sx, sy, 110);
    glow.addColorStop(0, "rgba(255, 248, 210, 0.95)");
    glow.addColorStop(0.4, "rgba(255, 220, 145, 0.38)");
    glow.addColorStop(1, "rgba(255, 200, 120, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(sx, sy, 110, 0, Math.PI * 2); ctx.fill();

    // Soft drifting clouds
    ctx.fillStyle = "rgba(255, 250, 240, 0.45)";
    for (let i = 0; i < 3; i++) {
      const cx = ((t * (10 + i * 4) + i * w * 0.35) % (w + 240)) - 120;
      const cy = horizonY * (0.25 + i * 0.18);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 62 + i * 14, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 28, cy - 8, 36, 13, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMiniPerson(x, y, color, s, facing = 1, bobPhase = 0) {
    const bob = Math.abs(Math.sin(t * 7 + bobPhase)) * 3 * s;
    ctx.save();
    ctx.translate(x, y - bob);
    ctx.scale(s * facing, s);
    ctx.fillStyle = "rgba(18, 12, 8, 0.3)";
    ctx.beginPath(); ctx.ellipse(0, 14 + bob / s, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = color; ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-8, -8, 16, 20, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f2cfa9";
    ctx.beginPath(); ctx.arc(0, -16, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#261b16";
    ctx.beginPath(); ctx.arc(0, -18, 8, Math.PI, 0); ctx.fill();
    ctx.restore();
  }

  function drawBoulevard(horizonY) {
    const isDesktop = w >= 720;
    const s = Math.max(0.88, Math.min(1.38, Math.min(w / 500, h / 560)));
    const groundY = isDesktop ? Math.min(h * 0.61, horizonY + 150) : Math.min(h * 0.58, horizonY + 110);

    // Distant Turkish apartment skyline
    ctx.fillStyle = "#485d72";
    for (let x = 0; x < w + 60; x += 58) {
      const bh = 38 + ((x * 17) % 52);
      ctx.fillRect(x, horizonY - bh + 10, 52, bh);
    }

    // Sidewalk + Perspective Cobblestone Street
    ctx.fillStyle = "#d9cbb3";
    ctx.fillRect(0, horizonY + 6, w, groundY - horizonY + 35);
    ctx.fillStyle = "#5c6068";
    ctx.fillRect(0, groundY + 18 * s, w, h - groundY);
    // Dashed street lane markings
    ctx.strokeStyle = "rgba(255, 245, 215, 0.55)";
    ctx.lineWidth = 3;
    ctx.setLineDash([22, 18]);
    ctx.beginPath();
    ctx.moveTo(0, groundY + 46 * s);
    ctx.lineTo(w, groundY + 46 * s);
    ctx.stroke();
    ctx.setLineDash([]);

    // Neighboring shops (on cliche, rival copycat shops glow red!)
    const centerX = w / 2;
    const shopW = 164 * s;
    const shopH = 104 * s;
    const shopTop = groundY - shopH + 14 * s;

    // Left & Right neighboring buildings
    [centerX - shopW * 1.15, centerX + shopW * 1.15].forEach((nx, idx) => {
      const nw = 122 * s, nh = 92 * s;
      const ny = groundY - nh + 14 * s;
      ctx.fillStyle = shopState === "cliche" ? "#f4d7d2" : "#e5d8c0";
      ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(nx - nw / 2, ny, nw, nh, [8, 8, 0, 0]); ctx.fill(); ctx.stroke();
      ctx.fillStyle = shopState === "cliche" ? "#c93b2b" : "#5e6b78";
      ctx.fillRect(nx - nw / 2 + 8, ny + 8, nw - 16, 18 * s);
      ctx.fillStyle = "#fffdf8";
      ctx.font = `bold ${Math.round(9 * s)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(shopState === "cliche" ? `RAKİP #${idx + 1}` : (idx === 0 ? "ESNAF" : "TİCARET"), nx, ny + 20 * s);
      ctx.fillStyle = "#3a4c5e";
      ctx.fillRect(nx - nw * 0.34, ny + 34 * s, nw * 0.68, 44 * s);
    });

    // ===== CENTRAL HERO STOREFRONT: YOUR SHOP! =====
    if (shopState === "tekel") {
      const aura = ctx.createRadialGradient(centerX, shopTop + shopH / 2, 20, centerX, shopTop + shopH / 2, 165 * s);
      aura.addColorStop(0, "rgba(255, 214, 90, 0.58)");
      aura.addColorStop(1, "rgba(255, 214, 90, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(centerX, shopTop + shopH / 2, 165 * s, 0, Math.PI * 2); ctx.fill();
    }

    // Building facade
    ctx.fillStyle = shopState === "tekel" ? "#fff6db" : "#faf6ec";
    ctx.strokeStyle = "#1e1b18"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(centerX - shopW / 2, shopTop, shopW, shopH, [12, 12, 0, 0]); ctx.fill(); ctx.stroke();

    // Storefront Signboard (displays your actual business name!)
    const signColor = shopState === "tekel" ? "#e2a22b" : shopState === "solid" ? "#1f7a4c" : shopState === "cliche" ? "#c93b2b" : "#243b55";
    ctx.fillStyle = signColor;
    ctx.beginPath(); ctx.roundRect(centerX - shopW * 0.45, shopTop + 8 * s, shopW * 0.9, 24 * s, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shopState === "tekel" ? "#1e1b18" : "#fffdf8";
    ctx.font = `900 ${Math.round(11 * s)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(shopSignText, centerX, shopTop + 24 * s);

    // Striped Awning
    const awnY = shopTop + 34 * s;
    const stripeCount = 6;
    const stW = (shopW * 0.92) / stripeCount;
    const awnMain = shopState === "cliche" ? "#c93b2b" : shopState === "tekel" ? "#e2a22b" : "#1f7a4c";
    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? awnMain : "#faf6ec";
      ctx.fillRect(centerX - shopW * 0.46 + i * stW, awnY, stW, 13 * s);
    }
    ctx.strokeRect(centerX - shopW * 0.46, awnY, shopW * 0.92, 13 * s);

    // Shop Window & Door
    const winY = awnY + 15 * s;
    const winH = shopH - 52 * s;
    ctx.fillStyle = shopState === "tekel" ? "#ffe9a8" : "#9bd1e5";
    ctx.fillRect(centerX - shopW * 0.4, winY, shopW * 0.8, winH);
    ctx.strokeRect(centerX - shopW * 0.4, winY, shopW * 0.8, winH);

    // Animated Iron Shutter (slams down on cliché!)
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
        ctx.fillRect(centerX - 38 * s, winY + shH * 0.4, 76 * s, 16 * s);
        ctx.fillStyle = "#fff";
        ctx.font = `900 ${Math.round(9.5 * s)}px system-ui, sans-serif`;
        ctx.fillText("DEVREDİLİR", centerX, winY + shH * 0.4 + 11 * s);
      }
    }

    // Crown above shop on TEKEL!
    if (shopState === "tekel") {
      ctx.font = `${Math.round(24 * s)}px Georgia`;
      ctx.fillText("👑", centerX, shopTop - 8 * s - Math.sin(t * 4) * 3);
    }

    // Growing Animated Customer Queue in front of your shop!
    queueCount += (queueTarget - queueCount) * 0.08;
    const visibleQueue = Math.round(queueCount);
    const qColors = ["#e03a2f", "#2563eb", "#16a34a", "#9333ea", "#ea580c", "#0891b2", "#db2777", "#ca8a04", "#4f46e5"];
    for (let i = 0; i < visibleQueue; i++) {
      const qx = centerX - 18 * s - i * 24 * s;
      const qy = groundY + 14 * s + (i % 2) * 3 * s;
      drawMiniPerson(qx, qy, qColors[i % qColors.length], s * 0.92, 1, i * 0.8);
    }

    // Continuous strolling pedestrians along the street
    passers.forEach((p) => {
      p.x += p.speed * p.dir * 0.016;
      if (p.x > 1.08) p.x = -0.08;
      if (p.x < -0.08) p.x = 1.08;
      drawMiniPerson(p.x * w, groundY + 26 * s, p.color, s * 0.78, p.dir, p.phase);
    });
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
    const horizonY = h * 0.38;
    drawSky(horizonY);
    drawBoulevard(horizonY);
    drawBills();
    ctx.restore();
    requestAnimationFrame(loop);
  }

  loop();

  return { setRoundReady, setShopResult, spawnMoney };
})();
