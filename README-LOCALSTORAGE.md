# PinjamIn - Versi localStorage

Versi ini mempertahankan halaman dan tampilan dari PINJAM1N(6), dengan penyimpanan data melalui localStorage browser.

## Cara menjalankan
1. Buka folder PINJAM1N di VS Code.
2. Jalankan index.html menggunakan Live Server.
3. Buat akun admin melalui pages/admin-setup.html.
4. Daftarkan akun mahasiswa melalui halaman registrasi.
5. Login dan uji alur peminjaman sampai pengembalian.

## Penyimpanan
Data disimpan di browser yang digunakan: pinjamin_users, pinjamin_session, pinjamin_bookings, pinjamin_equipment, pinjamin_extra_equipment, pinjamin_returns, pinjamin_inspections, dan pinjamin_notifications.

Catatan: localStorage cocok untuk demo lokal. Data tidak tersinkronisasi antarperangkat/browser dan bukan penyimpanan aman untuk penggunaan produksi. Akun demo disimpan di browser ini; jangan gunakan kata sandi pribadi.
