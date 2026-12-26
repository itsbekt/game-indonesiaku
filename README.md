# Game Klasik dalam Bahasa Indonesiaku

Enam game terminal yang ditulis dalam [Indonesiaku](https://github.com/teguh02/Indonesiaku-Lang).

| File | Game | Cara main |
|---|---|---|
| `tictactoe.idk` | Tic Tac Toe (2 pemain) | Ketik nomor kotak |
| `connect4.idk` | Connect 4 (2 pemain) | Ketik nomor kolom |
| `tiles.idk` | Puzzle geser 15 | Ketik angka yang digeser |
| `minesweeper.idk` | Minesweeper | Ketik baris, lalu kolom |
| `memory.idk` | Cari pasangan | Ketik dua posisi kartu |
| `life.idk` | Game of Life | Jalan otomatis |

Di game yang meminta masukan, ketik `q` untuk keluar.

## Fitur retro

Papan 5 besar (SQLite), mode Gravitasi (Tic Tac Toe), Tangga Bos (Connect 4),
5 stage berbatas langkah (Puzzle), level tanpa akhir dengan nyawa dan pemindai
(Minesweeper), kartu jebakan (Memory), puzzle koloni (Life).

## Menjalankan

Game-game ini butuh interpreter [Indonesiaku](https://github.com/teguh02/Indonesiaku-Lang).
Pilih langkah sesuai sistem operasi Anda; jalankan dari folder repo ini.

### Linux

```bash
sudo apt install git build-essential
git clone https://github.com/teguh02/Indonesiaku-Lang
make -C Indonesiaku-Lang
./main.sh
```

Distro lain: ganti `apt` dengan `dnf`, `pacman`, atau `zypper`.

### macOS

```bash
xcode-select --install
git clone https://github.com/teguh02/Indonesiaku-Lang
make -C Indonesiaku-Lang
./main.sh
```

### Windows

Tanpa build — pakai paket siap pasang dari
[halaman rilis](https://github.com/teguh02/Indonesiaku-Lang/releases/latest):

1. Pasang `Indonesiaku-Setup-<versi>.exe`, atau ekstrak `indk-windows.zip`
2. Buka PowerShell di folder game ini, lalu mainkan langsung:

```powershell
indk.exe tictactoe.idk
```

Ganti nama filenya sesuai game yang dimau (`connect4.idk`, `tiles.idk`, dll.).
Bila `indk.exe` tidak dikenal, pakai lokasi lengkap pemasangan, mis.
`C:\Program Files\Indonesiaku\indk.exe`. Mau build dari sumber? Pasang
MinGW-w64 (gcc + make) lalu `make -C Indonesiaku-Lang` menghasilkan `indk.exe`.

Menu `main.sh` adalah skrip bash — di Windows jalankan lewat Git Bash:
`INDK=/lokasi/indk.exe bash main.sh`.

## Ladang Ranjau Arcade (browser)

Setelah langkah di atas, jalankan `./arcade/jalankan.sh` lalu buka
http://127.0.0.1:8080 (Windows: jalankan `indk.exe server.idk` dari folder
`arcade`). Semuanya ada di `server.idk`: aturan game, mesin koin,
suara (WAV dibuat di memori), dan tampilan HTML yang dirender server
(tanpa JavaScript di browser).

## ULAR — Arcade 256 Level dalam Bahasa Naskah 🐍

Upgrade besar game ular-ularan rasa arcade 90-an yang viral: **256 level** dengan
map prosedural unik, **32 bos**, **7 power-up**, **12 kulit ular** (gaya main beda,
makin kuat), chiptune, partikel, getar layar, mode attract (AI main sendiri),
auto-save, dan papan rekor. **Otak permainannya ditulis dalam Bahasa Naskah**
(sintaks Bahasa Indonesia) lalu ditranspilasi ke JavaScript; grafis/suara/UI-nya
mesin JavaScript.

Buka **`ular/ular.html`** di peramban — satu file mandiri, tanpa build.
Detail dan cara main ada di `ular/README.md`.

## Kredit dan lisensi

Diadaptasi dari [Free Python Games](https://github.com/grantjenks/free-python-games)
karya Grant Jenks (Copyright 2017-2023), lisensi Apache 2.0. Lihat `LICENSE`.

Perubahan dari versi asli: ditulis ulang dalam Indonesiaku, grafis Turtle diganti
tampilan teks, ukuran sebagian papan disesuaikan, dan ditambah pengecekan
menang/seri serta validasi masukan.
