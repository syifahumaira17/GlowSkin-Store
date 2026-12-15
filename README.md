\# GlowSkin Store

\## Aplikasi Web dengan Database Terdistribusi



\### 1. Identitas Mahasiswa



\- \*\*Nama:\*\* Syifa Humaira

\- \*\*NIM:\*\* 2330511079

\- \*\*Kelas:\*\* 7B

\- \*\*Program Studi:\*\* Teknik Informatika



\### 2. Deskripsi Proyek



GlowSkin Store merupakan aplikasi toko skincare berbasis web yang menerapkan konsep database terdistribusi menggunakan PostgreSQL dan Docker.



Aplikasi ini dibuat untuk mempelajari penerapan database terdistribusi melalui pembagian data (sharding), pemrosesan query antar-shard, transaksi terdistribusi menggunakan pola Saga, serta pengujian performa dan kegagalan node.



Aplikasi menyediakan fitur untuk menampilkan produk skincare, melihat informasi pelanggan, dan melakukan pemesanan produk.



\### 3. Teknologi yang Digunakan



\- \*\*Backend:\*\* Node.js

\- \*\*Frontend:\*\* HTML, CSS, JavaScript

\- \*\*Database:\*\* PostgreSQL 16

\- \*\*Container:\*\* Docker dan Docker Compose

\- \*\*Database Driver:\*\* Node.js PostgreSQL (pg)

\- \*\*Benchmark:\*\* Autocannon

\- \*\*Operating System:\*\* Windows



\### 4. Arsitektur Database Terdistribusi



Sistem menggunakan tiga database shard:



| Shard | Nama Container | Port |

|---|---|---|

| Shard 1 | glowskin-shard1 | 5433 |

| Shard 2 | glowskin-shard2 | 5434 |

| Shard 3 | glowskin-shard3 | 5435 |



Setiap shard menggunakan PostgreSQL dengan nama database `glowskin\_db`.



\### 5. Metode Fragmentasi Data



Proyek ini menggunakan metode horizontal fragmentation dengan algoritma modulo.



Pembagian data dilakukan berdasarkan ID pelanggan atau produk.



Rumus pembagian:



`Shard = (ID MOD jumlah shard) + 1`



Pada konfigurasi tiga shard:

\- ID dengan sisa pembagian 0 masuk Shard 1.

\- ID dengan sisa pembagian 1 masuk Shard 2.

\- ID dengan sisa pembagian 2 masuk Shard 3.



Setiap shard menyimpan sebagian data pelanggan, produk, dan pesanan sesuai mekanisme distribusi yang diterapkan.



\### 6. Struktur Database



Tabel yang digunakan:



1\. \*\*customers\*\*: menyimpan informasi pelanggan.

2\. \*\*products\*\*: menyimpan informasi produk skincare, harga, kategori, dan stok.

3\. \*\*orders\*\*: menyimpan informasi transaksi pemesanan.



Distribusi awal data:

\- 9 data pelanggan.

\- 9 data produk.

\- Data dibagi ke dalam 3 shard.



\### 7. Fitur Aplikasi



\- Menampilkan halaman utama GlowSkin Store.

\- Menampilkan daftar produk skincare.

\- Menampilkan harga dan stok produk.

\- Menampilkan daftar pelanggan.

\- Melakukan pemesanan produk.

\- Menyimpan transaksi pesanan.

\- Mengurangi stok produk setelah pemesanan.

\- Menampilkan riwayat pesanan.

\- Menghitung jumlah pesanan dan total pendapatan.



\### 8. Implementasi Query Terdistribusi



Sistem menerapkan dua jenis pemrosesan query:



\*\*Single-Shard Query\*\*



Query dilakukan hanya pada satu shard berdasarkan ID data yang diminta.



\*\*Scatter-Gather Query\*\*



Query dilakukan ke beberapa shard secara bersamaan. Hasil dari setiap shard kemudian digabungkan.



Contoh penerapan:

\- Menampilkan seluruh pelanggan.

\- Menampilkan seluruh produk.

\- Menampilkan seluruh pesanan.

\- Menghitung total pesanan dan total pendapatan dari beberapa shard.



\### 9. Implementasi Transaksi Terdistribusi



Proyek ini menerapkan pola \*\*Saga\*\* untuk menangani transaksi pemesanan yang melibatkan lebih dari satu shard.



Tahapan transaksi:



1\. Memvalidasi data pelanggan dan produk.

2\. Memeriksa ketersediaan stok produk.

3\. Mengurangi stok produk.

4\. Menyimpan data pesanan.

5\. Jika penyimpanan pesanan gagal, sistem menjalankan kompensasi dengan mengembalikan stok produk.



Pengujian dilakukan terhadap transaksi berhasil dan transaksi gagal untuk memastikan mekanisme kompensasi berjalan.



\### 10. Pengujian Node Failure



Pengujian dilakukan dengan menghentikan salah satu container database menggunakan Docker.



Hasil pengujian:

\- Ketika Shard 3 dihentikan, query scatter-gather mengalami kegagalan karena salah satu shard tidak tersedia.

\- Setelah Shard 3 dijalankan kembali, sistem dapat mengakses data pelanggan seperti semula.



Pengujian ini digunakan untuk menganalisis ketersediaan sistem dan karakteristik konsistensi dalam database terdistribusi.



\### 11. Hasil Benchmark



Pengujian performa dilakukan menggunakan Autocannon dengan konfigurasi:



\- Connections: 20

\- Duration: 15 detik

\- Jumlah shard: 1, 2, dan 3.



Hasil pengujian:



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



\*\*Analisis singkat:\*\*



Hasil pengujian menunjukkan bahwa penambahan jumlah shard tidak selalu meningkatkan performa.



Pada endpoint `/customers/7`, konfigurasi dua shard menghasilkan throughput tertinggi dan rata-rata latency terendah.



Sementara itu, endpoint `/customers` dan `/products` menunjukkan performa terbaik pada konfigurasi satu shard.



Hal ini dapat dipengaruhi oleh proses scatter-gather yang membutuhkan komunikasi ke beberapa database. Pengujian menggunakan dataset relatif kecil dan dijalankan pada satu komputer sehingga hasilnya menggambarkan kondisi pengujian tersebut.



\### 12. Analisis CAP dan PACELC



\*\*CAP Theorem\*\*



Pada query scatter-gather, ketika salah satu shard tidak tersedia, sistem gagal mengembalikan hasil lengkap. Hal ini menunjukkan bahwa implementasi lebih mengutamakan kelengkapan dan konsistensi hasil dibandingkan ketersediaan penuh untuk query tersebut.



\*\*PACELC\*\*



Dalam kondisi normal, semakin banyak shard yang diakses, semakin besar kemungkinan adanya tambahan waktu komunikasi dan penggabungan hasil. Hal ini terlihat pada hasil benchmark endpoint scatter-gather.



\### 13. Cara Menjalankan Aplikasi



\*\*Persyaratan:\*\*

\- Node.js

\- npm

\- Docker Desktop

\- Docker Compose



\*\*Langkah 1: Masuk ke folder proyek\*\*



```powershell

cd C:\\GlowSkin-Store

```



\*\*Langkah 2: Menjalankan database\*\*



```powershell

docker compose up -d

```



\*\*Langkah 3: Menginstal dependency\*\*



```powershell

npm install

```



\*\*Langkah 4: Menjalankan backend\*\*



```powershell

node backend\\server.js

```



Backend berjalan pada:



`http://localhost:3000`



\*\*Langkah 5: Menjalankan frontend\*\*



Buka PowerShell baru, lalu jalankan:



```powershell

cd C:\\GlowSkin-Store

npx http-server frontend -p 5500

```



Frontend dapat diakses melalui:



`http://localhost:5500`



\### 14. Endpoint API



| Method | Endpoint | Keterangan |

|---|---|---|

| GET | /customers | Menampilkan seluruh pelanggan |

| GET | /customers/:id | Menampilkan pelanggan berdasarkan ID |

| GET | /products | Menampilkan seluruh produk |

| GET | /products/:id | Menampilkan produk berdasarkan ID |

| GET | /orders | Menampilkan seluruh pesanan |

| POST | /orders | Membuat pesanan baru |



\### 15. Dokumentasi



Dokumentasi proyek disimpan pada folder `dokumentasi/screenshot`, yang berisi bukti:

\- Tampilan aplikasi.

\- Backend dan frontend.

\- Container Docker.

\- Distribusi data pelanggan dan produk.

\- Transaksi Saga.

\- Pengujian kegagalan transaksi.

\- Pengujian node failure.

\- Pemulihan shard.



Data hasil benchmark disimpan dalam folder `benchmark` dengan nama `hasil\_benchmark.csv`.



\### 16. Kesimpulan



Proyek GlowSkin Store berhasil menerapkan konsep database terdistribusi menggunakan tiga shard PostgreSQL yang dijalankan melalui Docker.



Implementasi mencakup pembagian data secara horizontal, single-shard query, scatter-gather query, transaksi terdistribusi menggunakan pola Saga, pengujian node failure, serta perbandingan performa berdasarkan jumlah shard.



Hasil pengujian menunjukkan bahwa performa sistem dipengaruhi oleh jumlah shard, jenis query, dan biaya komunikasi antar-database.

