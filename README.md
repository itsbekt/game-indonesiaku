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

## Menjalankan (Linux)

```bash
sudo apt install git build-essential
git clone https://github.com/teguh02/Indonesiaku-Lang
make -C Indonesiaku-Lang
./main.sh
```

Jalankan perintah di atas dari folder repo ini.

## Ladang Ranjau Arcade (browser)

Setelah langkah di atas, jalankan `./arcade/jalankan.sh` lalu buka
http://127.0.0.1:8080. Semuanya ada di `server.idk`: aturan game, mesin koin,
suara (WAV dibuat di memori), dan tampilan HTML yang dirender server
(tanpa JavaScript di browser).

## Kredit dan lisensi

Diadaptasi dari [Free Python Games](https://github.com/grantjenks/free-python-games)
karya Grant Jenks (Copyright 2017-2023), lisensi Apache 2.0. Lihat `LICENSE`.

Perubahan dari versi asli: ditulis ulang dalam Indonesiaku, grafis Turtle diganti
tampilan teks, ukuran sebagian papan disesuaikan, dan ditambah pengecekan
menang/seri serta validasi masukan.
