import { BATCH04_SHORTS, Batch04Scene } from "./batch04.generated";

export type SceneSpecificShot = Batch04Scene & {
  /** Original AI illustration, labelled in-frame. Never an archival claim. */
  asset: string;
  /** Full narration line deliberately represented by the visible object/action. */
  caption: string;
  /** Explicit intended camera framing; this is production data, not decorative copy. */
  angle: string;
};

export type SceneSpecificShort = {
  id: string;
  slotId: string;
  sourceLine: string;
  audio: string;
  audioFrames: number;
  durationInFrames: number;
  outputBase: string;
  scenes: SceneSpecificShot[];
};

const original = new Map(BATCH04_SHORTS.map((item) => [item.slotId, item]));
const sceneSpecific = (slotId: string, shots: Omit<SceneSpecificShot, keyof Batch04Scene>[]) => {
  const source = original.get(slotId);
  if (!source || shots.length !== source.scenes.length) throw new Error(`${slotId}: scene-specific source is incomplete`);
  return {
    ...source,
    id: `${slotId}-SCENE-SPECIFIC`,
    outputBase: source.outputBase.replace("original-only_internal-master", "scene-specific_internal-master"),
    scenes: source.scenes.map((scene, i) => ({ ...scene, ...shots[i] })),
  } as SceneSpecificShort;
};

/**
 * Only compositions with a complete six-shot map enter this array. No stock
 * b-roll fallback exists in this production standard.
 */
export const BATCH04_SCENE_SPECIFIC_SHORTS: SceneSpecificShort[] = [
  sceneSpecific("B04-S02", [
    { asset: "assets/batch04-scene-specific/cottingley_01_five-frames.png", angle: "TOP-DOWN · LIMA FRAME", caption: "Lima foto peri membuat orang dewasa percaya kamera telah menangkap dunia lain." },
    { asset: "assets/batch04-scene-specific/cottingley_04_two-frames-stream.png", angle: "HIGH OBLIQUE · DUA FRAME", caption: "Tahun 1917, Frances Griffiths dan Elsie Wright membuat dua foto di Cottingley." },
    { asset: "assets/batch04-scene-specific/cottingley_02_camera-plates.png", angle: "LOW THREE-QUARTER · KAMERA + PELAT", caption: "Pada 1920, Gardner memberi kamera dan pelat bertanda untuk meminta bukti baru." },
    { asset: "assets/batch04-scene-specific/cottingley_03_cutout-pin.png", angle: "MACRO TOP-DOWN · CUTOUT + PENITI", caption: "Surat Elsie menjelaskan gambar buatan yang dipasang dengan peniti." },
    { asset: "assets/batch04-scene-specific/cottingley_05_fifth-frame-question.png", angle: "TOP-DOWN · FRAME KELIMA TERPISAH", caption: "Frances tetap menganggap foto kelima asli sampai ia meninggal." },
    { asset: "assets/batch04-scene-specific/cottingley_06_lens-story.png", angle: "EXTREME MACRO · LENSA + KARTU", caption: "Kamera tidak otomatis lebih jujur daripada orang yang memegangnya." },
  ]),
  sceneSpecific("B04-S06", [
    { asset: "assets/batch04-scene-specific/hans_01_hoof-count.png", angle: "EXTREME LOW MACRO · KUKU + HITUNGAN", caption: "Tahun 1904, seekor kuda bernama Hans menjawab hitungan dengan ketukan kaki." },
    { asset: "assets/batch04-scene-specific/hans_02_test-layout.png", angle: "TOP-DOWN · LAYOUT KOMISI", caption: "Komisi pertama tidak menemukan isyarat yang disengaja—bukan trik sirkus sederhana." },
    { asset: "assets/batch04-scene-specific/hans_03_sightline.png", angle: "SIDE CUTAWAY · GARIS PANDANG", caption: "Hans konsisten saat penanya tahu jawabannya dan masih bisa dilihat olehnya." },
    { asset: "assets/batch04-scene-specific/hans_04_posture-cue.png", angle: "MACRO THREE-QUARTER · POSTUR", caption: "Pfungst menelusuri perubahan postur yang sangat kecil saat jawaban mendekat." },
    { asset: "assets/batch04-scene-specific/hans_05_hidden-answer.png", angle: "TOP-DOWN · JAWABAN TERSEMBUNYI", caption: "Pemiliknya tidak harus berbohong untuk mengirim sinyal tanpa sadar." },
    { asset: "assets/batch04-scene-specific/hans_06_method-question.png", angle: "TOP-DOWN · METODE UJI", caption: "Dalam eksperimen, subjek dapat melihat petunjuk yang peneliti sendiri tidak sadar ia kirim." },
  ]),
  // Illustrative teaching models only: no historical objects and no hominin
  // reconstruction are represented as evidence in this Piltdown treatment.
  sceneSpecific("B04-S07", [
    { asset: "assets/batch04-scene-specific/piltdown_01_fragments-tray.png", angle: "TOP-DOWN · TIGA TRAY FRAGMEN", caption: "Tahun 1912, fragmen tengkorak dan rahang dari Piltdown diumumkan sebagai petunjuk mata rantai manusia dan kera." },
    { asset: "assets/batch04-scene-specific/piltdown_02_too-perfect.png", angle: "TOP-DOWN · BENTUK TERPISAH", caption: "Ceritanya terasa cocok: tengkorak mirip manusia, rahang mirip kera, dan lokasi yang tampak sangat tua." },
    { asset: "assets/batch04-scene-specific/piltdown_03_fluor-test.png", angle: "MACRO THREE-QUARTER · UJI FLUOR", caption: "Teknik penanggalan fluor mengubah pertanyaannya: apakah semua tulang ini benar-benar seumur?" },
    { asset: "assets/batch04-scene-specific/piltdown_04_two-species.png", angle: "TOP-DOWN · DUA TRAY TERPISAH", caption: "Pemeriksaan berikutnya menemukan tengkorak dan rahang berasal dari spesies berbeda." },
    { asset: "assets/batch04-scene-specific/piltdown_05_abraded-tooth-dye.png", angle: "EXTREME MACRO · GIGI + PEWARNA", caption: "Giginya digosok agar terlihat lebih manusiawi, dan banyak temuan diwarnai agar serupa kerikil di sekitarnya." },
    { asset: "assets/batch04-scene-specific/piltdown_06_material-over-story.png", angle: "THREE-QUARTER · NERACA BUKTI", caption: "Piltdown runtuh karena bahan fisik akhirnya boleh membantah cerita yang terlalu pas." },
  ]),
  // This is a document-verification story, not a portrayal of Nazi figures or
  // propaganda. Every object below is a non-historical conceptual teaching prop.
  sceneSpecific("B04-S15", [
    { asset: "assets/batch04-scene-specific/diaries_01_sensation-volumes.png", angle: "HIGH TOP-DOWN · VOLUME ABSTRAK", caption: "April 1983, majalah Stern mengumumkan puluhan buku yang mereka sebut buku harian Hitler. Sensasinya langsung mendunia." },
    { asset: "assets/batch04-scene-specific/diaries_02_three-paths.png", angle: "TOP-DOWN · TIGA JALUR UJI", caption: "Saat jilid-jilid itu diperiksa, ada tiga jalur: uji bahan, pemeriksaan kriminalistik, dan pembacaan arsip." },
    { asset: "assets/batch04-scene-specific/diaries_03_material-triad.png", angle: "EXTREME MACRO · KERTAS + BENANG + TINTA", caption: "Kertas, benang, dan tinta pada banyak bagian tidak mungkin berasal dari masa Perang Dunia Kedua." },
    { asset: "assets/batch04-scene-specific/diaries_04_repeated-error.png", angle: "TOP-DOWN · POLA KESALAHAN BERULANG", caption: "Teksnya punya jejak aneh: kesalahan dalam buku rujukan Max Domarus ikut muncul kembali di buku harian itu." },
    { asset: "assets/batch04-scene-specific/diaries_05_verdict-evidence.png", angle: "THREE-QUARTER · TIGA BUKTI KE VERDIK", caption: "Pada 6 Mei, Bundesarchiv menyatakan dokumen itu tidak dapat diberi keaslian." },
    { asset: "assets/batch04-scene-specific/diaries_06_three-tests.png", angle: "TOP-DOWN · BAHAN + ASAL-USUL + ISI", caption: "Dokumen harus lolos tiga hal sekaligus: bahannya, asal-usulnya, dan ceritanya sendiri." },
  ]),
  // Original conceptual editorial props only: these images never imitate the
  // Social Text article, Lingua Franca pages, correspondence, or a journal cover.
  sceneSpecific("B04-S16", [
    { asset: "assets/batch04-scene-specific/sokal_01_submission-path.png", angle: "TOP-DOWN · JALUR KIRIM KE TERBIT", caption: "Tahun 1996, fisikawan Alan Sokal mengirim artikel penuh jargon ke jurnal Social Text. Artikel itu terbit." },
    { asset: "assets/batch04-scene-specific/sokal_02_parody-reveal.png", angle: "MACRO THREE-QUARTER · LAPISAN TERBUKA", caption: "Lalu Sokal membuka rahasianya: ia sengaja menulisnya sebagai parodi untuk menguji standar editorial." },
    { asset: "assets/batch04-scene-specific/sokal_03_three-tensions.png", angle: "TOP-DOWN · TIGA TEGANGAN", caption: "Respons sesudahnya memperlihatkan persoalan yang lebih rumit: jargon, dialog lintas bidang, dan etika hoaks." },
    { asset: "assets/batch04-scene-specific/sokal_04_one-case-not-all.png", angle: "FRONTAL · SATU KASUS BUKAN SEMUA", caption: "Pelajarannya bukan semua humaniora palsu. Satu kasus tidak boleh menjadi vonis untuk satu bidang." },
    { asset: "assets/batch04-scene-specific/sokal_05_who-checks.png", angle: "TOP-DOWN · GERBANG PEMERIKSAAN", caption: "Jika sebuah argumen memakai bahasa yang tidak bisa kita cek, kita harus bertanya: siapa yang seharusnya memeriksanya?" },
    { asset: "assets/batch04-scene-specific/sokal_06_understand-then-decide.png", angle: "THREE-QUARTER · LENSA KEPUTUSAN", caption: "Dan apakah kita sungguh mengerti? Paham dulu, putuskan kemudian." },
  ]),
];

export const getSceneSpecificShort = (id: string): SceneSpecificShort => {
  const item = BATCH04_SCENE_SPECIFIC_SHORTS.find((entry) => entry.id === id);
  if (!item) throw new Error(`Unknown scene-specific composition: ${id}`);
  return item;
};
