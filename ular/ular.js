let lebar = 21;
let tinggi = 21;
let badan = [[10, 10], [9, 10], [8, 10]];
let arah = [1, 0];
let antrian = [];
let level = 1;
let tipeLevel = "biasa";
let target = 5;
let dimakan = 0;
let selesai = false;
let hidup = true;
let skor = 0;
let peta = [];
let makanan = [15, 10];
let powerupPeta = null;
let dayaAktif = [];
let bos = null;
let meter = 0;
let siap = false;
let waktuBos = 0;
let skin = "klasik";
let fSkor = 1;
let fCepat = 1;
let fIsi = 1;
let fBos = 1;
let fDaya = 1;
let perisaiMulai = 0;
let perisaiAktif = 0;
let benih = 1;
function resetBenih(s) {
  benih = s % 4294967296;
  if (benih <= 0) {
    benih = __tambah(benih, 4294967296);
  }
}
function acak01() {
  benih = (benih * 1664525 + 1013904223) % 4294967296;
  return benih / 4294967296;
}
function acakInt(batas) {
  return Math.floor(acak01() * batas);
}
function acakMain(batas) {
  return Math.floor(Math.random() * batas);
}
function pasangSkin(id) {
  fSkor = 1;
  fCepat = 1;
  fIsi = 1;
  fBos = 1;
  fDaya = 1;
  perisaiMulai = 0;
  skin = id;
  if (id === "emas") {
    fSkor = 1.5;
  } else if (id === "es") {
    fCepat = 0.85;
  } else if (id === "api") {
    perisaiMulai = 1;
  } else if (id === "bayangan") {
    fBos = 0.8;
  } else if (id === "neon") {
    fDaya = 1.5;
  } else if (id === "pelangi") {
    fSkor = 1.2;
    perisaiMulai = 1;
  } else if (id === "kosmik") {
    fIsi = 2;
    perisaiMulai = 1;
  } else if (id === "zamrud") {
    fCepat = 1.12;
    fSkor = 1.25;
  } else if (id === "retro") {
    fSkor = 1.3;
    fDaya = 1.2;
  } else if (id === "berlian") {
    fSkor = 1.4;
    fDaya = 1.3;
    fBos = 0.85;
    perisaiMulai = 1;
  } else if (id === "naga") {
    fSkor = 1.6;
    fIsi = 1.5;
    fBos = 0.8;
    perisaiMulai = 2;
  } else {
    fSkor = 1;
  }
}
function dekatTengah(x, y) {
  let cx = (lebar - 1) / 2;
  let cy = (tinggi - 1) / 2;
  return Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2;
}
function taruh(x, y) {
  if (x >= 0 && x < lebar && y >= 0 && y < tinggi) {
    if (dekatTengah(x, y) === false) {
      peta[y][x] = 1;
    }
  }
}
function bangunPeta(lvl) {
  peta = [];
  for (let y = 0; y <= tinggi - 1; y++) {
    let baris = [];
    for (let x = 0; x <= lebar - 1; x++) {
      baris.push(0);
    }
    peta.push(baris);
  }
  resetBenih(lvl * 2654435761 + 12345);
  if (lvl % 8 === 0) {
    tipeLevel = "bos";
  } else {
    tipeLevel = "biasa";
  }
  let kepadatan = 0.03 + lvl * 0.0006;
  if (tipeLevel === "bos") {
    kepadatan = 0.02;
  }
  if (kepadatan > 0.12) {
    kepadatan = 0.12;
  }
  let jumlah = Math.floor(kepadatan * lebar * tinggi);
  if (jumlah > 45) {
    jumlah = 45;
  }
  for (let c = 0; c <= jumlah - 1; c++) {
    let rx = acakInt(Math.floor(lebar / 2));
    let ry = acakInt(Math.floor(tinggi / 2));
    if (dekatTengah(rx, ry)) {
      continue;
    }
    taruh(rx, ry);
    taruh(lebar - 1 - rx, tinggi - 1 - ry);
  }
}
function tempatKosong() {
  let kandidat = [0, 0];
  let percobaan = 0;
  while (true) {
    kandidat = [acakMain(lebar), acakMain(tinggi)];
    let x = kandidat[0];
    let y = kandidat[1];
    let bebas = true;
    if (peta[y][x] === 1) {
      bebas = false;
    }
    if (bebas) {
      for (let seg of badan) {
        if (seg[0] === x && seg[1] === y) {
          bebas = false;
          break;
        }
      }
    }
    if (bebas && bos !== null) {
      if (bos.x === x && bos.y === y) {
        bebas = false;
      }
    }
    if (bebas && powerupPeta !== null) {
      if (powerupPeta[1] === x && powerupPeta[2] === y) {
        bebas = false;
      }
    }
    if (bebas && makanan[0] === x && makanan[1] === y) {
      bebas = false;
    }
    if (bebas) {
      break;
    }
    percobaan = __tambah(percobaan, 1);
    if (percobaan > 500) {
      break;
    }
  }
  return kandidat;
}
function adaDaya(jenis) {
  for (let d of dayaAktif) {
    if (d[0] === jenis) {
      return true;
    }
  }
  return false;
}
function tambahDaya(jenis, tik) {
  let baru = [];
  for (let d of dayaAktif) {
    if (d[0] !== jenis) {
      baru.push(d);
    }
  }
  baru.push([jenis, tik]);
  dayaAktif = baru;
}
function pakaiPowerup(jenis) {
  if (jenis === "lambat") {
    tambahDaya("lambat", Math.floor(50 * fDaya));
  } else if (jenis === "cepat") {
    tambahDaya("cepat", Math.floor(40 * fDaya));
  } else if (jenis === "hantu") {
    tambahDaya("hantu", Math.floor(45 * fDaya));
  } else if (jenis === "pengali") {
    tambahDaya("pengali", Math.floor(50 * fDaya));
  } else if (jenis === "kecil") {
    let batas = badan.length - 3;
    if (batas < 2) {
      batas = 2;
    }
    let baru = [];
    for (let i = 0; i <= batas - 1; i++) {
      baru.push(badan[i]);
    }
    badan = baru;
  } else if (jenis === "perisai") {
    perisaiAktif = __tambah(perisaiAktif, 1);
  } else if (jenis === "bom") {
    if (bos !== null) {
      bos.hp = bos.hp - 1;
      if (bos.hp <= 0) {
        selesai = true;
      }
    }
  } else {
  }
}
function mulaiLevel(lvl) {
  level = lvl;
  bangunPeta(lvl);
  badan = [[10, 10], [9, 10], [8, 10]];
  arah = [1, 0];
  antrian = [];
  skor = 0;
  dimakan = 0;
  selesai = false;
  hidup = true;
  meter = 0;
  siap = false;
  waktuBos = 0;
  dayaAktif = [];
  powerupPeta = null;
  perisaiAktif = perisaiMulai;
  if (tipeLevel === "bos") {
    target = 0;
    let bh = __tambah(3, Math.floor(lvl / 16));
    bos = { hp: bh, maks: bh, x: Math.floor(lebar / 2), y: 3, waktu: 0 };
    peta[3][Math.floor(lebar / 2)] = 0;
  } else {
    target = __tambah(5, Math.floor(lvl / 6));
    if (target > 22) {
      target = 22;
    }
    bos = null;
  }
  makanan = tempatKosong();
}
function tentukanArah(dx, dy) {
  let terakhir = arah;
  if (antrian.length > 0) {
    terakhir = antrian[antrian.length - 1];
  }
  let sama = dx === terakhir[0] && dy === terakhir[1];
  let membalik = __tambah(dx, terakhir[0]) === 0 && __tambah(dy, terakhir[1]) === 0;
  if (sama === false && membalik === false && antrian.length < 3) {
    antrian.push([dx, dy]);
  }
}
function gerakBos() {
  waktuBos = __tambah(waktuBos, 1);
  let jeda = 7 - Math.floor(level / 40) - (bos.maks - bos.hp);
  if (jeda < 3) {
    jeda = 3;
  }
  jeda = Math.floor(jeda / fBos);
  if (jeda < 2) {
    jeda = 2;
  }
  if (waktuBos < jeda) {
    return;
  }
  waktuBos = 0;
  let kepala = badan[0];
  let dx = 0;
  let dy = 0;
  if (bos.x < kepala[0]) {
    dx = 1;
  } else if (bos.x > kepala[0]) {
    dx = -1;
  }
  if (bos.y < kepala[1]) {
    dy = 1;
  } else if (bos.y > kepala[1]) {
    dy = -1;
  }
  let nx = __tambah(bos.x, dx);
  let ny = __tambah(bos.y, dy);
  let boleh = nx >= 0 && nx < lebar && ny >= 0 && ny < tinggi && peta[ny][nx] === 0;
  if (boleh && (dx !== 0 || dy !== 0)) {
    bos.x = nx;
    bos.y = ny;
  } else {
    if (dx !== 0) {
      let tx = __tambah(bos.x, dx);
      if (tx >= 0 && tx < lebar && peta[bos.y][tx] === 0) {
        bos.x = tx;
      }
    }
    if (dy !== 0) {
      let ty = __tambah(bos.y, dy);
      if (ty >= 0 && ty < tinggi && peta[ty][bos.x] === 0) {
        bos.y = ty;
      }
    }
  }
}
function waktuTiket() {
  let masih = [];
  for (let d of dayaAktif) {
    let s = d[1] - 1;
    if (s > 0) {
      masih.push([d[0], s]);
    }
  }
  dayaAktif = masih;
  if (powerupPeta !== null) {
    powerupPeta[3] = powerupPeta[3] - 1;
    if (powerupPeta[3] <= 0) {
      powerupPeta = null;
    }
  }
}
function langkah() {
  if (selesai || hidup === false) {
    return;
  }
  if (antrian.length > 0) {
    arah = antrian[0];
    let sisa = [];
    for (let k = 1; k <= antrian.length - 1; k++) {
      sisa.push(antrian[k]);
    }
    antrian = sisa;
  }
  let kepala = badan[0];
  let nx = __tambah(kepala[0], arah[0]);
  let ny = __tambah(kepala[1], arah[1]);
  let hantu = adaDaya("hantu");
  let diLuar = nx < 0 || nx >= lebar || ny < 0 || ny >= tinggi;
  if (diLuar && hantu) {
    if (nx < 0) {
      nx = lebar - 1;
    }
    if (nx >= lebar) {
      nx = 0;
    }
    if (ny < 0) {
      ny = tinggi - 1;
    }
    if (ny >= tinggi) {
      ny = 0;
    }
    diLuar = false;
  }
  let makan = nx === makanan[0] && ny === makanan[1];
  let batas = badan.length;
  if (makan === false) {
    batas = batas - 1;
  }
  let kenaDiri = false;
  for (let i = 0; i <= batas - 1; i++) {
    if (badan[i][0] === nx && badan[i][1] === ny) {
      kenaDiri = true;
    }
  }
  if (kenaDiri && hantu) {
    kenaDiri = false;
  }
  let kenaDinding = false;
  if (diLuar === false && peta[ny][nx] === 1 && hantu === false) {
    kenaDinding = true;
  }
  let serangBos = false;
  let kenaBos = false;
  if (bos !== null && bos.x === nx && bos.y === ny) {
    if (siap) {
      serangBos = true;
    } else {
      kenaBos = true;
    }
  }
  let fatal = diLuar || kenaDinding || kenaDiri || kenaBos;
  let batal = false;
  if (fatal) {
    if (perisaiAktif > 0) {
      perisaiAktif = perisaiAktif - 1;
      batal = true;
    } else {
      hidup = false;
      return;
    }
  }
  if (batal) {
    waktuTiket();
    return;
  }
  if (serangBos) {
    bos.hp = bos.hp - 1;
    meter = 0;
    siap = false;
    if (bos.hp <= 0) {
      selesai = true;
      return;
    } else {
      let posBos = tempatKosong();
      bos.x = posBos[0];
      bos.y = posBos[1];
    }
  }
  if (powerupPeta !== null) {
    if (powerupPeta[1] === nx && powerupPeta[2] === ny) {
      pakaiPowerup(powerupPeta[0]);
      powerupPeta = null;
    }
  }
  let baru = [[nx, ny]];
  for (let i = 0; i <= batas - 1; i++) {
    baru.push(badan[i]);
  }
  badan = baru;
  if (makan) {
    let poin = Math.floor(10 * fSkor);
    if (adaDaya("pengali")) {
      poin = poin * 2;
    }
    skor = __tambah(skor, poin);
    dimakan = __tambah(dimakan, 1);
    meter = __tambah(meter, Math.floor(34 * fIsi));
    if (meter >= 100) {
      meter = 100;
      siap = true;
    }
    if (tipeLevel === "biasa" && dimakan >= target) {
      selesai = true;
    }
    if (powerupPeta === null && acakMain(100) < 22) {
      let jns = "lambat";
      if (tipeLevel === "bos") {
        if (acakMain(100) < 55) {
          jns = "bom";
        }
      } else {
        {
          const _pilih4 = acakMain(6);
          if (_pilih4 === 0) {
            jns = "cepat";
          } else if (_pilih4 === 1) {
            jns = "hantu";
          } else if (_pilih4 === 2) {
            jns = "pengali";
          } else if (_pilih4 === 3) {
            jns = "kecil";
          } else if (_pilih4 === 4) {
            jns = "perisai";
          } else {
            jns = "lambat";
          }
        }
      }
      let pos = tempatKosong();
      powerupPeta = [jns, pos[0], pos[1], Math.floor(70 * fDaya)];
    }
    makanan = tempatKosong();
  }
  waktuTiket();
  if (bos !== null && selesai === false && serangBos === false) {
    gerakBos();
    let kepala2 = badan[0];
    if (bos.x === kepala2[0] && bos.y === kepala2[1]) {
      if (siap) {
        bos.hp = bos.hp - 1;
        meter = 0;
        siap = false;
        if (bos.hp <= 0) {
          selesai = true;
        }
      } else {
        if (perisaiAktif > 0) {
          perisaiAktif = perisaiAktif - 1;
        } else {
          hidup = false;
        }
      }
    }
  }
}
function kecepatanEfek() {
  let k = fCepat;
  if (adaDaya("lambat")) {
    k = k * 0.6;
  }
  if (adaDaya("cepat")) {
    k = k * 1.3;
  }
  return k;
}
function keadaan() {
  return { badan: badan, arah: arah, makanan: makanan, peta: peta, lebar: lebar, tinggi: tinggi, level: level, tipe: tipeLevel, target: target, dimakan: dimakan, skor: skor, hidup: hidup, selesai: selesai, bos: bos, meter: meter, siap: siap, powerup: powerupPeta, daya: dayaAktif, perisai: perisaiAktif, kecepatan: kecepatanEfek(), skin: skin };
}
function mulaiBaru() {
  skor = 0;
  mulaiLevel(1);
}
