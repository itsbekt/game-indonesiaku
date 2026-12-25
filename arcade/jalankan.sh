#!/usr/bin/env bash
cd "$(dirname "$0")"
INDK=${INDK:-../Indonesiaku-Lang/indk}
[ -x "$INDK" ] || { echo "indk belum ada di $INDK. Lihat README."; exit 1; }
"$INDK" server.idk
