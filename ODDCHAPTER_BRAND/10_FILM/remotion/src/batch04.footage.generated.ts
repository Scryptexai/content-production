import { BATCH04_SHORTS, Batch04Scene } from "./batch04.generated";

export type Batch04FootageCut = {
  /** Path below Remotion public/. Each source is a new Batch 04 Coverr clip. */
  clip: string;
  /** Seconds trimmed from the beginning of a normalised six-second source clip. */
  offset: number;
};

export type Batch04FootageScene = Batch04Scene & {
  /** A short, narration-aligned burned-in caption — never presented as an archive quote. */
  caption: string;
  /** Two real-footage cuts per narration beat keep the vertical cut moving. */
  cuts: [Batch04FootageCut, Batch04FootageCut];
};

export type Batch04FootageShort = {
  id: string;
  slotId: string;
  sourceLine: string;
  audio: string;
  audioFrames: number;
  durationInFrames: number;
  outputBase: string;
  scenes: Batch04FootageScene[];
};

const originalBySlot = new Map(BATCH04_SHORTS.map((item) => [item.slotId, item]));

const footage = (
  slotId: string,
  captions: string[],
  cuts: Array<[Batch04FootageCut, Batch04FootageCut]>,
): Batch04FootageShort => {
  const original = originalBySlot.get(slotId);
  if (!original) throw new Error(`Missing Batch 04 source data for ${slotId}`);
  if (captions.length !== original.scenes.length || cuts.length !== original.scenes.length) {
    throw new Error(`${slotId}: footage scene alignment is incomplete`);
  }
  return {
    ...original,
    id: `${slotId}-FOOTAGE-REVIEW`,
    outputBase: `${original.outputBase.replace("original-only_internal-master", "footage-review_internal-master")}`,
    scenes: original.scenes.map((scene, index) => ({ ...scene, caption: captions[index], cuts: cuts[index] })),
  };
};

const cut = (name: string, offset: number): Batch04FootageCut => ({
  clip: `footage/batch04/${name}.mp4`,
  offset,
});

/**
 * Internal-review footage pass. The clips are generic stock illustrations, not
 * historical evidence. The public-release gate still requires individual rights
 * review, credit verification, owner visual review, and final technical QC.
 */
export const BATCH04_FOOTAGE_SHORTS: Batch04FootageShort[] = [
  footage(
    "B04-S02",
    [
      "Lima foto peri membuat orang dewasa percaya kamera menangkap dunia lain.",
      "Pada 1917, Frances Griffiths dan Elsie Wright membuat dua foto di Cottingley.",
      "Pada 1920, Edward Gardner memberi kamera dan pelat bertanda untuk bukti baru.",
      "Surat Elsie kemudian menjelaskan gambar cutout yang dipasang dengan peniti.",
      "Frances tetap menganggap foto kelima asli sampai ia meninggal.",
      "Kamera tidak otomatis lebih jujur daripada orang yang memegangnya.",
    ],
    [
      [cut("b04_s02_branch", 0.2), cut("b04_s02_sunrays", 1.0)],
      [cut("b04_s02_branch", 1.0), cut("b04_s02_vintage_camera", 0.2)],
      [cut("b04_s02_vintage_camera", 1.0), cut("b04_s02_lens", 0.4)],
      [cut("b04_s02_scissors", 0.3), cut("b04_s02_pencil", 0.7)],
      [cut("b04_s02_pencil", 1.2), cut("b04_s02_lens", 1.0)],
      [cut("b04_s02_sunrays", 0.3), cut("b04_s02_vintage_camera", 0.8)],
    ],
  ),
  footage(
    "B04-S06",
    [
      "Pada 1904, Hans menjawab hitungan dengan ketukan kaki.",
      "Komisi awal tidak menemukan isyarat yang disengaja.",
      "Hasil Hans berubah saat penanya tahu jawabannya dan masih terlihat olehnya.",
      "Pfungst menelusuri perubahan postur yang sangat kecil.",
      "Pemiliknya tidak harus berbohong untuk mengirim sinyal tanpa sadar.",
      "Dalam eksperimen, subjek dapat melihat petunjuk yang peneliti tak sadari.",
    ],
    [
      [cut("b04_s06_ranch_horse", 0.2), cut("b04_s06_ranch_horse", 1.0)],
      [cut("b04_s06_conference_seats", 0.4), cut("b04_s06_audience", 0.7)],
      [cut("b04_s06_ranch_horse", 0.4), cut("b04_s06_wooden_horse", 0.2)],
      [cut("b04_s06_wooden_horse", 0.7), cut("b04_s06_ranch_horse", 0.9)],
      [cut("b04_s06_audience", 0.3), cut("b04_s06_conference_seats", 0.9)],
      [cut("b04_s06_wooden_horse", 0.2), cut("b04_s06_ranch_horse", 1.1)],
    ],
  ),
  footage(
    "B04-S07",
    [
      "Pada 1912, fragmen Piltdown diumumkan sebagai petunjuk mata rantai manusia dan kera.",
      "Cerita terasa cocok, tetapi cerita masuk akal bukan pengganti uji bahan.",
      "Uji fluor mengubah pertanyaannya: apakah semua bahan benar-benar seumur?",
      "Pemeriksaan berikutnya menunjukkan tengkorak dan rahang berasal dari spesies berbeda.",
      "Gigi digosok dan banyak temuan diwarnai agar serupa kerikil di sekitarnya.",
      "Bahan fisik akhirnya boleh membantah cerita yang terasa terlalu pas.",
    ],
    [
      [cut("b04_s07_moss_rocks", 0.2), cut("b04_s07_misty_rocks", 1.0)],
      [cut("b04_s07_red_rocks", 0.4), cut("b04_s07_rocky_landscape", 0.9)],
      [cut("b04_s07_notebooks", 0.3), cut("b04_s07_bookshelf", 0.8)],
      [cut("b04_s07_rocky_landscape", 0.3), cut("b04_s07_moss_rocks", 1.1)],
      [cut("b04_s07_notebooks", 0.9), cut("b04_s07_red_rocks", 1.0)],
      [cut("b04_s07_misty_rocks", 0.4), cut("b04_s07_bookshelf", 0.2)],
    ],
  ),
  footage(
    "B04-S15",
    [
      "April 1983: Stern mengumumkan puluhan buku yang mereka sebut buku harian Hitler.",
      "Saat diperiksa, ada tiga jalur: bahan, kriminalistik, dan arsip.",
      "Kertas, benang, dan tinta pada banyak bagian tidak mungkin berasal dari masa perang.",
      "Kesalahan dalam buku rujukan Max Domarus juga muncul kembali di teks itu.",
      "Pada 6 Mei, Bundesarchiv menyatakan dokumen itu tidak dapat diberi keaslian.",
      "Dokumen harus lolos bahan, asal-usul, dan isi sekaligus.",
    ],
    [
      [cut("b04_s15_newsstand", 0.2), cut("b04_s15_newspaper", 1.0)],
      [cut("b04_s15_printer", 0.3), cut("b04_s15_paperwork", 0.7)],
      [cut("b04_s15_paperwork", 0.2), cut("b04_s15_concentrating", 0.8)],
      [cut("b04_s15_whiteboard", 0.2), cut("b04_s15_printer", 0.9)],
      [cut("b04_s15_concentrating", 0.4), cut("b04_s15_newsstand", 0.9)],
      [cut("b04_s15_newspaper", 0.2), cut("b04_s15_whiteboard", 0.8)],
    ],
  ),
  footage(
    "B04-S16",
    [
      "Pada 1996, Alan Sokal mengirim artikel penuh jargon ke jurnal Social Text. Artikel itu terbit.",
      "Lalu Sokal membuka rahasianya: tulisan itu sengaja dibuat sebagai parodi.",
      "Respons sesudahnya memperlihatkan masalah yang lebih rumit daripada kemenangan mudah.",
      "Satu kasus bukan bukti bahwa seluruh humaniora palsu.",
      "Bahasa yang tidak bisa kita cek menuntut kehati-hatian.",
      "Siapa yang seharusnya memeriksa, dan apakah kita sungguh mengerti?",
    ],
    [
      [cut("b04_s16_typing", 0.2), cut("b04_s16_books_laptop", 0.9)],
      [cut("b04_s16_notebook", 0.2), cut("b04_s16_studying", 0.9)],
      [cut("b04_s16_meeting", 0.3), cut("b04_s16_student", 0.8)],
      [cut("b04_s16_reading", 0.3), cut("b04_s16_books_laptop", 0.4)],
      [cut("b04_s16_student", 0.2), cut("b04_s16_typing", 0.9)],
      [cut("b04_s16_studying", 0.2), cut("b04_s16_meeting", 0.9)],
    ],
  ),
];

export const getBatch04FootageShort = (id: string): Batch04FootageShort => {
  const item = BATCH04_FOOTAGE_SHORTS.find((entry) => entry.id === id);
  if (!item) throw new Error(`Batch 04 footage composition not found: ${id}`);
  return item;
};
