# Dokumentasi Penggunaan AI Coding Tools (`AI_USAGE.md`)

Dokumen ini mencatat penggunaan *AI coding assistant* selama proses pengembangan aplikasi **MiniShop** sesuai dengan ketentuan *technical test*.

## 1. AI Tools yang Digunakan

* **OpenCode:** Digunakan sebagai *CLI-based AI coding agent* untuk *scaffolding* struktur proyek, pembuatan migrasi & *seeder* database Laravel, implementasi endpoint REST API, serta pembuatan komponen antarmuka React.
* **Google Gemini:** Digunakan sebagai *thought partner* untuk merancang arsitektur sistem, menyusun spesifikasi *prompt* yang terstruktur per fase, merancang sistem warna 60-30-10, serta melakukan *review* dan *debugging* alur UI/UX.

---

## 2. Contoh Prompt untuk Bagian Krusial

### Prompt 1: Logika Transaksi Checkout & Pengurangan Stok (Backend — Laravel)

**Konteks & Tujuan:**  
Menjamin integritas data stok produk saat terjadi transaksi *checkout*, mencegah stok menjadi negatif (*race condition*), serta memastikan perhitungan total harga berasal dari database server agar tidak dapat dimanipulasi dari sisi *client*.

**Prompt yang Digunakan:**

> "Masih di folder `backend`, buat `OrderController` dan daftarkan di `routes/api.php`:
> 1. `GET /api/orders`: Menampilkan semua order dari terbaru (`latest()`), memuat relasi `items.product`.
> 2. `GET /api/orders/{id}`: Detail 1 order beserta item dan data produknya.
> 3. `POST /api/checkout`:
>    - Validasi input: `customer_name` (required, string), `customer_email` (nullable, email), `items` (required, array, min:1) dengan `items.*.product_id` (required, exists:products,id) dan `items.*.quantity` (required, integer, min:1).
>    - Wajib gunakan `DB::transaction()` dan `lockForUpdate()` saat mengecek stok produk agar aman dari race condition.
>    - Cek apakah stok setiap produk mencukupi. Jika ada satu saja produk yang stoknya kurang, batalkan transaksi dan kembalikan response JSON 422 dengan pesan error jelas.
>    - Hitung `total_amount` berdasarkan harga asli di tabel `products` dikali `quantity`.
>    - Simpan record ke `orders` (generate `order_number` unik format `ORD-YYYYMMDD-XXXX`) dan `order_items`, lalu kurangi `stock` di tabel `products`.
>    - Kembalikan response JSON status 201 berisi data order lengkap."

**Verifikasi & Penyesuaian yang Dilakukan:**  
Melakukan pengujian manual menggunakan skenario pembelian melebihi stok yang tersedia untuk memastikan transaksi otomatis ter-*rollback* dan mengembalikan status HTTP `422 Unprocessable Entity` tanpa mengubah data stok di database SQLite.

---

### Prompt 2: Logika Cart Drawer, Kalkulasi Otomatis & Alur Checkout (Frontend — React)

**Konteks & Tujuan:**  
Mengelola interaksi keranjang belanja (*Cart Drawer*), membatasi perubahan kuantitas agar tidak melebihi stok tersedia, menangani *loading state* saat *checkout* untuk mencegah *double-submit*, serta menyinkronkan ulang stok katalog setelah transaksi berhasil.

**Prompt yang Digunakan:**

> "Masih di folder `frontend`, buat halaman Katalog (`/`) serta alur Cart Drawer dan Checkout:
>
> 1. **Halaman Katalog (`src/pages/CatalogPage.tsx`):**
>    - Header ringkas dengan judul katalog, input Search (dengan debounce 300ms) untuk mencari nama produk via API, dan tombol filter pills kategori ("Semua", "Elektronik", "Fashion", "Aksesoris").
>    - Grid produk responsive (1 kolom mobile, 2 tablet, 4 desktop) dengan skeleton loading saat fetch data.
>    - Setiap kartu produk menampilkan gambar rasio `aspect-[4/3]` (`object-cover` dengan fallback image jika URL gagal dimuat), kategori, nama produk, harga format Rupiah (`Rp`), indikator stok (warna merah lembut jika stok < 5, atau badge "Habis" jika 0), tombol detail, dan tombol "+ Keranjang" (disabled jika stok 0).
>    - **Modal Detail Produk** (gunakan animasi halus `framer-motion`): muncul saat produk diklik, berisi gambar besar, deskripsi lengkap, sisa stok, kontrol jumlah (`-` dan `+` dibatasi stok), dan tombol "Masukkan Keranjang".
>
> 2. **Cart Drawer & Alur Checkout (`src/components/CartDrawer.tsx`):**
>    - Slide-over drawer (`framer-motion` dari kanan) yang terbuka saat ikon Cart di Navbar diklik.
>    - Menampilkan daftar item di keranjang (gambar kecil, nama, harga satuan, kontrol `-` / `+` dengan tombol `+` otomatis disabled jika sudah mencapai batas stok, tombol hapus, subtotal per item, dan Grand Total).
>    - Di bagian bawah drawer, sediakan form input `Nama Pembeli` (wajib) dan `Email` (opsional), serta tombol "Checkout Sekarang".
>    - Saat diklik, kirim `POST` ke `${import.meta.env.VITE_API_URL}/checkout`. Tangani loading state agar tidak double-submit.
>    - Jika sukses: panggil `clearCart()`, tampilkan modal konfirmasi **"Order Berhasil"** lengkap dengan nomor order (`order_number`), nama pembeli, daftar barang, total bayar, dan tombol "Kembali Belanja" yang me-refresh daftar produk terbaru di katalog."

   **Verifikasi & Penyesuaian yang Dilakukan:**  
   Memastikan perhitungan subtotal per item dan *Grand Total* terbarui secara *real-time* saat kuantitas diubah, serta memperbaiki posisi tombol tutup (*floating close button*) dan menambahkan fitur *zoom* gambar pada *Modal Detail Produk* setelah pengujian tampilan.
