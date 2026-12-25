# ULAR — Arcade dalam Bahasa Naskah 🐍

Game ular-ularan (Snake) dengan rasa arcade tahun 90-an yang viral: piksel
jadul, suara **chiptune** (Web Audio), partikel, getar layar, **mode attract**
(AI main sendiri di layar judul), dan papan rekor.

**Yang bikin beda: OTAK permainannya ditulis dalam Bahasa Naskah** — bahasa
pemrograman bersintaks Bahasa Indonesia — lalu ditranspilasi ke JavaScript.

## Cara main

Buka **`ular.html`** di peramban apa pun (klik dua kali). Tidak perlu server,
tidak perlu build, tidak perlu internet — satu file mandiri.

| Kontrol | Fungsi |
|---|---|
| `Enter` / `Spasi` / ketuk layar | Mulai / main lagi |
| Panah atau `WASD` | Belok |
| `P` | Jeda |
| `M` | Musik hidup/mati |
| Di HP: *swipe* | Belok |

- Makan = skor **+10** dan ular **tumbuh**. Tiap **5** makanan → **level** naik
  (langkah lebih cepat).
- Nabrak **dinding** atau **badan sendiri** = permainan tamat.
- **Rekor** tersimpan otomatis di peramban (localStorage).

## Arsitektur

| Berkas | Peran |
|---|---|
| `ular.naskah` | **OTAK** permainan — logika ular, tabrakan, makan, skor, level. Tulisan **Bahasa Naskah**. |
| `ular.js` | Hasil **transpilasi** `ular.naskah` ke JavaScript (dibangun dengan `naskahc`). |
| `runtime.js` | Helper runtime yang dipakai kode hasil transpilasi. |
| `mesin.js` | **MESIN** presentasi — canvas, suara Web Audio, kontrol, loop, partikel, getar layar (JavaScript). |
| `bangun.sh` | Menranspilasi `ular.naskah` dan merangkai semuanya jadi `ular.html`. |
| `ular.html` | **Game jadi** — SATU file, langsung dibuka. |

**Kenapa mesin pakai JavaScript?** Bahasa Naskah dirancang aman (*sandboxed*) —
kode Naskah sengaja tidak boleh menyentuh DOM/canvas/audio. Jadi pembagian yang
bersih dan jujur:

> **Naskah = aturan main (otak).**  **JavaScript = mesin presentasi (grafis, suara, kontrol).**

Mesin memanggil otak Naskah lewat empat fungsi: `mulai()`, `langkah()`,
`keadaan()`, dan `tentukanArah()`.

## Contoh otak permainannya (`ular.naskah`)

```
fungsi langkah() {
  misal kepala = badan[0]
  misal nx = kepala[0] + arah[0]
  misal ny = kepala[1] + arah[1]

  jika nx < 0 atau nx >= lebar atau ny < 0 atau ny >= tinggi {
    hidup = salah
    hasilkan
  }
  // ... tabrakan badan, makan, level ...
}
```

## Membangun ulang (opsional)

`ular.html` **sudah jadi** — tidak perlu build apa pun untuk main. `ular.js`
juga ikut dikirim, jadi `./bangun.sh` bisa merangkai ulang `ular.html`
(misal setelah mengubah `mesin.js`) **tanpa** Rust.

Jika kamu mengubah `ular.naskah` dan ingin menranspilasi ulang:

1. Pasang Rust → https://rustup.rs
2. Clone kompilator Naskah → `git clone https://github.com/pveyes/naskah`
3. Gunakan CLI transpiler (`naskahc`, membungkus crate `parser`+`printer`
   Naskah), lalu:
   ```bash
   naskahc ular.naskah > ular.js
   ./bangun.sh
   ```

## Kredit

- **Bahasa Naskah** oleh Fatih Kalifa dan kontributor ([pveyes/naskah](https://github.com/pveyes/naskah)), lisensi MIT.
- Game ular klasik; ditulis ulang sebagai unjuk kemampuan bahasa pemrograman Indonesia.