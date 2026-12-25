#!/usr/bin/env bash
# bangun.sh — transpilasi ular.naskah lalu rangkam semuanya jadi satu file ular.html.
# Pakai:  ./bangun.sh          (butuh `naskahc` di PATH, atau ular.js yang sudah ada)
# naskahc = CLI transpilator Naskah (lihat README untuk cara build-nya).
set -euo pipefail
cd "$(dirname "$0")"

# --- 1. Transpilasi Naskah -> JavaScript ---
if command -v naskahc >/dev/null 2>&1; then
  naskahc ular.naskah > ular.js
  echo "  transpilasi: ular.naskah -> ular.js (naskahc)"
elif [ -f ular.js ]; then
  echo "  naskahc tidak ditemukan; memakai ular.js yang sudah ada."
else
  echo "Galat: butuh \`naskahc\` (build dari pveyes/naskah, lihat README) atau ular.js." >&2
  exit 1
fi

# --- 2. Rangkai jadi satu HTML mandiri ---
cat > ular.html <<'HTML'
<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
<meta name="theme-color" content="#05050c">
<title>ULAR — Arcade Naskah</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { height: 100%; background: #05050c; overflow: hidden; }
  body { display: flex; align-items: center; justify-content: center;
         font-family: 'Courier New', monospace; }
  #bungkus { position: relative; line-height: 0; }
  #layar { display: block; max-width: 100vw; max-height: 100vh; background: #080810;
           border-radius: 8px; touch-action: none; cursor: pointer;
           box-shadow: 0 0 40px rgba(60,255,140,0.14), 0 0 120px rgba(255,60,200,0.07); }
  #scanline, #vignette { position: absolute; inset: 0; pointer-events: none; border-radius: 8px; }
  #scanline { background: repeating-linear-gradient(to bottom,
              rgba(0,0,0,0) 0px, rgba(0,0,0,0) 2px,
              rgba(0,0,0,0.13) 3px, rgba(0,0,0,0.13) 4px);
              mix-blend-mode: multiply; }
  #vignette { background: radial-gradient(ellipse at center,
              rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%); }
</style>
</head>
<body>
  <div id="bungkus">
    <canvas id="layar"></canvas>
    <div id="scanline"></div>
    <div id="vignette"></div>
  </div>
  <script>
HTML

# helper runtime -> kode Naskah (hasil transpilasi) -> mesin
cat runtime.js >> ular.html
printf '\n' >> ular.html
cat ular.js  >> ular.html
printf '\n' >> ular.html
cat mesin.js >> ular.html

cat >> ular.html <<'HTML'
  </script>
</body>
</html>
HTML

echo "  selesai: ular.html — buka di peramban untuk bermain."