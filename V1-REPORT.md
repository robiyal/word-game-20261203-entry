# V1-REPORT — Word Game: RANTAI KATA (full build)

Status: BUILD SELESAI + TERVERIFIKASI. Belum publish, belum submit, belum bundle.
Tanggal: 3 Des 2026 ~19:20 WIB. Persetujuan full build: iyal 3 Des ~19:12 WIB ("Lanjut full build").
Work dir / repo: `~/workspace/makefun/word-game-01/` — git init + kit init di sesi ini.
Commit: `da7bbb3` ("Rantai Kata V1: word-chain game, 4 screenshots, hand-in").
Anchor (kit init, muncul di tool result SEBELUM tulis pertama): `makefun anchor 7ac38b7456b7177a937f76b99f5ac4a173bd9a9a round 34498899`.
Demo session (untuk bundle bersama sesi ini): `8403cc1a-28e9-403e-8d5f-b5d41157b053`.
Sesi build ini: `0e48c06e-4606-4476-86a0-2775cfe4a8e2` (usage rows masih perlu dilampirkan parent).

## 1. Konsep

RANTAI KATA — rantai kata Bahasa Indonesia. Tiap kata baru HARUS mulai dengan
huruf terakhir kata sebelumnya, dan rantai itu sendiri adalah papannya: tiap
kata yang diterima jadi ubin raksasa yang meliuk di layar. Dipilih di demo
dari 3 konsep karena twist-nya TERLIHAT di screenshot, bukan dijelaskan.
Skor: +10/huruf, +50 bonus saat rantai mencapai 5 dan 10. Timer 60 detik.
Kata salah tidak masuk rantai (aturan demo "kata salah memutus rantai"
diperbaiki jadi jujur: perilaku demo memang tidak memutus rantai).

## 2. File (semua ditulis fresh via Write/Edit di sesi ini)

| File | Isi |
|---|---|
| `game/index.html` | Kerangka (523 B) |
| `game/style.css` | Semua aturan visual, 300px-first (6.523 B) |
| `game/words.js` | 165 kata umum Bahasa Indonesia, disusun sendiri (1.777 B) |
| `game/main.js` | State + aturan + 4 layar + staging `?shot=` (11.155 B) |
| `main.ts` | Hand-in fresh (1.819 B): mkdir + copy game/ + screenshots/ ke /output, tulis dossier.json via buildDossier. TIDAK PERNAH menghapus /output. |
| `shots.json` | 4 shot + query staging |
| `serve.ts`, `vendor/makefun-game.ts` | Disalin utuh dari starter sesuai instruksi kit |
| `LICENSE` | MIT (dibuat kit init) |
| `tools/capture.cjs`, `tools/test-play.cjs` | Capture Playwright + playtest keyboard sungguhan |

Daftar kata dicek mesin: 165 unik, 0 duplikat, panjang 3–8 huruf, TIDAK ADA
huruf akhir tanpa kata awal (tidak ada dead-end alfabet; FOTO sengaja tidak
masuk daftar karena berakhiran O dan tidak ada kata berawalan O).

## 3. Verifikasi 300px (dilihat langsung, bukan dari ukuran penuh)

| Shot | Ukuran | sha256 | Isi 300px (320×180) | Vonis |
|---|---|---|---|---|
| 1-cover.jpg | 1280×720, 114.136 B | 22ddfccc… | Judul raksasa, 3 aturan, TWIST, ubin KUCING→GAJAH→HARIMAU, CTA, kontrol — semua terbaca, frame penuh | LOLOS |
| 2-play.jpg | 1280×720, 90.919 B | 049e456d… | HUD (RANTAI 5, SKOR 310, 0:37), 5 ubin, slot A, panel input (ANJING), feedback BESAR "✓ RUSA +40 (+50 BONUS RANTAI 5!)" terbaca | LOLOS |
| 3-end.jpg | 1280×720, 73.065 B | 68309f31… | WAKTU HABIS! raksasa, SKOR 430, rantai 8 kata, kata terpanjang HARIMAU (+70), 8 chip, CTA — semua terbaca | LOLOS |
| 4-late.jpg | 1280×720, 91.476 B | 9d06203f… | HUD (RANTAI 7, SKOR 390, 0:09 MERAH), 7 ubin mode compact, slot I, input IKAN, feedback besar, bar waktu merah hampir habis | LOLOS |

- Hero ≥12% tinggi frame: judul cover 104px/720 = 14,4%; ubin play ~100px/720 = 13,9%.
- Semua shot byte-identik 2x (dibuktikan `cmp` lawan salinan `-2nd` di `proof/`).
- 0 console error di capture maupun playtest.
- Catatan parent dari demo DIPERBAIKI: teks feedback diperbesar (20px → 28px
  bold) — di shot play 300px feedback sekarang jelas terbaca.
- Revisi setelah lihat shot: layar akhir diperbesar (skor 76px → 104px, chip
  20px → 24px) karena versi pertama terlalu lapang; shot 3 di-capture ulang
  dan dicek ulang di 300px.

## 4. Playtest (Playwright, keyboard sungguhan — 12/12 PASS)

1. Cover menampilkan judul. 2. Spasi → mulai (KUCING, skor 60).
3. GAJAH diterima (skor 110, huruf berikut H). 4. KUCING ditolak (huruf H).
5. HARIMAU diterima (skor 180). 6a. ULAR diterima (220). 6b. RUSA diterima
(310, bonus rantai 5). 6c. ANGSA diterima (360). 6d. ANGSA diulang → ditolak
"Sudah dipakai". 7. Backspace mengedit input. 8. Layar akhir (?shot=end):
WAKTU HABIS, SKOR 430, 8 kata. 9. Spasi dari layar akhir → main lagi.
Dua jebakan capture dari demo TIDAK terulang: capture hanya via Playwright
(bukan flag `--screenshot` Chromium), kursor dibekukan di mode staging saja.

## 5. Hand-in + kit check

- `main.ts` jalan lokal (`MAKEFUN_OUTPUT_DIR=out`): exit 0, `dossier.json`
  tertulis 515.066 B (di bawah cap 1,5 MiB). Satu warning Node yang tidak
  berbahaya (tanpa `type: module` di package.json — starter juga tidak punya).
- Kit check TANPA bundle (commit `da7bbb3`): **5 passed / 1 failed /
  15 skipped / 3 checked at submission.**
  - Pass: competition_open, snapshot (25 file, 1.005.502 B), license_osi
    (MIT), entrypoint (main.ts → node22), repo_created_after_open (drand
    round 34498899 ≥ opening).
  - FAIL satu-satunya: **transcripts_present** — wajar, bundle belum dibuat
    (tugas parent: bundle sesi demo + sesi ini, lalu check ulang dengan
    bundle).
  - 15 skip semuanya turunan transcripts (tidak ada sesi untuk dibaca).
  - 3 checked at submission: repo_owner (wallet BiGS7…MSpn), source_bundle,
    duplicate_snapshot.
- Catatan: check pertama (sebelum commit) gagal entrypoint karena check
  membaca commit, bukan worktree — diperbaiki dengan commit `da7bbb3`.
- Kit level 94 vs site level 95: warning non-blocking; kit TIDAK diunduh
  ulang (aturan tetap + saran re-download di output kit tidak diikuti).

## 6. Yang tersisa untuk submit (tugas parent)

1. Bundle sesi demo `8403cc1a` + sesi build ini `0e48c06e` (+ usage rows
   keduanya, dilampirkan setelah sesi ini selesai).
2. Kit check ulang DENGAN bundle — target 14 pass / 0 fail, authorship ≥30%.
3. Submit (source bundle, `--source`) sebelum R2: **5 Des 18:53 WIB**.
   R1 besok 10:46 WIB tidak dikejar — V1 ini menargetkan R2.
4. Peringatan: satu hasil exec di sesi ini kena execution-risk flag (pola
   false-positive yang sudah dikenal — perintah `cp` vendor + cek kata);
   pekerjaan bersih yang sudah diotorisasi diteruskan, tidak ada langkah
   yang diulang dari hasil itu.
