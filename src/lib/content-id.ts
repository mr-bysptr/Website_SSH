import type { Post, Project } from "./site";
import type { Language } from "./language-context";
const projectsId: Record<string, Omit<Project, "slug" | "image">> = {
  "kalimantan-turnaround": {
    title: "Pengamanan ruang terbatas saat perawatan kilang di Kalimantan Timur",
    client: "Operator minyak nasional",
    industry: "Minyak dan gas",
    scope: "Siaga H2S, pengawasan masuk ruang terbatas, dan tim penyelamat siaga",
    metrics: [
      { label: "Durasi", value: "42 hari" },
      { label: "Aktivitas masuk bersamaan", value: "24 per sif" },
      { label: "Insiden", value: "Nol LTI" },
    ],
    summary:
      "Selama penghentian operasi kilang dengan 60 izin kerja per hari, kami mengerahkan 48 teknisi dan 60 detektor portabel. Tidak ada insiden yang wajib dicatat.",
  },
  "geothermal-h2s-monitoring": {
    title: "Pemantauan H2S di fasilitas panas bumi Jawa Barat",
    client: "Produsen energi panas bumi Indonesia",
    industry: "Energi",
    scope: "Perancangan, komisioning, dan kalibrasi sistem deteksi H2S tetap",
    metrics: [
      { label: "Detektor terpasang", value: "36" },
      { label: "Waktu aktif fasilitas", value: "99,97%" },
      { label: "Waktu respons", value: "< 6 detik" },
    ],
    summary:
      "Kami merancang, memasang, dan menguji jaringan detektor H2S tetap di fasilitas panas bumi 55 MW serta menjalankan program kalibrasi berkala.",
  },
  "port-tank-clean-marine": {
    title: "Pembersihan tangki kapal di Tanjung Priok",
    client: "Perusahaan pelayaran internasional",
    industry: "Maritim",
    scope: "Pemeriksaan bebas gas, pengawasan ruang terbatas, dan penyewaan detektor portabel",
    metrics: [
      { label: "Kapal yang dilayani", value: "18" },
      { label: "Detektor disewa", value: "42" },
      { label: "Durasi rata-rata", value: "24 jam" },
    ],
    summary:
      "Kami menyediakan sertifikasi bebas gas dan pengawasan ruang terbatas untuk pembersihan tangki seluruh armada. Setiap kapal selesai sesuai jadwal.",
  },
};
const postsId: Record<string, Pick<Post, "title" | "excerpt" | "body">> = {
  "why-continuous-h2s-monitoring-matters": {
    title: "Mengapa pemantauan H2S perlu dilakukan terus-menerus?",
    excerpt:
      "Kadar hidrogen sulfida bisa berubah setiap menit. Pencatatan berkelanjutan membantu tim melihat perubahan yang luput dari pengukuran sesaat.",
    body: [
      "Hidrogen sulfida lebih berat daripada udara, terbawa angin, dan dapat mencapai konsentrasi mematikan dalam hitungan detik. Hasil pengukuran pukul 10.03 tidak menjamin kondisi pada pukul 10.04.",
      "Program pemantauan H2S menggabungkan detektor pribadi, pemantau area dengan telemetri, dan pencatatan di seluruh lokasi. Data ini membantu operator saat audit dan saat perlu bertindak sebelum pekerja terpapar.",
      "Dalam catatan lapangan kami, lebih dari 60% alarm di lokasi pengeboran dan pengerjaan ulang sumur terjadi hanya beberapa detik setelah pembacaan stabil. Pemantauan terus-menerus dapat menangkap lonjakan yang terlewat dalam pengujian sesaat.",
    ],
  },
  "confined-space-entry-checklist": {
    title: "Daftar periksa masuk ruang terbatas untuk operator di Indonesia",
    excerpt: "Ringkasan pemeriksaan sebelum, selama, dan setelah pekerjaan di ruang terbatas.",
    body: [
      "Insiden di ruang terbatas sering kali terjadi akibat beberapa langkah kecil yang terlewat. Daftar periksa yang sistematis membantu mencegahnya.",
      "Sebelum masuk, tentukan klasifikasi ruang, periksa isolasi energi (LOTO), lakukan ventilasi, dan uji atmosfer. Selama pekerjaan, jaga komunikasi dengan petugas yang tetap berada di luar. Setelah selesai, catat hasil pengukuran gas dan periksa kembali izin kerja.",
      "Di Indonesia, Permenaker Nomor 11 Tahun 2023 mengatur keselamatan dan kesehatan kerja di ruang terbatas. Ringkasan ini tidak menggantikan prosedur keselamatan dan izin kerja di lokasi.",
    ],
  },
};
export function localizePost(post: Post, language: Language) {
  return language === "id" ? { ...post, ...postsId[post.slug] } : post;
}
export function localizeProject(project: Project, language: Language) {
  return language === "id" ? { ...project, ...projectsId[project.slug] } : project;
}
