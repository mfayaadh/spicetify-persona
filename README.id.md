# Persona 4 — Spicetify Theme (Bahasa Indonesia)

[English](README.md)

![Pratinjau tema Persona 4 Golden](preview.png)

> 📖 **[Cara memakai tema](docs/GUIDE.id.md)**: album colors, wallpaper, pengaturan, lengkap dengan screenshot.
>
> 💬 Pertanyaan atau masukan: **[mfayaadhh@gmail.com](mailto:mfayaadhh@gmail.com)** · ☕ Dukung tema ini: **[sociabuzz.com/jimbit](https://sociabuzz.com/jimbit)**

Tema Spotify (Spicetify) bergaya **Persona 4 Golden**: kuning-hitam, kotak bersudut membulat dengan garis tepi tebal, scanline CRT, color bar SMPTE, wallpaper bertema P4, dan kalender khas P4 (tanggal, hari, waktu, cuaca).

## Wallpaper

Klik kalender P4 untuk berganti di antara tiga wallpaper berikut.

| Wallpaper | File |
| --- | --- |
| Inaba After School (sawah sore) | `assets/p4-bg-inaba.jpg` |
| Rainy Night (jalan malam hujan, TV kuning) | `assets/p4-bg-rain.jpg` |
| Midnight Channel (TV melayang di kabut, plus statis TV) | `assets/p4-bg-midnight.jpg` |

**Inaba dari game.** 45 tangkapan layar Persona 4 Golden dan Persona 4 Revival, tanpa HUD dan diberi grade warna kuning-hitam sesuai tema: Yasogami High, Central Shopping District, Samegawa, Tatsuhime Shrine, Junes, rumah Dojima, Amagi Inn, Okina City, pintu masuk TV World, dan lainnya. Pilih lewat avatar → **Persona 4**, dikelompokkan per area dengan label Golden atau Revival. File-nya ada di `assets/inaba/`, sumbernya di `assets/inaba/SOURCES.md`, dan grade warnanya di `tools/grade-inaba.sh`. Klik kalender hanya berganti di antara tiga wallpaper di atas.

Tiga wallpaper kalender adalah karya orisinal hasil AI. Wallpaper dari game adalah © ATLUS / SEGA, dipakai untuk tema penggemar non-komersial ini.

Fitur dari `theme.js`:
- **Kalender P4** di kanan atas top bar Spotify: `12/10 THU · After School · ☀`. Sabtu berwarna biru, Minggu merah. Cuacanya tetap sepanjang hari dan berganti tiap tanggal. **Klik kalender untuk mengganti wallpaper.**
- **Player bar = kotak dialog P4**: bingkai kuning tebal, label nama artis di tepi atas (seperti nama pembicara), judul lagu sebagai teks dialog dengan efek mengetik, dan cover album sebagai **kartu Arcana** di kanan (klik = buka Now Playing). Setiap lagu mendapat Arcana tetap (22 Arcana mayor + Aeon dan Jester khas P4), dan kartunya berputar setiap ganti lagu seperti Shuffle Time. Saat di-hover, kartu terangkat, bercahaya, dan berkilau.
- **Tombol kontrol = tombol menu P4**: shuffle/back/next/repeat memakai ikon tebal khas tema di dalam ubin; saat di-hover ubin berubah kuning, miring, dan menampilkan nama perintah (SHUFFLE, BACK, NEXT, REPEAT). Tombol play berupa ubin kuning yang sedikit lebih besar, lurus dengan ikon di tengah.
- **Panel utama = TV CRT**: konten tampil di dalam TV kuning (layar membulat dengan scanline, vignette, dan strip SMPTE). Bingkai atas menampilkan channel sesuai halaman (`CH 01 · HOME`, `CH 03 · LIKED SONGS`, `CH 04 · PLAYLIST`, …) dan lampu **ON AIR** saat lagu diputar. Layarnya bergaya CRT jadul: scanline tebal, pola fosfor RGB, sudut gelap seperti kaca cembung, pantulan kaca, kedip halus, pita terang yang bergulir, ledakan statis saat ganti channel, dan judul halaman dengan warna terpisah merah-biru. Di dagu TV ada dua kenop dial, lampu power (hijau saat musik diputar), tombol **back / forward / home** (tombol aslinya di top bar disembunyikan selama TV aktif), dan logo P4G. **Tampilan Now Playing yang diperluas** (lirik besar dan art track) juga tampil di dalam TV sebagai `CH 00 · NOW PLAYING`, dengan tombol BACK (menutup) dan HOME sendiri. Di akun gratis, banner iklan Spotify di bawah halaman ikut menjadi bagian layar TV, seperti jeda iklan. Bisa dimatikan lewat avatar → Persona 4 → *TV frame*.
- **Transisi ganti lagu**: banner kuning bergaris "NOW PLAYING" meluncur masuk setiap lagu berganti, mirip transisi pergantian hari di P4. Bisa dimatikan lewat avatar → Persona 4 → *Song transition*.
- **Sidebar = menu P4**: item yang di-hover tersorot kuning dengan kursor ▶.
- **Panel kanan transparan** sehingga wallpaper terlihat juga di sana.
- **Efek TV menyala** (CRT flicker) setiap pindah halaman.
- **Easter egg**: kalau cuaca hari itu *Rain* dan jam 00:00–00:59, statis TV Midnight Channel menyala.
- Semua animasi mati kalau sistem diset *reduce motion*.

## Struktur

```
Persona4/
├── color.ini   # palet golden
├── user.css    # styling
├── theme.js    # kalender, ganti wallpaper, efek TV
└── assets/     # wallpaper (disalin ke Spotify saat apply)
    └── inaba/  # tangkapan layar dari game + SOURCES.md
tools/grade-inaba.sh  # grade warna untuk tangkapan layar game
install.sh      # install di Linux/macOS
install.ps1     # install di Windows
manifest.json   # data untuk Spicetify Marketplace
preview.png     # gambar pratinjau
```

## Merilis pembaruan

Setiap rilis, naikkan `THEME_VERSION` di `Persona4/theme.js` dan tambahkan entri di bagian teratas `CHANGELOG`. Tulis nomor versi yang sama, tanggal rilis (`YYYY-MM-DD`), dan dua hingga lima poin singkat dalam bahasa Inggris yang mudah dipahami. Pertahankan urutan entri dari yang terbaru. Setelah tema diperbarui, pengguna akan melihat hingga tiga catatan rilis yang belum dibaca.

Setelah push ke `main`, jalankan `tools/purge-cdn.sh`. Marketplace memuat `user.css` lewat jsDelivr yang menyimpan cache `main` hingga 12 jam, sedangkan `theme.js` diambil dari GitHub Pages dan ter-update dalam hitungan menit. Tanpa purge, pengguna Marketplace mendapat script baru dengan CSS lama.

## Instalasi lewat Marketplace (semua OS)

1. Install Spicetify dan Marketplace (lihat bagian Windows atau Arch di bawah).
2. Buka Spotify → **Marketplace** di sidebar → tab **Themes** → cari **Persona 4 Golden** → **Install**.

Wallpaper dan script tema dimuat dari GitHub Pages, jadi perlu internet.

## Instalasi (Windows)

1. Install **Spotify dari spotify.com** (bukan dari Microsoft Store, karena versi Store tidak bisa dipatch). Buka sekali, login, lalu tutup.
2. Install Spicetify (sekalian Marketplace) lewat PowerShell biasa, **bukan** sebagai Administrator:
   ```powershell
   iwr -useb https://raw.githubusercontent.com/spicetify/cli/main/install.ps1 | iex
   ```
   Saat ditanya apakah ingin memasang Marketplace, jawab **Y**.
3. Install tema:
   ```powershell
   iwr -useb https://raw.githubusercontent.com/mfayaadh/spicetify-persona/main/install.ps1 | iex
   ```
   Atau dari hasil clone: `powershell -ExecutionPolicy Bypass -File .\install.ps1`
4. Spotify akan restart dengan tema Persona 4. Kalau Spotify update, jalankan `spicetify backup apply`.

## Instalasi (Arch Linux)

### 1. Install Spotify

Pilih **salah satu**. Disarankan versi AUR karena paling mudah dipatch Spicetify.

```bash
yay -S spotify
```

Lalu beri izin tulis ke folder Spotify (wajib supaya Spicetify bisa memodifikasinya):

```bash
sudo chmod a+wr /opt/spotify
sudo chmod a+wr /opt/spotify/Apps -R
```

> Kalau pakai **Flatpak** (`flatpak install flathub com.spotify.Client`), atur path-nya di langkah 3.

### 2. Install Spicetify

```bash
yay -S spicetify-cli
```

atau pakai installer resmi:

```bash
curl -fsSL https://raw.githubusercontent.com/spicetify/cli/main/install.sh | sh
```

(Installer resmi menaruh binary di `~/.spicetify`; buka terminal baru atau `source ~/.zshrc` supaya perintah `spicetify` dikenali.)

### 3. Jalankan Spotify sekali, login, lalu tutup

Spicetify butuh file `prefs` yang dibuat Spotify saat pertama kali login.

```bash
spotify    # login, tunggu sampai halaman Home muncul, lalu tutup
spicetify  # membuat config awal (~/.config/spicetify/config-xpui.ini)
```

**Khusus Flatpak**, arahkan Spicetify ke lokasi Flatpak:

```bash
spicetify config spotify_path /var/lib/flatpak/app/com.spotify.Client/x86_64/stable/active/files/extra/share/spotify/
spicetify config prefs_path ~/.var/app/com.spotify.Client/config/spotify/prefs
sudo chmod a+wr -R /var/lib/flatpak/app/com.spotify.Client/x86_64/stable/active/files/extra/share/spotify
```

### 4. Install tema

Otomatis:

```bash
git clone https://github.com/mfayaadh/spicetify-persona
cd spicetify-persona
chmod +x install.sh
./install.sh
```

Manual (isinya sama dengan script):

```bash
cp -r Persona4 ~/.config/spicetify/Themes/
spicetify config current_theme Persona4 color_scheme golden
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1 inject_theme_js 1
spicetify backup apply      # untuk pertama kali
```

Spotify akan restart otomatis dengan tema baru.

### 5. Ganti wallpaper (langsung dari Spotify)

- **Klik kalender P4** di kanan atas: Inaba → Rainy Night → Midnight Channel → Inaba.
- **Menu profil**: klik avatar → **Persona 4** untuk memilih wallpaper atau mengatur **Background off**, **Song transition**, dan **TV frame**.
- **Album colors** mengikuti warna sampul lagu yang sedang diputar. Secara bawaan, aksen tetap kuning keemasan meski skema warna Spicetify tidak dimuat.
- **What's new** membuka kembali catatan rilis tema.

Pilihan tersimpan otomatis. Untuk mengganti gambar, timpa file di `Persona4/assets/` dengan nama yang sama lalu jalankan `./install.sh` lagi.

### 6. Edit tema dengan live reload (opsional)

```bash
spicetify watch -s
```

Setiap kali `user.css` atau `color.ini` di `~/.config/spicetify/Themes/Persona4` disimpan, tampilan langsung ikut berubah.

## Performa (penting di Linux)

Spotify dari AUR bisa jatuh ke *software rendering* (tanpa GPU) di bawah XWayland, sehingga terasa lag. Cek dan aktifkan GPU dengan file `~/.config/spotify-flags.conf` (dibaca oleh `/usr/bin/spotify`):

```
--ignore-gpu-blocklist
--enable-gpu-rasterization
```

Jangan tambahkan `--ozone-platform=wayland`: dengan flag itu halaman Spotify hang kosong.

## Memperbarui tema

- **Marketplace:** otomatis. Tutup Spotify sepenuhnya (termasuk dari system tray), lalu buka lagi.
- **Installer Windows:** jalankan lagi perintah instalasinya.
- **Dari hasil clone:** jalankan `git pull`, lalu jalankan installer lagi.

Installer mengganti seluruh folder `Themes/Persona4`, jadi cadangkan dulu wallpaper yang Anda ubah di sana. Untuk melihat versi yang terpasang, buka **What's new** di menu **Persona 4**.

## Setelah Spotify update

Update Spotify menimpa patch Spicetify. Jalankan:

```bash
spicetify backup apply
```

Kalau muncul error versi: `spicetify update` dulu, lalu `spicetify backup apply`.

## Uninstall / kembali ke tampilan asli

```bash
spicetify restore
```

## Troubleshooting

| Masalah | Solusi |
| --- | --- |
| `permission denied` saat apply | Ulangi perintah `chmod` di langkah 1 |
| Tema tidak berubah | Pastikan `current_theme = Persona4` di `spicetify config`, lalu `spicetify apply` |
| Kalender tidak muncul | `spicetify config inject_theme_js 1` lalu `spicetify apply` |
| Font judul jadi font biasa | Font diambil dari Google Fonts; butuh internet saat Spotify dibuka |
| Layar hitam / Spotify crash | `spicetify restore`, lalu `spicetify backup apply` |
| Scanline di TV terlalu tebal | Turunkan angka `0.26` pada `repeating-linear-gradient` di blok `.main-view-container::after` (`user.css`) |
| Lag / patah-patah di Linux | Lihat bagian **Performa** (aktifkan GPU) |

## Masukan & dukungan

Menemukan bug, punya ide, atau butuh bantuan instalasi? Kirim email ke **[mfayaadhh@gmail.com](mailto:mfayaadhh@gmail.com)** atau [buka issue](https://github.com/mfayaadh/spicetify-persona/issues). Sertakan screenshot kalau bisa.

Kalau kamu suka tema ini dan ingin mendukung pengembangannya: **[sociabuzz.com/jimbit](https://sociabuzz.com/jimbit)** ☕
