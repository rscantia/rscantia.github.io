/*
 * Lapisan data RS Cantia — dipakai oleh index.html dan admin.html.
 * Otomatis memakai Firebase (Auth + Firestore) jika config.js diisi,
 * atau mode demo (localStorage) jika belum.
 *
 * Koleksi Firestore:
 *   jadwal      { hari, poli, dokter, jam, catatan }
 *   artikel     { judul, kategori, emoji, ringkas, detailJudul, detail, terbit, dibuat }
 *   pengaturan  dokumen "umum" { telepon, hp, email, pengumuman, pengumumanAktif }
 *   admins      dokumen dengan ID = UID pengguna yang boleh mengubah data
 */
(function () {
  const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const POLI = ['Poli Umum', 'Poli Gigi & Mulut', 'Poli Penyakit Dalam', 'Poli Kebidanan & Kandungan',
    'Poli Anak', 'Poli Bedah', 'Poli Mata', 'Poli THT-KL', 'Poli Saraf', 'Poli Rehabilitasi Medik'];

  // Jadwal resmi poliklinik (sumber: gambar jadwal RS Cantia). Dipakai sebagai data awal.
  const DEFAULT_JADWAL = [
{ hari:'Senin', poli:'Poli Bedah', dokter:'dr. Ridel Torar, Sp.B', jam:'10.00 – selesai' },
  { hari:'Senin', poli:'Poli Penyakit Dalam', dokter:'dr. Billy C. Orah, Sp.PD', jam:'13.00 – selesai' },
  { hari:'Senin', poli:'Poli Mata', dokter:'dr. Edmond B. Polii, Sp.M', jam:'10.00 – selesai' },
  { hari:'Senin', poli:'Poli Kebidanan & Kandungan', dokter:'dr. Victor F. Moniaga, Sp.OG', jam:'08.00 – selesai' },
  { hari:'Senin', poli:'Poli Rehabilitasi Medik', dokter:'dr. Alfa Poluan, Sp.KFR', jam:'12.00 – selesai' },
  { hari:'Selasa', poli:'Poli Anak', dokter:'dr. Timmy Suputra, Sp.A', jam:'14.00 – selesai' },
  { hari:'Selasa', poli:'Poli Bedah', dokter:'dr. Ridel Torar, Sp.B', jam:'10.00 – selesai' },
  { hari:'Selasa', poli:'Poli Gigi & Mulut', dokter:'drg. Gressye Tuhepary', jam:'10.00 – selesai' },
  { hari:'Selasa', poli:'Poli Penyakit Dalam', dokter:'dr. Billy C. Orah, Sp.PD', jam:'07.00 – selesai' },
  { hari:'Selasa', poli:'Poli Mata', dokter:'dr. Edmond B. Polii, Sp.M', jam:'08.00 – selesai' },
  { hari:'Selasa', poli:'Poli Rehabilitasi Medik', dokter:'dr. Alfa Poluan, Sp.KFR', jam:'08.00 – selesai' },
  { hari:'Selasa', poli:'Poli THT-KL', dokter:'dr. Subari Mokoagow, Sp.THT-KL', jam:'08.00 – selesai' },
  { hari:'Rabu', poli:'Poli Anak', dokter:'dr. Zwinglie E. Sandag, Sp.A', jam:'08.00 – selesai' },
  { hari:'Rabu', poli:'Poli Bedah', dokter:'dr. Aubrey W. Pallin, Sp.B', jam:'11.00 – selesai' },
  { hari:'Rabu', poli:'Poli Penyakit Dalam', dokter:'dr. Billy C. Orah, Sp.PD', jam:'13.00 – selesai' },
  { hari:'Rabu', poli:'Poli Mata', dokter:'dr. Edmond B. Polii, Sp.M', jam:'08.00 – selesai' },
  { hari:'Rabu', poli:'Poli Kebidanan & Kandungan', dokter:'dr. Victor F. Moniaga, Sp.OG', jam:'08.00 – selesai' },
  { hari:'Kamis', poli:'Poli Anak', dokter:'dr. Timmy Suputra, Sp.A', jam:'14.00 – selesai' },
  { hari:'Kamis', poli:'Poli Gigi & Mulut', dokter:'drg. Gressye Tuhepary', jam:'10.00 – selesai' },
  { hari:'Kamis', poli:'Poli Penyakit Dalam', dokter:'dr. Billy C. Orah, Sp.PD', jam:'07.00 – selesai' },
  { hari:'Kamis', poli:'Poli Rehabilitasi Medik', dokter:'dr. Theo L. Siwu, Sp.KFR', jam:'12.30 – selesai' },
  { hari:'Jumat', poli:'Poli Anak', dokter:'dr. Zwinglie E. Sandag, Sp.A', jam:'08.00 – selesai' },
  { hari:'Jumat', poli:'Poli Gigi & Mulut', dokter:'drg. Gressye Tuhepary', jam:'10.00 – selesai' },
  { hari:'Jumat', poli:'Poli Penyakit Dalam', dokter:'dr. Marlon Rumondor, Sp.PD', jam:'13.00 – selesai' },
  { hari:'Jumat', poli:'Poli Saraf', dokter:'dr. Julita Mokoginta, Sp.N', jam:'10.00 – selesai' },
  { hari:'Jumat', poli:'Poli Rehabilitasi Medik', dokter:'dr. Theo L. Siwu, Sp.KFR', jam:'07.15 – selesai' },
  { hari:'Sabtu', poli:'Poli Anak', dokter:'dr. Zwinglie E. Sandag, Sp.A', jam:'08.00 – selesai' },
  { hari:'Sabtu', poli:'Poli Bedah', dokter:'dr. Aubrey W. Pallin, Sp.B', jam:'08.00 – selesai' },
  { hari:'Sabtu', poli:'Poli Penyakit Dalam', dokter:'dr. Marlon Rumondor, Sp.PD', jam:'08.00 – selesai' },
  { hari:'Sabtu', poli:'Poli Saraf', dokter:'dr. Julita Mokoginta, Sp.N', jam:'10.00 – selesai' }
  ];

  const DEFAULT_SETTINGS = {
    telepon: '(0430) 2424453',
    hp: '0821-9429-0720',
    email: 'rscantia2014@gmail.com',
    pengumuman: '',
    pengumumanAktif: false
  };

  const DEFAULT_ARTIKEL = [
    { judul: 'Waspada DBD saat musim hujan', kategori: 'Pencegahan', emoji: '🦟',
      ringkas: 'Lakukan 3M Plus: menguras dan menutup tempat penampungan air, mendaur ulang barang bekas, serta mencegah gigitan nyamuk.',
      detailJudul: 'Kapan harus ke rumah sakit?',
      detail: 'Segera periksa bila demam tinggi mendadak 2–7 hari disertai bintik merah, mimisan, gusi berdarah, muntah terus-menerus, nyeri perut hebat, atau anak tampak sangat lemas.',
      terbit: true, dibuat: 3 },
    { judul: 'Kendalikan tekanan darah', kategori: 'Penyakit Kronis', emoji: '🫀',
      ringkas: 'Hipertensi sering tanpa gejala. Kurangi garam, rutin bergerak, hentikan rokok, dan periksa tekanan darah secara berkala.',
      detailJudul: 'Tanda bahaya',
      detail: 'Nyeri kepala hebat, nyeri dada, sesak, wajah atau lengan tiba-tiba lemah sebelah, atau bicara pelo — segera ke IGD.',
      terbit: true, dibuat: 2 },
    { judul: 'Periksa kehamilan secara rutin', kategori: 'Ibu & Anak', emoji: '🤰',
      ringkas: 'Pemeriksaan kehamilan berkala membantu memantau kesehatan ibu dan janin serta mendeteksi risiko sejak dini.',
      detailJudul: 'Tanda bahaya kehamilan',
      detail: 'Perdarahan dari jalan lahir, keluar air ketuban, gerakan janin berkurang, bengkak di wajah dan tangan disertai sakit kepala, atau kejang — segera ke rumah sakit.',
      terbit: true, dibuat: 1 }
  ];

  const sortJadwal = (a, b) => (HARI.indexOf(a.hari) - HARI.indexOf(b.hari)) || String(a.jam).localeCompare(String(b.jam)) || String(a.poli).localeCompare(String(b.poli));
  const sortArtikel = (a, b) => (b.dibuat || 0) - (a.dibuat || 0);

  /* ---------------- Mode demo (localStorage) ---------------- */
  function localStore() {
    const KEY = 'cantia_demo_v2';
    const SESSION = 'cantia_demo_session';
    let mem = null; // cadangan bila localStorage diblokir
    const read = () => {
      let d = null;
      try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = mem; }
      if (!d) {
        d = { jadwal: DEFAULT_JADWAL.map((x, i) => ({ ...x, id: 'j' + (i + 1) })), pengaturan: { ...DEFAULT_SETTINGS },
          artikel: DEFAULT_ARTIKEL.map((a, i) => ({ ...a, id: 'a' + (i + 1) })) };
        write(d);
      }
      return d;
    };
    const write = d => { mem = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const listeners = [];
    const session = () => { try { return sessionStorage.getItem(SESSION); } catch (e) { return null; } };

    return {
      mode: 'demo',
      async list(col) { const d = read(); return [...d[col]].sort(col === 'jadwal' ? sortJadwal : sortArtikel); },
      async add(col, obj) { const d = read(); const item = { ...obj, id: uid() }; if (col === 'artikel') item.dibuat = Date.now(); d[col].push(item); write(d); return item.id; },
      async update(col, id, obj) { const d = read(); d[col] = d[col].map(x => x.id === id ? { ...x, ...obj, id } : x); write(d); },
      async remove(col, id) { const d = read(); d[col] = d[col].filter(x => x.id !== id); write(d); },
      async getSettings() { return { ...DEFAULT_SETTINGS, ...read().pengaturan }; },
      async saveSettings(obj) { const d = read(); d.pengaturan = { ...d.pengaturan, ...obj }; write(d); },
      async login(email, pw) {
        if (email.trim().toLowerCase() === 'admin@demo' && pw === 'demo123') {
          try { sessionStorage.setItem(SESSION, email); } catch (e) {}
          listeners.forEach(cb => cb({ email }));
          return;
        }
        throw new Error('Mode demo: gunakan email admin@demo dan kata sandi demo123');
      },
      async logout() { try { sessionStorage.removeItem(SESSION); } catch (e) {} listeners.forEach(cb => cb(null)); },
      onAuth(cb) { listeners.push(cb); const s = session(); cb(s ? { email: s } : null); },
      async isAdmin() { return true; },
      async resetDemo() { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; }
    };
  }

  /* ---------------- Mode produksi (Firebase) ---------------- */
  function firebaseStore(cfg) {
    const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(cfg);
    const db = firebase.firestore(app);
    const auth = firebase.auth ? firebase.auth(app) : null;
    const snapList = s => s.docs.map(d => ({ ...d.data(), id: d.id }));
    const ERR = {
      'auth/invalid-credential': 'Email atau kata sandi salah.',
      'auth/wrong-password': 'Email atau kata sandi salah.',
      'auth/user-not-found': 'Email atau kata sandi salah.',
      'auth/invalid-email': 'Format email tidak valid.',
      'auth/too-many-requests': 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.',
      'auth/network-request-failed': 'Tidak ada koneksi internet.',
      'permission-denied': 'Akun ini tidak punya izin mengubah data. Pastikan UID-nya terdaftar di koleksi "admins".'
    };
    const wrap = fn => async (...a) => { try { return await fn(...a); } catch (e) { throw new Error(ERR[e.code] || e.message); } };

    return {
      mode: 'firebase',
      list: wrap(async col => {
        const s = await db.collection(col).get();
        return snapList(s).sort(col === 'jadwal' ? sortJadwal : sortArtikel);
      }),
      add: wrap(async (col, obj) => {
        const data = { ...obj };
        if (col === 'artikel') data.dibuat = Date.now();
        return (await db.collection(col).add(data)).id;
      }),
      update: wrap((col, id, obj) => { const { id: _, ...rest } = obj; return db.collection(col).doc(id).set(rest, { merge: true }); }),
      remove: wrap((col, id) => db.collection(col).doc(id).delete()),
      getSettings: wrap(async () => {
        const d = await db.collection('pengaturan').doc('umum').get();
        return { ...DEFAULT_SETTINGS, ...(d.exists ? d.data() : {}) };
      }),
      saveSettings: wrap(obj => db.collection('pengaturan').doc('umum').set(obj, { merge: true })),
      login: wrap((email, pw) => auth.signInWithEmailAndPassword(email.trim(), pw)),
      logout: () => auth.signOut(),
      onAuth: cb => auth.onAuthStateChanged(u => cb(u ? { email: u.email, uid: u.uid } : null)),
      isAdmin: async () => {
        const u = auth.currentUser; if (!u) return false;
        try { return (await db.collection('admins').doc(u.uid).get()).exists; } catch (e) { return false; }
      },
      seedJadwal: wrap(async () => { const b = db.batch(); DEFAULT_JADWAL.forEach(x => b.set(db.collection('jadwal').doc(), x)); await b.commit(); }),
      seedArtikel: wrap(async () => { for (const a of DEFAULT_ARTIKEL) await db.collection('artikel').add({ ...a, dibuat: Date.now() - a.dibuat }); })
    };
  }

  let store;
  try {
    store = (window.CANTIA_FIREBASE && window.firebase) ? firebaseStore(window.CANTIA_FIREBASE) : localStore();
  } catch (e) {
    console.error('Gagal memuat Firebase, beralih ke mode demo:', e);
    store = localStore();
  }

  window.Cantia = { store, HARI, POLI, DEFAULT_SETTINGS, DEFAULT_ARTIKEL, DEFAULT_JADWAL,
    esc: s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])) };
})();
