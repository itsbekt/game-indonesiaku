// ============================================================
//  MESIN ULAR v2 — canvas, suara, kontrol, UI, efek.
//  OTAK permainan di ular.naskah (Bahasa Naskah). Mesin memanggil:
//  mulaiLevel(L), mulaiBaru(), langkah(), keadaan(), tentukanArah(), pasangSkin(id).
// ============================================================
(function () {
  const kanvas = document.getElementById("layar");
  const ctx = kanvas.getContext("2d");
  const SEL = 24, HUD = 54;
  const s0 = keadaan();
  const LBR = s0.lebar, TGI = s0.tinggi;
  kanvas.width = LBR * SEL;
  kanvas.height = TGI * SEL + HUD;
  const W = kanvas.width, H = kanvas.height;

  // ---------------- Katalog kulit (visual + metadata) ----------------
  const KULIT = [
    { id: "klasik",   nama: "Klasik",     buka: 1,   ket: "Seimbang untuk mulai.",        a: ["#9BFF57", "#39D353", "#0E7A32"] },
    { id: "emas",     nama: "Emas",       buka: 8,   ket: "Skor +50%.",                   a: ["#FFE066", "#FFC107", "#B8860B"] },
    { id: "es",       nama: "Es",         buka: 16,  ket: "Lebih pelan, kontrol teliti.",  a: ["#AEF0FF", "#4FC3F7", "#0277BD"] },
    { id: "api",      nama: "Api",        buka: 24,  ket: "1 perisai tiap level.",         a: ["#FFB366", "#FF6D00", "#C43E00"] },
    { id: "bayangan", nama: "Bayangan",   buka: 32,  ket: "Bos 20% lebih lambat.",         a: ["#B39DDB", "#7E57C2", "#4527A0"] },
    { id: "neon",     nama: "Neon",       buka: 40,  ket: "Power-up 50% lebih lama.",      a: ["#82FFD9", "#18FFC8", "#00BFA5"] },
    { id: "pelangi",  nama: "Pelangi",    buka: 48,  ket: "Skor +20% & 1 perisai.",        a: ["#FF8A80", "#FFD180", "#69F0AE"] },
    { id: "kosmik",   nama: "Kosmik",     buka: 64,  ket: "Serangan 2x cepat + perisai.",  a: ["#CE93D8", "#7C4DFF", "#311B92"] },
    { id: "zamrud",   nama: "Zamrud",     buka: 88,  ket: "Lebih cepat, skor +25%.",       a: ["#69F0AE", "#00E676", "#00C853"] },
    { id: "retro",    nama: "Retrowave",  buka: 120, ket: "Skor +30%, power-up +20%.",     a: ["#FF6EC7", "#FF1493", "#C71585"] },
    { id: "berlian",  nama: "Berlian",    buka: 160, ket: "Kuat serba bisa + perisai.",    a: ["#E0F7FA", "#80DEEA", "#4DD0E1"] },
    { id: "naga",     nama: "Naga",       buka: 224, ket: "TERKUAT: skor & perisai x2.",   a: ["#FFD54F", "#FF6F00", "#D50000"] },
  ];
  function kulitOleh(id) { for (const k of KULIT) if (k.id === id) return k; return KULIT[0]; }

  // ---------------- Tema wilayah (warna per region level) ----------------
  function tema(lv) {
    if (lv <= 64)  return { d: "#2E7D32", dt: "#4CAF50", bg: "#080f08", nama: "LADANG" };
    if (lv <= 128) return { d: "#1565C0", dt: "#42A5F5", bg: "#08080f", nama: "ES" };
    if (lv <= 192) return { d: "#6A1B9A", dt: "#AB47BC", bg: "#0c0812", nama: "NEON" };
    return { d: "#B71C1C", dt: "#EF5350", bg: "#120808", nama: "API" };
  }

  // ---------------- Progres (localStorage) ----------------
  const KUNCI = "ularKemajuan_v2";
  let kemajuan = { levelTerbuka: 1, rekor: 0, skinAktif: "klasik" };
  function muatKemajuan() {
    try {
      const raw = localStorage.getItem(KUNCI);
      if (raw) {
        const o = JSON.parse(raw);
        kemajuan.levelTerbuka = Math.max(1, (o.levelTerbuka | 0) || 1);
        kemajuan.rekor = Math.max(0, (o.rekor | 0) || 0);
        kemajuan.skinAktif = o.skinAktif || "klasik";
      }
    } catch (e) {}
    if (!kulitTerbuka(kemajuan.skinAktif)) kemajuan.skinAktif = "klasik";
    pasangSkin(kemajuan.skinAktif);
  }
  function simpanKemajuan() { try { localStorage.setItem(KUNCI, JSON.stringify(kemajuan)); } catch (e) {} }
  function kulitTerbuka(id) { for (const k of KULIT) if (k.id === id) return kemajuan.levelTerbuka >= k.buka; return id === "klasik"; }

  // ---------------- Suara (chiptune Web Audio) ----------------
  let ac = null, master = null, jadwalNota = 0, langkahMusik = 0;
  const TEMPO = 0.135;
  const BAS = [55, 0, 82.4, 0, 65.4, 0, 82.4, 0, 49, 0, 73.4, 0, 55, 0, 98, 0];
  const MELODI = [440, 0, 523, 659, 0, 523, 440, 0, 392, 0, 523, 659, 0, 784, 659, 523];
  let musikNyala = true;
  function mulaiAudio() {
    if (ac) { if (ac.state === "suspended") ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain(); master.gain.value = musikNyala ? 0.5 : 0; master.connect(ac.destination);
    jadwalNota = ac.currentTime + 0.1;
  }
  function nada(f, w, dur, tipe, vol) {
    if (!ac || f <= 0) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, w);
    g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(vol, w + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, w + dur);
    o.connect(g); g.connect(master); o.start(w); o.stop(w + dur + 0.03);
  }
  function derau(w, dur, vol) {
    if (!ac) return;
    const n = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(master); s.start(w);
  }
  function jadwalMusik() {
    if (!ac || !musikNyala) return;
    if (jadwalNota < ac.currentTime) jadwalNota = ac.currentTime + 0.05;
    while (jadwalNota < ac.currentTime + 0.2) {
      const i = langkahMusik % 16;
      nada(BAS[i], jadwalNota, TEMPO * 0.9, "square", 0.09);
      nada(MELODI[i], jadwalNota, TEMPO * 0.6, "triangle", 0.07);
      if (i % 4 === 2) derau(jadwalNota, 0.03, 0.04);
      jadwalNota += TEMPO; langkahMusik++;
    }
  }
  const fx = {
    makan() { if (!ac) return; const t = ac.currentTime; nada(680, t, 0.06, "square", 0.2); nada(1020, t + 0.055, 0.09, "square", 0.18); },
    powerup() { if (!ac) return; const t = ac.currentTime; [523, 784, 1047].forEach((f, i) => nada(f, t + i * 0.05, 0.1, "triangle", 0.18)); },
    bosKena() { if (!ac) return; const t = ac.currentTime; nada(200, t, 0.12, "sawtooth", 0.25); derau(t, 0.15, 0.2); },
    bosKalah() { if (!ac) return; const t = ac.currentTime; [392, 523, 659, 784, 1047].forEach((f, i) => nada(f, t + i * 0.09, 0.16, "square", 0.2)); },
    selesai() { if (!ac) return; const t = ac.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, t + i * 0.08, 0.18, "square", 0.2)); },
    mati() {
      if (!ac) return; const t = ac.currentTime;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.55);
      g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.57); derau(t, 0.4, 0.2);
    },
    mulai() { if (!ac) return; const t = ac.currentTime; nada(784, t, 0.07, "square", 0.2); nada(1175, t + 0.07, 0.13, "square", 0.2); },
    pilih() { if (!ac) return; nada(880, ac.currentTime, 0.05, "square", 0.15); },
    buka() { if (!ac) return; const t = ac.currentTime; [659, 880, 1175].forEach((f, i) => nada(f, t + i * 0.07, 0.14, "triangle", 0.2)); },
  };

  // ---------------- Efek ----------------
  let getar = 0;
  const partikel = [], poinTerbang = [];
  function letup(sx, sy, warna, jumlah) {
    const cx = sx * SEL + SEL / 2, cy = HUD + sy * SEL + SEL / 2;
    for (let i = 0; i < (jumlah || 14); i++) {
      const a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 140;
      partikel.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, umur: 0.6, max: 0.6, warna: warna, u: 2 + Math.random() * 3 });
    }
  }
  function tambahPoin(sx, sy, teks) { poinTerbang.push({ x: sx * SEL + SEL / 2, y: HUD + sy * SEL, teks: teks, umur: 0.9, max: 0.9 }); }
  function updateEfek(dt) {
    const d = dt / 1000;
    for (let i = partikel.length - 1; i >= 0; i--) { const p = partikel[i]; p.x += p.vx * d; p.y += p.vy * d; p.vy += 220 * d; p.umur -= d; if (p.umur <= 0) partikel.splice(i, 1); }
    for (let i = poinTerbang.length - 1; i >= 0; i--) { const p = poinTerbang[i]; p.y -= 34 * d; p.umur -= d; if (p.umur <= 0) poinTerbang.splice(i, 1); }
    if (getar > 0) getar = Math.max(0, getar - dt * 0.03);
  }

  // ---------------- Gambar dasar ----------------
  function kotak(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function teks(t, x, y, ukuran, warna, rata, glow) {
    ctx.font = "bold " + ukuran + "px 'Courier New', monospace";
    ctx.textAlign = rata || "left"; ctx.textBaseline = "middle";
    if (glow) { ctx.shadowColor = warna; ctx.shadowBlur = glow; }
    ctx.fillStyle = warna; ctx.fillText(t, x, y); ctx.shadowBlur = 0;
  }
  function backdrop(a) { ctx.fillStyle = "rgba(4,4,12," + a + ")"; ctx.fillRect(0, HUD, W, TGI * SEL); }
  function kedip() { return Math.sin(waktuHal / 260) > -0.3; }

  // ---------------- Keadaan mesin ----------------
  let layar = "judul";       // judul | pilihLevel | pilihSkin | main | jeda | selesai | tamat
  let layarKembali = "judul";
  let waktuLalu = 0, akum = 0, waktuHal = 0;
  let pilihLevel = 1, pilihKulit = 0;
  let hasil = null;          // { level, skor, skinsBaru, mati }
  muatKemajuan();
  pilihLevel = Math.min(kemajuan.levelTerbuka, 256);

  // ---------------- AI attract ----------------
  function aiDemo() {
    const s = keadaan();
    if (!s.hidup || s.selesai) { mulaiLevel(1 + Math.floor(Math.random() * 7)); return; }
    const kp = s.badan[0], mk = s.makanan, a = s.arah;
    let terbaik = null, terbaikSkor = -1e9;
    for (const p of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const dx = p[0], dy = p[1];
      if (dx === -a[0] && dy === -a[1]) continue;
      const nx = kp[0] + dx, ny = kp[1] + dy;
      let aman = nx >= 0 && ny >= 0 && nx < s.lebar && ny < s.tinggi && s.peta[ny][nx] === 0;
      if (aman) for (let i = 0; i < s.badan.length - 1; i++) if (s.badan[i][0] === nx && s.badan[i][1] === ny) { aman = false; break; }
      const jarak = Math.abs(nx - mk[0]) + Math.abs(ny - mk[1]);
      const sk = (aman ? 1000 : 0) - jarak;
      if (sk > terbaikSkor) { terbaikSkor = sk; terbaik = p; }
    }
    if (terbaik) tentukanArah(terbaik[0], terbaik[1]);
  }

  // ---------------- Alur permainan ----------------
  function mulaiLevelMain(L) {
    mulaiAudio(); fx.mulai();
    mulaiLevel(L);
    partikel.length = 0; poinTerbang.length = 0; getar = 0; akum = 0;
    layar = "main";
  }
  function prosesPeristiwa(sebelum, sesudah, mLama, bosLama) {
    if (sesudah.makanan[0] !== mLama[0] || sesudah.makanan[1] !== mLama[1]) {
      fx.makan(); letup(mLama[0], mLama[1], "#FF3B5C", 12); tambahPoin(mLama[0], mLama[1], "+10"); getar = Math.min(getar + 2, 5);
    }
    if (sebelum.powerup && !sesudah.powerup && sesudah.hidup) {
      const kp = sesudah.badan[0];
      if (kp[0] === sebelum.powerup[1] && kp[1] === sebelum.powerup[2]) { fx.powerup(); letup(kp[0], kp[1], "#3FE0D0", 16); }
    }
    if (bosLama && sesudah.bos && sesudah.bos.hp < bosLama.hp) { fx.bosKena(); getar = 9; letup(bosLama.x, bosLama.y, "#FF5252", 20); }
    if (sebelum.perisai > sesudah.perisai) { fx.bosKena(); }
  }
  function selesaikanLevel() {
    const s = keadaan(); fx.selesai();
    const lama = kemajuan.levelTerbuka;
    if (s.level + 1 > kemajuan.levelTerbuka) kemajuan.levelTerbuka = s.level + 1;
    if (s.skor > kemajuan.rekor) kemajuan.rekor = s.skor;
    const baru = KULIT.filter(k => k.buka > lama && k.buka <= kemajuan.levelTerbuka);
    if (baru.length) fx.buka();
    simpanKemajuan();
    hasil = { level: s.level, skor: s.skor, skinsBaru: baru, mati: false };
    pilihLevel = Math.min(s.level + 1, 256);
    layar = "selesai";
  }
  function matiTamping() {
    const s = keadaan(); fx.mati(); getar = 13;
    letup(s.badan[0][0], s.badan[0][1], "#FF5252", 26);
    if (s.skor > kemajuan.rekor) kemajuan.rekor = s.skor;
    simpanKemajuan();
    hasil = { level: s.level, skor: s.skor, skinsBaru: [], mati: true };
    layar = "tamat";
  }

  // ---------------- Loop ----------------
  function loop(waktu) {
    requestAnimationFrame(loop);
    if (!waktuLalu) waktuLalu = waktu;
    let dt = waktu - waktuLalu; waktuLalu = waktu;
    if (dt > 100) dt = 100;
    waktuHal += dt;

    if (layar === "main" || layar === "judul") {
      const s = keadaan();
      const dasar = Math.max(70, 150 - s.level * 0.3);
      const delay = layar === "judul" ? 105 : dasar / (s.kecepatan || 1);
      akum += dt;
      let pengaman = 0;
      while (akum >= delay && pengaman < 4) {
        akum -= delay; pengaman++;
        const sebelum = keadaan();
        const mLama = [sebelum.makanan[0], sebelum.makanan[1]];
        const bosLama = sebelum.bos ? { x: sebelum.bos.x, y: sebelum.bos.y, hp: sebelum.bos.hp } : null;
        if (layar === "judul") aiDemo();
        langkah();
        const sesudah = keadaan();
        prosesPeristiwa(sebelum, sesudah, mLama, bosLama);
        if (layar === "main") {
          if (sesudah.selesai) { selesaikanLevel(); akum = 0; break; }
          if (!sesudah.hidup) { matiTamping(); akum = 0; break; }
        }
      }
    }
    updateEfek(dt);
    gambar();
    jadwalMusik();
  }

  // ---------------- Render permainan ----------------
  function warnaKulit() { return kulitOleh(keadaan().skin).a; }
  function gambarDinding(s) {
    const t = tema(s.level);
    for (let y = 0; y < s.tinggi; y++) for (let x = 0; x < s.lebar; x++) {
      if (s.peta[y][x] === 1) {
        const px = x * SEL, py = HUD + y * SEL;
        ctx.fillStyle = t.d; ctx.fillRect(px, py, SEL, SEL);
        ctx.fillStyle = t.dt; ctx.fillRect(px, py, SEL, 4);
        ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fillRect(px, py + SEL - 4, SEL, 4);
      }
    }
  }
  function gambarGrid(s) {
    ctx.strokeStyle = "rgba(255,255,255,0.04)"; ctx.lineWidth = 1; ctx.beginPath();
    for (let x = 1; x < s.lebar; x++) { ctx.moveTo(x * SEL + 0.5, HUD); ctx.lineTo(x * SEL + 0.5, HUD + s.tinggi * SEL); }
    for (let y = 1; y < s.tinggi; y++) { ctx.moveTo(0, HUD + y * SEL + 0.5); ctx.lineTo(s.lebar * SEL, HUD + y * SEL + 0.5); }
    ctx.stroke();
  }
  function gambarMakanan(s) {
    if (s.makanan[0] < 0) return;
    const cx = s.makanan[0] * SEL + SEL / 2, cy = HUD + s.makanan[1] * SEL + SEL / 2;
    const pul = 1 + 0.13 * Math.sin(waktuHal / 130), r = (SEL / 2 - 3) * pul;
    ctx.shadowColor = "#FF3B5C"; ctx.shadowBlur = 16; ctx.fillStyle = "#FF3B5C";
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#39D353"; ctx.beginPath(); ctx.ellipse(cx + r * 0.2, cy - r * 0.95, r * 0.34, r * 0.18, -0.6, 0, Math.PI * 2); ctx.fill();
  }
  const WARNA_POWERUP = { lambat: "#4FC3F7", cepat: "#FF9800", hantu: "#E0E0E0", pengali: "#FFD23F", kecil: "#69F0AE", perisai: "#3FE0D0", bom: "#FF5252" };
  const HURUF_POWERUP = { lambat: "L", cepat: "C", hantu: "H", pengali: "x2", kecil: "S", perisai: "O", bom: "B" };
  function gambarPowerup(s) {
    if (!s.powerup) return;
    const jns = s.powerup[0], cx = s.powerup[1] * SEL + SEL / 2, cy = HUD + s.powerup[2] * SEL + SEL / 2;
    const pul = 1 + 0.1 * Math.sin(waktuHal / 110), r = (SEL / 2 - 2) * pul;
    ctx.shadowColor = WARNA_POWERUP[jns] || "#fff"; ctx.shadowBlur = 14;
    ctx.fillStyle = WARNA_POWERUP[jns] || "#fff"; kotak(cx - r, cy - r, r * 2, r * 2, 5); ctx.fill(); ctx.shadowBlur = 0;
    teks(HURUF_POWERUP[jns] || "?", cx, cy + 1, 13, "#08080f", "center");
  }
  function gambarBos(s) {
    if (!s.bos) return;
    const cx = s.bos.x * SEL + SEL / 2, cy = HUD + s.bos.y * SEL + SEL / 2;
    const marah = 1 + 0.08 * Math.sin(waktuHal / 90);
    const r = (SEL / 2 + 2) * marah;
    ctx.shadowColor = "#FF1744"; ctx.shadowBlur = 18;
    ctx.fillStyle = "#B71C1C"; ctx.beginPath();
    // bentuk berduri
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + waktuHal / 600;
      const rr = i % 2 === 0 ? r : r * 0.66;
      const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    // mata
    ctx.fillStyle = "#FFEB3B"; ctx.beginPath(); ctx.arc(cx - 4, cy - 2, 3, 0, Math.PI * 2); ctx.arc(cx + 4, cy - 2, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(cx - 4, cy - 2, 1.4, 0, Math.PI * 2); ctx.arc(cx + 4, cy - 2, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  function gambarUlar(s) {
    const b = s.badan, n = b.length, wk = warnaKulit();
    // perisai
    if (s.perisai > 0) {
      ctx.strokeStyle = "rgba(63,224,208," + (0.5 + 0.3 * Math.sin(waktuHal / 150)) + ")";
      ctx.lineWidth = 2; ctx.shadowColor = "#3FE0D0"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(b[0][0] * SEL + SEL / 2, HUD + b[0][1] * SEL + SEL / 2, SEL * 0.7, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    for (let i = n - 1; i >= 0; i--) {
      const px = b[i][0] * SEL, py = HUD + b[i][1] * SEL, t = n > 1 ? i / (n - 1) : 0;
      if (i === 0) { ctx.shadowColor = wk[0]; ctx.shadowBlur = 14; ctx.fillStyle = wk[0]; }
      else { ctx.shadowBlur = 0; ctx.fillStyle = t < 0.5 ? wk[1] : wk[2]; }
      const ins = i === 0 ? 1 : 2;
      kotak(px + ins, py + ins, SEL - ins * 2, SEL - ins * 2, i === 0 ? 8 : 6); ctx.fill();
    }
    ctx.shadowBlur = 0;
    const kp = b[0], dx = s.arah[0], dy = s.arah[1];
    const cx = kp[0] * SEL + SEL / 2, cy = HUD + kp[1] * SEL + SEL / 2;
    const ox = dy !== 0 ? 5 : 0, oy = dx !== 0 ? 5 : 0, depX = dx * 3, depY = dy * 3;
    for (const sg of [-1, 1]) {
      const ex = cx + depX + ox * sg, ey = cy + depY + oy * sg;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#080810"; ctx.beginPath(); ctx.arc(ex + dx * 1.3, ey + dy * 1.3, 1.7, 0, Math.PI * 2); ctx.fill();
    }
  }
  function gambarPartikel() {
    for (const p of partikel) { ctx.globalAlpha = Math.max(0, p.umur / p.max); ctx.fillStyle = p.warna; ctx.fillRect(p.x - p.u / 2, p.y - p.u / 2, p.u, p.u); }
    ctx.globalAlpha = 1;
    for (const p of poinTerbang) { ctx.globalAlpha = Math.max(0, p.umur / p.max); teks(p.teks, p.x, p.y, 16, "#FFD23F", "center", 6); }
    ctx.globalAlpha = 1;
  }
  function gambarHUD(s) {
    const t = tema(s.level);
    ctx.fillStyle = "#0d0d1c"; ctx.fillRect(0, 0, W, HUD);
    ctx.fillStyle = t.dt; ctx.fillRect(0, HUD - 2, W, 2);
    // level + tipe
    teks("LV " + s.level, 12, 16, 15, "#fff", "left");
    if (s.tipe === "bos") teks("★ BOS", 12, 38, 13, "#FF5252", "left", 6);
    else teks(t.nama, 12, 38, 11, "#8899aa", "left");
    // target / progres
    if (s.tipe === "biasa") {
      teks("MAKAN " + s.dimakan + "/" + s.target, W / 2, 16, 12, "#9aa7b8", "center");
      // bar progres
      const bw = 120, bx = W / 2 - bw / 2, by = 30;
      ctx.fillStyle = "#222"; kotak(bx, by, bw, 8, 4); ctx.fill();
      ctx.fillStyle = "#39D353"; const fr = Math.min(1, s.dimakan / Math.max(1, s.target)); if (fr > 0) { kotak(bx, by, bw * fr, 8, 4); ctx.fill(); }
    } else if (s.bos) {
      teks("BOSS", W / 2, 14, 11, "#FF8A80", "center");
      const bw = 130, bx = W / 2 - bw / 2, by = 24;
      ctx.fillStyle = "#222"; kotak(bx, by, bw, 9, 4); ctx.fill();
      ctx.fillStyle = "#FF1744"; const fr = Math.max(0, s.bos.hp / s.bos.maks); if (fr > 0) { kotak(bx, by, bw * fr, 9, 4); ctx.fill(); }
      // meter serang
      const my = 38;
      ctx.fillStyle = "#222"; kotak(bx, my, bw, 7, 3); ctx.fill();
      ctx.fillStyle = s.siap ? "#FFEB3B" : "#FF9800"; kotak(bx, my, bw * (s.meter / 100), 7, 3); ctx.fill();
      if (s.siap && kedip()) teks("SIAP SERANG! sentuh bos", W / 2, my + 16, 9, "#FFEB3B", "center", 4);
    }
    // skor + rekor
    teks("SKOR " + s.skor, W - 12, 16, 14, "#FFD23F", "right", 6);
    teks("REKOR " + kemajuan.rekor, W - 12, 38, 11, "#FF4FD8", "right");
    // power-up aktif (kiri bawah board)
    let px = 8;
    for (const d of s.daya) {
      const c = WARNA_POWERUP[d[0]] || "#fff";
      ctx.fillStyle = c; kotak(px, H - 20, 16, 16, 4); ctx.fill();
      teks(HURUF_POWERUP[d[0]] || "?", px + 8, H - 11, 10, "#08080f", "center");
      teks(d[1], px + 20, H - 11, 10, "#ccc", "left");
      px += 44;
    }
    if (s.perisai > 0) teks("🛡" + s.perisai, W - 12, H - 11, 13, "#3FE0D0", "right");
  }
  function gambarPapan(s) {
    const t = tema(s.level);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, HUD, W, TGI * SEL); ctx.clip();
    if (getar > 0.2) ctx.translate((Math.random() * 2 - 1) * getar, (Math.random() * 2 - 1) * getar);
    ctx.fillStyle = t.bg; ctx.fillRect(-10, HUD - 10, W + 20, TGI * SEL + 20);
    gambarGrid(s); gambarDinding(s); gambarMakanan(s); gambarPowerup(s); gambarBos(s); gambarUlar(s); gambarPartikel();
    ctx.restore();
  }

  // ---------------- Layar-layar ----------------
  function gambarJudul() {
    gambarPapan(keadaan());
    backdrop(0.74);
    const cx = W / 2, cy = HUD + TGI * SEL / 2;
    ctx.save(); ctx.shadowColor = "#9BFF57"; ctx.shadowBlur = 24;
    teks("ULAR", cx, cy - 78, 74, "#9BFF57", "center", 26); ctx.restore();
    teks("★  A R C A D E  ★", cx, cy - 26, 19, "#FFD23F", "center", 10);
    teks("256 Level  ·  32 Bos  ·  12 Kulit", cx, cy + 4, 13, "#3FE0D0", "center");
    if (kedip()) teks("TEKAN ENTER / ketuk", cx, cy + 46, 17, "#fff", "center", 8);
    teks("Rekor: " + kemajuan.rekor + "   Level terbuka: " + kemajuan.levelTerbuka, cx, cy + 84, 12, "#9aa7b8", "center");
    teks("otak permainan: Bahasa Naskah", cx, cy + 112, 11, "#5d6b7d", "center");
    const byy = H - 30;
    ctx.fillStyle = "rgba(63,224,208,0.14)"; kotak(W / 2 - 96, byy - 15, 192, 30, 8); ctx.fill();
    teks("❓ CARA BERMAIN   (H)", W / 2, byy, 14, "#3FE0D0", "center", 6);
  }
  const GRID_K = 16, GRID_S = 30, GRID_X = 6, GRID_Y = 78;
  function gambarPilihLevel() {
    ctx.fillStyle = "#0a0a14"; ctx.fillRect(0, 0, W, H);
    teks("PILIH LEVEL", W / 2, 26, 26, "#9BFF57", "center", 12);
    teks("Level terbuka: " + kemajuan.levelTerbuka + "/256   ·   ★ = bos", W / 2, 50, 12, "#9aa7b8", "center");
    for (let i = 0; i < 256; i++) {
      const lv = i + 1, col = i % GRID_K, row = Math.floor(i / GRID_K);
      const x = GRID_X + col * GRID_S, y = GRID_Y + row * (GRID_S + 0);
      const terkunci = lv > kemajuan.levelTerbuka;
      const selesai = lv < kemajuan.levelTerbuka;
      const bos = lv % 8 === 0;
      const terpilih = lv === pilihLevel;
      let bg = "#1a1a28", fg = "#555";
      if (!terkunci) { bg = selesai ? "#14532d" : "#1e3a5f"; fg = "#fff"; }
      if (bos && !terkunci) bg = selesai ? "#3f1d1d" : "#5f1e1e";
      ctx.fillStyle = bg; kotak(x + 1, y + 1, GRID_S - 2, GRID_S - 2, 4); ctx.fill();
      if (terpilih) { ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 2; kotak(x + 1, y + 1, GRID_S - 2, GRID_S - 2, 4); ctx.stroke(); }
      if (terkunci) teks("🔒", x + GRID_S / 2, y + GRID_S / 2, 11, "#666", "center");
      else teks(String(lv), x + GRID_S / 2, y + GRID_S / 2 - (bos ? 3 : 0), 11, fg, "center");
      if (bos && !terkunci) teks("★", x + GRID_S / 2, y + GRID_S - 7, 8, "#FFD23F", "center");
      if (selesai && !bos) teks("✓", x + GRID_S - 6, y + 6, 8, "#69F0AE", "center");
    }
    teks("Enter/klik: main   ·   [S]: kulit   ·   Esc: judul", W / 2, H - 14, 11, "#8899aa", "center");
  }
  function gambarPilihSkin() {
    ctx.fillStyle = "#0a0a14"; ctx.fillRect(0, 0, W, H);
    teks("PILIH KULIT", W / 2, 26, 24, "#3FE0D0", "center", 12);
    teks("Selesaikan level untuk membuka kulit", W / 2, 48, 11, "#9aa7b8", "center");
    const kol = 3, bar = 4, cw = 164, ch = 112, ox = (W - kol * cw) / 2, oy = 62;
    for (let i = 0; i < KULIT.length; i++) {
      const k = KULIT[i], col = i % kol, row = Math.floor(i / kol);
      const x = ox + col * cw, y = oy + row * ch;
      const terbuka = kulitTerbuka(k.id);
      const dipilih = kemajuan.skinAktif === k.id;
      const fokus = i === pilihKulit;
      ctx.fillStyle = dipilih ? "#14532d" : "#16162a"; kotak(x + 3, y + 3, cw - 6, ch - 6, 8); ctx.fill();
      if (fokus || dipilih) { ctx.strokeStyle = dipilih ? "#69F0AE" : "#FFD23F"; ctx.lineWidth = 2; kotak(x + 3, y + 3, cw - 6, ch - 6, 8); ctx.stroke(); }
      // pratinjau ular
      if (terbuka) {
        for (let j = 0; j < 4; j++) {
          ctx.fillStyle = j === 0 ? k.a[0] : (j < 2 ? k.a[1] : k.a[2]);
          kotak(x + 14 + j * 15, y + 16, 13, 13, 4); ctx.fill();
        }
        teks(k.nama, x + cw / 2, y + 48, 14, "#fff", "center");
        teks(k.ket, x + cw / 2, y + 70, 9, "#9aa7b8", "center");
        teks(dipilih ? "✓ DIPAKAI" : "LV " + k.buka, x + cw / 2, y + 90, 10, dipilih ? "#69F0AE" : "#FFD23F", "center");
      } else {
        teks("🔒", x + cw / 2, y + 34, 22, "#555", "center");
        teks(k.nama, x + cw / 2, y + 60, 13, "#666", "center");
        teks("Buka di LV " + k.buka, x + cw / 2, y + 82, 10, "#777", "center");
      }
    }
    teks("Enter/klik: pakai   ·   Esc: kembali", W / 2, H - 14, 11, "#8899aa", "center");
  }
  function gambarJeda() {
    backdrop(0.6);
    const cx = W / 2, cy = HUD + TGI * SEL / 2;
    teks("JEDA", cx, cy - 30, 50, "#3FE0D0", "center", 20);
    if (kedip()) teks("P: lanjut  R: ulang  L: level  Q: kulit  H: bantuan", cx, cy + 30, 12, "#fff", "center");
    teks("❓ ketuk bawah untuk bantuan", cx, H - 20, 12, "#3FE0D0", "center");
  }
  function gambarSelesai() {
    const h = hasil || { level: 1, skor: 0, skinsBaru: [] };
    backdrop(0.82);
    const cx = W / 2, cy = HUD + TGI * SEL / 2;
    ctx.save(); ctx.shadowColor = "#69F0AE"; ctx.shadowBlur = 22;
    teks("LEVEL " + h.level + " SELESAI!", cx, cy - 70, 30, "#69F0AE", "center", 18); ctx.restore();
    teks("SKOR: " + h.skor, cx, cy - 20, 22, "#FFD23F", "center", 8);
    if (h.skor >= kemajuan.rekor && h.skor > 0) { if (kedip()) teks("★ REKOR! ★", cx, cy + 12, 16, "#3FE0D0", "center", 10); }
    let yy = cy + 44;
    if (h.skinsBaru && h.skinsBaru.length) {
      teks("KULIT BARU DIBUKA!", cx, yy, 15, "#FF4FD8", "center", 8); yy += 22;
      for (const k of h.skinsBaru) { teks("🐍 " + k.nama + " — " + k.ket, cx, yy, 11, "#fff", "center"); yy += 18; }
    }
    if (kedip()) teks(h.level >= 256 ? "ENTER: kembali ke level" : "ENTER: level berikutnya   ·   L: pilih level", cx, H - 40, 13, "#fff", "center", 6);
  }
  function gambarTamat() {
    const h = hasil || { level: 1, skor: 0, skinsBaru: [], mati: true };
    backdrop(0.8);
    const cx = W / 2, cy = HUD + TGI * SEL / 2;
    ctx.save(); ctx.shadowColor = "#FF3B5C"; ctx.shadowBlur = 22;
    teks("PERMAINAN TAMAT", cx, cy - 60, 32, "#FF3B5C", "center", 18); ctx.restore();
    teks("Level " + h.level + "  ·  SKOR: " + h.skor, cx, cy - 8, 18, "#FFD23F", "center");
    teks("Rekor: " + kemajuan.rekor, cx, cy + 22, 15, "#FF4FD8", "center");
    if (kedip()) teks("ENTER: coba lagi   ·   L: pilih level", cx, cy + 70, 14, "#fff", "center", 6);
  }
  function gambarBantuan() {
    ctx.fillStyle = "#0a0a14"; ctx.fillRect(0, 0, W, H);
    const cx = W / 2, kiri = 26;
    teks("CARA BERMAIN", cx, 28, 25, "#9BFF57", "center", 12);
    let y = 60;
    const judul = (t) => { teks(t, kiri, y, 15, "#FFD23F", "left", 5); y += 21; };
    const bar = (t) => { teks(t, kiri + 8, y, 12, "#cfd8e3", "left"); y += 17; };
    judul("KONTROL");
    bar("Panah / WASD  : belok");
    bar("Enter / Spasi / ketuk : konfirmasi");
    bar("P atau Esc : jeda     M : musik");
    y += 7;
    judul("TUJUAN");
    bar("Level biasa: makan buah sampai target.");
    bar("Level BOS (tiap 8): makan isi meter,");
    bar("lalu SENTUH bos untuk menyerang!");
    y += 7;
    judul("POWER-UP");
    const pu = [["L", "Lambat", "#4FC3F7"], ["C", "Cepat", "#FF9800"], ["H", "Hantu: tembus rintangan", "#E0E0E0"], ["x2", "Skor x2", "#FFD23F"], ["S", "Kecil (cekel)", "#69F0AE"], ["O", "Perisai: selamat 1x", "#3FE0D0"], ["B", "Bom: Serang bos", "#FF5252"]];
    for (let i = 0; i < pu.length; i++) {
      const bx = kiri + 8, by = y;
      ctx.fillStyle = pu[i][2]; kotak(bx, by - 8, 17, 17, 4); ctx.fill();
      teks(pu[i][0], bx + 8.5, by + 1, 11, "#08080f", "center");
      teks(pu[i][1], bx + 26, by + 1, 12, "#cfd8e3", "left");
      y += 21;
    }
    y += 5;
    judul("KULIT & PROGRES");
    bar("Selesaikan level untuk buka 12 kulit (menu: S).");
    bar("Makin tinggi level, makin kuat & beda gaya main.");
    bar("Rintangan & bos makin susah di level atas.");
    if (kedip()) teks("ketuk / Esc / Enter untuk kembali", cx, H - 20, 13, "#fff", "center", 6);
  }
  function gambar() {
    const s = keadaan();
    ctx.fillStyle = "#05050c"; ctx.fillRect(0, 0, W, H);
    if (layar === "judul") { gambarJudul(); return; }
    if (layar === "pilihLevel") { gambarPilihLevel(); return; }
    if (layar === "pilihSkin") { gambarPilihSkin(); return; }
    if (layar === "bantuan") { gambarBantuan(); return; }
    gambarHUD(s); gambarPapan(s);
    if (layar === "jeda") gambarJeda();
    else if (layar === "selesai") gambarSelesai();
    else if (layar === "tamat") gambarTamat();
  }

  // ---------------- Input ----------------
  const ARAH = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0] };
  window.addEventListener("keydown", function (ev) {
    const k = ev.key;
    mulaiAudio();
    if (k === "m" || k === "M") { musikNyala = !musikNyala; if (master) master.gain.value = musikNyala ? 0.5 : 0; return; }
    if (layar === "main") {
      if (k === "p" || k === "P" || k === "Escape") { layar = "jeda"; return; }
      if (ARAH[k]) { ev.preventDefault(); tentukanArah(ARAH[k][0], ARAH[k][1]); }
      return;
    }
    if (layar === "jeda") {
      if (k === "p" || k === "P" || k === "Enter" || k === " ") { layar = "main"; akum = 0; }
      else if (k === "r" || k === "R") mulaiLevelMain(keadaan().level);
      else if (k === "l" || k === "L") { layar = "pilihLevel"; }
      else if (k === "q" || k === "Q") { layar = "pilihSkin"; layarKembali = "pilihLevel"; }
      else if (k === "h" || k === "H") { layarKembali = "jeda"; layar = "bantuan"; }
      else if (k === "Escape") layar = "main";
      return;
    }
    if (layar === "judul") {
      if (k === "Enter" || k === " ") { fx.pilih(); layar = "pilihLevel"; }
      else if (k === "s" || k === "S") { layarKembali = "judul"; layar = "pilihSkin"; }
      else if (k === "h" || k === "H" || k === "?") { layarKembali = "judul"; layar = "bantuan"; }
      return;
    }
    if (layar === "pilihLevel") {
      if (k === "ArrowRight") pilihLevel = Math.min(256, pilihLevel + 1);
      else if (k === "ArrowLeft") pilihLevel = Math.max(1, pilihLevel - 1);
      else if (k === "ArrowDown") pilihLevel = Math.min(256, pilihLevel + GRID_K);
      else if (k === "ArrowUp") pilihLevel = Math.max(1, pilihLevel - GRID_K);
      else if (k === "Enter" || k === " ") { if (pilihLevel <= kemajuan.levelTerbuka) { fx.pilih(); mulaiLevelMain(pilihLevel); } }
      else if (k === "s" || k === "S") { layarKembali = "pilihLevel"; pilihKulit = KULIT.findIndex(x => x.id === kemajuan.skinAktif); layar = "pilihSkin"; }
      else if (k === "Escape") layar = "judul";
      return;
    }
    if (layar === "pilihSkin") {
      if (k === "ArrowRight") pilihKulit = Math.min(KULIT.length - 1, pilihKulit + 1);
      else if (k === "ArrowLeft") pilihKulit = Math.max(0, pilihKulit - 1);
      else if (k === "ArrowDown") pilihKulit = Math.min(KULIT.length - 1, pilihKulit + 3);
      else if (k === "ArrowUp") pilihKulit = Math.max(0, pilihKulit - 3);
      else if (k === "Enter" || k === " ") { const kk = KULIT[pilihKulit]; if (kulitTerbuka(kk.id)) { kemajuan.skinAktif = kk.id; pasangSkin(kk.id); simpanKemajuan(); fx.pilih(); } }
      else if (k === "Escape" || k === "Backspace") { layar = layarKembali; }
      return;
    }
    if (layar === "selesai") {
      if (k === "Enter" || k === " ") { if (hasil.level >= 256) layar = "pilihLevel"; else mulaiLevelMain(hasil.level + 1); }
      else if (k === "l" || k === "L") layar = "pilihLevel";
      return;
    }
    if (layar === "tamat") {
      if (k === "Enter" || k === " ") mulaiLevelMain(hasil.level);
      else if (k === "l" || k === "L") layar = "pilihLevel";
      return;
    }
    if (layar === "bantuan") {
      if (k === "Escape" || k === "Enter" || k === " " || k === "Backspace") layar = layarKembali;
      return;
    }
  }, { passive: false });

  // Klik / sentuh (hit-test layar)
  function koordinat(ev) {
    const r = kanvas.getBoundingClientRect();
    const cx = (ev.clientX - r.left) * (W / r.width);
    const cy = (ev.clientY - r.top) * (H / r.height);
    return [cx, cy];
  }
  function klik(ev) {
    mulaiAudio();
    const [x, y] = koordinat(ev);
    if (layar === "judul") { if (y > H - 44) { layarKembali = "judul"; layar = "bantuan"; } else { fx.pilih(); layar = "pilihLevel"; } return; }
    if (layar === "pilihLevel") {
      if (y >= GRID_Y) {
        const col = Math.floor((x - GRID_X) / GRID_S), row = Math.floor((y - GRID_Y) / GRID_S);
        if (col >= 0 && col < GRID_K && row >= 0 && row < 16) {
          const lv = row * GRID_K + col + 1;
          if (lv >= 1 && lv <= 256) { pilihLevel = lv; if (lv <= kemajuan.levelTerbuka) { fx.pilih(); mulaiLevelMain(lv); } }
        }
      }
      return;
    }
    if (layar === "pilihSkin") {
      const kol = 3, cw = 164, ch = 112, ox = (W - kol * cw) / 2, oy = 62;
      const col = Math.floor((x - ox) / cw), row = Math.floor((y - oy) / ch);
      if (col >= 0 && col < kol && row >= 0 && row < 4) {
        const i = row * kol + col;
        if (i < KULIT.length) {
          pilihKulit = i; const kk = KULIT[i];
          if (kulitTerbuka(kk.id)) { kemajuan.skinAktif = kk.id; pasangSkin(kk.id); simpanKemajuan(); fx.pilih(); }
        }
      }
      return;
    }
    if (layar === "jeda") { if (y > H - 44) { layarKembali = "jeda"; layar = "bantuan"; } else { layar = "main"; akum = 0; } return; }
    if (layar === "selesai") { if (hasil.level >= 256) layar = "pilihLevel"; else mulaiLevelMain(hasil.level + 1); return; }
    if (layar === "tamat") { mulaiLevelMain(hasil.level); return; }
    if (layar === "bantuan") { layar = layarKembali; return; }
  }
  kanvas.addEventListener("mousedown", klik);
  let sentuhX = 0, sentuhY = 0;
  kanvas.addEventListener("touchstart", function (ev) { mulaiAudio(); const t = ev.changedTouches[0]; sentuhX = t.clientX; sentuhY = t.clientY; ev.preventDefault(); }, { passive: false });
  kanvas.addEventListener("touchend", function (ev) {
    const t = ev.changedTouches[0];
    const dx = t.clientX - sentuhX, dy = t.clientY - sentuhY;
    if (layar === "main" && Math.abs(dx) + Math.abs(dy) > 24) {
      if (Math.abs(dx) > Math.abs(dy)) tentukanArah(dx > 0 ? 1 : -1, 0);
      else tentukanArah(0, dy > 0 ? 1 : -1);
    } else {
      klik({ clientX: t.clientX, clientY: t.clientY });
    }
    ev.preventDefault();
  }, { passive: false });

  // Handle debug/uji
  try {
    window.__ular = {
      keadaan: keadaan, langkah: langkah, mulaiLevel: mulaiLevel, mulaiBaru: mulaiBaru,
      tentukanArah: tentukanArah, pasangSkin: pasangSkin,
      getLayar: function () { return layar; }, getKemajuan: function () { return kemajuan; },
      setLayar: function (l) { layar = l; },
      selesaikan: selesaikanLevel, kulitTerbuka: kulitTerbuka, kulit: KULIT,
    };
  } catch (e) {}

  // Mulai: inisialisasi level untuk attract
  mulaiLevel(1);
  requestAnimationFrame(loop);
})();