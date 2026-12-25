let lebar = 21;
let tinggi = 21;
let badan = [[10, 10], [9, 10], [8, 10]];
let arah = [1, 0];
let antrian = [];
let makanan = [15, 10];
let skor = 0;
let level = 1;
let jumlahMakan = 0;
let hidup = true;
let tik = 0;
function acak(batas) {
  return Math.floor(Math.random() * batas);
}
function tempatMakanan() {
  if (badan.length >= lebar * tinggi) {
    return [-1, -1];
  }
  let kandidat = [0, 0];
  let percobaan = 0;
  while (true) {
    kandidat = [acak(lebar), acak(tinggi)];
    let bentrok = false;
    for (let seg of badan) {
      if (seg[0] === kandidat[0] && seg[1] === kandidat[1]) {
        bentrok = true;
        break;
      }
    }
    if (bentrok === false) {
      break;
    }
    percobaan = __tambah(percobaan, 1);
    if (percobaan > 400) {
      break;
    }
  }
  return kandidat;
}
function mulai() {
  lebar = 21;
  tinggi = 21;
  badan = [[10, 10], [9, 10], [8, 10]];
  arah = [1, 0];
  antrian = [];
  skor = 0;
  level = 1;
  jumlahMakan = 0;
  hidup = true;
  tik = 0;
  makanan = tempatMakanan();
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
function langkah() {
  if (antrian.length > 0) {
    arah = antrian[0];
    let sisa = [];
    for (let k = 1; k <= antrian.length - 1; k++) {
      sisa.push(antrian[k]);
    }
    antrian = sisa;
  }
  tik = __tambah(tik, 1);
  let kepala = badan[0];
  let nx = __tambah(kepala[0], arah[0]);
  let ny = __tambah(kepala[1], arah[1]);
  if (nx < 0 || nx >= lebar || ny < 0 || ny >= tinggi) {
    hidup = false;
    return;
  }
  let makan = nx === makanan[0] && ny === makanan[1];
  let batas = badan.length;
  if (makan === false) {
    batas = batas - 1;
  }
  for (let i = 0; i <= batas - 1; i++) {
    if (badan[i][0] === nx && badan[i][1] === ny) {
      hidup = false;
      return;
    }
  }
  let baru = [[nx, ny]];
  for (let i = 0; i <= batas - 1; i++) {
    baru.push(badan[i]);
  }
  badan = baru;
  if (makan) {
    skor = __tambah(skor, 10);
    jumlahMakan = __tambah(jumlahMakan, 1);
    if (jumlahMakan % 5 === 0) {
      level = __tambah(level, 1);
    }
    makanan = tempatMakanan();
  }
}
function keadaan() {
  return { badan: badan, makanan: makanan, skor: skor, level: level, hidup: hidup, lebar: lebar, tinggi: tinggi, arah: arah, tik: tik };
}
mulai();
