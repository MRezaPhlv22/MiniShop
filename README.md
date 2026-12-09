# MiniShop

![Live Demo](https://...)

**MiniShop** adalah aplikasi *mini shop* sederhana yang memungkinkan pengguna menjelajahi katalog produk, menambahkan produk ke keranjang belanja, melakukan checkout, serta admin mengelola produk dan melihat daftar order.

Aplikasi ini mencakup tiga modul utama:

1. **Katalog Produk** — pencarian produk, pemilihan kategori, detail produk, dan penambahan ke keranjang.
2. **Keranjang & Checkout** — manajemen keranjang lokal, alur checkout dengan validasi stok, dan konfirmasi order.
3. **Admin** — dasbor untuk mengelola produk dan melihat riwayat order.

[Link Live Demo](https://...)

## Tech Stack & Alasan Pemilihan

- **Backend (Laravel REST API):** Dipilih karena struktur REST bawaan Laravel yang jelas, mempercepat pembangunan API, serta menawarkan ekosistem middleware yang sudah matang.
- **Database (SQLite):** Dipilih agar pengembangan lokal cepat tanpa setup server database tambahan, cukup file SQLite.
- **Frontend (React + Vite + TypeScript):** Vite menyediakan kompilasi yang cepat, TypeScript menjamin type safety end-to-end, dan React memisahkan UI komponen secara bersih.
- **Styling (Tailwind CSS):** Utility-first yang mempercepat pembuatan UI konsisten.
- **Animasi (Framer Motion):** Memberikan animasi halus pada modal, drawer, dan lightbox.
- **Ikon (Lucide React):** Ikon ringan dan konsisten dengan kebutuhan antarmuka.

## Cara Menjalankan Secara Lokal

### Backend

```bash
cd backend
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Daftar Endpoint API

| Method | Endpoint | Deskripsi | Request Body | Response |
|---|---|---|---|---|
| GET | `/api/products` | Mendapatkan daftar produk. Mendukung `?search=` dan `?category=`. | - | `200 OK` + JSON array produk |
| GET | `/api/products/{id}` | Mendapatkan detail produk. | - | `200 OK` + JSON produk |
| POST | `/api/products` | Menambah produk baru. | `name`, `price`, `description`, `image_url`, `category`, `stock` | `201 Created` + JSON produk |
| PUT | `/api/products/{id}` | Mengubah produk. | Field produk lengkap | `200 OK` + JSON produk |
| DELETE | `/api/products/{id}` | Menghapus produk. | - | `200 OK` / `204 No Content` |
| GET | `/api/orders` | Mendapatkan daftar order terbaru. | - | `200 OK` + JSON array order |
| GET | `/api/orders/{id}` | Mendapatkan detail order beserta item. | - | `200 OK` + JSON order |
| POST | `/api/checkout` | Membuat order dari item keranjang. | `customer_name`, `customer_email?`, `items[{product_id, quantity}]` | `201 Created` + JSON order |

Contoh request checkout:

```json
{
  "customer_name": "Budi Santoso",
  "customer_email": "budi@mail.com",
  "items": [
    {
      "product_id": 2,
      "quantity": 2
    }
  ]
}
```

Contoh response checkout:

```json
{
  "order_number": "ORD-20261209-XXXX",
  "customer_name": "Budi Santoso",
  "customer_email": "budi@mail.com",
  "total_amount": 3000000,
  "status": "completed",
  "items": [
    {
      "product_id": 2,
      "quantity": 2,
      "price": 1500000,
      "product": {
        "id": 2,
        "name": "Noise Cancelling Headphones",
        "price": 1500000,
        "description": "Over-ear Bluetooth headphones with active noise cancellation.",
        "image_url": "https://images.unsplash.com/...",
        "category": "Elektronik",
        "stock": 2
      }
    }
  ]
}
```

## Panduan Deployment

### Backend (Railway / Render)

- Gunakan image Docker `backend/Dockerfile`.
- Untuk SQLite persistent, mount volume ke lokasi database, misalnya `/app/storage/sqlite` (pastikan folder `database/` milik proyek Laravel tidak tertimpa volume).
- Environment wajib: `APP_KEY`, `DB_CONNECTION=sqlite`, `DB_DATABASE=/app/storage/sqlite/database.sqlite`, `PORT`.

### Frontend (Vercel)

- Framework preset: Vite.
- Set environment variable: `VITE_API_URL=https://<backend-url>/api`.
- Tidak perlu konfigurasi tambahan karena `frontend/vercel.json` sudah memakai rewrite ke `/index.html`.

## Known Limitations

- Belum tersedia sistem autentikasi / login khusus admin.
- Payment gateway masih menggunakan alur *mock*.
- Gambar produk masih berasal dari URL eksternal.
