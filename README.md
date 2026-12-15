# GlowSkin Store

## Aplikasi Web dengan Database Terdistribusi

**GlowSkin Store** merupakan aplikasi toko skincare berbasis web yang menerapkan konsep database terdistribusi menggunakan PostgreSQL dan Docker.

---

## 1. Identitas Mahasiswa

- **Nama:** Syifa Humaira
- **NIM:** 2330511079
- **Kelas:** 7B
- **Program Studi:** Teknik Informatika

---

## 2. Deskripsi Proyek

GlowSkin Store merupakan aplikasi toko skincare berbasis web yang dikembangkan sebagai implementasi konsep database terdistribusi.

Proyek ini dibuat untuk mempelajari pembagian data (sharding), pemrosesan query antar-shard, transaksi terdistribusi menggunakan pola Saga, serta pengujian performa dan kegagalan node.

Aplikasi menyediakan beberapa fitur utama, yaitu:

- Menampilkan daftar produk skincare.
- Menampilkan informasi pelanggan.
- Menampilkan harga dan stok produk.
- Melakukan pemesanan produk.
- Menyimpan transaksi pesanan.
- Menampilkan riwayat pesanan.
- Menghitung jumlah pesanan dan total pendapatan.

---

## 3. Tujuan Proyek

Tujuan pengembangan GlowSkin Store adalah:

1. Menerapkan konsep database terdistribusi menggunakan PostgreSQL.
2. Mengimplementasikan horizontal fragmentation dengan metode modulo.
3. Memahami pemrosesan single-shard query dan scatter-gather query.
4. Menerapkan transaksi terdistribusi menggunakan pola Saga.
5. Menguji sistem ketika salah satu node database mengalami kegagalan.
6. Membandingkan performa sistem berdasarkan jumlah shard yang digunakan.

---

## 4. Teknologi yang Digunakan

| Komponen | Teknologi |
|---|---|
| Backend | Node.js |
| Frontend | HTML, CSS, JavaScript |
| Database | PostgreSQL 16 |
| Container | Docker |
| Container Orchestration | Docker Compose |
| Database Driver | Node.js PostgreSQL (pg) |
| Benchmark | Autocannon |
| Version Control | Git dan GitHub |
| Operating System | Windows |

---

## 5. Arsitektur Database Terdistribusi

Sistem menggunakan tiga database shard yang dijalankan melalui Docker Compose.

| Shard | Nama Container | Port |
|---|---|---:|
| Shard 1 | glowskin-shard1 | 5433 |
| Shard 2 | glowskin-shard2 | 5434 |
| Shard 3 | glowskin-shard3 | 5435 |

Setiap shard menggunakan PostgreSQL dengan nama database `glowskin_db`.

Ketiga database tersebut menyimpan fragment data pelanggan, produk, dan pesanan sesuai mekanisme distribusi yang diterapkan.

**Arsitektur sistem:**

1. Frontend digunakan oleh pengguna untuk mengakses aplikasi.
2. Backend Node.js menangani permintaan dan logika aplikasi.
3. Shard Manager menentukan database tujuan berdasarkan ID data.
4. PostgreSQL menyimpan data pada masing-masing shard.
5. Docker Compose digunakan untuk menjalankan ketiga container database.

Implementasi ini menggunakan tiga shard database dan belum menerapkan replikasi database.

---

## 6. Metode Fragmentasi Data

Proyek ini menggunakan **horizontal fragmentation** dengan algoritma modulo.

Pembagian data dilakukan berdasarkan ID pelanggan atau produk.

Rumus pembagian:

`Shard = (ID MOD jumlah shard) + 1`

Pada konfigurasi tiga shard:

- ID dengan sisa pembagian 0 masuk Shard 1.
- ID dengan sisa pembagian 1 masuk Shard 2.
- ID dengan sisa pembagian 2 masuk Shard 3.

Contoh distribusi:

| ID | Operasi Modulo | Shard |
|---:|---:|---|
| 3 | 3 MOD 3 = 0 | Shard 1 |
| 1 | 1 MOD 3 = 1 | Shard 2 |
| 2 | 2 MOD 3 = 2 | Shard 3 |
| 6 | 6 MOD 3 = 0 | Shard 1 |

Dengan metode tersebut, data dibagi ke beberapa database berdasarkan ID sehingga setiap shard menyimpan sebagian data.

---

## 7. Struktur Database

Sistem menggunakan tiga tabel utama pada masing-masing shard.

### Tabel customers

Digunakan untuk menyimpan informasi pelanggan.

Kolom utama:
- `customer_id`
- `name`
- `email`
- `phone`
- `address`

### Tabel products

Digunakan untuk menyimpan informasi produk skincare.

Kolom utama:
- `product_id`
- `name`
- `category`
- `price`
- `stock`

### Tabel orders

Digunakan untuk menyimpan informasi transaksi pemesanan.

Kolom utama:
- `order_id`
- `customer_id`
- `product_id`
- `quantity`
- `total_price`
- `status`
- `created_at`

**Distribusi awal data:**

- 9 data pelanggan.
- 9 data produk.
- Data didistribusikan ke dalam 3 shard.
- Data pesanan disimpan sesuai mekanisme transaksi yang diterapkan.

---

## 8. Fitur Aplikasi

Fitur yang tersedia pada GlowSkin Store meliputi:

1. Menampilkan halaman utama aplikasi.
2. Menampilkan daftar produk skincare.
3. Menampilkan harga dan stok produk.
4. Menampilkan daftar pelanggan.
5. Memilih pelanggan untuk melakukan pemesanan.
6. Memilih produk dan jumlah pesanan.
7. Menyimpan transaksi pemesanan.
8. Mengurangi stok produk setelah transaksi berhasil.
9. Menampilkan informasi pesanan.
10. Menampilkan riwayat transaksi.
11. Menghitung jumlah pesanan dan total pendapatan.

---

## 9. Implementasi Query Terdistribusi

Sistem menerapkan dua jenis pemrosesan query.

### A. Single-Shard Query

Single-shard query merupakan query yang hanya mengakses satu database shard berdasarkan ID data yang diminta.

Contoh:
- Menampilkan pelanggan berdasarkan ID.
- Menampilkan produk berdasarkan ID.

Backend menggunakan Shard Manager untuk menentukan shard tujuan.

### B. Scatter-Gather Query

Scatter-gather merupakan proses pengiriman query ke beberapa shard secara bersamaan.

Hasil dari setiap shard kemudian digabungkan oleh backend.

Contoh penerapan:
- Menampilkan seluruh pelanggan.
- Menampilkan seluruh produk.
- Menampilkan seluruh pesanan.
- Menghitung jumlah pesanan.
- Menghitung total pendapatan.

Pada implementasi ini, query scatter-gather menggunakan `Promise.all()` untuk mengakses beberapa shard secara bersamaan.

---

## 10. Implementasi Transaksi Terdistribusi

Proyek ini menerapkan pola **Saga** untuk menangani transaksi pemesanan yang melibatkan lebih dari satu shard.

### Tahapan transaksi berhasil

1. Pengguna mengirimkan permintaan pemesanan.
2. Sistem memvalidasi ID pelanggan, ID produk, dan jumlah pesanan.
3. Sistem memeriksa keberadaan pelanggan dan produk.
4. Sistem memeriksa ketersediaan stok produk.
5. Stok produk dikurangi.
6. Data pesanan disimpan pada shard pelanggan.
7. Sistem mengembalikan informasi bahwa transaksi berhasil.

### Mekanisme kompensasi

Jika penyimpanan data pesanan gagal setelah stok produk dikurangi, sistem menjalankan proses kompensasi dengan mengembalikan jumlah stok produk seperti sebelum transaksi.

### Pengujian transaksi

Pengujian dilakukan terhadap dua kondisi:

- **Transaksi berhasil:** pesanan tersimpan dan stok produk berkurang.
- **Transaksi gagal:** penyimpanan pesanan gagal dan sistem mengembalikan stok produk melalui proses kompensasi.

Implementasi Saga ini menggunakan mekanisme kompensasi sederhana dan belum dilengkapi pencatatan transaksi terdistribusi yang persisten.

---

## 11. Pengujian Node Failure

Pengujian node failure dilakukan untuk mengetahui perilaku sistem ketika salah satu database shard tidak tersedia.

Pengujian dilakukan dengan menghentikan container database menggunakan Docker.

Contoh perintah menghentikan Shard 3:

```powershell
docker stop glowskin-shard3
```

Untuk menjalankan kembali:

```powershell
docker start glowskin-shard3
```

### Hasil pengujian

- Ketika Shard 3 dihentikan, query scatter-gather mengalami kegagalan karena salah satu shard tidak tersedia.
- Setelah Shard 3 dijalankan kembali, sistem dapat mengakses data pelanggan seperti semula.

Pengujian ini menunjukkan bahwa implementasi scatter-gather belum memiliki mekanisme pengambilan hasil parsial ketika salah satu shard mengalami kegagalan.

---

## 12. Hasil Benchmark

Pengujian performa dilakukan menggunakan Autocannon untuk membandingkan kinerja aplikasi berdasarkan jumlah shard.

### Konfigurasi pengujian

- Connections: 20
- Duration: 15 detik
- Jumlah shard: 1, 2, dan 3
- Dataset: 9 pelanggan dan 9 produk
- Lingkungan pengujian: satu komputer lokal.

### Endpoint pengujian

```powershell
npx autocannon -c 20 -d 15 http://localhost:3000/customers/7

npx autocannon -c 20 -d 15 http://localhost:3000/customers

npx autocannon -c 20 -d 15 http://localhost:3000/products
```

### Hasil pengujian

| Endpoint | Shard | Req/Sec | Avg Latency | P99 Latency |
|---|---:|---:|---:|---:|
| /customers/7 | 1 | 311.40 | 63.85 ms | 221 ms |
| /customers/7 | 2 | 471.94 | 41.88 ms | 103 ms |
| /customers/7 | 3 | 387.07 | 51.63 ms | 206 ms |
| /customers | 1 | 532.47 | 37.02 ms | 76 ms |
| /customers | 2 | 398.07 | 49.71 ms | 94 ms |
| /customers | 3 | 261.94 | 75.82 ms | 188 ms |
| /products | 1 | 542.87 | 36.37 ms | 87 ms |
| /products | 2 | 359.80 | 55.06 ms | 135 ms |
| /products | 3 | 259.07 | 76.69 ms | 148 ms |

### Analisis hasil benchmark

Berdasarkan hasil pengujian, penambahan jumlah shard tidak selalu meningkatkan performa aplikasi.

Pada endpoint `/customers/7`, konfigurasi dua shard menghasilkan throughput tertinggi dan rata-rata latency terendah.

Sementara itu, endpoint `/customers` dan `/products` menunjukkan performa terbaik pada konfigurasi satu shard.

Hal tersebut dapat dipengaruhi oleh proses scatter-gather yang membutuhkan komunikasi ke beberapa database serta proses penggabungan hasil query.

Pengujian dilakukan menggunakan dataset relatif kecil dan seluruh database dijalankan pada satu komputer. Oleh karena itu, hasil benchmark menggambarkan kondisi pengujian tersebut dan tidak dapat langsung digeneralisasi untuk semua sistem database terdistribusi.

---

## 13. Analisis CAP dan PACELC

### CAP Theorem

CAP Theorem membahas tiga karakteristik sistem terdistribusi, yaitu:

- Consistency: konsistensi data.
- Availability: ketersediaan sistem.
- Partition Tolerance: kemampuan menghadapi gangguan komunikasi antar-node.

Pada implementasi GlowSkin Store, ketika salah satu shard tidak tersedia, query scatter-gather gagal mengembalikan hasil lengkap.

Hal ini menunjukkan bahwa untuk endpoint scatter-gather yang menggunakan `Promise.all()`, sistem memilih gagal mengembalikan hasil lengkap daripada mengembalikan data parsial.

Kesimpulan ini berlaku pada perilaku endpoint yang diuji, bukan klasifikasi seluruh sistem sebagai CP secara mutlak.

### PACELC

PACELC menjelaskan pertimbangan antara Availability dan Consistency ketika terjadi partition, serta Latency dan Consistency ketika sistem berjalan normal.

Pada kondisi normal, akses ke beberapa shard dapat menambah biaya komunikasi dan penggabungan hasil query.

Hal tersebut terlihat pada hasil benchmark endpoint scatter-gather ketika konfigurasi tiga shard menghasilkan latency lebih tinggi dibandingkan konfigurasi satu shard.

---

## 14. Struktur Folder Proyek

Berikut struktur utama repository GlowSkin Store:

```text
GlowSkin-Store/
│
├── backend/
│   ├── server.js
│   └── src/
│       ├── db/
│       │   ├── connection.js
│       │   ├── seedData.js
│       │   ├── shardManager.js
│       │   ├── testConnection.js
│       │   └── testShard.js
│       │
│       └── routes/
│           ├── customerRoutes.js
│           ├── orderRoutes.js
│           └── productRoutes.js
│
├── benchmark/
│   └── hasil_benchmark.csv
│
├── database/
│   └── init/
│       ├── shard1/
│       │   └── init.sql
│       ├── shard2/
│       │   └── init.sql
│       └── shard3/
│           └── init.sql
│
├── dokumentasi/
│   └── screenshot/
│       ├── browser/
│       ├── database/
│       ├── docker/
│       ├── failure/
│       ├── server/
│       └── transaksi/
│
├── frontend/
│   └── index.html
│
├── .gitignore
├── docker-compose.yml
├── package.json
├── package-lock.json
└── README.md
```

---

## 15. Cara Menjalankan Aplikasi

### Persyaratan sistem

Sebelum menjalankan aplikasi, pastikan perangkat sudah memiliki:

- Node.js
- npm
- Docker Desktop
- Docker Compose
- Git (opsional untuk mengunduh repository).

### Langkah 1: Masuk ke folder proyek

```powershell
cd C:\GlowSkin-Store
```

### Langkah 2: Menjalankan database

```powershell
docker compose up -d
```

Periksa container:

```powershell
docker ps
```

Pastikan ketiga container database berjalan.

### Langkah 3: Membuat tabel database

Jalankan inisialisasi SQL untuk setiap shard:

```powershell
Get-Content database\init\shard1\init.sql | docker exec -i glowskin-shard1 psql -U glowskin -d glowskin_db
```

```powershell
Get-Content database\init\shard2\init.sql | docker exec -i glowskin-shard2 psql -U glowskin -d glowskin_db
```

```powershell
Get-Content database\init\shard3\init.sql | docker exec -i glowskin-shard3 psql -U glowskin -d glowskin_db
```

### Langkah 4: Menginstal dependency

```powershell
npm install
```

### Langkah 5: Mengisi data awal

```powershell
node backend\src\db\seedData.js
```

**Catatan:** Script seedData membersihkan data lama pada tabel orders, customers, dan products sebelum memasukkan data awal. Jangan jalankan ulang jika ingin mempertahankan transaksi yang sudah ada.

### Langkah 6: Menjalankan backend

```powershell
node backend\server.js
```

Backend berjalan pada:

`http://localhost:3000`

### Langkah 7: Menjalankan frontend

Buka PowerShell baru, lalu jalankan:

```powershell
cd C:\GlowSkin-Store
npx http-server frontend -p 5500
```

Frontend dapat diakses melalui:

`http://localhost:5500`

---

## 16. Konfigurasi Jumlah Shard

Aplikasi mendukung pengujian menggunakan satu, dua, atau tiga shard melalui variabel lingkungan `SHARD_COUNT`.

Contoh konfigurasi melalui PowerShell:

**Satu shard:**

```powershell
$env:SHARD_COUNT="1"
node backend\server.js
```

**Dua shard:**

```powershell
$env:SHARD_COUNT="2"
node backend\server.js
```

**Tiga shard:**

```powershell
$env:SHARD_COUNT="3"
node backend\server.js
```

Variabel tersebut digunakan oleh Shard Manager untuk menentukan jumlah shard yang aktif dalam pemrosesan query.

Untuk melakukan pengujian dengan konfigurasi berbeda, hentikan backend terlebih dahulu, kemudian jalankan kembali dengan nilai `SHARD_COUNT` yang diinginkan.

---

## 17. Endpoint API

Berikut endpoint API yang tersedia pada aplikasi:

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | /customers | Menampilkan seluruh pelanggan |
| GET | /customers/:id | Menampilkan pelanggan berdasarkan ID |
| GET | /products | Menampilkan seluruh produk |
| GET | /products/:id | Menampilkan produk berdasarkan ID |
| GET | /orders | Menampilkan seluruh pesanan |
| POST | /orders | Membuat pesanan baru |

### Contoh request membuat pesanan

Endpoint:

`POST http://localhost:3000/orders`

Request Body:

```json
{
  "customer_id": 1,
  "product_id": 3,
  "quantity": 2
}
```

Request tersebut digunakan untuk membuat pesanan pelanggan terhadap produk dengan jumlah yang ditentukan.

---

## 18. Dokumentasi dan Hasil Pengujian

Dokumentasi proyek disimpan dalam folder `dokumentasi/screenshot`.

Dokumentasi tersebut mencakup:

- Tampilan aplikasi.
- Backend dan frontend.
- Container Docker.
- Distribusi data database.
- Transaksi Saga.
- Pengujian transaksi gagal.
- Pengujian node failure.
- Pemulihan shard.

Hasil benchmark disimpan dalam folder `benchmark` dengan nama file `hasil_benchmark.csv`.

Repository GitHub:

https://github.com/syifahumaira17/GlowSkin-Store

---

## 19. Keterbatasan Sistem

Selama proses pengembangan dan pengujian, terdapat beberapa keterbatasan pada implementasi GlowSkin Store:

1. Dataset pengujian masih relatif kecil, yaitu 9 data pelanggan dan 9 data produk.
2. Seluruh database shard dijalankan pada satu komputer menggunakan Docker.
3. Query scatter-gather membutuhkan seluruh shard yang terlibat agar dapat menghasilkan data lengkap.
4. Sistem belum menerapkan replikasi database.
5. Implementasi Saga masih menggunakan mekanisme kompensasi sederhana dan belum memiliki pencatatan transaksi terdistribusi yang persisten.
6. Penggunaan `MAX(order_id) + 1` berpotensi menghasilkan ID pesanan yang sama pada shard berbeda.
7. Pengujian performa dilakukan pada lingkungan lokal sehingga hasilnya dapat berbeda pada lingkungan dengan spesifikasi perangkat dan kondisi jaringan lain.

Keterbatasan tersebut menjadi bahan evaluasi untuk pengembangan sistem berikutnya.

---

## 20. Kesimpulan

Proyek GlowSkin Store berhasil menerapkan konsep database terdistribusi menggunakan tiga shard PostgreSQL yang dijalankan melalui Docker Compose.

Implementasi mencakup pembagian data secara horizontal menggunakan algoritma modulo, single-shard query, scatter-gather query, transaksi terdistribusi menggunakan pola Saga, pengujian node failure, serta perbandingan performa berdasarkan jumlah shard.

Berdasarkan hasil pengujian, konfigurasi jumlah shard memberikan pengaruh yang berbeda terhadap performa setiap endpoint. Penambahan jumlah shard tidak selalu menghasilkan peningkatan performa karena terdapat biaya komunikasi dan penggabungan hasil query.

Melalui proyek ini, konsep dasar database terdistribusi dapat dipelajari dan diterapkan dalam sebuah aplikasi toko skincare berbasis web.