# ULAR — Arcade 256 Level dalam Bahasa Naskah 🐍

Game ular-ularan (Snake) rasa arcade 90-an yang viral — tapi kali ini versi besar:
**256 level**, **32 bos**, **power-up**, **12 kulit ular** (gaya main beda), map
prosedural unik per level, mode attract (AI main sendiri), chiptune, partikel,
getar layar, dan papan rekor.

**Otak permainannya ditulis dalam Bahasa Naskah** (sintaks Bahasa Indonesia),
lalu ditranspilasi ke JavaScript. Grafis/suara/UI = mesin JavaScript.

## Cara main

Buka **`ular.html`** di peramban apa pun (klik dua kali). Satu file mandiri —
tanpa server, tanpa build, tanpa internet. Progres tersimpan otomatis di
peramban (localStorage).

| Kontrol | Fungsi |
|---|---|
| `Enter` / `Spasi` / ketuk | Mulai / konfirmasi / lanjut |
| Panah atau `WASD` | Belok |
| `P` / `Esc` | Jeda |
| `M` | Musik hidup/mati |
| `H` / `?` | Cara bermain (bantuan) |
| Di HP: *swipe* | Belok · ketuk = konfirmasi |

**Alur:** Judul → **Pilih Level** (peta 256 kotak; 🔒 terkunci, ✓ selesai, ★ bos)
→ main. Tekan `S` kapan pun di menu untuk **Pilih Kulit**.

## Isi game

- **256 level** — map dibangkitkan prosedural dari nomor level (seeded): selalu
  berbeda, simetris & adil (area awal bebas), makin tinggi makin rapat
  rintangannya. 4 wilayah tema: Ladang (1-64), Es (65-128), Neon (129-192),
  Api (193-255).
- **Level biasa** — makan `5 + level/6` makanan (maks 22) untuk selesai.
- **32 BOS** (tiap level kelipatan 8) — bos mengejar ular. Makan mengisi
  **meter serang**; saat penuh (`SIAP SERANG!`), sentuh bos untuk 1 damage.
  Bos makin galak tiap kena. HP bos = `3 + level/16` → bos akhir jauh lebih susah.
- **7 power-up** (muncul acak saat makan):
  | Ikon | Nama | Efek |
  |---|---|---|
  | L (biru) | Lambat | ular melambat, kontrol teliti |
  | C (oranye) | Cepat | ular melesat (berisiko, seru) |
  | H (putih) | Hantu | tembus dinding & badan sendiri |
  | x2 (emas) | Pengali | skor ganda |
  | S (hijau) | Kecil | badan menyusut 3 segmen |
  | O (cyan) | Perisai | selamat dari 1 tabrakan fatal |
  | B (merah) | Bom | (level bos)bos kena 1 damage |
- **12 kulit ular** — makin tinggi level, makin kuat & gaya main beda:

  | Kulit | Buka | Bonus |
  |---|---|---|
  | Klasik | 1 | seimbang |
  | Emas | 8 | skor +50% |
  | Es | 16 | lebih pelan, kontrol teliti |
  | Api | 24 | 1 perisai tiap level |
  | Bayangan | 32 | bos 20% lebih lambat |
  | Neon | 40 | power-up 50% lebih lama |
  | Pelangi | 48 | skor +20% & 1 perisai |
  | Kosmik | 64 | serangan 2× cepat + perisai |
  | Zamrud | 88 | lebih cepat, skor +25% |
  | Retrowave | 120 | skor +30%, power-up +20% |
  | Berlian | 160 | kuat serba bisa + perisai |
  | Naga | 224 | TERKUAT: skor & perisai ×2 |

- **Rekor** & progres tersimpan otomatis. Mode **attract** di layar judul
  (AI memakai otak Naskah yang sama).

## Arsitektur

| Berkas | Peran |
|---|---|
| `ular.naskah` | **OTAK** — 256 level, map prosedural, bos, power-up, kulit, progres. **Bahasa Naskah.** |
| `ular.js` | Hasil **transpilasi** `ular.naskah` → JavaScript (`naskahc`). |
| `runtime.js` | Helper runtime kode hasil transpilasi. |
| `mesin.js` | **MESIN** — canvas, Web Audio, kontrol, menu (pilih level/kulit), efek. JavaScript. |
| `bangun.sh` | Menranspilasi & merangkai semuanya jadi `ular.html`. |
| `ular.html` | **Game jadi** — SATU file, langsung dibuka. |

**Kenapa mesin pakai JavaScript?** Naskah dirancang aman (*sandboxed*) — kode
Naskah tak boleh menyentuh DOM/canvas/audio. Jadi pembagian yang jujur:
**Naskah = aturan main (otak).** **JavaScript = mesin presentasi.** Mesin
memanggil otak lewat `mulaiLevel(L)`, `langkah()`, `keadaan()`, `tentukanArah()`,
`pasangSkin(id)`.

## Dibangun & diuji

`ular.html` sudah jadi — tak perlu build untuk main. Diuji otomatis:
**62 tes** (31 logika otak + 19 integrasi mesin + 12 progresi), semua lulus —
map deterministik/adil, selesai level, bos (charge→serang→kalah), power-up,
bonus kulit, navigasi menu, dan penyimpanan progres.

Membangun ulang dari `ular.naskah` butuh `naskahc` (CLI transpiler Naskah,
Rust): pasang [Rust](https://rustup.rs), clone [pveyes/naskah](https://github.com/pveyes/naskah),
lalu `naskahc ular.naskah > ular.js && ./bangun.sh`. (`bangun.sh` juga bisa
merangkai ulang dari `ular.js` yang ada, tanpa Rust.)

## Kredit

- **Bahasa Naskah** oleh Fatih Kalifa & kontributor ([pveyes/naskah](https://github.com/pveyes/naskah)), lisensi MIT.
- Game ular klasik; ditulis ulang sebagai unjuk kemampuan bahasa pemrograman Indonesia.