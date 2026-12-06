/*
 * KONFIGURASI FIREBASE — RS Cantia Tompasobaru (project: rs-cantia)
 *
 * Nilai ini memang boleh terlihat publik. Keamanan data dijaga oleh
 * aturan Firestore (firestore.rules): semua orang hanya bisa membaca,
 * dan hanya admin terdaftar di koleksi "admins" yang bisa mengubah.
 *
 * Ganti kembali menjadi `window.CANTIA_FIREBASE = null;` untuk mode demo.
 */
window.CANTIA_FIREBASE = {
  apiKey: "AIzaSyDShdUyyU-C0FQrvIJSgE_VFfxPQEGW23E",
  authDomain: "rs-cantia.firebaseapp.com",
  projectId: "rs-cantia",
  storageBucket: "rs-cantia.firebasestorage.app",
  messagingSenderId: "444034127447",
  appId: "1:444034127447:web:175296bc8b544183e17512"
};
