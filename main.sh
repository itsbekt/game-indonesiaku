#!/usr/bin/env bash
# Menu "kartrid" untuk semua game.
cd "$(dirname "$0")"
INDK=${INDK:-./Indonesiaku-Lang/indk}
[ -x "$INDK" ] || { echo "indk belum ada. Lihat README."; exit 1; }
PS3="Pilih game: "
select g in tictactoe connect4 tiles minesweeper memory life keluar; do
    [ "$g" = keluar ] && break
    [ -n "$g" ] && "$INDK" "$g.idk"
done
