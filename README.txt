FLORACRAFT INTERNATIONAL — MAXIMUM EXPERIENCE

Buka index.html melalui browser. Untuk fitur PWA/offline, jalankan melalui HTTPS hosting atau localhost.

Fitur:
- Single-page business landing page responsif
- Katalog produk dan pemesanan WhatsApp
- Gift Finder untuk rekomendasi hadiah berdasarkan penerima, budget, dan vibe
- Custom Gift Builder yang mengirim detail permintaan ke WhatsApp
- Panduan langkah pemesanan dan FAQ interaktif
- Program minat seller dan simulasi komisi (belum sistem komisi backend)
- Teman Flora chatbot demo lokal (belum AI cloud/API)
- Form ulasan tersimpan di browser perangkat (belum database bersama)
- Jam WIB, animasi kotak hadiah, dan dukungan PWA

Catatan integrasi:
Akun seller, atribusi referral, pencatatan order, komisi/payout, ulasan lintas perangkat, dan AI sungguhan membutuhkan backend/database/API dan konfigurasi hosting. Fitur demo tidak boleh dianggap sebagai transaksi atau komisi resmi.

Nomor WhatsApp pemesanan yang dipakai di proyek: 6289684265887.


PEMBARUAN VERSI REFINED
- Footer copyright ditata rata tengah: ©Flora🌷craft_2026-all right reserved
- Informasi privasi ditambahkan di footer.
- Navigasi aksesibilitas: skip link dan focus indicator keyboard.
- Metadata SEO dan Organization schema dasar ditambahkan.
- Cache PWA diperbarui agar versi baru terdeteksi.

BATASAN YANG PERLU DIKETAHUI
- Ulasan masih tersimpan lokal di browser, bukan database bersama.
- Chatbot masih berbasis aturan/keyword lokal, bukan AI generatif.
- Angka aktivitas order hanya menghitung klik tombol pesan pada perangkat tersebut, bukan transaksi terverifikasi.
- Integrasi database dan AI cloud membutuhkan layanan backend, akun/proyek, serta kredensial API milik pemilik website. Jangan menaruh secret/API key di index.html.


PEMBAYARAN QRIS (PENTING)
- Tombol Bayar QRIS sekarang membuka halaman checkout lokal di payment-system/public/index.html.
- QRIS merchant BloomFlorist disertakan dalam resolusi tinggi untuk pembayaran manual.
- QRIS statis tidak bisa mengirim konfirmasi pembayaran otomatis ke website. Admin wajib mengecek transaksi di aplikasi merchant.
- Agar QRIS dinamis dan status otomatis PAID aktif, deploy backend Node.js pada HTTPS, isi MIDTRANS_SERVER_KEY di .env, aktifkan QRIS GoPay pada akun Midtrans, dan atur URL notifikasi Midtrans. Petunjuk lengkap ada di payment-system/README.md.
- Notifikasi WhatsApp otomatis setelah pembayaran dinamis terverifikasi memerlukan WhatsApp Cloud API dan kredensial Meta pada .env. Link WhatsApp biasa hanya membuka chat, bukan mengirim pesan otomatis.
- File .env jangan dibagikan atau dimasukkan ke ZIP publik.
