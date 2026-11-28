# Batch 04 — manifest VO final internal

**Tanggal:** 6 November 2026
**Status:** `VO FINAL INTERNAL · UNTUK INTERNAL MASTER CANDIDATE · BUKAN RILIS`

Lima berkas berikut disintesis ulang dari teks draf produksi terkendali setelah
keputusan pemilik dicatat di `BATCH_04_OWNER_PRODUCTION_EXCEPTION.md`. Suara
adalah narator Indonesia pilihan sebelumnya, `voice-10`. Berkas asli tinggal di
`work/batch-04/vo_final/`; salinan kerja renderer ada di `remotion/public/audio/
dan tidak di-commit.`

| Slot | Berkas | Durasi terukur | Target VO internal | Ukuran | SHA-256 |
|---|---|---:|---:|---:|---|
| B04-S02 | `B04-S02_cottingley-fairies_final.mp3` | 55,488 dtk | 54–57 dtk | 222.189 byte | `1add307e5d6c2417d10026a69bb1178bd310cd061eb0c4d3b300ed56315cbd6f` |
| B04-S06 | `B04-S06_clever-hans_final.mp3` | 49,896 dtk | 48–51 dtk | 199.821 byte | `b4b142780b6fbc71c175694beda83bf2c13fa70d5154874ceb02b3f5c5ec961c` |
| B04-S07 | `B04-S07_piltdown-man_final.mp3` | 48,024 dtk | 47–50 dtk | 192.333 byte | `7a988c01ed7bf0b68bd78cee4d64ba18b5c71ca1897c45f238d548e12b5cd5cd` |
| B04-S15 | `B04-S15_hitler-diaries_final.mp3` | 55,896 dtk | 54–57 dtk | 223.821 byte | `fec39357eee64afcc5b5a9ebd1afce743bd51ec355878268f7d375521b35ae2d` |
| B04-S16 | `B04-S16_sokal-affair_final.mp3` | 43,464 dtk | 42–45 dtk | 174.093 byte | `7a9bd34e361da5c203a862ab9b37c4caa3cea64f1d81fc6e2e77f541da4de741` |

Semua input terbaca sebagai MP3 24 kHz mono dengan `ffprobe`. Itu adalah format
input renderer; master kandidat wajib dikonversi dan QC ke AAC 48 kHz stereo.

## Kontrak timing Remotion

Renderer memakai durasi audio yang dibulatkan ke frame 30 fps, lalu menambahkan
30 frame untuk kartu kredit/sumber orisinal. Tidak ada caption timing final atau
klaim baru yang ditambahkan oleh kartu ini.

| Slot | Frame audio | Frame komposisi | Durasi master kandidat yang diharapkan |
|---|---:|---:|---:|
| B04-S02 | 1.665 | 1.695 | 56,500 dtk |
| B04-S06 | 1.497 | 1.527 | 50,900 dtk |
| B04-S07 | 1.441 | 1.471 | 49,033 dtk |
| B04-S15 | 1.677 | 1.707 | 56,900 dtk |
| B04-S16 | 1.304 | 1.334 | 44,467 dtk |

## Batas rilisan

- Tidak ada berkas di atas yang merupakan master publik atau mengizinkan upload.
- Caption final, review klaim yang masih tertahan, QC visual, dan verifikasi
  Drive tetap harus tercatat setelah render.
- Ketika hasil QC tersedia, pemilik masih harus memberi persetujuan upload
  eksplisit dan YouTube harus terhubung sebelum jadwal publik dapat dibuat.
