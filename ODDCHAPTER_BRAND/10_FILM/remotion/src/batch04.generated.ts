export type Batch04Motif = "lens" | "signal" | "specimen" | "document" | "argument";

export type Batch04Scene = {
  eyebrow: string;
  headline: string;
  support: string;
  stamp: string;
  motif: Batch04Motif;
};

export type Batch04Short = {
  id: string;
  slotId: string;
  sourceLine: string;
  audio: string;
  audioFrames: number;
  durationInFrames: number;
  outputBase: string;
  scenes: Batch04Scene[];
};

/**
 * Original-only internal-master inputs authorised by the owner exception dated
 * 2026-11-06. The visuals are code-drawn diagrams and typography only; no
 * archive, stock, AI, Drive, or third-party visual asset is represented here.
 * Audio timing is ffprobe-measured from work/batch-04/vo_final, then rounded up
 * to the next 30-fps frame. The final 30 frames are a silent source-credit outro.
 */
export const BATCH04_SHORTS: Batch04Short[] = [
  {
    id: "B04-S02-ORIGINAL-ONLY",
    slotId: "B04-S02",
    sourceLine: "NSMM · COTTINGLEY RECORDS · 1917–1983",
    audio: "audio/batch04/B04-S02_cottingley-fairies_final.mp3",
    audioFrames: 1665,
    durationInFrames: 1695,
    outputBase: "B04-S02_cottingley-fairies_original-only_internal-master",
    scenes: [
      { eyebrow: "COTTINGLEY · LIMA FOTO", headline: "KAMERA TERLIHAT\nMEYAKINKAN.", support: "TAPI SEBUAH FOTO MASIH MEMERLUKAN CERITA UNTUK DIPERCAYA.", stamp: "05", motif: "lens" },
      { eyebrow: "1917", headline: "DUA SEPUPU.\nDUA FOTO AWAL.", support: "FRANCES GRIFFITHS DAN ELSIE WRIGHT MEMBUAT FOTO DI COTTINGLEY.", stamp: "02", motif: "lens" },
      { eyebrow: "1920", headline: "KAMERA BARU.\nPELAT BERTANDA.", support: "PERMINTAAN BUKTI BARU MEMBUAT PEMERIKSAAN BERLANJUT.", stamp: "20", motif: "lens" },
      { eyebrow: "SURAT ELSIE · 1983", headline: "CUTOUT.\nPENITI.", support: "PENJELASAN DATANG LEBIH DARI ENAM DEKADE KEMUDIAN.", stamp: "83", motif: "document" },
      { eyebrow: "FOTO KELIMA", headline: "TIDAK SEMUA\nDITUTUP SAMA.", support: "FRANCES TETAP MEMPERTAHANKAN FOTO TERAKHIR SAMPAI WAFAT.", stamp: "?", motif: "argument" },
      { eyebrow: "PERTANYAAN", headline: "KAMERA BUKAN\nKEBENARAN OTOMATIS.", support: "SIAPA YANG KITA PERCAYAI SAAT SEBUAH GAMBAR TERASA NYATA?", stamp: "01", motif: "lens" },
    ],
  },
  {
    id: "B04-S06-ORIGINAL-ONLY",
    slotId: "B04-S06",
    sourceLine: "PFUNGST · 1907/1911 · PRINZ · 2006",
    audio: "audio/batch04/B04-S06_clever-hans_final.mp3",
    audioFrames: 1497,
    durationInFrames: 1527,
    outputBase: "B04-S06_clever-hans_original-only_internal-master",
    scenes: [
      { eyebrow: "BERLIN · 1904", headline: "KUDA INI\nMENJAWAB HITUNGAN.", support: "HANS MEMBERI JAWABAN LEWAT KETUKAN KAKI.", stamp: "04", motif: "signal" },
      { eyebrow: "KOMISI AWAL", headline: "TIDAK ADA\nISYARAT SENGAJA.", support: "JADI INI BUKAN TUDUHAN TRIK SIRKUS SEDERHANA.", stamp: "00", motif: "signal" },
      { eyebrow: "UJI PFUNGST", headline: "PENANYA TAHU\nJAWABANNYA?", support: "HASIL HANS BERUBAH SAAT PENANYA TAHU DAN TERLIHAT.", stamp: "01", motif: "signal" },
      { eyebrow: "YANG TERBACA", headline: "GERAK KECIL.\nISYARAT TAK SADAR.", support: "POSTUR MENEGANG, LALU SEDIKIT RILEKS SAAT JAWABAN TIBA.", stamp: "±", motif: "signal" },
      { eyebrow: "BUKAN TUDUHAN", headline: "PEMILIK TIDAK\nHARUS BERBOHONG.", support: "SEBUAH SINYAL BISA TERKIRIM TANPA DISADARI.", stamp: "?", motif: "argument" },
      { eyebrow: "PELAJARAN UJI", headline: "SUBJEK DAPAT MELIHAT\nPETUNJUK KITA.", support: "ITU PERTANYAAN METODE. BUKAN TELEPATI.", stamp: "01", motif: "signal" },
    ],
  },
  {
    id: "B04-S07-ORIGINAL-ONLY",
    slotId: "B04-S07",
    sourceLine: "NHM · WEINER · OAKLEY · LE GROS CLARK · 1953",
    audio: "audio/batch04/B04-S07_piltdown-man_final.mp3",
    audioFrames: 1441,
    durationInFrames: 1471,
    outputBase: "B04-S07_piltdown-man_original-only_internal-master",
    scenes: [
      { eyebrow: "PILTDOWN · 1912", headline: "CERITA YANG\nTERASA COCOK.", support: "TENGKORAK MIRIP MANUSIA. RAHANG MIRIP KERA.", stamp: "12", motif: "specimen" },
      { eyebrow: "PERTANYAAN BARU", headline: "APA SEMUANYA\nSEUMUR?", support: "CERITA MASUK AKAL BUKAN PENGGANTI UJI BAHAN.", stamp: "?", motif: "specimen" },
      { eyebrow: "UJI FLUOR", headline: "BAHAN MENGUBAH\nPERTANYAAN.", support: "UMUR RELATIF TULANG HARUS DIUJI, BUKAN DITEBAK.", stamp: "F", motif: "specimen" },
      { eyebrow: "PEMERIKSAAN", headline: "DUA SPESIES.\nSATU CERITA.", support: "TENGKORAK DAN RAHANG TIDAK BERASAL DARI SPESIES YANG SAMA.", stamp: "02", motif: "specimen" },
      { eyebrow: "JEJAK MATERIAL", headline: "GIGI DIGOSOK.\nTEMUAN DIWARNAI.", support: "BAHAN FISIK MENYIMPAN JEJAK YANG CERITA TIDAK BISA HAPUS.", stamp: "×", motif: "specimen" },
      { eyebrow: "KESIMPULAN", headline: "BAHAN BOLEH\nMEMBANTAH CERITA.", support: "KOREKSI ILMIAH BUKAN KEGAGALAN ILMU.", stamp: "01", motif: "argument" },
    ],
  },
  {
    id: "B04-S15-ORIGINAL-ONLY",
    slotId: "B04-S15",
    sourceLine: "BUNDESARCHIV · 1983 · VERIFIKASI DOKUMEN",
    audio: "audio/batch04/B04-S15_hitler-diaries_final.mp3",
    audioFrames: 1677,
    durationInFrames: 1707,
    outputBase: "B04-S15_hitler-diaries_original-only_internal-master",
    scenes: [
      { eyebrow: "APRIL · 1983", headline: "PULUHAN BUKU.\nSATU SENSASI.", support: "KLAIM BESAR MEMERLUKAN PEMERIKSAAN YANG SETARA BESARNYA.", stamp: "83", motif: "document" },
      { eyebrow: "TIGA JALUR", headline: "BAHAN.\nFORENSIK. ARSIP.", support: "TIGA JALUR PEMERIKSAAN MENGUJI KLAIM ITU.", stamp: "03", motif: "document" },
      { eyebrow: "BAHAN FISIK", headline: "KERTAS. BENANG.\nTINTA.", support: "BANYAK BAGIAN TIDAK MUNGKIN BERASAL DARI MASA PERANG.", stamp: "×", motif: "document" },
      { eyebrow: "TEKS", headline: "KESALAHAN\nIKUT TERSALIN.", support: "ERROR DALAM RUJUKAN MAX DOMARUS MUNCUL KEMBALI.", stamp: "01", motif: "document" },
      { eyebrow: "6 MEI · 1983", headline: "TIDAK DAPAT DIBERI\nAUTENTISITAS.", support: "KESIMPULAN ITU DISAMPAIKAN KEPADA PUBLIK.", stamp: "06", motif: "document" },
      { eyebrow: "UJI DOKUMEN", headline: "BAHAN. ASAL-USUL.\nISI.", support: "SEBUAH DOKUMEN HARUS LOLOS KETIGANYA SEKALIGUS.", stamp: "03", motif: "argument" },
    ],
  },
  {
    id: "B04-S16-ORIGINAL-ONLY",
    slotId: "B04-S16",
    sourceLine: "SOKAL · SOCIAL TEXT · LINGUA FRANCA · 1996",
    audio: "audio/batch04/B04-S16_sokal-affair_final.mp3",
    audioFrames: 1304,
    durationInFrames: 1334,
    outputBase: "B04-S16_sokal-affair_original-only_internal-master",
    scenes: [
      { eyebrow: "1996", headline: "ARTIKEL INI\nTERBIT.", support: "SEORANG FISIKAWAN MENGIRIM ARTIKEL KE SOCIAL TEXT.", stamp: "96", motif: "argument" },
      { eyebrow: "PENGUNGKAPAN", headline: "TERNYATA\nPARODI.", support: "SOKAL MENYATAKAN IA SENGAJA MENGUJI STANDAR EDITORIAL.", stamp: "!", motif: "document" },
      { eyebrow: "SESUDAH TERBIT", headline: "PERDEBATAN\nBERLANJUT.", support: "JARGON, LINTAS BIDANG, DAN ETIKA HOAKS MASUK KE PERTANYAAN.", stamp: "03", motif: "argument" },
      { eyebrow: "TIDAK SEDERHANA", headline: "BUKAN SEMUA\nHUMANIORA PALSU.", support: "SATU KASUS TIDAK BOLEH MENJADI VONIS UNTUK SATU BIDANG.", stamp: "≠", motif: "argument" },
      { eyebrow: "PERTANYAAN", headline: "SIAPA YANG\nMEMERIKSA?", support: "BAHASA YANG TIDAK BISA KITA CEK MEMERLUKAN KEHATI-HATIAN.", stamp: "?", motif: "argument" },
      { eyebrow: "BATAS KEPASTIAN", headline: "PAHAM DULU.\nPUTUSKAN KEMUDIAN.", support: "ARGUMEN PERLU DIPERIKSA, BUKAN SEKADAR TERASA MEYAKINKAN.", stamp: "01", motif: "argument" },
    ],
  },
];

export const getBatch04Short = (id: string): Batch04Short => {
  const item = BATCH04_SHORTS.find((entry) => entry.id === id);
  if (!item) throw new Error(`Batch 04 composition not found: ${id}`);
  return item;
};
