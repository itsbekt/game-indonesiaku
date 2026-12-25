// ============================================================
//  MESIN ULAR — canvas, suara chiptune, kontrol, loop, efek.
//  Ini "mesin" (presentasi). OTAK permainan ada di ular.naskah
//  (Bahasa Naskah) yang ditranspilasi ke JavaScript di atas ini.
//  Mesin memanggil: mulai(), langkah(), keadaan(), tentukanArah().
// ============================================================
(function () {
  // --- Elemen & konteks ---
  const kanvas = document.getElementById("layar");
  const ctx = kanvas.getContext("2d");

  // --- Ukuran (dibaca dari otak Naskah) ---
  const awal = keadaan();
  const SEL = 24;                 // piksel per sel
  const HUD = 54;                 // tinggi bar skor
  const LBR = awal.lebar;         // 21
  const TGI = awal.tinggi;        // 21
  kanvas.width = LBR * SEL;
  kanvas.height = TGI * SEL + HUD;

  // --- Warna retro ---
  const WARNA = {
    latar: "#080810",
    grid: "rgba(120,255,170,0.055)",
    ularKepala: "#9BFF57",
    ularBadanA: "#39D353",
    ularBadanB: "#0E7A32",
    makanan: "#FF3B5C",
    emas: "#FFD23F",
    cyan: "#3FE0D0",
    magenta: "#FF4FD8",
  };

  // --- Keadaan mesin ---
  let mode = "judul";            // judul | main | jeda | tamat
  let rekor = 0;
  try { rekor = parseInt(localStorage.getItem("ularRekor") || "0", 10) || 0; } catch (e) {}
  let musikNyala = true;
  let getar = 0;                 // strength screen shake
  let waktuHal = 0;              // waktu animasi (ms)
  const partikel = [];
  const poinTerbang = [];

  // ------------------------------------------------------------
  //  SUARA — chiptune Web Audio (dibuat saat interaksi pertama)
  // ------------------------------------------------------------
  let ac = null, master = null, jadwalNota = 0, langkahMusik = 0;
  const TEMPO = 0.135;                       // detik per langkah musik
  const BAS = [55, 0, 82.4, 0, 65.4, 0, 82.4, 0, 49, 0, 73.4, 0, 55, 0, 98, 0];
  const MELODI = [440, 0, 523, 659, 0, 523, 440, 0, 392, 0, 523, 659, 0, 784, 659, 523];

  function mulaiAudio() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(ac.destination);
    jadwalNota = ac.currentTime + 0.1;
  }
  function nada(f, waktu, dur, tipe, vol) {
    if (!ac || f <= 0) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, waktu);
    g.gain.setValueAtTime(0.0001, waktu);
    g.gain.linearRampToValueAtTime(vol, waktu + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, waktu + dur);
    o.connect(g); g.connect(master);
    o.start(waktu); o.stop(waktu + dur + 0.03);
  }
  function derau(waktu, dur, vol) {
    if (!ac) return;
    const n = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, n, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buf; g.gain.value = vol;
    s.connect(g); g.connect(master); s.start(waktu);
  }
  function jadwalMusik() {
    if (!ac || !musikNyala) return;
    // Jika tertinggal (mis. setelah jeda), set ulang agar not tidak menumpuk
    if (jadwalNota < ac.currentTime) jadwalNota = ac.currentTime + 0.05;
    while (jadwalNota < ac.currentTime + 0.2) {
      const i = langkahMusik % 16;
      nada(BAS[i], jadwalNota, TEMPO * 0.9, "square", 0.10);
      nada(MELODI[i], jadwalNota, TEMPO * 0.6, "triangle", 0.075);
      if (i % 4 === 2) derau(jadwalNota, 0.03, 0.05);
      jadwalNota += TEMPO; langkahMusik++;
    }
  }
  const fx = {
    makan() { if (!ac) return; const t = ac.currentTime; nada(680, t, 0.06, "square", 0.22); nada(1020, t + 0.055, 0.09, "square", 0.2); },
    level() { if (!ac) return; const t = ac.currentTime; [523, 659, 784, 1047].forEach((f, i) => nada(f, t + i * 0.075, 0.13, "square", 0.18)); },
    mati() {
      if (!ac) return; const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(45, t + 0.55);
      g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.57);
      derau(t, 0.4, 0.22);
    },
    mulai() { if (!ac) return; const t = ac.currentTime; nada(784, t, 0.07, "square", 0.2); nada(1175, t + 0.07, 0.13, "square", 0.2); },
  };

  // ------------------------------------------------------------
  //  EFEK — partikel & poin terbang
  // ------------------------------------------------------------
  function letup(selX, selY, warna, jumlah) {
    const cx = selX * SEL + SEL / 2, cy = HUD + selY * SEL + SEL / 2;
    for (let i = 0; i < (jumlah || 14); i++) {
      const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
      partikel.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, umur: 0.6, max: 0.6, warna: warna,ukuran: 2 + Math.random() * 3 });
    }
  }
  function tambahPoin(selX, selY, teks) {
    poinTerbang.push({ x: selX * SEL + SEL / 2, y: HUD + selY * SEL, teks: teks, umur: 0.9, max: 0.9 });
  }
  function updateEfek(dt) {
    const d = dt / 1000;
    for (let i = partikel.length - 1; i >= 0; i--) {
      const p = partikel[i];
      p.x += p.vx * d; p.y += p.vy * d; p.vy += 220 * d; p.umur -= d;
      if (p.umur <= 0) partikel.splice(i, 1);
    }
    for (let i = poinTerbang.length - 1; i >= 0; i--) {
      const p = poinTerbang[i]; p.y -= 34 * d; p.umur -= d;
      if (p.umur <= 0) poinTerbang.splice(i, 1);
    }
    if (getar > 0) getar = Math.max(0, getar - dt * 0.03);
  }

  // ------------------------------------------------------------
  //  GAMBAR
  // ------------------------------------------------------------
  function kotak(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function teks(t, x, y, ukuran, warna, rata, glow) {
    ctx.font = "bold " + ukuran + "px 'Courier New', monospace";
    ctx.textAlign = rata || "left";
    ctx.textBaseline = "middle";
    if (glow) { ctx.shadowColor = warna; ctx.shadowBlur = glow; }
    ctx.fillStyle = warna;
    ctx.fillText(t, x, y);
    ctx.shadowBlur = 0;
  }
  function gambarHUD(s) {
    ctx.fillStyle = "#0d0d1c";
    ctx.fillRect(0, 0, kanvas.width, HUD);
    ctx.fillStyle = WARNA.cyan;
    ctx.fillRect(0, HUD - 2, kanvas.width, 2);
    teks("SKOR", 14, 18, 12, "#8899aa", "left");
    teks(String(s.skor).padStart(4, "0"), 14, 37, 20, WARNA.emas, "left", 8);
    teks("LEVEL", kanvas.width / 2, 18, 12, "#8899aa", "center");
    teks(String(s.level), kanvas.width / 2, 37, 20, WARNA.cyan, "center", 8);
    teks("REKOR", kanvas.width - 14, 18, 12, "#8899aa", "right");
    teks(String(rekor).padStart(4, "0"), kanvas.width - 14, 37, 20, WARNA.magenta, "right", 8);
  }
  function gambarGrid() {
    ctx.strokeStyle = WARNA.grid; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 1; x < LBR; x++) { ctx.moveTo(x * SEL + 0.5, HUD); ctx.lineTo(x * SEL + 0.5, HUD + TGI * SEL); }
    for (let y = 1; y < TGI; y++) { ctx.moveTo(0, HUD + y * SEL + 0.5); ctx.lineTo(LBR * SEL, HUD + y * SEL + 0.5); }
    ctx.stroke();
  }
  function gambarMakanan(s) {
    if (s.makanan[0] < 0) return;
    const cx = s.makanan[0] * SEL + SEL / 2;
    const cy = HUD + s.makanan[1] * SEL + SEL / 2;
    const pul = 1 + 0.13 * Math.sin(waktuHal / 130);
    const r = (SEL / 2 - 3) * pul;
    ctx.shadowColor = WARNA.makanan; ctx.shadowBlur = 16;
    ctx.fillStyle = WARNA.makanan;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
    // daun kecil
    ctx.fillStyle = "#39D353";
    ctx.beginPath(); ctx.ellipse(cx + r * 0.2, cy - r * 0.95, r * 0.34, r * 0.18, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  function gambarUlar(s) {
    const b = s.badan, n = b.length;
    for (let i = n - 1; i >= 0; i--) {
      const px = b[i][0] * SEL, py = HUD + b[i][1] * SEL;
      const t = n > 1 ? i / (n - 1) : 0;
      if (i === 0) {
        ctx.shadowColor = WARNA.ularKepala; ctx.shadowBlur = 14;
        ctx.fillStyle = WARNA.ularKepala;
      } else {
        ctx.shadowBlur = 0;
        const g = Math.floor(211 - t * 130);
        ctx.fillStyle = "rgb(" + Math.floor(57 - t * 30) + "," + g + "," + Math.floor(83 - t * 40) + ")";
      }
      const inset = i === 0 ? 1 : 2;
      kotak(px + inset, py + inset, SEL - inset * 2, SEL - inset * 2, i === 0 ? 8 : 6);
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    // mata mengikuti arah
    const kp = b[0], dx = s.arah[0], dy = s.arah[1];
    const cx = kp[0] * SEL + SEL / 2, cy = HUD + kp[1] * SEL + SEL / 2;
    const ox = dy !== 0 ? 5 : 0, oy = dx !== 0 ? 5 : 0;   // sumbu mata
    const depX = dx * 3, depY = dy * 3;                     // dorong ke depan
    for (const sg of [-1, 1]) {
      const ex = cx + depX + ox * sg, ey = cy + depY + oy * sg;
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#080810";
      ctx.beginPath(); ctx.arc(ex + dx * 1.3, ey + dy * 1.3, 1.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  function gambarPartikel() {
    for (const p of partikel) {
      ctx.globalAlpha = Math.max(0, p.umur / p.max);
      ctx.fillStyle = p.warna;
      ctx.fillRect(p.x - p.ukuran / 2, p.y - p.ukuran / 2, p.ukuran, p.ukuran);
    }
    ctx.globalAlpha = 1;
    for (const p of poinTerbang) {
      ctx.globalAlpha = Math.max(0, p.umur / p.max);
      teks(p.teks, p.x, p.y, 16, WARNA.emas, "center", 6);
    }
    ctx.globalAlpha = 1;
  }
  function backdrop(alpha) {
    ctx.fillStyle = "rgba(4,4,12," + alpha + ")";
    ctx.fillRect(0, HUD, kanvas.width, TGI * SEL);
  }
  function kedip() { return Math.sin(waktuHal / 260) > -0.3; }

  function gambarJudul() {
    backdrop(0.72);
    const cx = kanvas.width / 2;
    const cy = HUD + TGI * SEL / 2;
    // logo
    ctx.save();
    ctx.shadowColor = WARNA.ularKepala; ctx.shadowBlur = 24;
    teks("ULAR", cx, cy - 70, 76, WARNA.ularKepala, "center", 26);
    ctx.restore();
    teks("★  A R C A D E  ★", cx, cy - 18, 20, WARNA.emas, "center", 10);
    if (kedip()) teks("TEKAN ENTER / ketuk untuk mulai", cx, cy + 40, 17, "#ffffff", "center", 8);
    teks("Panah / WASD: belok   P: jeda   M: musik", cx, cy + 92, 13, "#9aa7b8", "center");
    teks("REKOR TERTINGGI: " + rekor, cx, cy + 120, 15, WARNA.magenta, "center", 8);
    teks("otak permainan: Bahasa Naskah", cx, cy + 150, 12, "#5d6b7d", "center");
  }
  function gambarJeda() {
    backdrop(0.6);
    const cx = kanvas.width / 2, cy = HUD + TGI * SEL / 2;
    teks("JEDA", cx, cy - 10, 54, WARNA.cyan, "center", 20);
    if (kedip()) teks("tekan P untuk lanjut", cx, cy + 40, 16, "#ffffff", "center");
  }
  function gambarTamat(s) {
    backdrop(0.78);
    const cx = kanvas.width / 2, cy = HUD + TGI * SEL / 2;
    ctx.save(); ctx.shadowColor = WARNA.makanan; ctx.shadowBlur = 22;
    teks("PERMAINAN TAMAT", cx, cy - 66, 40, WARNA.makanan, "center", 20);
    ctx.restore();
    teks("SKOR: " + s.skor, cx, cy - 6, 26, WARNA.emas, "center", 10);
    if (s.skor >= rekor && s.skor > 0) {
      if (kedip()) teks("★ REKOR BARU! ★", cx, cy + 30, 20, WARNA.cyan, "center", 12);
    } else {
      teks("REKOR: " + rekor, cx, cy + 30, 18, WARNA.magenta, "center");
    }
    if (kedip()) teks("TEKAN ENTER / ketuk untuk main lagi", cx, cy + 84, 16, "#ffffff", "center", 8);
  }

  function gambar() {
    const s = keadaan();
    ctx.fillStyle = WARNA.latar;
    ctx.fillRect(0, 0, kanvas.width, kanvas.height);
    gambarHUD(s);
    // papan (dengan getar)
    ctx.save();
    ctx.beginPath(); ctx.rect(0, HUD, kanvas.width, TGI * SEL); ctx.clip();
    if (getar > 0.2) ctx.translate((Math.random() * 2 - 1) * getar, (Math.random() * 2 - 1) * getar);
    ctx.fillStyle = "#0b0b16";
    ctx.fillRect(-10, HUD - 10, kanvas.width + 20, TGI * SEL + 20);
    gambarGrid();
    gambarMakanan(s);
    gambarUlar(s);
    gambarPartikel();
    ctx.restore();
    if (mode === "judul") gambarJudul();
    else if (mode === "jeda") gambarJeda();
    else if (mode === "tamat") gambarTamat(s);
  }

  // ------------------------------------------------------------
  //  AI DEMO (attract mode) — main sendiri memakai otak Naskah
  // ------------------------------------------------------------
  function aiDemo() {
    const s = keadaan();
    if (!s.hidup) { mulai(); return; }
    const kp = s.badan[0], mk = s.makanan, a = s.arah;
    const pilihan = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    let terbaik = null, terbaikSkor = -1e9;
    for (const p of pilihan) {
      const dx = p[0], dy = p[1];
      if (dx === -a[0] && dy === -a[1]) continue;      // jangan balik
      const nx = kp[0] + dx, ny = kp[1] + dy;
      let aman = nx >= 0 && ny >= 0 && nx < s.lebar && ny < s.tinggi;
      if (aman) {
        for (let i = 0; i < s.badan.length - 1; i++) {
          if (s.badan[i][0] === nx && s.badan[i][1] === ny) { aman = false; break; }
        }
      }
      const jarak = Math.abs(nx - mk[0]) + Math.abs(ny - mk[1]);
      const sk = (aman ? 1000 : 0) - jarak;
      if (sk > terbaikSkor) { terbaikSkor = sk; terbaik = p; }
    }
    if (terbaik) tentukanArah(terbaik[0], terbaik[1]);
  }

  // ------------------------------------------------------------
  //  SIKLUS HIDUP PERMAINAN
  // ------------------------------------------------------------
  function jedaLangkah(s) { return Math.max(68, 145 - (s.level - 1) * 9); }

  function mulaiMain() {
    mulaiAudio(); fx.mulai();
    mulai();                 // reset otak Naskah
    partikel.length = 0; poinTerbang.length = 0; getar = 0;
    mode = "main"; akumulator = 0;
  }
  function mati() {
    mode = "tamat";
    fx.mati();
    getar = 12;
    const s = keadaan();
    letup(s.badan[0][0], s.badan[0][1], WARNA.ularKepala, 26);
    if (s.skor > rekor) {
      rekor = s.skor;
      try { localStorage.setItem("ularRekor", String(rekor)); } catch (e) {}
    }
  }
  function tekanMulai() {
    if (mode === "judul" || mode === "tamat") mulaiMain();
    else if (mode === "jeda") { mode = "main"; akumulator = 0; }
  }

  // ------------------------------------------------------------
  //  KONTROL
  // ------------------------------------------------------------
  const ARAH = {
    ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
    w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
    W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0],
  };
  window.addEventListener("keydown", function (ev) {
    const k = ev.key;
    if (k === "Enter" || k === " ") { ev.preventDefault(); tekanMulai(); return; }
    if (k === "p" || k === "P") {
      if (mode === "main") mode = "jeda";
      else if (mode === "jeda") { mode = "main"; akumulator = 0; }
      return;
    }
    if (k === "m" || k === "M") { musikNyala = !musikNyala; if (ac && master) master.gain.value = musikNyala ? 0.5 : 0; return; }
    if (ARAH[k]) {
      ev.preventDefault();
      if (mode === "main") tentukanArah(ARAH[k][0], ARAH[k][1]);
      else if (mode === "judul" || mode === "tamat") tekanMulai();
    }
  }, { passive: false });

  // Sentuh: swipe = belok, ketuk = mulai/ulangi
  let sentuhX = 0, sentuhY = 0, sentuhT = 0;
  kanvas.addEventListener("touchstart", function (ev) {
    mulaiAudio();
    const t = ev.changedTouches[0];
    sentuhX = t.clientX; sentuhY = t.clientY; sentuhT = Date.now();
    ev.preventDefault();
  }, { passive: false });
  kanvas.addEventListener("touchend", function (ev) {
    const t = ev.changedTouches[0];
    const dx = t.clientX - sentuhX, dy = t.clientY - sentuhY;
    const jarak = Math.abs(dx) + Math.abs(dy);
    if (jarak > 24) {
      if (mode === "main") {
        if (Math.abs(dx) > Math.abs(dy)) tentukanArah(dx > 0 ? 1 : -1, 0);
        else tentukanArah(0, dy > 0 ? 1 : -1);
      }
    } else {
      tekanMulai();
    }
    ev.preventDefault();
  }, { passive: false });
  kanvas.addEventListener("mousedown", function () { mulaiAudio(); if (mode !== "main") tekanMulai(); });

  // ------------------------------------------------------------
  //  LOOP UTAMA
  // ------------------------------------------------------------
  let waktuLalu = 0, akumulator = 0;
  function loop(waktu) {
    requestAnimationFrame(loop);
    if (!waktuLalu) waktuLalu = waktu;
    let dt = waktu - waktuLalu; waktuLalu = waktu;
    if (dt > 100) dt = 100;
    waktuHal += dt;

    const s = keadaan();
    if (mode === "main" || mode === "judul") {
      const delay = mode === "judul" ? 105 : jedaLangkah(s);
      akumulator += dt;
      let pengaman = 0;
      while (akumulator >= delay && pengaman < 4) {
        akumulator -= delay; pengaman++;
        const sebelum = keadaan();
        const mLama = [sebelum.makanan[0], sebelum.makanan[1]];
        if (mode === "judul") aiDemo();
        langkah();
        const sesudah = keadaan();
        if (!sesudah.hidup) {
          if (mode === "judul") { mulai(); akumulator = 0; }
          else { mati(); akumulator = 0; }
          break;
        }
        if (sesudah.makanan[0] !== mLama[0] || sesudah.makanan[1] !== mLama[1]) {
          fx.makan();
          letup(mLama[0], mLama[1], WARNA.makanan, 14);
          tambahPoin(mLama[0], mLama[1], "+10");
          getar = Math.min(getar + 2.5, 5);
          if (sesudah.level > sebelum.level) fx.level();
        }
      }
    }
    updateEfek(dt);
    gambar();
    jadwalMusik();
  }
  // Handle debug/uji terintegrasi (aman; membolehkan pengujian tanpa peramban)
  try {
    window.__ular = {
      keadaan: keadaan,
      langkah: langkah,
      mulai: mulai,
      tentukanArah: tentukanArah,
      getMode: function () { return mode; },
    };
  } catch (e) {}

  requestAnimationFrame(loop);
})();